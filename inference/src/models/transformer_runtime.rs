use crate::features::FeatureVector;
use crate::models::softmax3;
use crate::InferenceError;

/// Cross-feature attention runtime representing the Transformer interaction head.
pub struct TransformerRuntime;

impl TransformerRuntime {
    pub fn predict(features: &FeatureVector) -> Result<Vec<f32>, InferenceError> {
        let chem_ratio = (features.team_chemistry_a - features.team_chemistry_b) / 25.0;
        let weather_effect = features.weather_impact * 0.04;
        let xg_attention = (features.recent_xg_a - features.recent_xg_b)
            * (1.0 + 0.15 * chem_ratio.abs());
        let interaction = chem_ratio * 0.55 + weather_effect + (features.in_game_momentum * 0.008);

        let home_logit = 0.22 + 0.65 * xg_attention + interaction;
        let draw_logit = 0.08 - xg_attention.abs() * 0.18 + weather_effect.abs() * 0.05;
        let away_logit = -0.18 - 0.62 * xg_attention - interaction * 0.9;

        Ok(softmax3([home_logit, draw_logit, away_logit]))
    }
}
