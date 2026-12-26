import os
import sys
from unittest.mock import MagicMock, patch

_DIR = os.path.dirname(__file__)
if _DIR not in sys.path:
    sys.path.insert(0, _DIR)

from deepkick import DeepKickClient


def _mock_response(payload):
    resp = MagicMock()
    resp.json.return_value = payload
    resp.raise_for_status.return_value = None
    return resp


def test_python_sdk_urls_and_headers():
    client = DeepKickClient(base_url="http://api.local:8080/v1/", token="jwt-123")
    assert client.root_url == "http://api.local:8080"
    assert client._headers()["Authorization"] == "Bearer jwt-123"

    with patch("deepkick.requests.get", return_value=_mock_response({"status": "ok"})) as m_get:
        assert client.health() == {"status": "ok"}
        m_get.assert_called_once()
        assert m_get.call_args[0][0] == "http://api.local:8080/health"

    with patch("deepkick.requests.get", return_value=_mock_response({"match_id": "m1", "win_probability": 0.6})) as m_get:
        data = client.get_prediction("m1")
        assert data["win_probability"] == 0.6
        assert m_get.call_args[0][0] == "http://api.local:8080/v1/match/m1/predict"

    with patch("deepkick.requests.post", return_value=_mock_response({"match_id": "m1"})) as m_post:
        assert client.trigger_prediction("m1")["match_id"] == "m1"
        assert m_post.call_args[0][0] == "http://api.local:8080/v1/matches/m1/predict"
