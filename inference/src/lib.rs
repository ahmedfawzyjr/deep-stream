pub mod engine;
pub mod error;
pub mod explainability;
pub mod features;
pub mod metrics;
pub mod models;
pub mod server;
pub mod streaming;

pub use error::InferenceError;

// Include compiled proto file
pub mod pb {
    tonic::include_proto!("inference");
}
