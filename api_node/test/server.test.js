const { test, describe, after } = require('node:test');
const assert = require('node:assert/strict');
const { app, eventBus } = require('../server');

let server;
let baseUrl;

describe('api_node Express Telemetry Gateway', () => {
  test('starts ephemeral server', async () => {
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });
    assert.ok(baseUrl.startsWith('http://127.0.0.1:'));
  });

  test('GET /health reports honest metrics and memory backend', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'healthy');
    assert.equal(data.cache_backend, 'memory');
    assert.equal(typeof data.memory_used_mb, 'number');
  });

  test('POST /api/telemetry/ingest updates live cache and event counter', async () => {
    const postRes = await fetch(`${baseUrl}/api/telemetry/ingest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ match_id: 'test-m1', ball: [10, 20, 0] })
    });
    assert.equal(postRes.status, 201);
    const postData = await postRes.json();
    assert.equal(postData.status, 'ingested');
    assert.ok(postData.total_events_processed >= 1);

    const liveRes = await fetch(`${baseUrl}/api/telemetry/live`);
    assert.equal(liveRes.status, 200);
    const liveData = await liveRes.json();
    assert.equal(liveData.match_id, 'test-m1');
    assert.equal(liveData.cache_status, 'HIT');
  });

  test('GET /metrics exposes Prometheus text format', async () => {
    const res = await fetch(`${baseUrl}/metrics`);
    assert.equal(res.status, 200);
    const text = await res.text();
    assert.ok(text.includes('deepstream_node_events_total'));
  });

  after(async () => {
    await eventBus.close();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
