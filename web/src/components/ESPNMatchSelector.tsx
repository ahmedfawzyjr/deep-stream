"use client";

import React from 'react';
import { RefreshCw, Radio } from 'lucide-react';
import { ESPNMatch, LEAGUES } from '../services/espnApi';

interface ESPNMatchSelectorProps {
  selectedMatch: ESPNMatch | null;
  matches: ESPNMatch[];
  onSelectMatch: (match: ESPNMatch) => void;
  onRefresh: () => void;
  selectedLeague: string;
  onSelectLeague: (leagueId: string) => void;
  loading: boolean;
}

export default function ESPNMatchSelector({
  selectedMatch,
  matches,
  onSelectMatch,
  onRefresh,
  selectedLeague,
  onSelectLeague,
  loading,
}: ESPNMatchSelectorProps) {
  return (
    <div className="ds-card" style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Top Filter Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 10px',
              borderRadius: '999px',
              background: 'var(--ds-emerald-soft)',
              border: '1px solid var(--ds-border-active)',
              color: 'var(--ds-emerald)',
              fontSize: '10.5px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
            }}
          >
            <Radio size={12} /> ESPN Feed
          </span>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflowX: 'auto', paddingBottom: '2px' }}>
            {LEAGUES.map((l) => {
              const active = selectedLeague === l.id;
              return (
                <button
                  key={l.id}
                  onClick={() => onSelectLeague(l.id)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: '999px',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    fontFamily: 'var(--ds-font-sans)',
                    border: active ? '1px solid var(--ds-border-active)' : '1px solid var(--ds-border)',
                    background: active ? 'var(--ds-emerald-soft)' : 'rgba(255,255,255,0.02)',
                    color: active ? 'var(--ds-emerald)' : 'var(--ds-text-secondary)',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {l.name}
                </button>
              );
            })}
          </div>
        </div>

        <button onClick={onRefresh} disabled={loading} className="ds-icon-btn" title="Fetch latest ESPN scores">
          <RefreshCw size={13} color="var(--ds-emerald)" />
          {loading ? 'Syncing...' : 'Sync Live'}
        </button>
      </div>

      {/* Horizontal Broadcast Match Strip */}
      <div
        style={{
          display: 'grid',
          gridAutoFlow: 'column',
          gridAutoColumns: 'minmax(208px, 1fr)',
          gap: '10px',
          overflowX: 'auto',
          paddingBottom: '4px',
        }}
      >
        {matches.map((m) => {
          const active = selectedMatch?.id === m.id;
          return (
            <button
              key={m.id}
              onClick={() => onSelectMatch(m)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                padding: '11px 13px',
                borderRadius: '12px',
                textAlign: 'left',
                cursor: 'pointer',
                border: active ? '1px solid var(--ds-emerald)' : '1px solid var(--ds-border)',
                background: active
                  ? 'linear-gradient(135deg, rgba(16,232,130,0.12) 0%, rgba(13,19,32,0.95) 100%)'
                  : 'rgba(19, 28, 46, 0.52)',
                boxShadow: active ? '0 0 0 1px rgba(16,232,130,0.22)' : 'none',
                transition: 'all 0.16s ease',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10px' }}>
                <span style={{ color: 'var(--ds-text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {m.leagueName || m.league}
                </span>
                <span
                  className="ds-tabular"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    color: active ? 'var(--ds-emerald)' : 'var(--ds-crimson)',
                    fontWeight: 700,
                  }}
                >
                  <span className="pulse-live" style={{ width: '6px', height: '6px' }} />
                  {m.minute}&rsquo;
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, color: 'var(--ds-text)', minWidth: 0 }}>
                    {m.homeTeam.logo ? (
                      <img src={m.homeTeam.logo} alt="" style={{ width: 16, height: 16, objectFit: 'contain' }} />
                    ) : (
                      <span style={{ fontSize: '13px' }}>{m.homeTeam.flagEmoji}</span>
                    )}
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {m.homeTeam.abbreviation || m.homeTeam.name}
                    </span>
                  </span>
                  <span className="ds-tabular" style={{ fontSize: '13px', fontWeight: 800, color: 'var(--ds-text)' }}>
                    {m.homeTeam.score}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, color: 'var(--ds-text)', minWidth: 0 }}>
                    {m.awayTeam.logo ? (
                      <img src={m.awayTeam.logo} alt="" style={{ width: 16, height: 16, objectFit: 'contain' }} />
                    ) : (
                      <span style={{ fontSize: '13px' }}>{m.awayTeam.flagEmoji}</span>
                    )}
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {m.awayTeam.abbreviation || m.awayTeam.name}
                    </span>
                  </span>
                  <span className="ds-tabular" style={{ fontSize: '13px', fontWeight: 800, color: 'var(--ds-text)' }}>
                    {m.awayTeam.score}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
