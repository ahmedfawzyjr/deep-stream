use criterion::{black_box, criterion_group, criterion_main, Criterion};
use deepstream_inference::engine::InferenceEngine;
use std::path::Path;

fn bench_onnx_inference(c: &mut Criterion) {
    let model_path = "../models/match_predictor_v1.onnx";
    if !Path::new(model_path).exists() {
        return;
    }
    let engine = InferenceEngine::new(model_path, 15).expect("load ONNX model");
    let features = vec![
        12.0_f32, 8.0, 5.0, 3.0, 0.86, 0.79, 0.58, 0.42, 1.9, 1.0, 0.8, 0.4, 2.0, 1.1, 3.0,
    ];
    c.bench_function("onnx_predict_15_features", |b| {
        b.iter(|| engine.predict(black_box(&features)).expect("predict"))
    });
}

criterion_group!(benches, bench_onnx_inference);
criterion_main!(benches);
