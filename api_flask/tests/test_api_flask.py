"""Comprehensive pytest suite for DeepStream Flask AI & Analytics API."""

import os
import sys

import pytest

_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
_FLASK_DIR = os.path.join(_ROOT, "api_flask")
if _FLASK_DIR not in sys.path:
    sys.path.insert(0, _FLASK_DIR)
if _ROOT not in sys.path:
    sys.path.insert(0, _ROOT)

import app as flask_app  # noqa: E402


@pytest.fixture
def client():
    flask_app.app.config["TESTING"] = True
    with flask_app.app.test_client() as c:
        yield c


def test_health_and_cors(client):
    resp = client.get("/health", headers={"Origin": "http://localhost:3000"})
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["status"] == "healthy"
    assert data["routes_count"] >= 39
    assert "Access-Control-Allow-Origin" in resp.headers
    assert "onnx_model_loaded" in data
    assert "opencv_available" in data


def test_real_onnx_predict_endpoint(client):
    payload = {
        "features": [12.0, 7.0, 5.0, 2.0, 0.86, 0.77, 0.58, 0.42, 1.9, 0.9, 0.8, 0.4, 2.0, 1.1, 3.0]
    }
    resp = client.post("/api/v1/predict", json=payload)
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["status"] == "success"
    total = data["home_win_prob"] + data["draw_prob"] + data["away_win_prob"]
    assert abs(total - 1.0) < 1e-3
    assert data["latency_ms"] >= 0.0


def test_predict_validation_rejects_bad_length(client):
    resp = client.post("/api/v1/predict", json={"features": [1.0, 2.0]})
    assert resp.status_code == 400


@pytest.mark.parametrize(
    "method,path,body",
    [
        ("POST", "/api/v1/tactical-breakdown", {"home_team": "Arsenal", "away_team": "Liverpool", "win_prob": 0.62}),
        ("POST", "/api/v1/chatbot", {"prompt": "How does the ONNX prediction model work?"}),
        ("POST", "/api/v1/scouting/similar", {"player_name": "Bukayo Saka", "top_k": 3}),
        ("POST", "/api/v1/tactics/scenario-simulate", {"base_win_prob": 0.55, "tactic": "high_press"}),
        ("POST", "/api/v1/commentary/audio", {"home_team": "Arsenal", "away_team": "Chelsea", "minute": 75}),
        ("POST", "/api/v1/football-analytics/speed-distance", {}),
        ("POST", "/api/v1/football-analytics/player-performance", {}),
        ("POST", "/api/v1/football-analytics/possession", {}),
        ("POST", "/api/v1/football-analytics/tactical", {}),
        ("POST", "/api/v1/football-analytics/heatmap", {}),
        ("POST", "/api/v1/football-analytics/match-report", {}),
        ("POST", "/api/v1/possession-analytics/summary", {}),
        ("POST", "/api/v1/possession-analytics/trend", {}),
        ("POST", "/api/v1/possession-analytics/clustering", {}),
        ("POST", "/api/v1/possession-analytics/player-breakdown", {}),
        ("POST", "/api/v1/yolo26/pose-analysis", {}),
        ("POST", "/api/v1/yolo26/ball-trajectory", {}),
        ("POST", "/api/v1/yolo26/movement-map", {}),
        ("GET", "/api/v1/yolo26/summary", None),
        ("GET", "/api/v1/rtsp/streams", None),
        ("GET", "/api/v1/rtsp/frame-buffer-status", None),
        ("POST", "/api/v1/commentary/generate", {"language": "ar", "event_type": "goal"}),
        ("GET", "/api/v1/commentary/live-feed", None),
        ("POST", "/api/v1/tensorrt/quantize", {"model_name": "match_predictor_v1.onnx", "target_precision": "FP32"}),
        ("GET", "/api/v1/tensorrt/benchmark", None),
        ("GET", "/api/v1/multicam/sync", None),
        ("GET", "/api/v1/multicam/occlusion-status", None),
    ],
)
def test_api_endpoints_return_200(client, method, path, body):
    if method == "GET":
        resp = client.get(path)
    else:
        resp = client.post(path, json=body)
    assert resp.status_code == 200, f"{method} {path} returned {resp.status_code}: {resp.data}"
    assert resp.get_json() is not None


def test_tensorrt_benchmark_reports_honest_cpu_measurement(client):
    resp = client.get("/api/v1/tensorrt/benchmark")
    assert resp.status_code == 200
    data = resp.get_json()
    assert "onnx_providers" in data
    assert "measured_cpu_onnx" in data
    assert data["measured_cpu_onnx"]["measured"] is True
    assert data["measured_cpu_onnx"]["throughput_inf_per_sec"] > 0
