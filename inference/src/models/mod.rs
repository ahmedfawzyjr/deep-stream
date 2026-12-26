pub mod ensemble;
pub mod lstm_runtime;
pub mod transformer_runtime;
pub mod xgboost_runtime;

pub use ensemble::{AntiGravityEnsemble, MatchPrediction, ModelWeights, OnnxModel, ProbabilityCalibrator};
pub use lstm_runtime::LstmRuntime;
pub use transformer_runtime::TransformerRuntime;
pub use xgboost_runtime::XgboostRuntime;

pub fn softmax3(logits: [f32; 3]) -> Vec<f32> {
    let max_l = logits.iter().copied().fold(f32::NEG_INFINITY, f32::max);
    let exps: Vec<f32> = logits.iter().map(|v| (*v - max_l).exp()).collect();
    let sum: f32 = exps.iter().sum();
    exps.into_iter().map(|e| e / sum).collect()
}
