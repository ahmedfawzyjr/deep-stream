/**
 * DeepKick JavaScript/Node SDK Client
 */
class DeepKickClient {
  constructor(baseURL = 'http://localhost:8080/v1', options = {}) {
    this.baseURL = baseURL.replace(/\/+$/, '');
    this.rootURL = this.baseURL.endsWith('/v1') ? this.baseURL.slice(0, -3) : this.baseURL;
    this.token = options.token || null;
    this.timeoutMs = options.timeoutMs || 10000;
  }

  _headers() {
    const headers = { Accept: 'application/json', 'Content-Type': 'application/json' };
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }
    return headers;
  }

  async _request(url, init = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await fetch(url, {
        ...init,
        headers: { ...this._headers(), ...(init.headers || {}) },
        signal: controller.signal
      });
      if (!response.ok) {
        throw new Error(`DeepKick SDK request failed (${response.status}): ${response.statusText}`);
      }
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  health() {
    return this._request(`${this.rootURL}/health`);
  }

  listMatches(limit = 10, offset = 0) {
    return this._request(`${this.baseURL}/matches?limit=${limit}&offset=${offset}`);
  }

  getMatch(matchId) {
    return this._request(`${this.baseURL}/matches/${encodeURIComponent(matchId)}`);
  }

  getPrediction(matchId) {
    return this._request(`${this.baseURL}/match/${encodeURIComponent(matchId)}/predict`);
  }

  triggerPrediction(matchId) {
    return this._request(`${this.baseURL}/matches/${encodeURIComponent(matchId)}/predict`, {
      method: 'POST'
    });
  }

  getPlayerForm(playerId) {
    return this._request(`${this.baseURL}/player/${encodeURIComponent(playerId)}/form`);
  }

  getWorldCupStandings() {
    return this._request(`${this.baseURL}/world-cup/standings`);
  }

  getWorldCupBracket() {
    return this._request(`${this.baseURL}/world-cup/bracket`);
  }
}

module.exports = DeepKickClient;
