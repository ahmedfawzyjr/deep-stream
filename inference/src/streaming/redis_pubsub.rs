use serde::Serialize;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Arc;
use tokio::sync::broadcast;

#[derive(Debug, Clone)]
pub struct RedisTelemetryBus {
    channel: String,
    tx: broadcast::Sender<String>,
    published_count: Arc<AtomicU64>,
}

impl RedisTelemetryBus {
    pub fn new(channel: impl Into<String>, capacity: usize) -> Self {
        let (tx, _) = broadcast::channel(capacity.max(16));
        Self {
            channel: channel.into(),
            tx,
            published_count: Arc::new(AtomicU64::new(0)),
        }
    }

    pub fn channel(&self) -> &str {
        &self.channel
    }

    pub fn publish_json<T: Serialize>(&self, payload: &T) -> Result<usize, serde_json::Error> {
        let encoded = serde_json::to_string(payload)?;
        self.published_count.fetch_add(1, Ordering::Relaxed);
        Ok(self.tx.send(encoded).unwrap_or(0))
    }

    pub fn subscribe(&self) -> broadcast::Receiver<String> {
        self.tx.subscribe()
    }

    pub fn published_count(&self) -> u64 {
        self.published_count.load(Ordering::Relaxed)
    }
}
