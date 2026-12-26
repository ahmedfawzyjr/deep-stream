"use client";

import React, { useCallback, useEffect, useState } from 'react';
import { Activity, Server, RefreshCw, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { FLASK_API_URL, GO_API_URL, NODE_API_URL, DJANGO_API_URL } from '../config/api';

interface ServiceProbe {
  id: string;
  name: string;
  stack: string;
  url: string;
  portLabel: string;
  status: 'ONLINE' | 'OFFLINE' | 'CHECKING';
  latencyMs: number | null;
  detail: string;
}

const TARGETS: Array<Omit<ServiceProbe, 'status' | 'latencyMs' | 'detail'>> = [
  { id: 'go', name: 'Go API Gateway', stack: 'Go 1.27 • Chi • WS • pgx', url: `${GO_API_URL}/health`, portLabel: ':8080' },
  { id: 'flask', name: 'Flask AI & ONNX', stack: 'Python 3.12 • ONNX • CV', url: `${FLASK_API_URL}/health`, portLabel: ':5001' },
  { id: 'node', name: 'Express Telemetry', stack: 'Node.js • Redis/SSE', url: `${NODE_API_URL}/health`, portLabel: ':4000' },
  { id: 'django', name: 'Django Squad Admin', stack: 'Django ORM • Postgres/SQLite', url: `${DJANGO_API_URL}/health`, portLabel: ':8000' },
];

async function probeService(target: (typeof TARGETS)[number]): Promise<ServiceProbe> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3000);
  const start = performance.now();
  try {
    const res = await fetch(target.url, { signal: controller.signal, cache: 'no-store' });
    const latencyMs = Math.round((performance.now() - start) * 10) / 10;
    if (!res.ok) {
      return { ...target, status: 'OFFLINE', latencyMs, detail: `HTTP ${res.status}` };
    }
    const body = await res.json().catch(() => ({}));
    const detail = body.cache_backend
      ? `backend: ${body.cache_backend}`
      : typeof body.onnx_model_loaded === 'boolean'
        ? `onnx: ${body.onnx_model_loaded ? 'loaded' : 'missing'}`
        : body.status || 'healthy';
    return { ...target, status: 'ONLINE', latencyMs, detail };
  } catch (_err) {
    return { ...target, status: 'OFFLINE', latencyMs: null, detail: 'unreachable' };
  } finally {
    clearTimeout(timeout);
  }
}

export const ServicesHealthPulse: React.FC = () => {
  const [services, setServices] = useState<ServiceProbe[]>(
    TARGETS.map((t) => ({ ...t, status: 'CHECKING', latencyMs: null, detail: 'probing...' }))
  );
  const [checking, setChecking] = useState(false);
  const [lastChecked, setLastChecked] = useState('');

  const runProbes = useCallback(async () => {
    setChecking(true);
    const results = await Promise.all(TARGETS.map((t) => probeService(t)));
    setServices(results);
    setLastChecked(new Date().toLocaleTimeString());
    setChecking(false);
  }, []);

  useEffect(() => {
    runProbes();
    const timer = setInterval(runProbes, 15000);
    return () => clearInterval(timer);
  }, [runProbes]);

  const onlineCount = services.filter((s) => s.status === 'ONLINE').length;
  const pct = (onlineCount / services.length) * 100;

  return (
    <div className="ds-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div className="ds-card-header" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              display: 'grid',
              placeItems: 'center',
              background: onlineCount > 0 ? 'var(--ds-emerald-soft)' : 'var(--ds-crimson-soft)',
              border: `1px solid ${onlineCount > 0 ? 'var(--ds-border-active)' : 'rgba(244,63,94,0.35)'}`,
              color: onlineCount > 0 ? 'var(--ds-emerald)' : 'var(--ds-crimson)',
            }}
          >
            <Activity size={18} />
          </span>
          <div>
            <h3 className="ds-card-title" style={{ margin: 0 }}>Live Microservice Health Probes</h3>
            <span style={{ fontSize: '11.5px', color: 'var(--ds-text-muted)' }}>
              {lastChecked ? `Last checked ${lastChecked} • Auto-refresh 15s` : 'Probing configured endpoints...'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span
            className="ds-tabular"
            style={{
              fontSize: '11px',
              padding: '4px 10px',
              borderRadius: '999px',
              background: onlineCount === services.length ? 'var(--ds-emerald-soft)' : 'var(--ds-amber-soft)',
              color: onlineCount === services.length ? 'var(--ds-emerald)' : 'var(--ds-amber)',
              fontWeight: 700,
              border: '1px solid var(--ds-border)',
            }}
          >
            {onlineCount}/{services.length} ONLINE
          </span>
          <button onClick={runProbes} disabled={checking} className="ds-icon-btn">
            <RefreshCw size={13} color="var(--ds-cyan)" />
            {checking ? 'Probing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Cluster Availability Bar */}
      <div style={{ width: '100%', height: '6px', borderRadius: '999px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
        <div
          style={{
            width: `${pct}%`,
            height: '100%',
            background: pct === 100 ? 'var(--ds-emerald)' : pct > 0 ? 'var(--ds-amber)' : 'var(--ds-crimson)',
            transition: 'width 0.35s ease',
          }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(225px, 1fr))', gap: '12px' }}>
        {services.map((svc) => {
          const isOnline = svc.status === 'ONLINE';
          const isChecking = svc.status === 'CHECKING';
          const color = isOnline ? 'var(--ds-emerald)' : isChecking ? 'var(--ds-cyan)' : 'var(--ds-crimson)';
          return (
            <div
              key={svc.id}
              style={{
                background: 'var(--ds-surface-elevated)',
                border: `1px solid ${isOnline ? 'rgba(16,232,130,0.28)' : 'var(--ds-border)'}`,
                borderRadius: '12px',
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontWeight: 700, fontSize: '13px' }}>
                  <Server size={14} color={color} /> {svc.name}
                </span>
                <span className="ds-tabular" style={{ fontSize: '11px', color: 'var(--ds-text-muted)' }}>
                  {svc.portLabel}
                </span>
              </div>
              <div style={{ fontSize: '11px', color: 'var(--ds-text-secondary)' }}>{svc.stack}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '6px', borderTop: '1px solid var(--ds-border)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color, fontSize: '11px', fontWeight: 700 }}>
                  {isOnline ? <CheckCircle2 size={13} /> : isChecking ? <Clock size={13} /> : <XCircle size={13} />}
                  {svc.status}
                </span>
                <span className="ds-tabular" style={{ fontSize: '11px', color: 'var(--ds-text)' }}>
                  {svc.latencyMs !== null ? `${svc.latencyMs} ms` : svc.detail}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
