const { test, describe, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const DeepKickClient = require('../index');

let server;
let client;

describe('DeepKick JS SDK', () => {
  test('connects to mock Go Gateway endpoints with Bearer auth', async () => {
    const seen = [];
    server = http.createServer((req, res) => {
      seen.push({ url: req.url, method: req.method, auth: req.headers.authorization });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      if (req.url === '/health') {
        res.end(JSON.stringify({ status: 'ok' }));
      } else if (req.url.startsWith('/v1/matches?')) {
        res.end(JSON.stringify([{ id: 'm1' }]));
      } else if (req.url === '/v1/match/m1/predict') {
        res.end(JSON.stringify({ match_id: 'm1', win_probability: 0.55 }));
      } else if (req.url === '/v1/player/p10/form') {
        res.end(JSON.stringify({ player_id: 'p10', form_index: 8.2 }));
      } else if (req.url === '/v1/world-cup/standings') {
        res.end(JSON.stringify({ groups: [] }));
      } else if (req.url === '/v1/world-cup/bracket') {
        res.end(JSON.stringify({ rounds: {} }));
      } else {
        res.end(JSON.stringify({ ok: true }));
      }
    });

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;
    client = new DeepKickClient(`http://127.0.0.1:${port}/v1`, { token: 'test-jwt' });

    assert.equal((await client.health()).status, 'ok');
    assert.equal((await client.listMatches(5, 0)).length, 1);
    assert.equal((await client.getPrediction('m1')).win_probability, 0.55);
    assert.equal((await client.getPlayerForm('p10')).form_index, 8.2);
    assert.deepEqual(await client.getWorldCupStandings(), { groups: [] });
    assert.deepEqual(await client.getWorldCupBracket(), { rounds: {} });
    assert.equal(seen[0].auth, 'Bearer test-jwt');
    assert.equal(seen[0].url, '/health');
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
