use crate::error::InferenceError;
use crate::metrics::INFERENCE_LATENCY_HISTOGRAM;
use std::path::Path;
use std::sync::Arc;
use std::time::Instant;
use tract_onnx::prelude::*;

pub type Probabilities = Vec<f32>;

pub struct InferenceEngine {
    // tract model is Send + Sync
    model: Arc<SimplePlan<TypedFact, Box<dyn TypedOp>, Graph<TypedFact, Box<dyn TypedOp>>>>,
    expected_features: usize,
}

impl InferenceEngine {
    pub fn new<P: AsRef<Path>>(
        model_path: P,
        expected_features: usize,
    ) -> Result<Self, anyhow::Error> {
        let model = tract_onnx::onnx()
            .model_for_path(model_path)?
            .with_input_fact(0, f32::fact([1, expected_features]).into())?
            .into_optimized()?
            .into_runnable()?;

        Ok(Self {
            model: Arc::new(model),
            expected_features,
        })
    }

    pub fn expected_features(&self) -> usize {
        self.expected_features
    }

    pub fn predict(&self, features: &[f32]) -> Result<Probabilities, InferenceError> {
        if features.len() != self.expected_features {
            return Err(InferenceError::InvalidFeatureCount {
                expected: self.expected_features,
                got: features.len(),
            });
        }

        if features.iter().any(|v| !v.is_finite()) {
            return Err(InferenceError::ValidationFailed(
                "All feature values must be finite numbers".to_string(),
            ));
        }

        let start = Instant::now();

        let tensor =
            tract_ndarray::Array2::from_shape_vec((1, self.expected_features), features.to_vec())
                .map_err(|e| InferenceError::InferenceFailed(e.to_string()))?
                .into_tensor();

        let outputs = self
            .model
            .run(tvec!(tensor.into()))
            .map_err(|e| InferenceError::InferenceFailed(e.to_string()))?;

        let latency_ms = start.elapsed().as_secs_f64() * 1000.0;
        INFERENCE_LATENCY_HISTOGRAM.observe(latency_ms);

        // Standard MLP/Softmax ONNX graph outputs probabilities at index 0 ([1, 3]).
        // TreeEnsembleClassifier graphs output labels at index 0 and probabilities at index 1.
        let output_tensor = if outputs.len() >= 2 {
            &outputs[1]
        } else if !outputs.is_empty() {
            &outputs[0]
        } else {
            return Err(InferenceError::InferenceFailed(
                "ONNX model returned zero outputs".to_string(),
            ));
        };

        let mut probs: Vec<f32> = output_tensor
            .to_array_view::<f32>()
            .map_err(|e| {
                InferenceError::InferenceFailed(format!(
                    "Failed to parse ONNX output probabilities: {:?}",
                    e
                ))
            })?
            .iter()
            .copied()
            .collect();

        if probs.is_empty() {
            return Err(InferenceError::InferenceFailed(
                "ONNX output probabilities vector is empty".to_string(),
            ));
        }

        // Clamp negatives and normalize to sum to 1.0 for numerical safety
        for p in &mut probs {
            if !p.is_finite() || *p < 0.0 {
                *p = 0.0;
            }
        }
        let sum: f32 = probs.iter().sum();
        if sum > 0.0 {
            for p in &mut probs {
                *p /= sum;
            }
        }

        Ok(probs)
    }
}
