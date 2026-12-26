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
  { id: 'go', name: 'Go API Gateway', stack: 'Go 1.22 (Chi, WS, pgx)', url: `${GO_API_URL}/health`, portLabel: ':8080' },
  { id: 'flask', name: 'Flask AI & ONNX API', stack: 'Python 3.12 (Flask, ONNX, CV)', url: `${FLASK_API_URL}/health`, portLabel: ':5001' },
  { id: 'node', name: 'Express Telemetry Proxy', stack: 'Node.js (Express, Redis/SSE)', url: `${NODE_API_URL}/health`, portLabel: ':4000' },
  { id: 'django', name: 'Django Squad Portal', stack: 'Django (PostgreSQL/SQLite ORM)', url: `${DJANGO_API_URL}/health`, portLabel: ':8000' },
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
  const [checking, setChecking] = useState<boolean>(false);
  const [lastChecked, setLastChecked] = useState<string>('');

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

  return (
    <div style={{
      background: 'rgba(15, 23, 42, 0.85)',
      backdropFilter: 'blur(12px)',
      border: `1px solid ${onlineCount > 0 ? 'rgba(34, 197, 94, 0.35)' : 'rgba(248, 113, 113, 0.35)'}`,
      borderRadius: '16px',
      padding: '24px',
      color: '#fff',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Activity size={22} color="#4ade80" />
          <div>
            <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 600 }}>
              Live Microservice Health Probes
            </h3>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              {lastChecked ? `Last checked ${lastChecked}` : 'Probing configured endpoints...'}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{
            fontSize: '0.75rem',
            padding: '4px 10px',
            borderRadius: '20px',
            background: onlineCount === services.length ? 'rgba(34, 197, 94, 0.2)' : 'rgba(250, 204, 21, 0.15)',
            color: onlineCount === services.length ? '#4ade80' : '#facc15',
            fontWeight: 600
          }}>
            {onlineCount}/{services.length} ONLINE
          </span>
          <button
            onClick={runProbes}
            disabled={checking}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.15)',
              background: 'rgba(255,255,255,0.06)',
              color: '#fff',
              cursor: checking ? 'wait' : 'pointer',
              fontSize: '0.75rem',
              fontWeight: 600
            }}
          >
            <RefreshCw size={13} /> {checking ? 'Checking...' : 'Refresh'}
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
        {services.map((svc) => {
          const isOnline = svc.status === 'ONLINE';
          const isChecking = svc.status === 'CHECKING';
          const badgeColor = isOnline ? '#4ade80' : isChecking ? '#38bdf8' : '#f87171';
          return (
            <div key={svc.id} style={{
              background: 'rgba(30, 41, 59, 0.65)',
              border: `1px solid ${isOnline ? 'rgba(74, 222, 128, 0.25)' : 'rgba(148, 163, 184, 0.18)'}`,
              borderRadius: '12px',
              padding: '14px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.9rem' }}>
                  <Server size={15} color={badgeColor} /> {svc.name}
                </span>
                <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{svc.portLabel}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '10px' }}>{svc.stack}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: badgeColor, fontWeight: 700 }}>
                  {isOnline ? <CheckCircle2 size={14} /> : isChecking ? <Clock size={14} /> : <XCircle size={14} />}
                  {svc.status}
                </span>
                <span style={{ color: '#e2e8f0' }}>
                  {svc.latencyMs !== null ? `${svc.latencyMs} ms` : svc.detail}
                </span>
              </div>
              {isOnline && (
                <div style={{ marginTop: '6px', fontSize: '0.7rem', color: '#94a3b8' }}>
                  {svc.detail}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
