# ⚡ DeepStream (DeepKick) — Broadcast Football AI, ONNX Inference & 3D Spatial Platform

<div align="center">

![DeepStream Hero Banner](docs/images/deepstream_hero_dashboard.png)

[![API CI](https://github.com/ahmedfawzyjr/deep-stream/actions/workflows/api.yml/badge.svg)](https://github.com/ahmedfawzyjr/deep-stream/actions/workflows/api.yml)
[![Rust Inference CI](https://github.com/ahmedfawzyjr/deep-stream/actions/workflows/ci-rust.yml/badge.svg)](https://github.com/ahmedfawzyjr/deep-stream/actions/workflows/ci-rust.yml)
[![Python CI](https://github.com/ahmedfawzyjr/deep-stream/actions/workflows/ci-python.yml/badge.svg)](https://github.com/ahmedfawzyjr/deep-stream/actions/workflows/ci-python.yml)
[![TypeScript CI](https://github.com/ahmedfawzyjr/deep-stream/actions/workflows/ci-ts.yml/badge.svg)](https://github.com/ahmedfawzyjr/deep-stream/actions/workflows/ci-ts.yml)
[![Flutter CI](https://github.com/ahmedfawzyjr/deep-stream/actions/workflows/ci-flutter.yml/badge.svg)](https://github.com/ahmedfawzyjr/deep-stream/actions/workflows/ci-flutter.yml)

![Go](https://img.shields.io/badge/Go-1.22%2B-00ADD8?logo=go&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![Rust](https://img.shields.io/badge/Rust-1.75%2B-000000?logo=rust&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white)
![Flutter](https://img.shields.io/badge/Flutter-3.x-02569B?logo=flutter&logoColor=white)
![ONNX](https://img.shields.io/badge/ONNX-opset--13-005CED?logo=onnx&logoColor=white)
![Verification](https://img.shields.io/badge/Suites-8%2F8%20Passing%20(63%20Tests)-10E882)
[![License: MIT & PolyForm](https://img.shields.io/badge/License-MIT%20%26%20PolyForm-blue.svg)](LICENSE)

**Polyglot real-time football analytics, portable ONNX inference, 3D stadium spatial telemetry, computer vision pipelines, and a unified Broadcast Telemetry UI/UX across Web, Mobile, and Admin.**

[Broadcast UI/UX](#-unified-broadcast-uiux) • [Architecture](#-polyglot-architecture--port-map) • [ML & ONNX](#-machine-learning--portable-onnx-pipeline) • [Benchmarks](#-live-measured-benchmarks) • [API Catalog](#-api-catalog) • [Quick Start](#-quick-start)

</div>

---

## 🌟 Overview

**DeepStream (DeepKick)** unifies five programming languages (**Python, Go, Rust, TypeScript/Node.js, and Dart/Flutter**) around a single football analytics and live telemetry architecture:

- **Portable ONNX Match Prediction (`models/match_predictor_v1.onnx`):** Distilled opset-13 model trained on 3,000 engineered matches (StatsBomb + Kaggle) and verified identically in both Python `onnxruntime` and Rust `tract-onnx`.
- **Go REST & WebSocket Gateway (`api/`):** Clean-architecture API with `chi`, `pgx/v5`, JWT auth, Prometheus metrics, rate limiting, live WebSocket hub, and `/v1` SDK-compatible endpoints.
- **Rust gRPC Inference Engine (`inference/`):** Tonic gRPC server with vendored `protoc`, `tract-onnx` runtime, `AntiGravityEnsemble` (XGBoost/LSTM/Transformer heads), baseline SHAP attribution, TTL online feature store, and async broadcast telemetry bus.
- **Python CV & Feature Engineering (`features/`, `inference/*.py`):** Real OpenCV HSV grass masking + CIELAB GMM jersey clustering, kinematic speed/distance tracking with outlier rejection, deterministic player ratings, `RapidOCR` jersey recognition, and 2D constant-velocity Kalman filtering + Voronoi pitch control.
- **Flask AI & Analytics API (`api_flask/`):** 40+ CORS-enabled REST endpoints including live `/api/v1/predict`, optional Gemini/OpenAI LLM integration (`GEMINI_API_KEY` / `OPENAI_API_KEY`), live hardware/ONNX benchmark probes, and OpenCV RTSP stream probing.
- **Express Telemetry Proxy (`api_node/`):** Optional real Redis Pub/Sub (`REDIS_URL`) with clean in-memory fallback, SSE live stream (`/api/telemetry/stream`), and Prometheus `/metrics`.
- **Django Squad Admin (`admin_django/`):** ORM console supporting PostgreSQL (`DATABASE_URL`) or SQLite, migrations, `/health`, and CORS-enabled JSON endpoints.
- **Unified SDKs (`sdks/`):** Official Python, JavaScript, and Flutter clients aligned with the `/v1` Go gateway.

---

## 🎨 Unified Broadcast UI/UX

All three user-facing applications share a cohesive **Broadcast Telemetry Design System** — Obsidian Canvas (`#060911`), Elevated Slate (`#0D1320`), Pitch Emerald (`#10E882`), Telemetry Cyan (`#38BDF8`), Championship Amber (`#F59E0B`), Tactical Violet (`#A78BFA`), Live Crimson (`#F43F5E`), and tabular `JetBrains Mono` readouts.

### 1. Next.js 14 Web Platform (`web/`)
- **Collapsible Navigation Rail & Sticky Topbar:** Persistent `256px` / `76px` sidebar on desktop with a responsive mobile drawer, live status indicator, and ambient sound toggle.
- **`Ctrl+K` / `⌘K` Command Palette (`CommandPalette.tsx`):** Instant keyboard navigation across all 6 workspaces, sub-views, and quick actions.
- **Slide-Over AI Co-Pilot Drawer (`DeepAssistant.js`):** Floating obsidian glass chat drawer with quick-prompt chips connected to Flask `/api/v1/chatbot`.
- **48/48 Modules Unified with Segmented Sub-Views:**
  1. **Stadium & Live:** Live ESPN match strip, broadcast scoreboard HUD with 3-way probability ribbon, procedural 3D stadium + seat picker, 3D tactical pitch, momentum chart, Bayesian calibration, SHAP radar, model comparison, betting simulator, live commentary, gameplay, passing network.
  2. **AI Vision Studio:** YOLO26 pose & ball studio, next-gen stadium studio, live possession dashboard, GMM jersey cluster viewer, player breakdown, speed/distance, heatmaps, tactical profile, automated match report.
  3. **Tactics & Scouting:** Scenario simulator, vector cosine player scout, opponent scouting, featured player radar modal, AlphaZero pass recommender, passing sonar, Kalman Voronoi map, player stocks, predictive fantasy.
  4. **Medical & 3D/XR:** Fatigue & injury predictor, biomechanical joint stress, 3D tactical board, WebAR tabletop view, Vision Pro spatial mode, stadium digital twin.
  5. **Ops & Telemetry:** **Live parallel microservice health probes** (`:8080`, `:5001`, `:4000`, `:8000`), gRPC inspector, AI co-manager, referee scorecard, youth academy, IoT smart ball, VAR verdict audio.
  6. **World Cup Bracket:** Interactive knockout bracket & Monte Carlo runner.

### 2. Flutter Mobile App (`mobile/`)
- Material 3 dark Broadcast theme (`app_theme.dart`) with **5 full screens** (`Live`, `Forecast`, `World Cup`, `AR Pitch`, `Alerts` with dynamic unread counter badge).
- Gradient live scoreboard with xG pill, smooth cubic Bezier dual-tone momentum curve, 3-segment proportional forecast bar, and a `CustomPainter` vector football pitch with mowed stripes and glowing formation nodes (`4-3-3`, `4-2-3-1`, `3-5-2`).

### 3. Django Squad Admin Console (`admin_django/`)
- Custom Broadcast ORM console (`dashboard.html`) with sticky topbar, endpoint pills (`/health`, `/api/teams/`, `/api/players/`, `/api/rules/`, `/admin/`), KPI strip, instant client-side team search, visual rating & tactical rule meters, and squad roster chips.

---

## 🖼️ Visual Showcase

### Real-Time Analytics Dashboard
![DeepStream Hero Dashboard](docs/images/deepstream_hero_dashboard.png)

### StadiView 3D Stadium & Seat Telemetry
![StadiView 3D Stadium](docs/images/stadiview_3d_stadium.png)

### AI Player Scouting & VAR 3D Offside
| AI Scouting Radar | VAR 3D Offside Line |
| :---: | :---: |
| ![AI Scouting Radar](docs/images/ai_scouting_radar.png) | ![VAR 3D Offside](docs/images/var_3d_offside.png) |

### Computer Vision Pipeline Figures
| Figure | Description |
| :--- | :--- |
| ![Final Composite](docs/images/12_final_composite.png) | **12-Stage Composite Output** — bounding boxes, persistent IDs, minimap, team colors, and speed stats |
| ![Homography Calibration](docs/images/05_pitch_keypoints_homography.png) | **Planar Pitch Homography** — mapping camera pixels `(u, v)` to real pitch meters (`105m × 68m`) |
| ![Tactical Minimap](docs/images/04_minimap_tactical.png) | **Tactical Minimap Projection** — top-down spatial positioning & centroids |
| ![Team Heatmap](docs/images/07_heatmap_team0.png) | **Gaussian Movement Heatmap** — smoothed spatial density grid |
| ![Speed & Distance](docs/images/11_speed_distance_bar.png) | **Speed & Distance Analysis** — meters covered and sprint peaks per player |
| ![Detection Stats](docs/images/00_detection_model_stats.png) | **Detection Metrics** — training evaluation & confusion matrix |

---

## 🧠 Machine Learning & Portable ONNX Pipeline

Trained chronologically (time-series split) on **3,000 matches** (2,400 train / 600 test) from StatsBomb & Kaggle (`ml/data/processed/features.parquet`) across 15 engineered match features:

| Artifact | Accuracy | Log Loss | Brier Score | Notes |
| :--- | :---: | :---: | :---: | :--- |
| **XGBoost** (`ml/train.py`, Optuna) | **97.83%** | `0.0594` | `0.0289` | CV log-loss `0.1128` |
| **ONNX v1** (`models/match_predictor_v1.onnx`) | **97.50%** | `0.0724` | `0.0380` | `opset-13`, `max_diff = 0.000000`, bundled in repo (3.1 KB) |

Re-run training, export, and evaluation:

```bash
python ml/train.py --trials 10
python ml/export_onnx.py
python ml/evaluate.py
```

---

## ⚡ Live-Measured Benchmarks

All numbers below are **genuinely measured** via `python scripts/benchmark_profiler.py` (no simulated sleeps or hardcoded latencies):

```text
[BENCHMARK] ONNX Runtime CPU Inference (15 features) (n=300):
   -> p50: 0.026ms | p90: 0.049ms | p99: 0.060ms | avg: 0.030ms | 33,873 ops/s [PASSED (<5ms)]
[BENCHMARK] Flask GET /health (n=100):
   -> p50: 0.740ms | p90: 1.057ms | p99: 1.980ms | avg: 0.828ms | 1,208 ops/s  [PASSED (<20ms)]
[BENCHMARK] Flask POST /api/v1/predict (ONNX) (n=100):
   -> p50: 1.078ms | p90: 1.622ms | p99: 2.970ms | avg: 1.204ms | 831 ops/s    [PASSED (<20ms)]
```

---

## 🏗️ Polyglot Architecture & Port Map

```mermaid
graph LR
    WEB["Next.js 14 Web<br/>:3000"] -->|REST / WS| GO["Go API Gateway<br/>:8080"]
    WEB -->|REST + CORS| FLASK["Flask AI & ONNX<br/>:5001"]
    WEB -->|Health / SSE| NODE["Express Telemetry<br/>:4000"]
    WEB -->|Health| DJANGO["Django Squad Admin<br/>:8000"]
    MOB["Flutter Mobile"] -->|REST / WS| GO
    GO -->|gRPC| RUST["Rust tract-onnx<br/>:50051 / :2112"]
    GO -->|SQL| PG["PostgreSQL 16<br/>:5432"]
    DJANGO -->|ORM| PG
    NODE -->|PubSub| REDIS["Redis 7<br/>:6379"]
    PROM["Prometheus<br/>:9090"] --> GO
    PROM --> RUST
    GRAF["Grafana<br/>:3001"] --> PROM
```

| Service | Directory | Port | Stack |
| :--- | :--- | :---: | :--- |
| **Web Dashboard** | `web/` | `:3000` | Next.js 14, React 18, Three.js, D3, Framer Motion |
| **Grafana** | `infrastructure/grafana/` | `:3001` | Grafana dashboards (avoids Next.js `:3000` conflict) |
| **Express Telemetry** | `api_node/` | `:4000` | Node.js, Express, optional Redis, SSE, Prometheus |
| **Flask AI & ONNX** | `api_flask/` | `:5001` | Python 3.12, Flask, `flask-cors`, ONNX Runtime, OpenCV |
| **PostgreSQL** | `docker-compose.yml` | `:5432` | PostgreSQL 16 |
| **Redis** | `docker-compose.yml` | `:6379` | Redis 7 |
| **Django Squad Admin** | `admin_django/` | `:8000` | Django ORM (PostgreSQL / SQLite) |
| **Go API Gateway** | `api/` | `:8080` | Go, Chi, `pgx/v5`, WebSockets, JWT, Prometheus |
| **Prometheus** | `infrastructure/prometheus/` | `:9090` | Metrics collection |
| **Rust Inference** | `inference/` | `:50051` / `:2112` | Rust, Tonic gRPC, `tract-onnx`, Prometheus |

---

## 📡 API Catalog

Full OpenAPI specification: [`docs/api/openapi.yaml`](docs/api/openapi.yaml).

### Go API Gateway (`:8080`)
- `GET /health` · `GET /metrics`
- `GET /v1/matches` · `GET /v1/matches/{id}` · `GET /v1/ws/matches/{id}/live`
- `POST /v1/matches/{id}/predict` *(JWT protected)*
- `GET /v1/match/{id}/predict` · `GET /v1/player/{id}/form` · `GET /v1/world-cup/standings` · `GET /v1/world-cup/bracket`

### Flask AI & ONNX API (`:5001`)
- `GET /health` *(reports live `onnx_model_loaded`, `opencv_available`, `llm_mode`, `gpu_available`, `routes_count`)*
- `POST /api/v1/predict` *(live ONNX Runtime prediction on 15 features)*
- `POST /api/v1/tactical-breakdown` · `POST /api/v1/chatbot` · `POST /api/v1/scouting/similar` · `POST /api/v1/tactics/scenario-simulate`
- `POST /api/v1/football-analytics/*` *(speed-distance, player-performance, possession, tactical, heatmap, match-report)*
- `POST /api/v1/possession-analytics/*` *(summary, trend, clustering, player-breakdown, export-csv)*
- `GET/POST /api/v1/yolo26/*` · `GET/POST /api/v1/rtsp/*` · `GET/POST /api/v1/commentary/*` · `GET/POST /api/v1/tensorrt/*` · `GET/POST /api/v1/multicam/*`

### Express Telemetry (`:4000`) & Django Admin (`:8000`)
- Express: `GET /health` · `GET /metrics` · `GET /api/telemetry/live` · `POST /api/telemetry/ingest` · `GET /api/telemetry/stream` (SSE)
- Django: `GET /` (console) · `GET /health` · `GET /api/teams/` · `GET /api/players/` · `GET /api/rules/` · `GET /admin/`

> **Runtime Note:** Set `GEMINI_API_KEY` or `OPENAI_API_KEY` for live LLM responses in Flask `genai_service.py`, and `REDIS_URL` for external Redis in `api_node/`. Without external keys or cameras, analytical/tactical fallbacks remain available cleanly.

---

## ✅ Verification Suites (8/8 Passing — 63 Tests)

```bash
python scripts/run_all_services.py
```

| Suite | Language | Result |
| :--- | :--- | :---: |
| Pytest (`api_flask/tests` + `features/tests` + `tests/bdd` + `sdks/python`) | Python 3.12 | **38/38 passed** |
| Django Squad Admin (`manage.py test squad_admin`) | Python / Django | **4/4 passed** |
| Express Telemetry (`node --test` in `api_node/`) | Node.js | **4/4 passed** |
| JavaScript SDK (`node --test` in `sdks/javascript/`) | Node.js | **1/1 passed** |
| Go API (`go vet ./... && go test ./...` in `api/`) | Go | **9/9 passed** *(1 Docker test skipped locally)* |
| Rust Inference (`cargo test` in `inference/`, live `tract-onnx`) | Rust | **4/4 passed** |
| Next.js Web (`tsc --noEmit` & `next build` in `web/`) | TypeScript 5 | **PASSED (0 errors)** |
| Flutter Mobile (`flutter analyze` & `flutter test` in `mobile/`) | Dart / Flutter | **3/3 passed** |

Live HTTP end-to-end smoke check (starts Flask + Express, checks CORS, ONNX `/api/v1/predict`, and telemetry ingest/cache):

```bash
python scripts/smoke_test_http.py
```

---

## 🚀 Quick Start

### 1. Docker Compose (Full Stack)
```bash
docker-compose up --build
```
- Web Dashboard: http://localhost:3000
- Grafana: http://localhost:3001
- Go Gateway: http://localhost:8080/health
- Flask AI & ONNX: http://localhost:5001/health
- Express Telemetry: http://localhost:4000/health
- Django Admin: http://localhost:8000

### 2. Local Web Dashboard Development
```bash
cd web
npm install
npm run dev
```
Configure backend URLs via `NEXT_PUBLIC_FLASK_API_URL`, `NEXT_PUBLIC_GO_API_URL`, `NEXT_PUBLIC_NODE_API_URL`, and `NEXT_PUBLIC_DJANGO_API_URL` (defaults point to localhost).

### 3. Local Flask AI API
```bash
python -m pip install -r api_flask/requirements.txt
python api_flask/app.py
```

---

## 📜 License

PolyForm Noncommercial License 1.0.0 & MIT License — see [LICENSE](LICENSE).
