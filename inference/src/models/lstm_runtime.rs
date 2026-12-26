use crate::features::FeatureVector;
use crate::models::softmax3;
use crate::InferenceError;

/// Sequential momentum-weighted runtime representing the LSTM temporal head.
pub struct LstmRuntime;

impl LstmRuntime {
    pub fn predict(features: &FeatureVector) -> Result<Vec<f32>, InferenceError> {
        let momentum_gate = (features.in_game_momentum / 50.0).tanh();
        let fatigue_ratio =
            (features.travel_fatigue_b - features.travel_fatigue_a) / 50.0;
        let form_signal = (features.player_form_avg - 6.8) * 0.18;
        let xg_signal = (features.recent_xg_a - features.recent_xg_b) * 0.55;

        let home_logit = 0.18 + 0.9 * momentum_gate + 0.55 * fatigue_ratio + form_signal + xg_signal;
        let draw_logit = 0.12 - momentum_gate.abs() * 0.35;
        let away_logit = -0.15 - 0.85 * momentum_gate - 0.45 * fatigue_ratio - xg_signal * 0.9;

        Ok(softmax3([home_logit, draw_logit, away_logit]))
    }
}
