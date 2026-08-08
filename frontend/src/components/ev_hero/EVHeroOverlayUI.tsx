import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  ChevronRight,
  Volume2,
  VolumeX,
  RotateCcw,
  Sliders,
  Cpu,
  Activity,
  CheckCircle2,
  Gauge,
  Thermometer,
  ShieldAlert,
  LayoutDashboard,
  Layers,
  CpuIcon,
  LineChart,
  Bell,
  FileText,
  Settings,
  ArrowUpRight,
  RotateCw,
  ZoomIn,
  Move,
  Box,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { audioEngine } from '../../services/audioEngine';
import { ThermionEngineState } from '../../hooks/useThermionEngine';

interface EVHeroOverlayUIProps {
  scrollProgress: number;
  onScrollTo: (progress: number) => void;
  onOpenWizard: () => void;
  predictedTemp?: number;
  engine?: ThermionEngineState;
  onNavigateView?: (viewKey: string) => void;
  currentView?: string;
}

/* ────────────────────────────────────────────────
   STAGE MAP (matches EVHeroCanvas.tsx)
   0.00 – 0.08  Stage 1   Premium EV
   0.08 – 0.18  Stage 2   Doors open
   0.18 – 0.28  Stage 3   Translucent / battery glow
   0.28 – 0.40  Stage 4   Holographic dissolve
   0.40 – 0.50  Stage 5   Battery = sole hero
   0.50 – 0.60  Stage 6   Energy activation
   0.60 – 0.70  Stage 7   Exploded view
   0.70 – 0.78  Stage 8   Orbit exploded battery
   0.78 – 0.85  Stage 9   Zoom into single cell
   0.85 – 0.92  Stage 10  Thermal intelligence
   0.92 – 1.00  Stage 11  AI interface
   ──────────────────────────────────────────────── */

const AI_TELEMETRY_STEPS = [
  { id: 1, text: 'Connecting ECU...', latency: '4ms' },
  { id: 2, text: 'Reading Telemetry...', latency: '12ms' },
  { id: 3, text: 'Loading Neural Network (PINN-V4)...', latency: '28ms' },
  { id: 4, text: 'Running Physics Solver...', latency: '85ms' },
  { id: 5, text: 'Generating Prediction...', latency: '112ms' },
  { id: 6, text: 'Prediction Complete.', latency: '1.24s' },
];

export const EVHeroOverlayUI: React.FC<EVHeroOverlayUIProps> = ({
  scrollProgress,
  onScrollTo,
  onOpenWizard,
  predictedTemp = 32.4,
  engine,
  onNavigateView,
  currentView,
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const isDashboard = scrollProgress >= 0.92;

  const handleToggleMute = () => {
    const muted = audioEngine.toggleMute();
    setIsMuted(muted);
  };

  // Determine current stage label for the scrubber
  const stageLabel = useMemo(() => {
    if (scrollProgress < 0.08) return 'STAGE 01 · VEHICLE';
    if (scrollProgress < 0.18) return 'STAGE 02 · INSPECTION';
    if (scrollProgress < 0.28) return 'STAGE 03 · X-RAY';
    if (scrollProgress < 0.40) return 'STAGE 04 · DISSOLVE';
    if (scrollProgress < 0.50) return 'STAGE 05 · BATTERY HERO';
    if (scrollProgress < 0.60) return 'STAGE 06 · ACTIVATION';
    if (scrollProgress < 0.70) return 'STAGE 07 · DISASSEMBLY';
    if (scrollProgress < 0.78) return 'STAGE 08 · ORBIT';
    if (scrollProgress < 0.85) return 'STAGE 09 · CELL ZOOM';
    if (scrollProgress < 0.92) return 'STAGE 10 · THERMAL AI';
    return 'STAGE 11 · DASHBOARD';
  }, [scrollProgress]);

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-4 sm:p-6 font-mono text-[#F6F8FA] select-none">
      {/* ─── TOP HEADER ─── */}
      <div className="pointer-events-auto flex items-center justify-between w-full max-w-7xl mx-auto z-20">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-[#0a0f14]/80 border border-white/5 flex items-center justify-center backdrop-blur-xl shadow-lg shadow-[#3FD8FF]/10">
            <Zap className="w-5 h-5 text-[#3FD8FF]" />
          </div>
          <div>
            <h1 className="text-lg font-bold font-outfit tracking-wider text-[#F6F8FA]">
              THERMION
            </h1>
            <p className="text-[9px] text-[#3FD8FF] tracking-widest uppercase">
              Autonomous EV Battery Intelligence
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleToggleMute}
            className="p-2.5 rounded-xl bg-[#0a0f14]/80 hover:bg-[#171D25] border border-white/5 text-[#9DA8B5] hover:text-[#F6F8FA] backdrop-blur-xl transition-all cursor-pointer"
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-[#9DA8B5]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#3FD8FF]" />
            )}
          </button>

          {!isDashboard && (
            <button
              onClick={() => onScrollTo(0.93)}
              className="px-5 py-2 rounded-xl bg-[#3FD8FF] hover:bg-[#3FD8FF]/90 text-black font-extrabold text-xs transition-all duration-300 shadow-xl shadow-[#3FD8FF]/20 flex items-center space-x-2 cursor-pointer"
            >
              <span>Jump to Dashboard</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}

          {isDashboard && (
            <button
              onClick={onOpenWizard}
              className="px-4 py-2 rounded-xl bg-[#0a0f14]/80 hover:bg-[#171D25] border border-white/5 text-[#F6F8FA] font-medium text-xs backdrop-blur-xl transition-all duration-300 flex items-center space-x-2 shadow-xl cursor-pointer"
            >
              <Sliders className="w-4 h-4 text-[#3FD8FF]" />
              <span>Config Wizard</span>
            </button>
          )}
        </div>
      </div>

      {/* ─── CINEMATIC HUD OVERLAYS ─── */}
      {!isDashboard && (
        <div className="max-w-xl my-auto pointer-events-none space-y-4 z-10">
          <AnimatePresence mode="wait">
            {/* Stage 1: Hero Reveal */}
            {scrollProgress < 0.08 && (
              <motion.div
                key="s1"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.6 }}
                className="space-y-5 text-center max-w-lg mx-auto"
              >
                <div className="w-16 h-16 mx-auto rounded-2xl bg-[#0a0f14]/60 border border-white/5 flex items-center justify-center backdrop-blur-xl shadow-2xl shadow-[#3FD8FF]/20">
                  <Zap className="w-8 h-8 text-[#3FD8FF]" />
                </div>
                <h1 className="text-5xl sm:text-7xl font-black font-outfit text-[#F6F8FA] tracking-wider">
                  THERMION
                </h1>
                <p className="text-xs text-[#3FD8FF] tracking-[0.3em] uppercase">
                  Autonomous EV Battery Platform
                </p>
                <p className="text-sm text-[#9DA8B5] font-sans">
                  Predict · Prevent · Perform
                </p>
              </motion.div>
            )}

            {/* Stage 2: Inspection */}
            {scrollProgress >= 0.08 && scrollProgress < 0.18 && (
              <motion.div
                key="s2"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.5 }}
                className="space-y-2"
              >
                <span className="inline-block px-3 py-1 rounded-full bg-[#3FD8FF]/10 border border-[#3FD8FF]/20 text-[#3FD8FF] text-[11px] font-bold">
                  STAGE 02 · VEHICLE INSPECTION
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold font-outfit text-[#F6F8FA]">
                  PREPARING FOR ACCESS
                </h2>
                <p className="text-[#9DA8B5] text-sm font-sans max-w-md">
                  Doors, frunk, and trunk open. The vehicle prepares for
                  intelligent thermal inspection.
                </p>
              </motion.div>
            )}

            {/* Stage 3: X-Ray */}
            {scrollProgress >= 0.18 && scrollProgress < 0.28 && (
              <motion.div
                key="s3"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.5 }}
                className="space-y-2"
              >
                <span className="inline-block px-3 py-1 rounded-full bg-[#3FD8FF]/10 border border-[#3FD8FF]/20 text-[#3FD8FF] text-[11px] font-bold">
                  STAGE 03 · STRUCTURAL X-RAY
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold font-outfit text-[#F6F8FA]">
                  REVEALING THE HEART
                </h2>
                <p className="text-[#9DA8B5] text-sm font-sans max-w-md">
                  The chassis becomes translucent. A soft blue glow emerges from
                  deep within the vehicle architecture.
                </p>
              </motion.div>
            )}

            {/* Stage 4: Holographic Dissolve */}
            {scrollProgress >= 0.28 && scrollProgress < 0.40 && (
              <motion.div
                key="s4"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.5 }}
                className="space-y-2"
              >
                <span className="inline-block px-3 py-1 rounded-full bg-[#3FD8FF]/10 border border-[#3FD8FF]/20 text-[#3FD8FF] text-[11px] font-bold">
                  STAGE 04 · HOLOGRAPHIC DISSOLVE
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold font-outfit text-[#F6F8FA]">
                  ISOLATING CORE ARCHITECTURE
                </h2>
                <p className="text-[#9DA8B5] text-sm font-sans max-w-md">
                  The vehicle silhouette dissolves into light. Only the
                  structural battery pack remains.
                </p>
              </motion.div>
            )}

            {/* Stage 5: Battery Hero */}
            {scrollProgress >= 0.40 && scrollProgress < 0.50 && (
              <motion.div
                key="s5"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="space-y-2 text-center max-w-lg mx-auto"
              >
                <span className="inline-block px-3 py-1 rounded-full bg-[#3FD8FF]/10 border border-[#3FD8FF]/20 text-[#3FD8FF] text-[11px] font-bold">
                  STAGE 05 · THE HEART OF THERMION
                </span>
                <h2 className="text-4xl sm:text-6xl font-black font-outfit text-[#F6F8FA]">
                  THIS IS WHAT WE PROTECT
                </h2>
                <p className="text-[#9DA8B5] text-sm font-sans">
                  6,217 cells. 4 cooling zones. 1 mission.
                </p>
              </motion.div>
            )}

            {/* Stage 6: Energy Activation */}
            {scrollProgress >= 0.50 && scrollProgress < 0.60 && (
              <motion.div
                key="s6"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.5 }}
                className="space-y-2"
              >
                <span className="inline-block px-3 py-1 rounded-full bg-[#3FD8FF]/10 border border-[#3FD8FF]/20 text-[#3FD8FF] text-[11px] font-bold">
                  STAGE 06 · ENERGY ACTIVATION
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold font-outfit text-[#F6F8FA]">
                  LIVE ELECTRICAL ARCHITECTURE
                </h2>
                <p className="text-[#9DA8B5] text-sm font-sans max-w-md">
                  Current flows through copper busbars. Coolant circulates.
                  Every cell pulses with energy.
                </p>
              </motion.div>
            )}

            {/* Stage 7: Exploded View */}
            {scrollProgress >= 0.60 && scrollProgress < 0.70 && (
              <motion.div
                key="s7"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.5 }}
                className="space-y-2"
              >
                <span className="inline-block px-3 py-1 rounded-full bg-[#3FD8FF]/10 border border-[#3FD8FF]/20 text-[#3FD8FF] text-[11px] font-bold">
                  STAGE 07 · ENGINEERING DISASSEMBLY
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold font-outfit text-[#F6F8FA]">
                  7 PRECISION LAYERS
                </h2>
                <p className="text-[#9DA8B5] text-sm font-sans max-w-md">
                  Top Cover · Cold Plate · Busbars · Modules · Cells · Channels
                  · Base Frame
                </p>
              </motion.div>
            )}

            {/* Stage 8: Orbit */}
            {scrollProgress >= 0.70 && scrollProgress < 0.78 && (
              <motion.div
                key="s8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-2"
              >
                <span className="inline-block px-3 py-1 rounded-full bg-[#3FD8FF]/10 border border-[#3FD8FF]/20 text-[#3FD8FF] text-[11px] font-bold">
                  STAGE 08 · STRUCTURAL INSPECTION
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold font-outfit text-[#F6F8FA]">
                  EVERY LAYER MATTERS
                </h2>
              </motion.div>
            )}

            {/* Stage 9: Cell Zoom */}
            {scrollProgress >= 0.78 && scrollProgress < 0.85 && (
              <motion.div
                key="s9"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="space-y-2"
              >
                <span className="inline-block px-3 py-1 rounded-full bg-[#3FD8FF]/10 border border-[#3FD8FF]/20 text-[#3FD8FF] text-[11px] font-bold">
                  STAGE 09 · CELL INTELLIGENCE
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold font-outfit text-[#F6F8FA]">
                  INSIDE THE CELL
                </h2>
                <p className="text-[#9DA8B5] text-sm font-sans max-w-md">
                  One cell. Billions of reactions. Thermion watches them all.
                </p>
              </motion.div>
            )}

            {/* Stage 10: Thermal Intelligence */}
            {scrollProgress >= 0.85 && scrollProgress < 0.92 && (
              <motion.div
                key="s10"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="p-5 rounded-2xl bg-[#0a0f14]/85 border border-[#3FD8FF]/20 backdrop-blur-xl space-y-3 shadow-2xl max-w-md"
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center space-x-2">
                    <Cpu className="w-4 h-4 text-[#3FD8FF] animate-pulse" />
                    <span className="text-xs font-bold text-[#3FD8FF] uppercase">
                      STAGE 10 · AI INFERENCE
                    </span>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    engine?.isBackendConnected
                      ? 'bg-[#00D27A]/20 text-[#00D27A]'
                      : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    {engine?.isBackendConnected ? 'LIVE API' : 'SIMULATION'}
                  </span>
                </div>
                <div className="space-y-2 text-xs font-mono">
                  {(engine?.aiSteps ?? []).map((step, idx) => {
                    const isComplete = step.status === 'complete';
                    const isRunning = step.status === 'running';
                    const isError = step.status === 'error';
                    return (
                      <div
                        key={step.id}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-2">
                          <CheckCircle2
                            className={`w-3.5 h-3.5 ${
                              isComplete
                                ? 'text-[#00D27A]'
                                : isRunning
                                  ? 'text-[#3FD8FF] animate-spin'
                                  : isError
                                    ? 'text-red-500'
                                    : 'text-[#2a3040]'
                            }`}
                          />
                          <span
                            className={
                              isComplete
                                ? 'text-white'
                                : isRunning
                                  ? 'text-[#3FD8FF]'
                                  : isError
                                    ? 'text-red-400'
                                    : 'text-[#4a5568]'
                            }
                          >
                            {step.label}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#4a5568] font-mono">
                          {step.latencyMs !== undefined ? `${step.latencyMs}ms` : isComplete ? 'ok' : '...'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ─── STAGE 11: INTEGRATED DASHBOARD ─── */}
      {isDashboard && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="pointer-events-auto fixed inset-0 z-20 flex p-4 sm:p-6 gap-5 overflow-hidden bg-[#020304]/50 backdrop-blur-sm"
        >
          {/* Left Sidebar */}
          <div className="w-60 rounded-2xl bg-[#0a0f14]/90 border border-white/5 p-4 flex flex-col justify-between shadow-2xl backdrop-blur-xl">
            <div className="space-y-5">
              <div className="flex items-center space-x-3 px-2">
                <div className="w-8 h-8 rounded-lg bg-[#171D25] border border-white/5 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-[#3FD8FF]" />
                </div>
                <div>
                  <h2 className="text-sm font-bold font-outfit text-white">
                    THERMION
                  </h2>
                  <p className="text-[9px] text-[#3FD8FF] uppercase">
                    AI Battery Platform
                  </p>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                {[
                  { name: 'Vehicle Connection', key: 'vehicle', icon: Wifi },
                  { name: 'Dashboard', key: 'dashboard', icon: LayoutDashboard },
                  { name: 'Digital Twin', key: 'twin', icon: Layers },
                  { name: 'Battery Systems', key: 'systems', icon: CpuIcon },
                  { name: 'AI Predictions', key: 'predictions', icon: LineChart },
                  { name: 'Analytics', key: 'analytics', icon: Activity },
                  { name: 'Alerts', key: 'alerts', icon: Bell },
                  { name: 'Reports', key: 'reports', icon: FileText },
                  { name: 'Settings', key: 'settings', icon: Settings },
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = (currentView ?? 'dashboard') === item.key || activeTab === item.name;
                  return (
                    <button
                      key={item.name}
                      onClick={() => {
                        setActiveTab(item.name);
                        if (onNavigateView) onNavigateView(item.key);
                      }}
                      className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#3FD8FF]/10 text-[#3FD8FF] border border-[#3FD8FF]/20 font-bold'
                          : 'text-[#9DA8B5] hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#171D25] border border-white/5 space-y-1 text-[11px]">
              <div className="flex items-center space-x-2">
                <div
                  className={`w-2 h-2 rounded-full ${
                    engine?.isBackendConnected
                      ? 'bg-[#00D27A] animate-ping'
                      : 'bg-amber-400 animate-pulse'
                  }`}
                />
                <span className="font-bold text-[#F6F8FA]">
                  {engine?.isBackendConnected ? 'BACKEND CONNECTED' : 'ENGINE DEMO MODE'}
                </span>
              </div>
              <p className={engine?.isBackendConnected ? 'text-[#00D27A] text-[10px]' : 'text-amber-400 text-[10px]'}>
                {engine?.isBackendConnected
                  ? 'FastAPI v1 · PyTorch PINN-V4'
                  : 'Physics-Based Simulation'}
              </p>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col justify-between space-y-4">
            {/* Header bar */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#0a0f14]/85 border border-white/5 backdrop-blur-xl">
              <div>
                <h3 className="text-sm font-bold font-outfit text-white">
                  STAGE 11 · INTELLIGENT DIGITAL TWIN
                </h3>
                <p className="text-[10px] text-[#9DA8B5]">
                  Battery remains visible. Dashboard frames the intelligence.
                </p>
              </div>
              <div className="flex items-center space-x-2 text-xs">
                {[
                  { icon: RotateCw, label: 'Rotate' },
                  { icon: ZoomIn, label: 'Zoom' },
                  { icon: Move, label: 'Pan' },
                  { icon: Layers, label: 'Explode' },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#171D25] border border-white/5 text-[#9DA8B5] hover:text-white cursor-pointer transition-all"
                  >
                    <btn.icon className="w-3.5 h-3.5 text-[#3FD8FF]" />
                    <span>{btn.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Timeline chart */}
            <div className="p-4 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-2 backdrop-blur-xl">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white uppercase tracking-wider">
                  PREDICTION TIMELINE
                </span>
                <span className="text-[10px] text-[#00D27A]">● Live</span>
              </div>
              <div className="h-16 w-full flex items-end space-x-1">
                {Array.from({ length: 40 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-gradient-to-t from-[#3FD8FF]/20 to-[#3FD8FF] rounded-t transition-all"
                    style={{
                      height: `${30 + Math.sin(i * 0.4) * 25}%`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right Metrics */}
          <div className="w-72 space-y-4 overflow-y-auto">
            <div className="p-4 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-3 backdrop-blur-xl">
              <span className="text-[11px] font-bold text-[#9DA8B5] uppercase">
                LIVE OVERVIEW
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  {
                    label: 'Battery Health',
                    value: engine?.batteryHealthPct ? `${engine.batteryHealthPct.toFixed(1)}%` : '97.3%',
                    sub: engine?.batteryHealthPct ? (engine.batteryHealthPct >= 90 ? 'Healthy' : 'Degraded') : 'Healthy',
                    color: '#00D27A',
                  },
                  {
                    label: 'Risk Level',
                    value: engine?.riskLevel ?? 'Low',
                    sub: engine?.riskLevel === 'High' ? 'Critical' : 'Nominal',
                    color: engine?.riskLevel === 'High' ? '#ef4444' : engine?.riskLevel === 'Medium' ? '#f59e0b' : '#00D27A',
                  },
                  {
                    label: 'Temperature',
                    value: `${(engine?.maxTemp ?? predictedTemp).toFixed(1)}°C`,
                    sub: (engine?.maxTemp ?? predictedTemp) > 45 ? 'Elevated' : 'Optimal',
                    color: (engine?.maxTemp ?? predictedTemp) > 45 ? '#f59e0b' : '#3FD8FF',
                  },
                  {
                    label: 'Cells Monitored',
                    value: engine?.cellsMonitored ? engine.cellsMonitored.toLocaleString() : '6,217',
                    sub: 'Live PINN',
                    color: '#F6F8FA',
                  },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="p-3 rounded-xl bg-[#171D25] border border-white/5"
                  >
                    <span className="text-[10px] text-[#9DA8B5]">
                      {card.label}
                    </span>
                    <p
                      className="text-xl font-bold font-outfit"
                      style={{ color: card.color }}
                    >
                      {card.value}
                    </p>
                    <span
                      className="text-[9px]"
                      style={{ color: card.color }}
                    >
                      {card.sub}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Prediction */}
            <div className="p-4 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-3 text-center backdrop-blur-xl">
              <span className="text-[11px] font-bold text-[#9DA8B5] uppercase block text-left">
                AI PREDICTION
              </span>
              <div className="relative w-28 h-28 mx-auto flex flex-col items-center justify-center rounded-full border-4 border-[#00D27A]/30 bg-[#171D25]">
                <span className="text-xs text-[#9DA8B5]">Failure Prob</span>
                <span className="text-xl font-black font-outfit text-[#00D27A]">
                  {(engine?.failureProbPct ?? 2.38).toFixed(2)}%
                </span>
                <span className="text-[9px] text-[#00D27A]">
                  {(engine?.failureProbPct ?? 2.38) > 10 ? 'High Risk' : 'Nominal'}
                </span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-white/5">
                <span className="text-[#9DA8B5]">
                  Confidence:{' '}
                  <strong className="text-white">
                    {(engine?.confidencePct ?? 91.7).toFixed(1)}%
                  </strong>
                </span>
                <span className="text-[#9DA8B5]">
                  Inference:{' '}
                  <strong className="text-[#3FD8FF]">
                    {(engine?.inferenceTimeSec ?? 1.24).toFixed(2)}s
                  </strong>
                </span>
              </div>
            </div>

            {/* Recommendation */}
            <div className="p-4 rounded-2xl bg-[#0a0f14]/85 border border-[#00D27A]/20 space-y-2 backdrop-blur-xl">
              <div className="flex items-center justify-between text-xs text-[#00D27A]">
                <span className="font-bold uppercase">
                  {engine?.recommendationTitle ?? 'AI RECOMMENDATION'}
                </span>
                <ArrowUpRight className="w-4 h-4" />
              </div>
              <p className="text-xs font-sans text-white">
                {engine?.recommendationText ?? 'Continue normal operation. No maintenance required.'}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* ─── BOTTOM SCRUBBER BAR ─── */}
      <div className="pointer-events-auto w-full max-w-7xl mx-auto flex items-center justify-between bg-[#0a0f14]/85 border border-white/5 p-3 px-5 rounded-2xl backdrop-blur-xl shadow-2xl z-20">
        <button
          onClick={() => onScrollTo(0.0)}
          className="p-2 rounded-xl bg-[#171D25] border border-white/5 text-[#9DA8B5] hover:text-[#F6F8FA] cursor-pointer transition-all"
          title="Restart"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <span className="text-[10px] text-[#3FD8FF] font-bold tracking-wider w-40 text-center">
          {stageLabel}
        </span>

        <div className="flex items-center space-x-3 flex-1 max-w-sm mx-4">
          <span className="text-[11px] font-mono text-[#3FD8FF] w-10">
            {Math.round(scrollProgress * 100)}%
          </span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.005"
            value={scrollProgress}
            onChange={(e) => onScrollTo(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-[#171D25] rounded-lg appearance-none cursor-pointer accent-[#3FD8FF]"
          />
          <span className="text-[11px] font-mono text-[#9DA8B5] w-10 text-right">
            100%
          </span>
        </div>

        <button
          onClick={() => onScrollTo(isDashboard ? 0.0 : 0.93)}
          className="px-4 py-2 rounded-xl bg-[#171D25] border border-white/5 text-xs text-[#F6F8FA] hover:text-[#3FD8FF] transition-all cursor-pointer font-mono"
        >
          {isDashboard ? 'Restart Story' : 'Skip →'}
        </button>
      </div>
    </div>
  );
};

export default EVHeroOverlayUI;
