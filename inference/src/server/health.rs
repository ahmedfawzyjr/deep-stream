use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;

/// Thread-safe health & readiness registry for the gRPC server.
#[derive(Clone, Debug)]
pub struct HealthRegistry {
    model_loaded: Arc<AtomicBool>,
    serving: Arc<AtomicBool>,
}

impl Default for HealthRegistry {
    fn default() -> Self {
        Self::new()
    }
}

impl HealthRegistry {
    pub fn new() -> Self {
        Self {
            model_loaded: Arc::new(AtomicBool::new(false)),
            serving: Arc::new(AtomicBool::new(false)),
        }
    }

    pub fn set_model_loaded(&self, loaded: bool) {
        self.model_loaded.store(loaded, Ordering::SeqCst);
    }

    pub fn set_serving(&self, serving: bool) {
        self.serving.store(serving, Ordering::SeqCst);
    }

    pub fn is_healthy(&self) -> bool {
        self.model_loaded.load(Ordering::SeqCst) && self.serving.load(Ordering::SeqCst)
    }
}
