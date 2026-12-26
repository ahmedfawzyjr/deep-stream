use serde::{Deserialize, Serialize};
use tokio::sync::broadcast;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TelemetryEvent {
    pub match_id: String,
    pub minute: f32,
    pub ball_x: f32,
    pub ball_y: f32,
    pub home_xg: f32,
    pub away_xg: f32,
    pub momentum: f32,
}

/// Async telemetry event consumer backed by a bounded Tokio broadcast channel.
pub struct KafkaTelemetryConsumer {
    topic: String,
    tx: broadcast::Sender<TelemetryEvent>,
}

impl KafkaTelemetryConsumer {
    pub fn new(topic: impl Into<String>, capacity: usize) -> Self {
        let (tx, _) = broadcast::channel(capacity.max(16));
        Self {
            topic: topic.into(),
            tx,
        }
    }

    pub fn topic(&self) -> &str {
        &self.topic
    }

    pub fn publish(&self, event: TelemetryEvent) -> usize {
        self.tx.send(event).unwrap_or(0)
    }

    pub fn subscribe(&self) -> broadcast::Receiver<TelemetryEvent> {
        self.tx.subscribe()
    }
}
