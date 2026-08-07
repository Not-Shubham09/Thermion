import React from 'react';
import { motion } from 'framer-motion';
import { HeroScene } from '../components/3d/HeroScene';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { GlassPanel } from '../components/ui/GlassPanel';
import { ScrollIndicator } from '../components/ui/ScrollIndicator';
import { Flame, Zap, ShieldCheck, Cpu, ArrowRight, Activity, Eye, Layers } from 'lucide-react';

interface HomePageProps {
  onLaunchPlatform: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onLaunchPlatform }) => {
  return (
    <div className="relative w-full min-h-screen bg-[#09090b] text-slate-100 flex flex-col justify-between overflow-x-hidden">
      
      {/* 3D R3F Background Scene */}
      <HeroScene />

      {/* Radial Gradient Backdrop Glow Overlay */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-950/20 via-[#09090b]/80 to-[#09090b] pointer-events-none" />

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
            Solving 3D Heat Equations in Real-Time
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
