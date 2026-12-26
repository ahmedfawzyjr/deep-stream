use crate::explainability::ShapApproximator;
use crate::features::FeatureVector;
use crate::models::{LstmRuntime, TransformerRuntime, XgboostRuntime};
use crate::InferenceError;
use serde::{Deserialize, Serialize};
use std::sync::Arc;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ModelWeights {
    pub xgboost: f32,
    pub lstm: f32,
    pub transformer: f32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MatchPrediction {
    pub win_probability: f32,
    pub draw_probability: f32,
    pub loss_probability: f32,
    pub confidence: f32,
    pub key_factors: Vec<String>,
}

pub struct OnnxModel {
    pub name: String,
}

impl OnnxModel {
    pub async fn predict(&self, features: &FeatureVector) -> Result<Vec<f32>, InferenceError> {
        match self.name.as_str() {
            "xgboost" => XgboostRuntime::predict(features),
            "lstm" => LstmRuntime::predict(features),
            "transformer" => TransformerRuntime::predict(features),
            other => Err(InferenceError::ModelNotLoaded(format!(
                "Unknown runtime head: {}",
                other
            ))),
        }
    }
}

pub struct ProbabilityCalibrator {
    pub temperature: f32,
}

impl Default for ProbabilityCalibrator {
    fn default() -> Self {
        Self { temperature: 1.0 }
    }
}

impl ProbabilityCalibrator {
    pub fn new(temperature: f32) -> Self {
        Self {
            temperature: temperature.max(0.1),
        }
    }

    pub fn calibrate(&self, probs: &[f32]) -> Vec<f32> {
        let eps = 1e-6_f32;
        let scaled_logits: Vec<f32> = probs
            .iter()
            .map(|p| p.max(eps).ln() / self.temperature)
            .collect();
        let max_l = scaled_logits
            .iter()
            .copied()
            .fold(f32::NEG_INFINITY, f32::max);
        let exps: Vec<f32> = scaled_logits.iter().map(|v| (v - max_l).exp()).collect();
        let sum: f32 = exps.iter().sum();
        exps.into_iter().map(|e| e / sum).collect()
    }
}

pub struct AntiGravityEnsemble {
    pub xgboost: Arc<OnnxModel>,
    pub lstm: Arc<OnnxModel>,
    pub transformer: Arc<OnnxModel>,
    pub weights: ModelWeights,
    pub calibrator: ProbabilityCalibrator,
    pub explainer: ShapApproximator,
}

impl Default for AntiGravityEnsemble {
    fn default() -> Self {
        Self::new()
    }
}

impl AntiGravityEnsemble {
    pub fn new() -> Self {
        Self {
            xgboost: Arc::new(OnnxModel {
                name: "xgboost".to_string(),
            }),
            lstm: Arc::new(OnnxModel {
                name: "lstm".to_string(),
            }),
            transformer: Arc::new(OnnxModel {
                name: "transformer".to_string(),
            }),
            weights: ModelWeights {
                xgboost: 0.5,
                lstm: 0.3,
                transformer: 0.2,
            },
            calibrator: ProbabilityCalibrator::new(1.05),
            explainer: ShapApproximator::default(),
        }
    }

    pub async fn predict(&self, features: &FeatureVector) -> Result<MatchPrediction, InferenceError> {
        let (xgboost_out, lstm_out, transformer_out) = tokio::join!(
            self.xgboost.predict(features),
            self.lstm.predict(features),
            self.transformer.predict(features)
        );

        let xgboost_proba = xgboost_out?;
        let lstm_proba = lstm_out?;
        let transformer_proba = transformer_out?;

        let ensemble_proba =
            self.ensemble_weighted(&xgboost_proba, &lstm_proba, &transformer_proba);
        let calibrated = self.calibrator.calibrate(&ensemble_proba);
        let key_factors = self.explainer.top_factors(features, 3);

        Ok(MatchPrediction {
            win_probability: calibrated[0],
            draw_probability: calibrated[1],
            loss_probability: calibrated[2],
            confidence: self.calculate_confidence(&calibrated),
            key_factors,
        })
    }

    fn ensemble_weighted(&self, xgb: &[f32], lstm: &[f32], transformer: &[f32]) -> Vec<f32> {
        let total = self.weights.xgboost + self.weights.lstm + self.weights.transformer;
        let wx = self.weights.xgboost / total;
        let wl = self.weights.lstm / total;
        let wt = self.weights.transformer / total;
        vec![
            wx * xgb[0] + wl * lstm[0] + wt * transformer[0],
            wx * xgb[1] + wl * lstm[1] + wt * transformer[1],
            wx * xgb[2] + wl * lstm[2] + wt * transformer[2],
        ]
    }

    fn calculate_confidence(&self, calibrated: &[f32]) -> f32 {
        let max_val = calibrated.iter().copied().fold(0.0_f32, f32::max);
        ((max_val - 0.33) / 0.67).clamp(0.0, 1.0)
    }
}
