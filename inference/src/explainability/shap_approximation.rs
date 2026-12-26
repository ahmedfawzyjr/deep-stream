use crate::features::FeatureVector;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FeatureAttribution {
    pub feature: String,
    pub value: f32,
    pub baseline: f32,
    pub contribution: f32,
}

/// Fast linear baseline SHAP-style feature attribution engine for match telemetry.
#[derive(Debug, Clone)]
pub struct ShapApproximator {
    baselines: [f32; 9],
    weights: [f32; 9],
}

impl Default for ShapApproximator {
    fn default() -> Self {
        Self {
            // [form, chem_a, chem_b, fatigue_a, fatigue_b, weather, xg_a, xg_b, momentum]
            baselines: [7.0, 80.0, 80.0, 20.0, 20.0, 0.0, 1.35, 1.35, 0.0],
            weights: [0.06, 0.012, -0.012, -0.008, 0.008, 0.015, 0.28, -0.28, 0.004],
        }
    }
}

impl ShapApproximator {
    pub fn new(baselines: [f32; 9], weights: [f32; 9]) -> Self {
        Self { baselines, weights }
    }

    pub fn explain(&self, features: &FeatureVector) -> Vec<FeatureAttribution> {
        let names = [
            "player_form_avg",
            "team_chemistry_a",
            "team_chemistry_b",
            "travel_fatigue_a",
            "travel_fatigue_b",
            "weather_impact",
            "recent_xg_a",
            "recent_xg_b",
            "in_game_momentum",
        ];
        let vals = features.to_tensor_data();

        let mut attributions: Vec<FeatureAttribution> = names
            .iter()
            .enumerate()
            .map(|(i, name)| {
                let value = vals[i];
                let baseline = self.baselines[i];
                let contribution = (value - baseline) * self.weights[i];
                FeatureAttribution {
                    feature: (*name).to_string(),
                    value,
                    baseline,
                    contribution,
                }
            })
            .collect();

        attributions.sort_by(|a, b| {
            b.contribution
                .abs()
                .partial_cmp(&a.contribution.abs())
                .unwrap_or(std::cmp::Ordering::Equal)
        });
        attributions
    }

    pub fn top_factors(&self, features: &FeatureVector, limit: usize) -> Vec<String> {
        self.explain(features)
            .into_iter()
            .take(limit)
            .map(|a| {
                let dir = if a.contribution >= 0.0 { "+" } else { "" };
                format!(
                    "{}: {}{:.3} (val {:.2} vs base {:.2})",
                    a.feature, dir, a.contribution, a.value, a.baseline
                )
            })
            .collect()
    }
}
