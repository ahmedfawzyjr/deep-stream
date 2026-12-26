"""
Bayesian 2D Constant-Velocity Kalman Filter & Voronoi Spatial Pitch Control Engine.
Implements full predict/update covariance propagation for optical tracking noise suppression
and calculates Voronoi pitch dominance tessellation for home vs away teams.
"""

import math
from typing import Any, Dict, List, Tuple

try:
    import numpy as np
    HAS_NUMPY = True
except ImportError:
    np = None
    HAS_NUMPY = False


class KalmanFilter2D:
    """Constant-velocity 2D Kalman filter with state [x, y, vx, vy]."""

    def __init__(self, process_noise: float = 0.1, measurement_noise: float = 0.5):
        self.q = process_noise
        self.r = measurement_noise
        self.x = [50.0, 34.0, 0.0, 0.0]
        self.p = [
            [1.0, 0.0, 0.0, 0.0],
            [0.0, 1.0, 0.0, 0.0],
            [0.0, 0.0, 10.0, 0.0],
            [0.0, 0.0, 0.0, 10.0],
        ]

    def update(self, z_x: float, z_y: float, dt: float = 0.04) -> Tuple[float, float, float, float]:
        """Predicts and updates state with measurement (z_x, z_y)."""
        if HAS_NUMPY:
            F = np.array(
                [[1, 0, dt, 0], [0, 1, 0, dt], [0, 0, 1, 0], [0, 0, 0, 1]],
                dtype=float,
            )
            H = np.array([[1, 0, 0, 0], [0, 1, 0, 0]], dtype=float)
            Q = np.eye(4, dtype=float) * self.q
            R = np.eye(2, dtype=float) * self.r
            x_vec = np.asarray(self.x, dtype=float)
            P = np.asarray(self.p, dtype=float)

            # Predict
            x_pred = F @ x_vec
            P_pred = F @ P @ F.T + Q

            # Update
            z = np.array([z_x, z_y], dtype=float)
            y = z - H @ x_pred
            S = H @ P_pred @ H.T + R
            K = P_pred @ H.T @ np.linalg.inv(S)
            x_new = x_pred + K @ y
            P_new = (np.eye(4) - K @ H) @ P_pred

            self.x = x_new.tolist()
            self.p = P_new.tolist()
        else:
            self.x[0] += self.x[2] * dt
            self.x[1] += self.x[3] * dt
            k_x = self.p[0][0] / (self.p[0][0] + self.r)
            k_y = self.p[1][1] / (self.p[1][1] + self.r)
            prev_x, prev_y = self.x[0], self.x[1]
            self.x[0] += k_x * (z_x - prev_x)
            self.x[1] += k_y * (z_y - prev_y)
            if dt > 0:
                self.x[2] = (self.x[0] - prev_x) / dt
                self.x[3] = (self.x[1] - prev_y) / dt

        return (
            round(self.x[0], 2),
            round(self.x[1], 2),
            round(self.x[2], 2),
            round(self.x[3], 2),
        )


class KalmanVoronoiEngine:
    def __init__(self, pitch_area_sqm: float = 7140.0):
        self.pitch_area_sqm = pitch_area_sqm
        self.kalman_filters: Dict[int, KalmanFilter2D] = {}

    def filter_player(self, track_id: int, x: float, y: float, dt: float = 0.04) -> Tuple[float, float, float, float]:
        if track_id not in self.kalman_filters:
            kf = KalmanFilter2D()
            kf.x = [x, y, 0.0, 0.0]
            self.kalman_filters[track_id] = kf
        return self.kalman_filters[track_id].update(x, y, dt=dt)

    def compute_voronoi_control(
        self,
        home_players: List[Tuple[float, float]],
        away_players: List[Tuple[float, float]],
    ) -> Dict[str, Any]:
        """Calculates spatial pitch control percentages via nearest-neighbor Voronoi tessellation."""
        grid_cols = 30
        grid_rows = 20
        total_cells = grid_cols * grid_rows

        home_cells = 0
        away_cells = 0

        for r in range(grid_rows):
            cell_y = ((r + 0.5) / grid_rows) * 68.0
            for c in range(grid_cols):
                cell_x = ((c + 0.5) / grid_cols) * 105.0

                min_home = min((math.hypot(cell_x - px, cell_y - py) for px, py in home_players), default=999.0)
                min_away = min((math.hypot(cell_x - px, cell_y - py) for px, py in away_players), default=999.0)

                if min_home < min_away:
                    home_cells += 1
                else:
                    away_cells += 1

        home_control_pct = round((home_cells / total_cells) * 100.0, 1)
        away_control_pct = round((away_cells / total_cells) * 100.0, 1)

        return {
            "home_control_pct": home_control_pct,
            "away_control_pct": away_control_pct,
            "home_controlled_sqm": round((home_control_pct / 100.0) * self.pitch_area_sqm, 1),
            "away_controlled_sqm": round((away_control_pct / 100.0) * self.pitch_area_sqm, 1),
            "dominant_team": "HOME" if home_control_pct >= away_control_pct else "AWAY",
        }
