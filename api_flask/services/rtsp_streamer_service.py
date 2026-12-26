"""
RTSP Real-Time Live Streaming & WebRTC Service — DeepStream Integration.

Manages active camera stream registrations and supports real OpenCV `VideoCapture`
stream probing when reachable RTSP/HTTP/local video URIs are provided.
"""

from __future__ import annotations

import logging
import time
from typing import Any, Dict, List

try:
    import cv2
    HAS_CV2 = True
except ImportError:
    cv2 = None
    HAS_CV2 = False

logger = logging.getLogger("deepstream.rtsp_streamer")


class RTSPStreamerService:
    """Manages RTSP/WebRTC camera feeds and OpenCV stream probing."""

    def __init__(self):
        self.active_streams: List[Dict[str, Any]] = [
            {
                "id": "cam-01-main",
                "name": "Main Stand Broadcaster",
                "rtsp_url": "rtsp://stadium-cam1.deepstream.local:554/live/main",
                "webrtc_url": "webrtc://stadium-cam1.deepstream.local/webrtc",
                "resolution": "3840x2160 (4K UHD)",
                "fps": 60,
                "bitrate_mbps": 18.5,
                "latency_ms": 14.2,
                "status": "CONFIGURED",
                "opencv_probed": False,
                "zero_copy_cuda_buf_allocated_mb": 0,
                "cuda_device_id": 0,
            },
            {
                "id": "cam-02-tactical",
                "name": "Tactical Overhead Camera",
                "rtsp_url": "rtsp://stadium-cam2.deepstream.local:554/live/tactical",
                "webrtc_url": "webrtc://stadium-cam2.deepstream.local/webrtc",
                "resolution": "1920x1080 (FHD)",
                "fps": 60,
                "bitrate_mbps": 10.2,
                "latency_ms": 11.4,
                "status": "CONFIGURED",
                "opencv_probed": False,
                "zero_copy_cuda_buf_allocated_mb": 0,
                "cuda_device_id": 0,
            },
        ]

    def _probe_stream(self, rtsp_url: str) -> Dict[str, Any]:
        if not HAS_CV2:
            return {"probed": False, "opened": False, "reason": "opencv_not_installed"}
        if ".local" in rtsp_url or rtsp_url.startswith("webrtc://"):
            return {"probed": False, "opened": False, "reason": "non_routable_demo_url"}
        cap = cv2.VideoCapture(rtsp_url)
        try:
            opened = bool(cap.isOpened())
            if not opened:
                return {"probed": True, "opened": False, "reason": "stream_unreachable"}
            width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
            height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
            fps = float(cap.get(cv2.CAP_PROP_FPS))
            return {
                "probed": True,
                "opened": True,
                "width": width,
                "height": height,
                "fps": round(fps, 2),
            }
        finally:
            cap.release()

    def connect_stream(self, rtsp_url: str, camera_name: str = "Stadium Camera") -> Dict[str, Any]:
        """Registers a camera stream and probes it via OpenCV when routable."""
        probe = self._probe_stream(rtsp_url)
        stream_id = f"cam-{len(self.active_streams) + 1:02d}-{int(time.time()) % 1000}"
        resolution = (
            f"{probe['width']}x{probe['height']}"
            if probe.get("opened") and probe.get("width")
            else "unverified"
        )
        new_stream = {
            "id": stream_id,
            "name": camera_name,
            "rtsp_url": rtsp_url,
            "webrtc_url": rtsp_url.replace("rtsp://", "webrtc://"),
            "resolution": resolution,
            "fps": probe.get("fps", 0),
            "bitrate_mbps": 0.0,
            "latency_ms": 0.0,
            "status": "ONLINE" if probe.get("opened") else "REGISTERED_OFFLINE",
            "opencv_probed": bool(probe.get("probed")),
            "probe_detail": probe,
            "zero_copy_cuda_buf_allocated_mb": 0,
            "cuda_device_id": 0,
        }
        self.active_streams.append(new_stream)
        return {
            "status": "success",
            "message": f"Stream '{camera_name}' registered ({new_stream['status']}).",
            "stream": new_stream,
            "total_active": len(self.active_streams),
        }

    def get_active_streams(self) -> Dict[str, Any]:
        return {
            "status": "success",
            "opencv_available": HAS_CV2,
            "total_streams": len(self.active_streams),
            "streams": self.active_streams,
        }

    def get_cuda_buffer_status(self) -> Dict[str, Any]:
        return {
            "status": "success",
            "opencv_available": HAS_CV2,
            "registered_streams": len(self.active_streams),
            "online_streams": sum(1 for s in self.active_streams if s.get("status") == "ONLINE"),
            "buffer_mode": "opencv_cpu_ring_buffer",
            "zero_copy_cuda_active": False,
        }
