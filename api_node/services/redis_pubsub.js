/**
 * High-Throughput Redis PubSub & Event Bus Proxy for DeepStream Telemetry.
 * Connects to a real Redis instance when REDIS_URL is set, with clean automatic
 * in-memory EventEmitter fallback for local development and tests.
 */

const EventEmitter = require('events');

class RedisEventBus extends EventEmitter {
  constructor(options = {}) {
    super();
    this.channelName = options.channelName || 'deepstream:telemetry:live';
    this.redisUrl = options.redisUrl || process.env.REDIS_URL || null;
    this.backend = 'memory';
    this.processedEventsCount = 0;
    this.activeSubscribers = 0;
    this.startedAt = Date.now();
    this.eventTimestamps = [];
    this.redisClient = null;
  }

  async connectRedisIfConfigured() {
    if (!this.redisUrl) {
      return { backend: 'memory', connected: true };
    }
    try {
      const redis = require('redis');
      const client = redis.createClient({ url: this.redisUrl });
      client.on('error', () => {
        this.backend = 'memory';
      });
      await client.connect();
      this.redisClient = client;
      this.backend = 'redis';
      return { backend: 'redis', connected: true };
    } catch (_err) {
      this.backend = 'memory';
      return { backend: 'memory', connected: false };
    }
  }

  registerSubscriber() {
    this.activeSubscribers += 1;
    return () => {
      this.activeSubscribers = Math.max(0, this.activeSubscribers - 1);
    };
  }

  publishMatchTelemetry(matchId, telemetryPacket) {
    const now = Date.now();
    this.processedEventsCount += 1;
    this.eventTimestamps.push(now);
    const cutoff = now - 60000;
    while (this.eventTimestamps.length > 0 && this.eventTimestamps[0] < cutoff) {
      this.eventTimestamps.shift();
    }

    const payload = JSON.stringify({
      match_id: matchId,
      timestamp_ms: now,
      telemetry: telemetryPacket
    });

    if (this.redisClient && this.backend === 'redis') {
      this.redisClient.publish(this.channelName, payload).catch(() => {});
    }

    this.emit('message', this.channelName, payload);
    return {
      success: true,
      backend: this.backend,
      channel: this.channelName,
      subscribers: this.activeSubscribers,
      total_events_processed: this.processedEventsCount
    };
  }

  getClusterMetrics() {
    const now = Date.now();
    const windowCutoff = now - 60000;
    const recentEvents = this.eventTimestamps.filter((ts) => ts >= windowCutoff).length;
    const elapsedSec = Math.max(1, Math.min(60, (now - this.startedAt) / 1000));
    const memMb = Number((process.memoryUsage().heapUsed / (1024 * 1024)).toFixed(2));

    return {
      backend: this.backend,
      redis_configured: Boolean(this.redisUrl),
      pubsub_channel: this.channelName,
      active_connections: this.activeSubscribers,
      total_events_processed: this.processedEventsCount,
      events_per_sec: Number((recentEvents / elapsedSec).toFixed(2)),
      memory_used_mb: memMb,
      uptime_sec: Number(process.uptime().toFixed(2))
    };
  }

  async close() {
    if (this.redisClient) {
      await this.redisClient.quit().catch(() => {});
      this.redisClient = null;
    }
  }
}

module.exports = { RedisEventBus };
