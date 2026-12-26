"""
GenAI & Prompt Engineering Service for Football Tactical Analysis.
Supports real Gemini (`GEMINI_API_KEY`) and OpenAI (`OPENAI_API_KEY`) REST calls
via `requests`, with deterministic metric-driven local reasoning when no API key is configured.
"""

import os
from typing import Optional

import requests


class GenAIService:
    def __init__(self):
        self.gemini_key = os.getenv("GEMINI_API_KEY")
        self.openai_key = os.getenv("OPENAI_API_KEY")
        self.api_key = self.gemini_key or self.openai_key
        if self.gemini_key:
            self.provider = "gemini"
            self.mode = "live"
        elif self.openai_key:
            self.provider = "openai"
            self.mode = "live"
        else:
            self.provider = "local_tactical_engine"
            self.mode = "local"

    def _call_llm(self, prompt: str, timeout: int = 12) -> Optional[str]:
        if self.gemini_key:
            try:
                url = (
                    "https://generativelanguage.googleapis.com/v1beta/models/"
                    f"gemini-1.5-flash:generateContent?key={self.gemini_key}"
                )
                resp = requests.post(
                    url,
                    json={"contents": [{"parts": [{"text": prompt}]}]},
                    timeout=timeout,
                )
                resp.raise_for_status()
                data = resp.json()
                candidates = data.get("candidates") or []
                if candidates:
                    return candidates[0]["content"]["parts"][0]["text"].strip()
            except Exception:
                return None

        if self.openai_key:
            try:
                resp = requests.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {self.openai_key}"},
                    json={
                        "model": os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
                        "messages": [
                            {"role": "system", "content": "You are a concise football tactical analyst."},
                            {"role": "user", "content": prompt},
                        ],
                        "max_tokens": 220,
                    },
                    timeout=timeout,
                )
                resp.raise_for_status()
                data = resp.json()
                return data["choices"][0]["message"]["content"].strip()
            except Exception:
                return None

        return None

    def generate_tactical_analysis(self, home_team: str, away_team: str, win_prob: float) -> str:
        """Applies prompt engineering structure to generate tactical analysis."""
        prob = max(0.0, min(1.0, float(win_prob)))
        prompt = (
            f"Act as a professional football tactical analyst. Analyze the match between "
            f"{home_team} and {away_team}. Model win probability for {home_team} is "
            f"{prob * 100:.1f}%. Explain key pressing triggers and spatial vulnerabilities in 2-3 sentences."
        )

        llm_reply = self._call_llm(prompt)
        if llm_reply:
            return llm_reply

        if prob >= 0.60:
            stance = "sustained high-block pressing and half-space overloads"
            risk = f"leaving recovery space behind the fullbacks for {away_team}'s transitions"
        elif prob <= 0.40:
            stance = "a compact mid-block exploiting direct vertical transitions"
            risk = f"ceding central possession control to {away_team} between lines"
        else:
            stance = "balanced territorial control with targeted pressing traps on the touchline"
            risk = "set-piece turnovers during evenly contested momentum swings"

        return (
            f"{home_team} holds a {prob * 100:.1f}% modeled win probability against {away_team}. "
            f"Tactical focus favors {stance}, while managing the risk of {risk}."
        )

    def process_chat_prompt(self, prompt: str) -> str:
        """Processes real-time chatbot queries from DeepAssistant."""
        llm_reply = self._call_llm(f"DeepStream football platform assistant query: {prompt}")
        if llm_reply:
            return llm_reply

        clean_prompt = prompt.lower()
        if "stadium" in clean_prompt or "seat" in clean_prompt:
            return "StadiView 3D Stadium uses Three.js instanced rendering and sub-pixel picking to inspect seating sightlines across the arena."
        if "model" in clean_prompt or "predict" in clean_prompt or "onnx" in clean_prompt:
            return "Match outcome inference runs a 15-feature calibrated ONNX model served by both Rust tract-onnx (gRPC :50051) and Flask (/api/v1/predict)."
        if "scout" in clean_prompt or "similar" in clean_prompt:
            return "DeepAssistant Scouting computes normalized cosine similarity across attacking, progression, and pressing player vectors."
        if "possession" in clean_prompt or "gmm" in clean_prompt:
            return "Possession analytics segments torso jersey crops using OpenCV HSV grass masking and Gaussian Mixture Models in CIELAB space."
        return f"DeepAssistant analyzed '{prompt}'. Query topics like stadium, model/onnx, scouting, or possession for specific telemetry guidance."

    def generate_opponent_scouting_report(self, team_name: str) -> str:
        """Generates structured scouting report for an opponent team."""
        llm_reply = self._call_llm(
            f"Write a concise 2-sentence tactical scouting report highlighting strengths and weaknesses of {team_name}."
        )
        if llm_reply:
            return llm_reply

        return (
            f"Opponent Report ({team_name}): High-tempo transition profile. "
            f"Primary vulnerability lies in the weak-side half-space after diagonal switches behind the defensive line."
        )

    def generate_voice_tactical_commentary(self, home_team: str, away_team: str, minute: int) -> str:
        """Generates concise speech-optimized commentary for audio TTS synthesis."""
        llm_reply = self._call_llm(
            f"Write one exciting 18-word live football commentary line for {home_team} vs {away_team} at minute {minute}."
        )
        if llm_reply:
            return llm_reply

        phase = "opening spell" if minute < 25 else "mid-match tactical battle" if minute < 70 else "closing stage"
        return (
            f"Minute {minute}: {home_team} pushing forward against {away_team} in the {phase}, "
            f"probing the right half-space for a decisive breakthrough."
        )
