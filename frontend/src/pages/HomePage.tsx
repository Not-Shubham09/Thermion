import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { HeroScene } from '../components/3d/HeroScene';
import { FocusMode } from '../components/3d/HeroCamera';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { GlassPanel } from '../components/ui/GlassPanel';
import { ScrollIndicator } from '../components/ui/ScrollIndicator';
import { Flame, Zap, ShieldCheck, Cpu, ArrowRight, Eye, Layers, Box, Crosshair, X } from 'lucide-react';

interface HomePageProps {
  onLaunchPlatform: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onLaunchPlatform }) => {
  const [focusMode, setFocusMode] = useState<FocusMode>('HERO');
  const [selectedCellId, setSelectedCellId] = useState<string | undefined>('CELL_1_4');

  return (
    <div className="relative w-full min-h-screen bg-[#09090b] text-slate-100 flex flex-col justify-between overflow-x-hidden">
      
      {/* Master 3D Hero R3F Scene */}
      <HeroScene
        focusMode={focusMode}
        selectedCellId={selectedCellId}
        onSelectCell={(id) => setSelectedCellId(id)}
        coreTemp={38.4}
      />

      {/* Radial Glow Overlay */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-950/20 via-[#09090b]/80 to-[#09090b] pointer-events-none" />

      {/* View Mode Focus Switcher Toolbar */}
      <div className="absolute top-20 right-6 z-20 flex flex-col space-y-2">
        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest text-right">
          3D CAMERA FOCUS:
        </span>
        <div className="flex flex-col space-y-1.5 bg-space-950/85 p-1.5 rounded-2xl border border-white/10 backdrop-blur-md">
          {[
            { id: 'HERO', label: 'Overview', icon: Box },
            { id: 'VEHICLE', label: 'EV Chassis', icon: Eye },
            { id: 'BATTERY', label: 'Battery Array', icon: Layers }
          ].map((mode) => {
            const Icon = mode.icon;
            const isActive = focusMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => setFocusMode(mode.id as FocusMode)}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/25'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Selected Cell Inspector Overlay */}
      {selectedCellId && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute bottom-28 left-6 z-20 w-72 p-4 rounded-2xl glass-panel border border-cyan-500/30 shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div className="flex items-center space-x-2 text-cyan-400">
              <Crosshair className="w-4 h-4" />
              <span className="text-xs font-mono font-bold uppercase">{selectedCellId} TELEMETRY</span>
            </div>
            <button
              onClick={() => setSelectedCellId(undefined)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-3 space-y-2 font-mono text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">PINN Core Temp:</span>
              <span className="font-bold text-amber-400">38.4°C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Voltage:</span>
              <span className="text-emerald-400">3.85 V</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Current Load:</span>
              <span className="text-cyan-400">4.2 A</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Health (SOH):</span>
              <span className="text-white">98.5%</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Hero Content Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 pt-16 pb-12 flex-1 flex flex-col justify-center min-h-[85vh]">
        
        {/* Top Announcement Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 flex items-center space-x-2"
        >
          <Badge variant="cyan" icon={Flame}>
            PINN/PINO AI ENGINE v2.4
          </Badge>
          <span className="text-xs font-mono text-slate-400 hidden sm:inline">
            Real-Time 3D Battery Core Physics
          </span>
        </motion.div>

        {/* Hero Main Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-4xl space-y-4"
        >
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white font-display tracking-tight uppercase leading-[1.1]">
            AUTONOMOUS <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-500">
              BATTERY INTELLIGENCE
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base lg:text-lg max-w-2xl leading-relaxed font-sans font-normal">
            Predict, monitor, and optimize internal cell thermal thermography in real-time. Thermion fuses physics-informed neural operators with autonomous LLM safety agents to eliminate degradation and prevent thermal runaways.
          </p>
        </motion.div>

        {/* Action CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-8 flex flex-wrap items-center gap-4"
        >
          <Button
            size="lg"
            variant="primary"
            icon={Zap}
            iconPosition="right"
            onClick={onLaunchPlatform}
          >
            ENTER PLATFORM
          </Button>

          <Button
            size="lg"
            variant="glass"
            icon={ArrowRight}
            iconPosition="right"
            onClick={onLaunchPlatform}
          >
            EXPLORE 3D TWIN
          </Button>
        </motion.div>

        {/* Live Industrial Stats Banner */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          <GlassPanel variant="standard" className="!p-4">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">Inference Latency</span>
            <div className="mt-1 flex items-baseline space-x-1">
              <span className="text-2xl lg:text-3xl font-extrabold text-cyan-400 font-display">0.01s</span>
              <span className="text-xs text-slate-400 font-mono">PyTorch</span>
            </div>
          </GlassPanel>

          <GlassPanel variant="standard" className="!p-4">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">PINN Physics Accuracy</span>
            <div className="mt-1 flex items-baseline space-x-1">
              <span className="text-2xl lg:text-3xl font-extrabold text-emerald-400 font-display">99.8%</span>
              <span className="text-xs text-slate-400 font-mono">Residual</span>
            </div>
          </GlassPanel>

          <GlassPanel variant="standard" className="!p-4">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">3D Mesh Resolution</span>
            <div className="mt-1 flex items-baseline space-x-1">
              <span className="text-2xl lg:text-3xl font-extrabold text-amber-400 font-display">125</span>
              <span className="text-xs text-slate-400 font-mono">Voxels/Cell</span>
            </div>
          </GlassPanel>

          <GlassPanel variant="standard" className="!p-4">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">Autonomous Agents</span>
            <div className="mt-1 flex items-baseline space-x-1">
              <span className="text-2xl lg:text-3xl font-extrabold text-white font-display">24/7</span>
              <span className="text-xs text-cyan-400 font-mono">Cognitive</span>
            </div>
          </GlassPanel>
        </motion.div>

        {/* Scroll Cue */}
        <div className="mt-12 flex justify-center">
          <ScrollIndicator />
        </div>

      </section>

      {/* Feature Architecture Cards Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 py-16">
        <div className="text-center space-y-2 mb-12">
          <Badge variant="cyan" icon={Layers}>
            SYSTEM BLUEPRINT
          </Badge>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white font-display uppercase tracking-tight">
            CORE PLATFORM MODULES
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 font-mono max-w-xl mx-auto">
            Decoupled operational layers connecting physical battery core thermography with agentic AI controllers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassPanel variant="glow" hoverEffect={true}>
            <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 w-fit mb-4">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white font-display uppercase mb-2">
              01. PINN & PINO AI Core
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Solves transient 3D heat equations in real-time. Predicts internal core temperature distributions from standard external telemetry without intrusive sensor grids.
            </p>
          </GlassPanel>

          <GlassPanel variant="glow" hoverEffect={true}>
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 w-fit mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white font-display uppercase mb-2">
              02. Cognitive Safety Agents
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Autonomous LLM safety monitors processing spatial temperature maps to detect localized hotspot risks and execute closed-loop cooling interventions.
            </p>
          </GlassPanel>

          <GlassPanel variant="glow" hoverEffect={true}>
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 w-fit mb-4">
              <Eye className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white font-display uppercase mb-2">
              03. 3D Digital Twin Engine
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              High-performance Three.js & R3F visualizer rendering interactive 3D thermal mesh grids, exploded pack assemblies, and active cooling fluid streams.
            </p>
          </GlassPanel>
        </div>
      </section>

    </div>
  );
};

export default HomePage;
