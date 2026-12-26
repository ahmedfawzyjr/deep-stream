"""
Real BDD step tests validating DeepStream rating, kinematics, and ONNX inference engines.
"""

import os
import sys

import numpy as np
import onnxruntime as ort
import pytest

_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
if _ROOT not in sys.path:
    sys.path.insert(0, _ROOT)

from features.src.core.rating_engine import activity_score, fatigue_score, player_rating, work_rate_score
from features.src.core.speed_distance import compute_track_analytics


@pytest.fixture
def context():
    class Context:
        pass
    return Context()


def test_bdd_match_prediction_high_momentum(context):
    """Evaluates a dominant home team feature vector through the real ONNX model."""
    model_path = os.path.join(_ROOT, "models", "match_predictor_v1.onnx")
    assert os.path.exists(model_path), "ONNX model must exist before running BDD test"

    sess = ort.InferenceSession(model_path, providers=["CPUExecutionProvider"])
    input_name = sess.get_inputs()[0].name

    # Dominant home side: high shots, SoT, possession, xG, form, H2H
    dominant_home = np.array(
        [[18.0, 5.0, 9.0, 1.0, 0.90, 0.72, 0.68, 0.32, 2.8, 0.4, 0.85, 0.25, 2.4, 0.8, 4.0]],
        dtype=np.float32,
    )
    probs = sess.run(None, {input_name: dominant_home})[0][0]
    context.probs = probs

    assert len(probs) == 3
    assert abs(float(np.sum(probs)) - 1.0) < 1e-4
    assert float(probs[2]) > float(probs[0]), f"Expected home_win > away_win, got {probs}"


def test_bdd_player_workload_and_rating():
    samples = [(i, i * 0.25, 15.0) for i in range(51)]
    analytics = compute_track_analytics(track_id=7, role="player", team_id=0, samples=samples, fps=25.0)
    assert analytics.total_distance_m > 10.0

    wr = work_rate_score(0.9, 0.85)
    act = activity_score(0.85, 0.9)
    fat = fatigue_score(0.8, 0.15, act)
    rating = player_rating(0.90, 0.85, act, wr)
    assert 6.0 <= rating <= 10.0
