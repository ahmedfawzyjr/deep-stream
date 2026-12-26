"""
Live end-to-end HTTP smoke verification for DeepStream services.
Starts Flask (api_flask/app.py on :5001) and Express (api_node/server.js on :4000),
sends real HTTP requests checking CORS, live ONNX inference, and telemetry ingest/cache,
and cleanly shuts down both processes.
"""

import os
import subprocess
import sys
import time

import requests

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
VENV_PY = os.path.join(ROOT, ".venv", "Scripts", "python.exe")
PY = VENV_PY if os.path.exists(VENV_PY) else sys.executable


def wait_for(url: str, timeout: float = 15.0) -> requests.Response:
    deadline = time.time() + timeout
    last_err = None
    while time.time() < deadline:
        try:
            r = requests.get(url, headers={"Origin": "http://localhost:3000"}, timeout=2)
            if r.status_code == 200:
                return r
        except Exception as exc:
            last_err = exc
        time.sleep(0.3)
    raise RuntimeError(f"Service at {url} did not become ready: {last_err}")


def main():
    flask_proc = subprocess.Popen(
        [PY, os.path.join(ROOT, "api_flask", "app.py")],
        cwd=os.path.join(ROOT, "api_flask"),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    node_proc = subprocess.Popen(
        ["node", os.path.join(ROOT, "api_node", "server.js")],
        cwd=os.path.join(ROOT, "api_node"),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
    )
    try:
        r_flask = wait_for("http://127.0.0.1:5001/health", timeout=30.0)
        f_health = r_flask.json()
        assert f_health["status"] == "healthy", f_health
        assert f_health["onnx_model_loaded"] is True, f_health
        assert "Access-Control-Allow-Origin" in r_flask.headers, r_flask.headers
        print(f"[SMOKE OK] Flask /health -> status={f_health['status']}, onnx={f_health['onnx_model_loaded']}, cors={r_flask.headers.get('Access-Control-Allow-Origin')}")

        pred_res = requests.post(
            "http://127.0.0.1:5001/api/v1/predict",
            json={"features": [15, 6, 7, 2, 0.88, 0.75, 0.62, 0.38, 2.2, 0.7, 0.8, 0.3, 2.1, 1.0, 3.0]},
            timeout=5,
        )
        assert pred_res.status_code == 200, pred_res.text
        pred = pred_res.json()
        total = pred["home_win_prob"] + pred["draw_prob"] + pred["away_win_prob"]
        assert abs(total - 1.0) < 1e-3, pred
        print(f"[SMOKE OK] Flask /api/v1/predict -> home={pred['home_win_prob']:.3f}, draw={pred['draw_prob']:.3f}, away={pred['away_win_prob']:.3f}, latency={pred['latency_ms']}ms")

        r_node = wait_for("http://127.0.0.1:4000/health")
        n_health = r_node.json()
        assert n_health["status"] == "healthy", n_health
        print(f"[SMOKE OK] Express /health -> status={n_health['status']}, backend={n_health['cache_backend']}")

        ingest = requests.post(
            "http://127.0.0.1:4000/api/telemetry/ingest",
            json={"match_id": "smoke-match-2026", "ball": [52.5, 34.0, 0.2]},
            timeout=5,
        )
        assert ingest.status_code == 201, ingest.text
        live = requests.get("http://127.0.0.1:4000/api/telemetry/live", timeout=5)
        assert live.status_code == 200 and live.json()["cache_status"] == "HIT", live.text
        print(f"[SMOKE OK] Express /api/telemetry/ingest -> /live HIT (match_id={live.json()['match_id']})")
        print("\nALL LIVE HTTP SMOKE CHECKS PASSED!")
    finally:
        for name, proc in (("flask", flask_proc), ("node", node_proc)):
            if proc.poll() is not None:
                out, err = proc.communicate()
                if err:
                    print(f"[{name} exited early {proc.returncode}] stderr:\n{err.decode(errors='replace')[-600:]}")
            else:
                proc.terminate()
                try:
                    proc.wait(timeout=5)
                except subprocess.TimeoutExpired:
                    proc.kill()


if __name__ == "__main__":
    main()
