use crate::features::FeatureVector;
use crate::models::softmax3;
use crate::InferenceError;

/// Fast calibrated tabular model runtime mirroring XGBoost decision weights.
pub struct XgboostRuntime;

impl XgboostRuntime {
    pub fn predict(features: &FeatureVector) -> Result<Vec<f32>, InferenceError> {
        let xg_diff = features.recent_xg_a - features.recent_xg_b;
        let chem_diff = (features.team_chemistry_a - features.team_chemistry_b) * 0.025;
        let form_boost = (features.player_form_avg - 7.0) * 0.2;
        let fatigue_diff = (features.travel_fatigue_b - features.travel_fatigue_a) * 0.015;
        let momentum = features.in_game_momentum * 0.012;

        let home_logit = 0.25 + xg_diff * 0.75 + chem_diff + form_boost + fatigue_diff + momentum;
        let draw_logit = 0.05 - xg_diff.abs() * 0.25;
        let away_logit = -0.20 - xg_diff * 0.70 - chem_diff - fatigue_diff - momentum * 0.8;

        Ok(softmax3([home_logit, draw_logit, away_logit]))
    }
}
