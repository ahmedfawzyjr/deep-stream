"use client";

import React, { useEffect, useState } from 'react';
import { Zap, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MatchAnalyticsBarProps {
  minute: number;
  scoreHome: number;
  scoreAway: number;
  xgHome?: number;
  xgAway?: number;
  winProb?: number;
  drawProb?: number;
  lossProb?: number;
  homeTeam?: string;
  awayTeam?: string;
  homeFlag?: string;
  awayFlag?: string;
  homeLogo?: string;
  awayLogo?: string;
  venueName?: string;
}

export default function MatchAnalyticsBar({
  minute,
  scoreHome,
  scoreAway,
  xgHome = 1.65,
  xgAway = 0.98,
  winProb = 0.49,
  drawProb = 0.27,
  lossProb = 0.24,
  homeTeam = 'ARGENTINA',
  awayTeam = 'SPAIN',
  homeFlag = '🇦🇷',
  awayFlag = '🇪🇸',
  homeLogo,
  awayLogo,
  venueName,
}: MatchAnalyticsBarProps) {
  const [goalFlash, setGoalFlash] = useState(false);
  const [prevScore, setPrevScore] = useState({ home: scoreHome, away: scoreAway });

  useEffect(() => {
    if (scoreHome !== prevScore.home || scoreAway !== prevScore.away) {
      setGoalFlash(true);
      setPrevScore({ home: scoreHome, away: scoreAway });
      const t = setTimeout(() => setGoalFlash(false), 2600);
      return () => clearTimeout(t);
    }
  }, [scoreHome, scoreAway, prevScore.home, prevScore.away]);

  const total = Math.max(0.001, winProb + drawProb + lossProb);
  const hPct = (winProb / total) * 100;
  const dPct = (drawProb / total) * 100;
  const aPct = (lossProb / total) * 100;

  return (
    <div className="match-analytics-bar">
      <AnimatePresence>
        {goalFlash && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(120deg, rgba(16,232,130,0.18), rgba(245,158,11,0.14))',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          />
        )}
      </AnimatePresence>

      <div className="match-analytics-main" style={{ position: 'relative', zIndex: 2 }}>
        {/* Home Team */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid var(--ds-border)',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
            }}
          >
            {homeLogo ? (
              <img src={homeLogo} alt={homeTeam} style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
            ) : (
              <span style={{ fontSize: '20px' }}>{homeFlag}</span>
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontFamily: 'var(--ds-font-display)',
                fontSize: '14px',
                fontWeight: 700,
                color: 'var(--ds-text)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {homeTeam}
            </div>
            <div className="ds-tabular" style={{ fontSize: '11.5px', color: 'var(--ds-emerald)', fontWeight: 700 }}>
              {hPct.toFixed(1)}% WIN
            </div>
          </div>
        </div>

        {/* Center Broadcast Scoreboard */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <span className="ds-live-pill">
              <span className="pulse-live" />
              <span className="ds-tabular">{minute}&rsquo;</span>
            </span>
            {venueName && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '11px',
                  color: 'var(--ds-text-muted)',
                }}
              >
                <MapPin size={11} /> {venueName}
              </span>
            )}
          </div>

          <motion.div
            className="match-score-display"
            animate={goalFlash ? { scale: [1, 1.12, 1] } : {}}
            transition={{ duration: 0.55 }}
            style={{ color: goalFlash ? 'var(--ds-amber)' : 'var(--ds-text)' }}
          >
            {scoreHome} <span style={{ color: 'var(--ds-text-muted)', fontWeight: 500 }}>:</span> {scoreAway}
          </motion.div>

          <div className="match-xg-badge">
            <Zap size={11} color="var(--ds-amber)" />
            xG {xgHome.toFixed(2)} — {xgAway.toFixed(2)}
          </div>
        </div>

        {/* Away Team */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'flex-end', minWidth: 0 }}>
          <div style={{ textAlign: 'right', minWidth: 0 }}>
            <div
              style={{
                fontFamily: 'var(--ds-font-display)',
                fontSize: '14px',
                fontWeight: 700,
                color: 'var(--ds-text)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {awayTeam}
            </div>
            <div className="ds-tabular" style={{ fontSize: '11.5px', color: 'var(--ds-violet)', fontWeight: 700 }}>
              {aPct.toFixed(1)}% WIN
            </div>
          </div>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid var(--ds-border)',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
            }}
          >
            {awayLogo ? (
              <img src={awayLogo} alt={awayTeam} style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
            ) : (
              <span style={{ fontSize: '20px' }}>{awayFlag}</span>
            )}
          </div>
        </div>
      </div>

      {/* 3-Way Segmented Probability Ribbon */}
      <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', gap: '5px' }}>
        <div className="ds-prob-ribbon" aria-label="Win draw away probability breakdown">
          <div style={{ width: `${hPct}%`, background: 'var(--ds-emerald)', transition: 'width 0.4s ease' }} />
          <div style={{ width: `${dPct}%`, background: 'var(--ds-cyan)', transition: 'width 0.4s ease' }} />
          <div style={{ width: `${aPct}%`, background: 'var(--ds-violet)', transition: 'width 0.4s ease' }} />
        </div>
        <div
          className="ds-tabular"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '10px',
            color: 'var(--ds-text-muted)',
            fontWeight: 600,
          }}
        >
          <span>HOME {hPct.toFixed(1)}%</span>
          <span>DRAW {dPct.toFixed(1)}%</span>
          <span>AWAY {aPct.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
}
