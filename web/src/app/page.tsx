"use client";

import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  Server,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  MessageSquare,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import CommandPalette, { type CommandAction } from '../components/CommandPalette';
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
  FALLBACK_MATCHES,
} from '../services/espnApi';

import {
  playWhistleSound,
  playClickChime,
  startStadiumAmbient,
  stopStadiumAmbient,
} from '../utils/audio';

type WorkspaceTab = 'stadium' | 'ai-vision' | 'tactics' | 'medical' | 'ops' | 'bracket';

interface WorkspaceMeta {
  id: WorkspaceTab;
  label: string;
  title: string;
  subtitle: string;
  badge: string;
  icon: React.ReactNode;
  subViews: Array<{ id: string; label: string }>;
}

const WORKSPACES: WorkspaceMeta[] = [
  {
    id: 'stadium',
    label: 'Stadium & Live',
    title: 'Matchday Stadium & Live Telemetry',
    subtitle: 'Real-time ESPN feeds, procedural 3D stadium seating, momentum vectors, and calibrated win models.',
    badge: '15',
    icon: <Landmark size={17} />,
    subViews: [
      { id: 'overview', label: '3D Stadium & HUD' },
      { id: 'analytics', label: 'Models & Calibration' },
      { id: 'gameplay', label: 'Gameplay & Network' },
    ],
  },
  {
    id: 'ai-vision',
    label: 'AI Vision Studio',
    title: 'Computer Vision & Tracking Studio',
    subtitle: 'YOLO26 pose skeletons, GMM jersey clustering, player heatmaps, and automated match reporting.',
    badge: '9',
    icon: <Cpu size={17} />,
    subViews: [
      { id: 'yolo', label: 'YOLO26 & Next-Gen' },
      { id: 'possession', label: 'Possession & GMM' },
      { id: 'physical', label: 'Physical & Report' },
    ],
  },
  {
    id: 'tactics',
    label: 'Tactics & Scouting',
    title: 'Tactical Intelligence & Scouting',
    subtitle: 'What-if scenario simulation, vector cosine scouting, AlphaZero passing, and spatial Voronoi control.',
    badge: '9',
    icon: <Target size={17} />,
    subViews: [
      { id: 'scouting', label: 'Scouting & Sim' },
      { id: 'passing', label: 'Pass & Spatial' },
      { id: 'markets', label: 'Markets & Fantasy' },
    ],
  },
  {
    id: 'medical',
    label: 'Medical & 3D/XR',
    title: 'Biomechanics, Medical & Spatial XR',
    subtitle: 'Fatigue risk forecasting, joint stress analysis, 3D tactical board, and WebAR / Vision Pro staging.',
    badge: '6',
    icon: <Shield size={17} />,
    subViews: [
      { id: 'medical', label: 'Medical & Load' },
      { id: 'spatial', label: 'Spatial 3D & XR' },
    ],
  },
  {
    id: 'ops',
    label: 'Ops & Telemetry',
    title: 'Operations, Hardware & Health',
    subtitle: 'Live microservice probes across Go, Flask, Express, and Django plus VAR audio and IoT ball sensors.',
    badge: '7',
    icon: <Server size={17} />,
    subViews: [
      { id: 'infra', label: 'Health & gRPC' },
      { id: 'matchops', label: 'Co-Manager & VAR' },
    ],
  },
  {
    id: 'bracket',
    label: 'World Cup Bracket',
    title: 'World Cup 2026 Knockout Forecasts',
    subtitle: 'Interactive tournament bracket coupled with Monte Carlo simulation runs.',
    badge: '2',
    icon: <Trophy size={17} />,
    subViews: [{ id: 'bracket', label: 'Bracket & Sim' }],
  },
];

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
  const [subView, setSubView] = useState<string>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [copilotOpen, setCopilotOpen] = useState(false);

  const [viewPerspective, setViewPerspective] = useState<'stadium3d' | 'pitch3d'>('stadium3d');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [radarPlayer, setRadarPlayer] = useState<EPLPlayer | null>(null);

  // ESPN Live Match States
  const [matches, setMatches] = useState<ESPNMatch[]>(FALLBACK_MATCHES);
  const [selectedMatch, setSelectedMatch] = useState<ESPNMatch>(FALLBACK_MATCHES[0]);
  const [selectedLeague, setSelectedLeague] = useState('all');
  const [loadingESPN, setLoadingESPN] = useState(false);
  const [matchPlays, setMatchPlays] = useState<ESPNPlay[]>([]);

  // Stadium View State
  const [selectedSeat, setSelectedSeat] = useState<SeatInfo | null>(null);
  const minimapRef = useRef<HTMLCanvasElement>(null);

  // Bayesian Calibration States
  const [teamAForm, setTeamAForm] = useState(85);
  const [teamBForm, setTeamBForm] = useState(81);
  const [tacticalIndex, setTacticalIndex] = useState(55);
  const [staminaIndex, setStaminaIndex] = useState(88);
  const [crowdFactor, setCrowdFactor] = useState(75);
  const [weatherImpact, setWeatherImpact] = useState(68);

  const currentMeta = useMemo(
    () => WORKSPACES.find((w) => w.id === activeTab) || WORKSPACES[0],
    [activeTab]
  );

  const selectWorkspace = (tab: WorkspaceTab, targetSubView?: string) => {
    const meta = WORKSPACES.find((w) => w.id === tab) || WORKSPACES[0];
    setActiveTab(tab);
    setSubView(targetSubView || meta.subViews[0].id);
    setMobileMenuOpen(false);
    if (soundEnabled) {
      playClickChime();
    }
  };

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

  // Global Ctrl+K / Cmd+K shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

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

  const commandActions = useMemo<CommandAction[]>(
    () => [
      {
        id: 'ws-stadium-overview',
        label: '3D Stadium & Seats View',
        group: 'Stadium',
        description: 'Procedural 3D arena, seat picker, ESPN match feed, and audio board.',
        keywords: '3d seats pitch stadium espn',
        onSelect: () => {
          selectWorkspace('stadium', 'overview');
          setViewPerspective('stadium3d');
        },
      },
      {
        id: 'ws-stadium-pitch',
        label: '3D Tactical Pitch Telemetry',
        group: 'Stadium',
        description: 'Switch to 3D tactical pitch with player nodes and threat rings.',
        keywords: 'pitch 3d tactical players',
        onSelect: () => {
          selectWorkspace('stadium', 'overview');
          setViewPerspective('pitch3d');
        },
      },
      {
        id: 'ws-stadium-analytics',
        label: 'Momentum, SHAP & Calibration',
        group: 'Stadium',
        description: 'D3 momentum chart, Bayesian sliders, model comparison, and betting sim.',
        keywords: 'shap momentum calibration betting',
        onSelect: () => selectWorkspace('stadium', 'analytics'),
      },
      {
        id: 'ws-vision-yolo',
        label: 'YOLO26 & Next-Gen Studio',
        group: 'AI Vision',
        description: '17-keypoint pose estimation, ball trajectory, RTSP, and ONNX benchmarks.',
        keywords: 'yolo pose rtsp tensorrt onnx',
        onSelect: () => selectWorkspace('ai-vision', 'yolo'),
      },
      {
        id: 'ws-vision-gmm',
        label: 'Possession & GMM Jersey Clustering',
        group: 'AI Vision',
        description: 'Live possession dashboard, CIELAB team clusterer, and player breakdown.',
        keywords: 'possession gmm jersey cielab',
        onSelect: () => selectWorkspace('ai-vision', 'possession'),
      },
      {
        id: 'ws-tactics-scout',
        label: 'AI Player Similarity Scout',
        group: 'Tactics',
        description: 'Scenario simulator, opponent scouting, and featured player radar modal.',
        keywords: 'scout similarity radar',
        onSelect: () => selectWorkspace('tactics', 'scouting'),
      },
      {
        id: 'ws-tactics-pass',
        label: 'AlphaZero Pass & Voronoi Map',
        group: 'Tactics',
        description: 'Optimal pass recommender, passing sonar, and Kalman Voronoi control.',
        keywords: 'alphazero pass voronoi sonar',
        onSelect: () => selectWorkspace('tactics', 'passing'),
      },
      {
        id: 'ws-medical',
        label: 'Fatigue, Injury & Biomechanics',
        group: 'Medical',
        description: 'Workload injury risk forecasting and joint stress viewer.',
        keywords: 'fatigue injury biomechanics',
        onSelect: () => selectWorkspace('medical', 'medical'),
      },
      {
        id: 'ws-spatial-xr',
        label: '3D Board, WebAR & Digital Twin',
        group: 'Medical',
        description: 'Interactive 3D tactical board, AR tabletop view, and Vision Pro mode.',
        keywords: 'ar xr vision pro digital twin',
        onSelect: () => selectWorkspace('medical', 'spatial'),
      },
      {
        id: 'ws-ops-health',
        label: 'Live Microservice Health Probes',
        group: 'Ops',
        description: 'Real parallel health checks for Go (:8080), Flask (:5001), Express (:4000), Django (:8000).',
        keywords: 'health status latency grpc',
        onSelect: () => selectWorkspace('ops', 'infra'),
      },
      {
        id: 'ws-bracket',
        label: 'World Cup 2026 Bracket',
        group: 'Bracket',
        description: 'Interactive knockout bracket and Monte Carlo simulator.',
        keywords: 'world cup bracket monte carlo',
        onSelect: () => selectWorkspace('bracket', 'bracket'),
      },
      {
        id: 'act-copilot',
        label: 'Open DeepAssistant AI Co-Pilot',
        group: 'Action',
        description: 'Slide open the floating tactical AI chatbot drawer.',
        keywords: 'chat assistant ai copilot',
        onSelect: () => setCopilotOpen(true),
      },
      {
        id: 'act-sound',
        label: soundEnabled ? 'Mute Stadium Soundscape' : 'Enable Stadium Soundscape',
        group: 'Action',
        description: 'Toggle ambient stadium sound and UI audio cues.',
        keywords: 'audio mute sound',
        onSelect: toggleSound,
      },
    ],
    [soundEnabled]
  );

  const renderNavContent = (isCollapsed: boolean) => (
    <>
      <div className="ds-brand">
        <img src="/logo.png" alt="DeepStream" className="ds-brand-logo" />
        {!isCollapsed && (
          <div style={{ minWidth: 0 }}>
            <div className="ds-brand-title">DeepStream</div>
            <div className="ds-brand-sub">Broadcast AI Suite</div>
          </div>
        )}
      </div>

      {!isCollapsed && <div className="ds-nav-group-label">Workspaces</div>}
      <nav className="ds-nav-list" aria-label="Main workspaces">
        {WORKSPACES.map((ws) => {
          const active = activeTab === ws.id;
          return (
            <button
              key={ws.id}
              onClick={() => selectWorkspace(ws.id)}
              className={`ds-nav-item ${active ? 'active' : ''}`}
              title={ws.label}
            >
              {ws.icon}
              {!isCollapsed && (
                <>
                  <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {ws.label}
                  </span>
                  <span className="ds-nav-badge">{ws.badge}</span>
                </>
              )}
            </button>
          );
        })}
      </nav>

      <div className="ds-sidebar-footer">
        <button
          onClick={() => {
            setCopilotOpen(true);
            setMobileMenuOpen(false);
          }}
          className="ds-nav-item"
          style={{
            background: 'var(--ds-cyan-soft)',
            borderColor: 'rgba(56,189,248,0.28)',
            color: 'var(--ds-cyan)',
          }}
          title="Open AI Co-Pilot"
        >
          <MessageSquare size={17} />
          {!isCollapsed && <span>AI Co-Pilot</span>}
        </button>

        <button
          onClick={() => setSidebarCollapsed((c) => !c)}
          className="ds-nav-item"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          {!isCollapsed && <span>Collapse Rail</span>}
        </button>
      </div>
    </>
  );

  return (
    <div className="ds-shell">
      {/* Desktop Collapsible Sidebar Rail */}
      <aside className={`ds-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        {renderNavContent(sidebarCollapsed)}
      </aside>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              className="ds-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              className="ds-mobile-drawer"
              initial={{ x: -290 }}
              animate={{ x: 0 }}
              exit={{ x: -290 }}
              transition={{ duration: 0.22 }}
            >
              {renderNavContent(false)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="ds-main">
        {/* Sticky Broadcast Topbar */}
        <header className="ds-topbar">
          <div className="ds-topbar-left">
            <button
              className="ds-icon-btn ds-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={16} />
            </button>
            <span className="ds-live-pill">
              <span className="pulse-live" /> LIVE
            </span>
            <span className="ds-ticker">
              {selectedMatch?.name ?? 'Match Center'} &bull; xG{' '}
              {(selectedMatch?.homeTeam.xg ?? 1.65).toFixed(2)}–{(selectedMatch?.awayTeam.xg ?? 0.98).toFixed(2)} &bull;{' '}
              48/48 Modules Active
            </span>
          </div>

          <div className="ds-topbar-right">
            <button className="ds-cmd-trigger" onClick={() => setCmdOpen(true)} aria-label="Open quick switcher">
              <Search size={14} />
              <span>Quick Jump...</span>
              <span className="ds-kbd">Ctrl K</span>
            </button>
            <button
              onClick={toggleSound}
              className={`ds-icon-btn ${soundEnabled ? 'accent' : ''}`}
              title={soundEnabled ? 'Mute sound' : 'Enable ambient stadium sound'}
            >
              {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
            <button
              onClick={() => setCopilotOpen(true)}
              className="ds-icon-btn accent"
              title="Open DeepAssistant Co-Pilot"
            >
              <Sparkles size={14} />
              <span>Co-Pilot</span>
            </button>
          </div>
        </header>

        {/* Active Workspace Canvas */}
        <main className="ds-workspace">
          {/* Workspace Header + Segmented Sub-View Bar */}
          <div className="ds-ws-header">
            <div>
              <h1 className="ds-ws-title">{currentMeta.title}</h1>
              <p className="ds-ws-subtitle">{currentMeta.subtitle}</p>
            </div>
            {currentMeta.subViews.length > 1 && (
              <div className="ds-subnav" role="tablist" aria-label="Workspace views">
                {currentMeta.subViews.map((sv) => (
                  <button
                    key={sv.id}
                    role="tab"
                    aria-selected={subView === sv.id}
                    onClick={() => setSubView(sv.id)}
                    className={`ds-subnav-btn ${subView === sv.id ? 'active' : ''}`}
                  >
                    {sv.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {/* ==================== STADIUM & LIVE ==================== */}
            {activeTab === 'stadium' && (
              <motion.div
                key={`stadium-${subView}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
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

                {subView === 'overview' && (
                  <>
                    <div className="ds-card" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--ds-text-secondary)' }}>
                        <Eye size={15} color="var(--ds-emerald)" /> 3D Spatial Perspective
                      </span>
                      <div className="ds-subnav">
                        <button
                          className={`ds-subnav-btn ${viewPerspective === 'stadium3d' ? 'active' : ''}`}
                          onClick={() => setViewPerspective('stadium3d')}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <Landmark size={13} /> Stadium &amp; Seats
                          </span>
                        </button>
                        <button
                          className={`ds-subnav-btn ${viewPerspective === 'pitch3d' ? 'active' : ''}`}
                          onClick={() => setViewPerspective('pitch3d')}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <MapPin size={13} /> Tactical Pitch
                          </span>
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
                      <div className="ds-card">
                        <div className="ds-card-header">
                          <h3 className="ds-card-title">
                            <MapPin size={17} color="var(--ds-emerald)" /> {selectedMatch.venueName} — 3D Tactical Pitch
                          </h3>
                        </div>
                        <Stadium3D />
                      </div>
                    )}

                    <AudioVoiceControl />
                  </>
                )}

                {subView === 'analytics' && (
                  <div className="ds-bento-2">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      <div className="ds-card glass-panel-glow-blue">
                        <div className="ds-card-header">
                          <h3 className="ds-card-title">
                            <TrendingUp size={17} color="var(--ds-cyan)" /> Dynamic Attack Momentum
                          </h3>
                        </div>
                        <D3MomentumChart minute={minute} />
                      </div>

                      <div className="ds-card">
                        <div className="ds-card-header">
                          <h3 className="ds-card-title">
                            <Compass size={17} color="var(--ds-emerald)" /> Bayesian Calibration
                          </h3>
                        </div>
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

                      <div className="ds-card">
                        <div className="ds-card-header">
                          <h3 className="ds-card-title">
                            <Activity size={17} color="var(--ds-cyan)" /> SHAP Explainability Radar
                          </h3>
                        </div>
                        <ShapRadar
                          argentinaForm={teamAForm}
                          franceForm={teamBForm}
                          tacticalIndex={tacticalIndex}
                          staminaIndex={staminaIndex}
                          crowdFactor={crowdFactor}
                          weatherImpact={weatherImpact}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                      <div className="ds-card">
                        <ModelComparison winProb={winProb} drawProb={drawProb} lossProb={lossProb} />
                      </div>
                      <div className="ds-card">
                        <BettingSimulator winProb={winProb} drawProb={drawProb} lossProb={lossProb} />
                      </div>
                      <div className="ds-card">
                        <LiveCommentary
                          minute={minute}
                          plays={matchPlays}
                          homeCode={selectedMatch.homeTeam.abbreviation}
                          awayCode={selectedMatch.awayTeam.abbreviation}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {subView === 'gameplay' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <ComplexMatchGameplay />
                    <div className="ds-card">
                      <PassingNetwork />
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ==================== AI VISION STUDIO ==================== */}
            {activeTab === 'ai-vision' && (
              <motion.div
                key={`vision-${subView}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
              >
                {subView === 'yolo' && (
                  <>
                    <YOLO26AnalyticsStudio />
                    <NextGenStadiumStudio />
                  </>
                )}
                {subView === 'possession' && (
                  <>
                    <PossessionLiveDashboard />
                    <div className="ds-bento-2">
                      <GMMTeamClusterViewer />
                      <PlayerPossessionBreakdown />
                    </div>
                  </>
                )}
                {subView === 'physical' && (
                  <>
                    <div className="ds-bento-2">
                      <SpeedDistancePanel />
                      <PlayerHeatmapViewer />
                    </div>
                    <TacticalProfileCard />
                    <MatchReportPanel />
                  </>
                )}
              </motion.div>
            )}

            {/* ==================== TACTICS & SCOUTING ==================== */}
            {activeTab === 'tactics' && (
              <motion.div
                key={`tactics-${subView}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
              >
                {subView === 'scouting' && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        onClick={() => setRadarPlayer(FEATURED_RADAR_PLAYER)}
                        className="ds-icon-btn accent"
                      >
                        <Target size={14} /> Open Featured Player Radar (Bukayo Saka)
                      </button>
                    </div>
                    <div className="ds-bento-2">
                      <TacticalScenarioSimulator currentWinProb={winProb} />
                      <PlayerSimilarityScout />
                    </div>
                    <OpponentScoutingReport />
                  </>
                )}
                {subView === 'passing' && (
                  <div className="ds-bento-2">
                    <AlphaZeroPassRecommender />
                    <PassingSonarViewer />
                    <KalmanVoronoiControlMap />
                  </div>
                )}
                {subView === 'markets' && (
                  <div className="ds-bento-2">
                    <PlayerStockMarket />
                    <PredictiveFantasyCard />
                  </div>
                )}
                <PlayerRadarModal player={radarPlayer} onClose={() => setRadarPlayer(null)} />
              </motion.div>
            )}

            {/* ==================== MEDICAL & 3D/XR ==================== */}
            {activeTab === 'medical' && (
              <motion.div
                key={`medical-${subView}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="ds-bento-2"
              >
                {subView === 'medical' ? (
                  <>
                    <FatigueInjuryPredictor />
                    <BiomechanicalStressViewer />
                  </>
                ) : (
                  <>
                    <TacticalBoard3D />
                    <StadiumARView />
                    <SpatialVisionProView />
                    <StadiumDigitalTwin />
                  </>
                )}
              </motion.div>
            )}

            {/* ==================== OPS & TELEMETRY ==================== */}
            {activeTab === 'ops' && (
              <motion.div
                key={`ops-${subView}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
              >
                {subView === 'infra' ? (
                  <>
                    <ServicesHealthPulse />
                    <GRPCTelemetryStreamer />
                  </>
                ) : (
                  <div className="ds-bento-2">
                    <AICoManagerPanel />
                    <RefereeConsistencyScorecard />
                    <YouthAcademyTracker />
                    <IoTSmartBallViewer />
                    <VARVerdictAudio />
                  </div>
                )}
              </motion.div>
            )}

            {/* ==================== WORLD CUP BRACKET ==================== */}
            {activeTab === 'bracket' && (
              <motion.div
                key="bracket-view"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
              >
                <div className="ds-card" style={{ overflowX: 'auto' }}>
                  <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <h2
                      className="ds-display"
                      style={{
                        margin: 0,
                        fontSize: '26px',
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '10px',
                      }}
                    >
                      <Trophy size={26} color="var(--ds-amber)" /> World Cup Knockout Path
                    </h2>
                    <p style={{ margin: '6px 0 0', fontSize: '13px', color: 'var(--ds-text-secondary)' }}>
                      Monte Carlo forecasts coupled with real-time match probabilities.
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

      {/* Floating Slide-Over AI Co-Pilot Drawer */}
      <AnimatePresence>
        {copilotOpen && (
          <>
            <motion.div
              className="ds-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCopilotOpen(false)}
            />
            <motion.aside
              className="ds-drawer"
              initial={{ x: 460 }}
              animate={{ x: 0 }}
              exit={{ x: 460 }}
              transition={{ duration: 0.22 }}
              aria-label="DeepAssistant AI Co-Pilot"
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="ds-display" style={{ fontSize: '16px', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={16} color="var(--ds-emerald)" /> Tactical AI Co-Pilot
                </span>
                <button className="ds-icon-btn" onClick={() => setCopilotOpen(false)} aria-label="Close AI drawer">
                  <X size={15} />
                </button>
              </div>
              <div style={{ flex: 1, minHeight: 0 }}>
                <DeepAssistant matchName={selectedMatch.name} compact />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Global Ctrl+K Command Palette */}
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} actions={commandActions} />
    </div>
  );
}
