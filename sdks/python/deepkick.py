from typing import Any, Dict, List, Optional
import requests


class DeepKickClient:
    """DeepKick Python SDK Client supporting Go Gateway (/v1) endpoints."""

    def __init__(
        self,
        base_url: str = "http://localhost:8080/v1",
        token: Optional[str] = None,
        timeout: float = 10.0,
    ):
        self.base_url = base_url.rstrip("/")
        self.root_url = self.base_url[:-3] if self.base_url.endswith("/v1") else self.base_url
        self.token = token
        self.timeout = timeout

    def _headers(self) -> Dict[str, str]:
        headers = {"Accept": "application/json", "Content-Type": "application/json"}
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        return headers

    def health(self) -> Dict[str, Any]:
        resp = requests.get(f"{self.root_url}/health", headers=self._headers(), timeout=self.timeout)
        resp.raise_for_status()
        return resp.json()

    def list_matches(self, limit: int = 10, offset: int = 0) -> List[Dict[str, Any]]:
        resp = requests.get(
            f"{self.base_url}/matches",
            params={"limit": limit, "offset": offset},
            headers=self._headers(),
            timeout=self.timeout,
        )
        resp.raise_for_status()
        return resp.json()

    def get_match(self, match_id: str) -> Dict[str, Any]:
        resp = requests.get(
            f"{self.base_url}/matches/{match_id}",
            headers=self._headers(),
            timeout=self.timeout,
        )
        resp.raise_for_status()
        return resp.json()

    def get_prediction(self, match_id: str) -> Dict[str, Any]:
        resp = requests.get(
            f"{self.base_url}/match/{match_id}/predict",
            headers=self._headers(),
            timeout=self.timeout,
        )
        resp.raise_for_status()
        return resp.json()

    def trigger_prediction(self, match_id: str) -> Dict[str, Any]:
        resp = requests.post(
            f"{self.base_url}/matches/{match_id}/predict",
            headers=self._headers(),
            timeout=self.timeout,
        )
        resp.raise_for_status()
        return resp.json()

    def get_player_form(self, player_id: str) -> Dict[str, Any]:
        resp = requests.get(
            f"{self.base_url}/player/{player_id}/form",
            headers=self._headers(),
            timeout=self.timeout,
        )
        resp.raise_for_status()
        return resp.json()

    def get_world_cup_standings(self) -> Dict[str, Any]:
        resp = requests.get(
            f"{self.base_url}/world-cup/standings",
            headers=self._headers(),
            timeout=self.timeout,
        )
        resp.raise_for_status()
        return resp.json()

    def get_world_cup_bracket(self) -> Dict[str, Any]:
        resp = requests.get(
            f"{self.base_url}/world-cup/bracket",
            headers=self._headers(),
            timeout=self.timeout,
        )
        resp.raise_for_status()
        return resp.json()
