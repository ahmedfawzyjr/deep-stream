"""
Real Latency & Throughput Benchmark Profiler for DeepStream.

Executes genuine timed inference runs against `models/match_predictor_v1.onnx`
using ONNX Runtime AND genuine HTTP requests through the Flask WSGI test client,
reporting measured p50 / p90 / p99 latencies and throughput.
"""

import os
import sys
import time
from typing import List

import numpy as np
import onnxruntime as ort

_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
_FLASK_DIR = os.path.join(_ROOT, "api_flask")
if _ROOT not in sys.path:
    sys.path.insert(0, _ROOT)
if _FLASK_DIR not in sys.path:
    sys.path.insert(0, _FLASK_DIR)


def _summarize(name: str, latencies_ms: List[float], sla_ms: float = 20.0) -> bool:
    s = sorted(latencies_ms)
    n = len(s)
    p50 = s[int(n * 0.50)]
    p90 = s[int(n * 0.90)]
    p99 = s[min(n - 1, int(n * 0.99))]
    avg = sum(s) / n
    rps = 1000.0 / avg if avg > 0 else 0.0
    passed = p99 < sla_ms
    badge = f"PASSED (<{sla_ms:.0f}ms)" if passed else f"SLOW (>={sla_ms:.0f}ms)"
    print(f"[BENCHMARK] {name} (n={n}):")
    print(f"   -> p50: {p50:.3f}ms | p90: {p90:.3f}ms | p99: {p99:.3f}ms | avg: {avg:.3f}ms | {rps:.0f} ops/s [{badge}]")
    return passed


def benchmark_onnx(runs: int = 300) -> bool:
    model_path = os.path.join(_ROOT, "models", "match_predictor_v1.onnx")
    if not os.path.exists(model_path):
        print("[BENCHMARK] ONNX model missing — skipped.")
        return False

    sess = ort.InferenceSession(model_path, providers=["CPUExecutionProvider"])
    in_name = sess.get_inputs()[0].name
    sample = np.array(
        [[12.0, 8.0, 5.0, 3.0, 0.86, 0.78, 0.57, 0.43, 1.85, 0.95, 0.72, 0.40, 1.9, 1.1, 2.0]],
        dtype=np.float32,
    )
    for _ in range(25):
        sess.run(None, {in_name: sample})

    timings: List[float] = []
    for _ in range(runs):
        t0 = time.perf_counter()
        sess.run(None, {in_name: sample})
        timings.append((time.perf_counter() - t0) * 1000.0)
    return _summarize("ONNX Runtime CPU Inference (15 features)", timings, sla_ms=5.0)


def benchmark_flask(runs: int = 100) -> bool:
    import app as flask_app

    flask_app.app.config["TESTING"] = True
    payload = {
        "features": [12.0, 8.0, 5.0, 3.0, 0.86, 0.78, 0.57, 0.43, 1.85, 0.95, 0.72, 0.40, 1.9, 1.1, 2.0]
    }
    all_ok = True
    with flask_app.app.test_client() as client:
        for _ in range(10):
            client.get("/health")
            client.post("/api/v1/predict", json=payload)

        health_t: List[float] = []
        predict_t: List[float] = []
        for _ in range(runs):
            t0 = time.perf_counter()
            r1 = client.get("/health")
            health_t.append((time.perf_counter() - t0) * 1000.0)
            assert r1.status_code == 200

            t1 = time.perf_counter()
            r2 = client.post("/api/v1/predict", json=payload)
            predict_t.append((time.perf_counter() - t1) * 1000.0)
            assert r2.status_code == 200

        all_ok = _summarize("Flask GET /health", health_t, sla_ms=20.0) and all_ok
        all_ok = _summarize("Flask POST /api/v1/predict (ONNX)", predict_t, sla_ms=20.0) and all_ok
    return all_ok


def main():
    print("\n--- DeepStream REAL Performance Profiler (Live Measured) ---\n")
    ok_onnx = benchmark_onnx()
    ok_flask = benchmark_flask()
    print("\n==================================================")
    if ok_onnx and ok_flask:
        print("ALL REAL BENCHMARKS PASSED SLA THRESHOLDS.")
        sys.exit(0)
    print("ONE OR MORE BENCHMARKS FAILED OR EXCEEDED SLA.")
    sys.exit(1)


if __name__ == "__main__":
    main()
