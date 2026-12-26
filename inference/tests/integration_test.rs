use deepstream_inference::engine::InferenceEngine;
use deepstream_inference::explainability::ShapApproximator;
use deepstream_inference::features::{FeatureVector, MatchFeatures, OnlineFeatureStore};
use deepstream_inference::models::AntiGravityEnsemble;
use deepstream_inference::server::HealthRegistry;
use deepstream_inference::streaming::{KafkaTelemetryConsumer, RedisTelemetryBus, TelemetryEvent};
use std::path::Path;
use std::time::Duration;

fn sample_feature_vector() -> FeatureVector {
    FeatureVector {
        match_id: "wc2026-test".to_string(),
        player_form_avg: 7.8,
        team_chemistry_a: 87.0,
        team_chemistry_b: 76.0,
        travel_fatigue_a: 10.0,
        travel_fatigue_b: 38.0,
        weather_impact: 0.5,
        recent_xg_a: 2.1,
        recent_xg_b: 0.9,
        in_game_momentum: 42.0,
    }
}

#[test]
fn test_match_features_validation() {
    let features = MatchFeatures {
        home_shots: 10.0,
        away_shots: 5.0,
        home_shots_on_target: 4.0,
        away_shots_on_target: 2.0,
        home_pass_accuracy: 0.85,
        away_pass_accuracy: 0.75,
        home_possession_pct: 0.55,
        away_possession_pct: 0.45,
        home_xg: 1.5,
        away_xg: 0.8,
        home_form_last5: 0.6,
        away_form_last5: 0.4,
        home_goals_scored_avg: 1.8,
        away_goals_scored_avg: 1.2,
        head_to_head_home_wins: 3.0,
    };

    assert!(features.validate().is_ok());

    let invalid_features = MatchFeatures {
        home_pass_accuracy: 1.5,
        ..features
    };
    assert!(invalid_features.validate().is_err());
}

#[test]
fn test_inference_engine_prediction() {
    let model_path = "../models/match_predictor_v1.onnx";
    assert!(
        Path::new(model_path).exists(),
        "Expected trained ONNX model at {} — run ml/train.py and ml/export_onnx.py first",
        model_path
    );

    let engine = InferenceEngine::new(model_path, 15).expect("Failed to load ONNX model");
    let features = vec![
        12.0, 7.0, 5.0, 2.0, 0.86, 0.77, 0.58, 0.42, 1.9, 0.9, 0.8, 0.4, 2.0, 1.1, 3.0,
    ];

    let probs = engine.predict(&features).expect("ONNX prediction failed");
    assert_eq!(probs.len(), 3);
    let sum: f32 = probs.iter().sum();
    assert!((sum - 1.0).abs() < 1e-3, "Probabilities must sum to 1.0, got {}", sum);
    for prob in probs {
        assert!((0.0..=1.0).contains(&prob), "Probability out of bounds: {}", prob);
    }
}

#[tokio::test]
async fn test_ensemble_prediction_and_explainability() {
    let fv = sample_feature_vector();
    let ensemble = AntiGravityEnsemble::new();
    let pred = ensemble.predict(&fv).await.expect("Ensemble prediction failed");
    let sum = pred.win_probability + pred.draw_probability + pred.loss_probability;
    assert!((sum - 1.0).abs() < 1e-3);
    assert!(pred.win_probability > pred.loss_probability);
    assert!(!pred.key_factors.is_empty());

    let shap = ShapApproximator::default();
    let attrs = shap.explain(&fv);
    assert_eq!(attrs.len(), 9);
}

#[tokio::test]
async fn test_online_store_and_streaming_bus() {
    let store = OnlineFeatureStore::new(Duration::from_secs(60));
    let fv = sample_feature_vector();
    store.put(fv.clone()).await;
    assert_eq!(store.len().await, 1);
    let loaded = store.get(&fv.match_id).await.expect("Feature should exist");
    assert_eq!(loaded.match_id, fv.match_id);

    let health = HealthRegistry::new();
    assert!(!health.is_healthy());
    health.set_model_loaded(true);
    health.set_serving(true);
    assert!(health.is_healthy());

    let consumer = KafkaTelemetryConsumer::new("match.telemetry", 16);
    let mut rx = consumer.subscribe();
    consumer.publish(TelemetryEvent {
        match_id: "m1".to_string(),
        minute: 45.0,
        ball_x: 52.5,
        ball_y: 34.0,
        home_xg: 1.4,
        away_xg: 0.8,
        momentum: 25.0,
    });
    let ev = rx.recv().await.expect("Expected telemetry event");
    assert_eq!(ev.match_id, "m1");

    let bus = RedisTelemetryBus::new("deepstream:telemetry:live", 16);
    let mut bus_rx = bus.subscribe();
    bus.publish_json(&ev).expect("Publish JSON");
    let msg = bus_rx.recv().await.expect("Expected JSON message");
    assert!(msg.contains("m1"));
    assert_eq!(bus.published_count(), 1);
}
