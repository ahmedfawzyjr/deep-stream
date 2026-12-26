"use client";

import React, { useState, useEffect, useRef } from 'react';
import {
  Trophy,
  Sparkles,
  Activity,
  TrendingUp,
  MapPin,
  Compass,
  Volume2,
  VolumeX,
  Landmark,
  Eye,
  Cpu,
  Target,
  Shield,
  Server
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import Stadium3D from '../components/Stadium3D';
import D3MomentumChart from '../components/D3MomentumChart';
import InteractiveBracket from '../components/InteractiveBracket';
import LiveCalibration from '../components/LiveCalibration';
import LiveCommentary from '../components/LiveCommentary';
import ModelComparison from '../components/ModelComparison';
import BettingSimulator from '../components/BettingSimulator';
import PassingNetwork from '../components/PassingNetwork';
import MonteCarloRunner from '../components/MonteCarloRunner';
import ShapRadar from '../components/ShapRadar';
import StadiViewStadium from '../components/StadiViewStadium';
import SeatPickerPanel, { type SeatInfo } from '../components/SeatPickerPanel';
import MatchAnalyticsBar from '../components/MatchAnalyticsBar';
import DeepAssistant from '../components/DeepAssistant';
import AudioVoiceControl from '../components/AudioVoiceControl';
import ESPNMatchSelector from '../components/ESPNMatchSelector';
import MatchReportPanel from '../components/MatchReportPanel';
import SpeedDistancePanel from '../components/SpeedDistancePanel';
import PlayerHeatmapViewer from '../components/PlayerHeatmapViewer';
import TacticalProfileCard from '../components/TacticalProfileCard';
import PossessionLiveDashboard from '../components/PossessionLiveDashboard';
import GMMTeamClusterViewer from '../components/GMMTeamClusterViewer';
import PlayerPossessionBreakdown from '../components/PlayerPossessionBreakdown';
import YOLO26AnalyticsStudio from '../components/YOLO26AnalyticsStudio';
import NextGenStadiumStudio from '../components/NextGenStadiumStudio';

import { TacticalScenarioSimulator } from '../components/TacticalScenarioSimulator';
import { PlayerSimilarityScout } from '../components/PlayerSimilarityScout';
import { PredictiveFantasyCard } from '../components/PredictiveFantasyCard';
import { StadiumARView } from '../components/StadiumARView';
import { FatigueInjuryPredictor } from '../components/FatigueInjuryPredictor';
import { TacticalBoard3D } from '../components/TacticalBoard3D';
import { OpponentScoutingReport } from '../components/OpponentScoutingReport';
import { ServicesHealthPulse } from '../components/ServicesHealthPulse';
import { RefereeConsistencyScorecard } from '../components/RefereeConsistencyScorecard';
import { YouthAcademyTracker } from '../components/YouthAcademyTracker';
import { StadiumDigitalTwin } from '../components/StadiumDigitalTwin';
import { BiomechanicalStressViewer } from '../components/BiomechanicalStressViewer';
import { AlphaZeroPassRecommender } from '../components/AlphaZeroPassRecommender';
import { PlayerStockMarket } from '../components/PlayerStockMarket';
import { SpatialVisionProView } from '../components/SpatialVisionProView';
import { KalmanVoronoiControlMap } from '../components/KalmanVoronoiControlMap';
import { GRPCTelemetryStreamer } from '../components/gRPCTelemetryStreamer';
import { ComplexMatchGameplay } from '../components/ComplexMatchGameplay';
import { AICoManagerPanel } from '../components/AICoManagerPanel';
import { IoTSmartBallViewer } from '../components/IoTSmartBallViewer';
import { PassingSonarViewer } from '../components/PassingSonarViewer';
import { VARVerdictAudio } from '../components/VARVerdictAudio';
import { PlayerRadarModal } from '../components/PlayerRadarModal';
import type { EPLPlayer } from '../data/premierLeagueData';

import {
  fetchLiveSoccerMatches,
  fetchMatchPlays,
  ESPNMatch,
  ESPNPlay,
  FALLBACK_MATCHES
} from '../services/espnApi';

import {
  playWhistleSound,
  playClickChime,
  startStadiumAmbient,
  stopStadiumAmbient
} from '../utils/audio';

type WorkspaceTab = 'stadium' | 'ai-vision' | 'tactics' | 'medical' | 'ops' | 'bracket';

const FEATURED_RADAR_PLAYER: EPLPlayer = {
  id: 'p-saka',
  name: 'Bukayo Saka',
  number: 7,
  position: 'RW',
  team: 'Arsenal',
  x: 78,
  y: 26,
  stats: { pace: 87, shooting: 83, passing: 85, dribbling: 88, defending: 60, physicality: 73 },
  xg: 0.62,
  xa: 0.48,
  xt: 0.34,
  passAccPct: 86,
  staminaPct: 91,
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('stadium');
  const [viewPerspective, setViewPerspective] = useState<'stadium3d' | 'pitch3d'>('stadium3d');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [radarPlayer, setRadarPlayer] = useState<EPLPlayer | null>(null);

  // ESPN API States
  const [matches, setMatches] = useState<ESPNMatch[]>(FALLBACK_MATCHES);
  const [selectedMatch, setSelectedMatch] = useState<ESPNMatch>(FALLBACK_MATCHES[0]);
  const [selectedLeague, setSelectedLeague] = useState<string>('all');
  const [loadingESPN, setLoadingESPN] = useState<boolean>(false);
  const [matchPlays, setMatchPlays] = useState<ESPNPlay[]>([]);

  // Stadium View state
  const [selectedSeat, setSelectedSeat] = useState<SeatInfo | null>(null);
  const minimapRef = useRef<HTMLCanvasElement>(null);

  // Bayesian Simulator States
  const [teamAForm, setTeamAForm] = useState<number>(85);
  const [teamBForm, setTeamBForm] = useState<number>(81);
  const [tacticalIndex, setTacticalIndex] = useState<number>(55);
  const [staminaIndex, setStaminaIndex] = useState<number>(88);
  const [crowdFactor, setCrowdFactor] = useState<number>(75);
  const [weatherImpact, setWeatherImpact] = useState<number>(68);

  const toggleSound = () => {
    if (soundEnabled) {
      stopStadiumAmbient();
      setSoundEnabled(false);
    } else {
      startStadiumAmbient();
      playWhistleSound();
      setSoundEnabled(true);
    }
  };

  const handleTabChange = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    if (soundEnabled) {
      playClickChime();
      if (tab === 'stadium') {
        setTimeout(() => playWhistleSound(), 150);
      }
    }
  };

  const loadMatches = async (league: string = selectedLeague) => {
    setLoadingESPN(true);
    try {
      const data = await fetchLiveSoccerMatches(league);
      if (data && data.length > 0) {
        setMatches(data);
        const current = data.find((m) => m.id === selectedMatch?.id);
        setSelectedMatch(current || data[0]);
      }
    } catch (err) {
      console.warn('ESPN Fetch error:', err);
    } finally {
      setLoadingESPN(false);
    }
  };

  useEffect(() => {
    loadMatches(selectedLeague);
    const interval = setInterval(() => loadMatches(selectedLeague), 15000);
    return () => clearInterval(interval);
  }, [selectedLeague]);

  useEffect(() => {
    if (selectedMatch) {
      fetchMatchPlays(selectedMatch.id, selectedMatch.league)
        .then((plays) => setMatchPlays(plays))
        .catch(() => setMatchPlays([]));
    }
  }, [selectedMatch?.id]);

  const winProb = selectedMatch?.probabilities.win ?? 0.49;
  const drawProb = selectedMatch?.probabilities.draw ?? 0.27;
  const lossProb = selectedMatch?.probabilities.loss ?? 0.24;
  const minute = selectedMatch?.minute ?? 42;

  const tickerAlerts = [
    `REAL-TIME STREAM: ${selectedMatch?.name ?? 'Live Match'} live score synced from ESPN endpoint.`,
    `VENUE TELEMETRY: ${selectedMatch?.venueName ?? 'Stadium'} — ${selectedMatch?.homeTeam.displayName} vs ${selectedMatch?.awayTeam.displayName}.`,
    `xG CALIBRATION: ${selectedMatch?.homeTeam.displayName} ${selectedMatch?.homeTeam.xg ?? 1.65} xG vs ${selectedMatch?.awayTeam.displayName} ${selectedMatch?.awayTeam.xg ?? 0.98} xG.`,
    `UNIFIED PLATFORM: All 48 analytics, vision, tactical, medical, and ops modules are active.`
  ];
  const [tickerIndex, setTickerIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setTickerIndex((prev) => (prev + 1) % tickerAlerts.length), 6000);
    return () => clearInterval(timer);
  }, [tickerAlerts.length]);

  const navTabs: Array<{ id: WorkspaceTab; label: string; icon: React.ReactNode }> = [
    { id: 'stadium', label: 'Stadium & Live', icon: <Landmark size={15} /> },
    { id: 'ai-vision', label: 'AI Vision Studio', icon: <Cpu size={15} /> },
    { id: 'tactics', label: 'Tactics & Scouting', icon: <Target size={15} /> },
    { id: 'medical', label: 'Medical & 3D/XR', icon: <Shield size={15} /> },
    { id: 'ops', label: 'Ops & Telemetry', icon: <Server size={15} /> },
    { id: 'bracket', label: 'World Cup Bracket', icon: <Trophy size={15} /> },
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      {/* Live Cyber Ticker */}
      <div style={{ backgroundColor: 'rgba(0, 255, 135, 0.04)', borderBottom: '1px solid rgba(0, 255, 135, 0.1)', padding: '10px 24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--color-green)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>
          <span className="pulse-live" /> DeepStream Live
        </span>
        <div style={{ overflow: 'hidden', whiteSpace: 'nowrap', fontSize: '12px', color: 'var(--text-secondary)' }}>
          <AnimatePresence mode="wait">
            <motion.span
              key={tickerIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              style={{ display: 'inline-block' }}
            >
              {tickerAlerts[tickerIndex]}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      {/* Unified Header */}
      <header className="glass-panel main-header" style={{ padding: '16px 24px', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <motion.img
            src="/logo.png"
            alt="DeepKick Logo"
            whileHover={{ scale: 1.08, rotate: 6 }}
            style={{ width: '38px', height: '38px', borderRadius: '8px', boxShadow: '0 0 10px rgba(0, 255, 135, 0.3)' }}
          />
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 800, letterSpacing: '-0.5px' }} className="gradient-text">
              DeepKick / DeepStream
            </h1>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>
              Unified AI Football Analytics, ONNX Inference &amp; 3D Spatial Platform (48 Modules)
            </span>
          </div>
        </div>

        <div className="header-actions" style={{ flexWrap: 'wrap', gap: '8px' }}>
          <button
            onClick={toggleSound}
            className="nav-tab"
            style={{ color: soundEnabled ? 'var(--color-green)' : 'var(--text-muted)' }}
            title={soundEnabled ? 'Mute Ambient Sounds' : 'Enable Ambient Sounds'}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            {soundEnabled ? 'Sound On' : 'Sound Off'}
          </button>
          {navTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
              style={{
                borderColor: activeTab === tab.id ? 'var(--color-green)' : undefined,
                color: activeTab === tab.id ? 'var(--color-green)' : undefined,
              }}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="dashboard-grid">
        <AnimatePresence mode="wait">
          {activeTab === 'stadium' && (
            <motion.div
              key="stadium-tab"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '24px' }}
            >
              <ESPNMatchSelector
                selectedMatch={selectedMatch}
                matches={matches}
                onSelectMatch={(m) => setSelectedMatch(m)}
                onRefresh={() => loadMatches(selectedLeague)}
                selectedLeague={selectedLeague}
                onSelectLeague={(leg) => setSelectedLeague(leg)}
                loading={loadingESPN}
              />

              <MatchAnalyticsBar
                minute={minute}
                scoreHome={selectedMatch.homeTeam.score}
                scoreAway={selectedMatch.awayTeam.score}
                xgHome={selectedMatch.homeTeam.xg ?? 1.65}
                xgAway={selectedMatch.awayTeam.xg ?? 0.98}
                winProb={winProb}
                drawProb={drawProb}
                lossProb={lossProb}
                homeTeam={selectedMatch.homeTeam.displayName}
                awayTeam={selectedMatch.awayTeam.displayName}
                homeFlag={selectedMatch.homeTeam.flagEmoji}
                awayFlag={selectedMatch.awayTeam.flagEmoji}
                homeLogo={selectedMatch.homeTeam.logo}
                awayLogo={selectedMatch.awayTeam.logo}
                venueName={selectedMatch.venueName}
              />

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 20px', background: 'rgba(0,0,0,0.25)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Eye size={18} color="var(--color-green)" />
                  <span style={{ fontSize: '13px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    Visual Telemetry Mode
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => setViewPerspective('stadium3d')}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      border: viewPerspective === 'stadium3d' ? '1px solid var(--color-green)' : '1px solid rgba(255,255,255,0.1)',
                      background: viewPerspective === 'stadium3d' ? 'rgba(0, 255, 135, 0.15)' : 'rgba(255,255,255,0.03)',
                      color: viewPerspective === 'stadium3d' ? 'var(--color-green)' : 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Landmark size={14} /> 3D Stadium Seats View
                  </button>
                  <button
                    onClick={() => setViewPerspective('pitch3d')}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      border: viewPerspective === 'pitch3d' ? '1px solid var(--color-blue)' : '1px solid rgba(255,255,255,0.1)',
                      background: viewPerspective === 'pitch3d' ? 'rgba(0, 229, 255, 0.15)' : 'rgba(255,255,255,0.03)',
                      color: viewPerspective === 'pitch3d' ? 'var(--color-blue)' : 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <MapPin size={14} /> 3D Tactical Pitch View
                  </button>
                </div>
              </div>

              {viewPerspective === 'stadium3d' ? (
                <div className="stadium-view-grid">
                  <StadiViewStadium
                    minute={minute}
                    scoreHome={selectedMatch.homeTeam.score}
                    scoreAway={selectedMatch.awayTeam.score}
                    matchTitle={selectedMatch.name.toUpperCase()}
                    homeTeamCode={selectedMatch.homeTeam.abbreviation}
                    awayTeamCode={selectedMatch.awayTeam.abbreviation}
                    minimapCanvasRef={minimapRef}
                    onSeatSelect={(info) => setSelectedSeat(info)}
                  />
                  <SeatPickerPanel
                    seatInfo={selectedSeat}
                    minimapRef={minimapRef}
                    onCheckout={() => { if (soundEnabled) playWhistleSound(); }}
                    onViewAnalytics={() => setViewPerspective('pitch3d')}
                  />
                </div>
              ) : (
                <div className="glass-panel glass-panel-glow-green" style={{ padding: '24px' }}>
                  <h3 style={{ margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', fontWeight: 800 }}>
                    <MapPin size={20} color="var(--color-green)" /> {selectedMatch.venueName} (3D Tactical Pitch Telemetry)
                  </h3>
                  <Stadium3D />
                </div>
              )}

              <AudioVoiceControl />

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div className="glass-panel glass-panel-glow-blue" style={{ padding: '24px' }}>
                    <h3 style={{ margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', fontWeight: 800 }}>
                      <TrendingUp size={20} color="var(--color-blue)" /> Dynamic Attack Momentum Vector
                    </h3>
                    <D3MomentumChart minute={minute} />
                  </div>
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h3 style={{ margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', fontWeight: 800 }}>
                      <Compass size={20} color="var(--color-green)" /> Bayesian Inference Calibration
                    </h3>
                    <LiveCalibration
                      argentinaForm={teamAForm}
                      setArgentinaForm={setTeamAForm}
                      franceForm={teamBForm}
                      setFranceForm={setTeamBForm}
                      tacticalIndex={tacticalIndex}
                      setTacticalIndex={setTacticalIndex}
                      staminaIndex={staminaIndex}
                      setStaminaIndex={setStaminaIndex}
                      crowdFactor={crowdFactor}
                      setCrowdFactor={setCrowdFactor}
                      weatherImpact={weatherImpact}
                      setWeatherImpact={setWeatherImpact}
                      winProb={winProb}
                      drawProb={drawProb}
                      lossProb={lossProb}
                    />
                  </div>
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h3 style={{ margin: '0 0 16px 0', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', fontWeight: 800 }}>
                      <Activity size={20} color="var(--color-blue)" /> SHAP Explainability Vector
                    </h3>
                    <ShapRadar
                      argentinaForm={teamAForm}
                      franceForm={teamBForm}
                      tacticalIndex={tacticalIndex}
                      staminaIndex={staminaIndex}
                      crowdFactor={crowdFactor}
                      weatherImpact={weatherImpact}
                    />
                  </div>
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <PassingNetwork />
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <h3 style={{ margin: '0 0 20px 0', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18px', fontWeight: 800 }}>
                      <Sparkles size={20} color="var(--color-green)" /> Live Win Probability Breakdown
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      {[
                        { label: `${selectedMatch.homeTeam.flagEmoji ?? ''} ${selectedMatch.homeTeam.displayName} Win`, val: winProb, color: 'var(--color-blue)' },
                        { label: 'Draw Prediction', val: drawProb, color: 'var(--color-green)' },
                        { label: `${selectedMatch.awayTeam.flagEmoji ?? ''} ${selectedMatch.awayTeam.displayName} Win`, val: lossProb, color: 'var(--color-purple)' },
                      ].map((row) => (
                        <div key={row.label}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '6px' }}>
                            <span style={{ fontWeight: 600 }}>{row.label}</span>
                            <span style={{ color: row.color, fontWeight: 800 }}>{(row.val * 100).toFixed(1)}%</span>
                          </div>
                          <div style={{ height: '10px', backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: '5px', overflow: 'hidden' }}>
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${row.val * 100}%` }}
                              transition={{ duration: 0.4 }}
                              style={{ height: '100%', backgroundColor: row.color }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <ModelComparison winProb={winProb} drawProb={drawProb} lossProb={lossProb} />
                  </div>
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <BettingSimulator winProb={winProb} drawProb={drawProb} lossProb={lossProb} />
                  </div>
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <LiveCommentary
                      minute={minute}
                      plays={matchPlays}
                      homeCode={selectedMatch.homeTeam.abbreviation}
                      awayCode={selectedMatch.awayTeam.abbreviation}
                    />
                  </div>
                  <div className="glass-panel" style={{ padding: '24px' }}>
                    <DeepAssistant matchName={selectedMatch.name} />
                  </div>
                </div>
              </div>

              <ComplexMatchGameplay />
            </motion.div>
          )}

          {activeTab === 'ai-vision' && (
            <motion.div
              key="ai-vision-tab"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '24px' }}
            >
              <YOLO26AnalyticsStudio />
              <NextGenStadiumStudio />
              <PossessionLiveDashboard />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '24px' }}>
                <GMMTeamClusterViewer />
                <PlayerPossessionBreakdown />
                <SpeedDistancePanel />
                <PlayerHeatmapViewer />
              </div>
              <TacticalProfileCard />
              <MatchReportPanel />
            </motion.div>
          )}

          {activeTab === 'tactics' && (
            <motion.div
              key="tactics-tab"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '24px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setRadarPlayer(FEATURED_RADAR_PLAYER)}
                  style={{
                    padding: '10px 16px',
                    borderRadius: '10px',
                    border: '1px solid var(--color-green)',
                    background: 'rgba(0,255,135,0.12)',
                    color: 'var(--color-green)',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  Open Featured Player Radar (Bukayo Saka)
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '24px' }}>
                <TacticalScenarioSimulator currentWinProb={winProb} />
                <PlayerSimilarityScout />
                <OpponentScoutingReport />
                <AlphaZeroPassRecommender />
                <PassingSonarViewer />
                <KalmanVoronoiControlMap />
                <PlayerStockMarket />
                <PredictiveFantasyCard />
              </div>
              <PlayerRadarModal player={radarPlayer} onClose={() => setRadarPlayer(null)} />
            </motion.div>
          )}

          {activeTab === 'medical' && (
            <motion.div
              key="medical-tab"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '24px' }}
            >
              <FatigueInjuryPredictor />
              <BiomechanicalStressViewer />
              <TacticalBoard3D />
              <StadiumARView />
              <SpatialVisionProView />
              <StadiumDigitalTwin />
            </motion.div>
          )}

          {activeTab === 'ops' && (
            <motion.div
              key="ops-tab"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '24px' }}
            >
              <ServicesHealthPulse />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '24px' }}>
                <AICoManagerPanel />
                <RefereeConsistencyScorecard />
                <YouthAcademyTracker />
                <IoTSmartBallViewer />
                <VARVerdictAudio />
                <GRPCTelemetryStreamer />
              </div>
            </motion.div>
          )}

          {activeTab === 'bracket' && (
            <motion.div
              key="bracket-tab"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '28px' }}
            >
              <div className="glass-panel" style={{ padding: '32px', overflowX: 'auto' }}>
                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                  <h2 style={{ margin: 0, fontSize: '30px', fontWeight: 800, display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                    <Trophy size={32} color="var(--color-gold)" /> World Cup Knockout Path Visualizer
                  </h2>
                  <p style={{ margin: '8px 0 0 0', color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>
                    Monte Carlo tree search forecasts linked to real-time team weights.
                  </p>
                </div>
                <InteractiveBracket />
              </div>
              <MonteCarloRunner />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
