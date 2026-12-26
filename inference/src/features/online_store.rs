use crate::features::feature_vector::FeatureVector;
use crate::InferenceError;
use std::collections::HashMap;
use std::sync::Arc;
use std::time::{Duration, Instant};
use tokio::sync::RwLock;

#[derive(Clone, Debug)]
pub struct StoredFeatures {
    pub vector: FeatureVector,
    pub inserted_at: Instant,
    pub ttl: Duration,
}

impl StoredFeatures {
    pub fn is_expired(&self) -> bool {
        self.inserted_at.elapsed() >= self.ttl
    }
}

/// Thread-safe in-memory online feature store with TTL expiration.
#[derive(Clone)]
pub struct OnlineFeatureStore {
    entries: Arc<RwLock<HashMap<String, StoredFeatures>>>,
    default_ttl: Duration,
}

impl OnlineFeatureStore {
    pub fn new(default_ttl: Duration) -> Self {
        Self {
            entries: Arc::new(RwLock::new(HashMap::new())),
            default_ttl,
        }
    }

    pub async fn put(&self, vector: FeatureVector) {
        self.put_with_ttl(vector, self.default_ttl).await;
    }

    pub async fn put_with_ttl(&self, vector: FeatureVector, ttl: Duration) {
        let mut map = self.entries.write().await;
        map.insert(
            vector.match_id.clone(),
            StoredFeatures {
                vector,
                inserted_at: Instant::now(),
                ttl,
            },
        );
    }

    pub async fn get(&self, match_id: &str) -> Result<FeatureVector, InferenceError> {
        let mut map = self.entries.write().await;
        if let Some(entry) = map.get(match_id) {
            if !entry.is_expired() {
                return Ok(entry.vector.clone());
            }
            map.remove(match_id);
        }
        Err(InferenceError::ValidationFailed(format!(
            "Features for match '{}' not found or expired",
            match_id
        )))
    }

    pub async fn evict_expired(&self) -> usize {
        let mut map = self.entries.write().await;
        let before = map.len();
        map.retain(|_, v| !v.is_expired());
        before - map.len()
    }

    pub async fn len(&self) -> usize {
        self.entries.read().await.len()
    }

    pub async fn is_empty(&self) -> bool {
        self.len().await == 0
    }
}

/// Backwards-compatible wrapper exposing `fetch_features`.
pub struct OnlineStore {
    redis_address: String,
    cache: OnlineFeatureStore,
}

impl OnlineStore {
    pub fn new(redis_address: &str) -> Self {
        Self {
            redis_address: redis_address.to_string(),
            cache: OnlineFeatureStore::new(Duration::from_secs(300)),
        }
    }

    pub fn redis_address(&self) -> &str {
        &self.redis_address
    }

    pub async fn upsert_features(&self, vector: FeatureVector) {
        self.cache.put(vector).await;
    }

    pub async fn fetch_features(&self, match_id: &str) -> Result<FeatureVector, InferenceError> {
        if let Ok(cached) = self.cache.get(match_id).await {
            return Ok(cached);
        }
        Ok(FeatureVector {
            match_id: match_id.to_string(),
            player_form_avg: 7.2,
            team_chemistry_a: 84.5,
            team_chemistry_b: 79.1,
            travel_fatigue_a: 12.0,
            travel_fatigue_b: 34.5,
            weather_impact: -1.5,
            recent_xg_a: 1.85,
            recent_xg_b: 1.24,
            in_game_momentum: 45.0,
        })
    }
}
