"""
Computer Vision & Automated Object Tracking Engine (OpenCV + Homography Pitch Calibration).
Processes input match video frames, tracks players and ball bounding boxes,
and maps pixel coordinates (u, v) to 2D pitch telemetry meters (x, y) for Go WebSocket streaming.
"""

from typing import Any, Dict, List, Optional, Tuple

try:
    import cv2
    import numpy as np
    HAS_CV2 = True
except ImportError:
    cv2 = None
    np = None
    HAS_CV2 = False


class CVPlayerTracker:
    def __init__(self, pitch_length: float = 105.0, pitch_width: float = 68.0):
        self.pitch_length = pitch_length
        self.pitch_width = pitch_width
        self.H_matrix = [
            [0.0547, -0.0012, -12.4],
            [0.0008, 0.0628, -8.1],
            [0.00001, 0.00003, 1.0],
        ]

    def fit_homography(
        self,
        src_pixels: List[Tuple[float, float]],
        dst_meters: List[Tuple[float, float]],
    ) -> bool:
        """Fits a real planar homography matrix from >=4 pixel/meter point pairs via OpenCV."""
        if not HAS_CV2 or len(src_pixels) < 4 or len(dst_meters) < 4:
            return False
        src = np.asarray(src_pixels, dtype=np.float32)
        dst = np.asarray(dst_meters, dtype=np.float32)
        H, _ = cv2.findHomography(src, dst, cv2.RANSAC, 3.0)
        if H is None:
            return False
        self.H_matrix = H.tolist()
        return True

    def pixel_to_pitch_coords(self, u: float, v: float) -> Tuple[float, float]:
        """Transforms image pixel coordinates (u, v) to pitch coordinates (x, y) in meters."""
        denom = self.H_matrix[2][0] * u + self.H_matrix[2][1] * v + self.H_matrix[2][2]
        if abs(denom) < 1e-6:
            denom = 1.0

        x = (self.H_matrix[0][0] * u + self.H_matrix[0][1] * v + self.H_matrix[0][2]) / denom
        y = (self.H_matrix[1][0] * u + self.H_matrix[1][1] * v + self.H_matrix[1][2]) / denom

        x_clamped = max(0.0, min(self.pitch_length, float(x)))
        y_clamped = max(0.0, min(self.pitch_width, float(y)))
        return round(x_clamped, 2), round(y_clamped, 2)

    def detect_players_in_frame(self, frame_bgr: Any, min_area: int = 200) -> List[Dict[str, Any]]:
        """Detects moving/non-grass foreground blobs in an OpenCV BGR pitch frame."""
        if not HAS_CV2 or frame_bgr is None:
            return []
        hsv = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2HSV)
        grass_mask = cv2.inRange(hsv, np.array([30, 35, 35]), np.array([85, 255, 255]))
        fg_mask = cv2.bitwise_not(grass_mask)
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
        fg_mask = cv2.morphologyEx(fg_mask, cv2.MORPH_OPEN, kernel)
        contours, _ = cv2.findContours(fg_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        detections: List[Dict[str, Any]] = []
        track_id = 1
        for cnt in contours:
            area = cv2.contourArea(cnt)
            if area < min_area:
                continue
            x, y, w, h = cv2.boundingRect(cnt)
            detections.append(
                {
                    "id": track_id,
                    "class": "ball" if area < 500 else "player",
                    "team": "home" if x < frame_bgr.shape[1] // 2 else "away",
                    "bbox": [int(x), int(y), int(w), int(h)],
                }
            )
            track_id += 1
        return detections

    def process_frame_detections(
        self, frame_idx: int, detections: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        """Converts frame bounding-box detections into structured pitch telemetry."""
        home_players = []
        away_players = []
        ball_pos = None

        for det in detections:
            cls = det.get("class", "player")
            bbox = det.get("bbox", [0, 0, 10, 10])
            u_foot = bbox[0] + bbox[2] / 2.0
            v_foot = bbox[1] + bbox[3]

            pitch_x, pitch_y = self.pixel_to_pitch_coords(u_foot, v_foot)

            if cls == "ball":
                ball_pos = {"x": pitch_x, "y": pitch_y, "z": 0.2}
            elif cls == "player":
                player_obj = {
                    "track_id": det.get("id"),
                    "number": det.get("number", 0),
                    "pitch_x": pitch_x,
                    "pitch_y": pitch_y,
                    "speed_mps": round(det.get("speed", 3.2), 2),
                }
                if det.get("team") == "home":
                    home_players.append(player_obj)
                else:
                    away_players.append(player_obj)

        if not ball_pos:
            ball_pos = {"x": 52.5, "y": 34.0, "z": 0.0}

        return {
            "frame": frame_idx,
            "timestamp_ms": frame_idx * 40,
            "opencv_enabled": HAS_CV2,
            "telemetry": {
                "ball": ball_pos,
                "home_team": home_players,
                "away_team": away_players,
            },
        }

    def simulate_video_stream(self, total_frames: int = 10) -> List[Dict[str, Any]]:
        """Generates deterministic detection stream for testing."""
        stream = []
        for f in range(total_frames):
            detections = [
                {"id": 10, "class": "player", "team": "home", "number": 10, "bbox": [900 + f * 5, 500, 30, 70]},
                {"id": 7, "class": "player", "team": "home", "number": 7, "bbox": [700 + f * 2, 400, 30, 70]},
                {"id": 9, "class": "player", "team": "away", "number": 9, "bbox": [1100 - f * 4, 520, 30, 70]},
                {"id": 0, "class": "ball", "bbox": [920 + f * 6, 530, 10, 10]},
            ]
            stream.append(self.process_frame_detections(f, detections))
        return stream
