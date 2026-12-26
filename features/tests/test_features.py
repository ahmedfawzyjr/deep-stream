"""Unit tests for core football analytics algorithms in features/."""

import os
import sys

import cv2
import numpy as np

_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
if _ROOT not in sys.path:
    sys.path.insert(0, _ROOT)

from features.src.core.gmm_team_clusterer import TeamClusterer
from features.src.core.possession_detector import BBox
from features.src.core.rating_engine import (
    activity_score,
    fatigue_score,
    player_rating,
    work_rate_score,
)
from features.src.core.speed_distance import compute_track_analytics, moving_average
from features.src.advanced.xg_model import calculate_shot_xg


def test_moving_average_and_track_analytics():
    smoothed = moving_average([1.0, 2.0, 3.0, 4.0], window=3)
    assert len(smoothed) == 4
    assert abs(smoothed[1] - 2.0) < 1e-6

    # Player moves 5m in 1 second (25 frames at 25fps) -> ~18 km/h
    samples = [(i, i * 0.2, 10.0) for i in range(26)]
    res = compute_track_analytics(
        track_id=10,
        role="player",
        team_id=0,
        samples=samples,
        fps=25.0,
    )
    assert res.total_distance_m > 4.5
    assert res.max_speed_kmh > 10.0


def test_rating_engine_deterministic_bounds():
    wr = work_rate_score(0.85, 0.90)
    act = activity_score(0.80, 0.85)
    fat = fatigue_score(0.75, 0.20, act)
    rating = player_rating(0.85, 0.80, act, wr)
    assert 0.0 <= wr <= 1.0
    assert 0.0 <= act <= 1.0
    assert 0.0 <= fat <= 1.0
    assert 0.0 <= rating <= 10.0


def test_gmm_team_clusterer_on_synthetic_opencv_frame():
    # Green pitch (HSV green) with 2 red players and 2 blue players
    frame = np.full((300, 400, 3), (34, 139, 34), dtype=np.uint8)
    # Team 0: Blue jerseys (BGR)
    cv2.rectangle(frame, (20, 40), (60, 140), (220, 30, 30), -1)
    cv2.rectangle(frame, (80, 40), (120, 140), (210, 40, 20), -1)
    # Team 1: Red jerseys (BGR)
    cv2.rectangle(frame, (220, 40), (260, 140), (20, 30, 220), -1)
    cv2.rectangle(frame, (280, 40), (320, 140), (30, 20, 210), -1)

    boxes = [
        BBox(20, 40, 60, 140),
        BBox(80, 40, 120, 140),
        BBox(220, 40, 260, 140),
        BBox(280, 40, 320, 140),
    ]
    clusterer = TeamClusterer(n_teams=2)
    if hasattr(clusterer, "fit"):
        clusterer.fit(frame, boxes)
        assert clusterer.is_fitted is True
    else:
        crop = clusterer.crop_torso(frame, boxes[0])
        assert crop.size > 0
        masked = clusterer.mask_grass(crop)
        assert len(masked) > 0


def test_xg_model_outputs_probability():
    val = calculate_shot_xg(distance=10.0, angle_degrees=35.0, body_part="strong_foot", play_type="open_play")
    assert 0.0 <= val <= 1.0
    penalty = calculate_shot_xg(distance=11.0, angle_degrees=40.0, body_part="strong_foot", play_type="penalty")
    assert penalty == 0.79
