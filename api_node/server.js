const express = require('express');
const cors = require('cors');
const { RedisEventBus } = require('./services/redis_pubsub');

const app = express();
const PORT = process.env.PORT || 4000;
const eventBus = new RedisEventBus();

app.use(cors());
app.use(express.json());

const telemetryCache = new Map();

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'api_node_express',
    cache_backend: eventBus.backend,
    uptime: Number(process.uptime().toFixed(2)),
    ...eventBus.getClusterMetrics()
  });
});

app.get('/metrics', (req, res) => {
  const m = eventBus.getClusterMetrics();
  const lines = [
    '# HELP deepstream_node_events_total Total telemetry events processed',
    '# TYPE deepstream_node_events_total counter',
    `deepstream_node_events_total ${m.total_events_processed}`,
    '# HELP deepstream_node_subscribers Active SSE subscribers',
    '# TYPE deepstream_node_subscribers gauge',
    `deepstream_node_subscribers ${m.active_connections}`,
    '# HELP deepstream_node_memory_mb Heap memory used in MB',
    '# TYPE deepstream_node_memory_mb gauge',
    `deepstream_node_memory_mb ${m.memory_used_mb}`
  ];
  res.setHeader('Content-Type', 'text/plain; version=0.0.4');
  res.send(lines.join('\n') + '\n');
});

app.get('/api/telemetry/live', (req, res) => {
  if (telemetryCache.has('latest')) {
    return res.json({
      ...telemetryCache.get('latest'),
      cache_backend: eventBus.backend,
      cache_status: 'HIT'
    });
  }

  return res.json({
    timestamp: Date.now(),
    match_id: 'wc2026-default',
    pitch_pos: { ball: [52.5, 34.0, 0.0], stamina_avg: 100.0 },
    cache_backend: eventBus.backend,
    cache_status: 'SEED'
  });
});

app.post('/api/telemetry/ingest', (req, res) => {
  const data = req.body || {};
  const matchId = data.match_id || 'wc2026-live';
  const entry = { ...data, match_id: matchId, timestamp: Date.now() };
  telemetryCache.set('latest', entry);
  const pub = eventBus.publishMatchTelemetry(matchId, entry);
  res.status(201).json({
    status: 'ingested',
    records: 1,
    cache_backend: pub.backend,
    total_events_processed: pub.total_events_processed
  });
});

app.get('/api/telemetry/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const release = eventBus.registerSubscriber();
  const onMessage = (_channel, payload) => {
    res.write(`data: ${payload}\n\n`);
  };
  eventBus.on('message', onMessage);
  res.write(`data: ${JSON.stringify({ type: 'connected', backend: eventBus.backend })}\n\n`);

  req.on('close', () => {
    eventBus.off('message', onMessage);
    release();
  });
});

if (require.main === module) {
  eventBus.connectRedisIfConfigured().finally(() => {
    app.listen(PORT, () => {
      console.log(`Express Telemetry Gateway running on port ${PORT} (backend=${eventBus.backend})`);
    });
  });
}

module.exports = { app, eventBus };
