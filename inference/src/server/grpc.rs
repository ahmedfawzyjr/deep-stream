use std::net::SocketAddr;

/// Configuration for the DeepStream Tonic gRPC inference server.
#[derive(Debug, Clone)]
pub struct GrpcServerConfig {
    pub bind_addr: SocketAddr,
    pub metrics_addr: SocketAddr,
    pub model_path: String,
    pub expected_features: usize,
}

impl Default for GrpcServerConfig {
    fn default() -> Self {
        let model_path = std::env::var("MODEL_PATH")
            .unwrap_or_else(|_| "../models/match_predictor_v1.onnx".to_string());
        Self {
            bind_addr: SocketAddr::from(([0, 0, 0, 0], 50051)),
            metrics_addr: SocketAddr::from(([0, 0, 0, 0], 2112)),
            model_path,
            expected_features: 15,
        }
    }
}
