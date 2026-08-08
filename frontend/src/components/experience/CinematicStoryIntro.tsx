import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ShieldCheck, Cpu, Flame, Zap } from 'lucide-react';
import { CinematicHeroCanvas } from '../3d/CinematicHero/CinematicHeroCanvas';

interface StoryIntroProps {
  onEnterDashboard: () => void;
  onOpenWizard: () => void;
}

export const CinematicStoryIntro: React.FC<StoryIntroProps> = ({ onEnterDashboard, onOpenWizard }) => {
  const [scrollProgress, setScrollProgress] = useState(0);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const maxScroll = target.scrollHeight - target.clientHeight;
    if (maxScroll > 0) {
      setScrollProgress(target.scrollTop / maxScroll);
    }
  };

  return (
    <div
      onScroll={handleScroll}
      className="relative w-full h-screen overflow-y-auto overflow-x-hidden snap-y snap-mandatory bg-[#040507] text-white selection:bg-cyan-500 selection:text-white"
    >
      {/* Fixed 3D WebGL Canvas responding to scroll progress */}
      <div className="fixed inset-0 z-0">
        <CinematicHeroCanvas
          scrollProgress={scrollProgress}
          onLaunchWizard={onOpenWizard}
          onOpenDigitalTwin={onEnterDashboard}
          predictedTemp={38.4}
        />
      </div>

      {/* Snap Scroll Sections (Scenes 1 -> 7) */}
      
      {/* Scene 1: Black Screen & Thermion Logo Fade-In */}
      <section className="relative z-10 h-screen snap-start flex flex-col items-center justify-center p-8 text-center bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2 }}
          className="space-y-6 max-w-3xl"
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-2xl shadow-cyan-500/40">
            <Zap className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-6xl sm:text-8xl font-black font-outfit tracking-wider text-white">
            THERMION
          </h1>
          <p className="text-xs font-mono text-cyan-400 tracking-[0.4em] uppercase">
            Autonomous Battery Intelligence System
          </p>
        </motion.div>
      </section>

      {/* Scene 2: Minimalist Tagline */}
      <section className="relative z-10 h-screen snap-start flex flex-col items-center justify-center p-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-4 max-w-4xl"
        >
          <span className="px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono tracking-widest uppercase">
            PHYSICS-INFORMED AI INFRASTRUCTURE
          </span>
          <h2 className="text-4xl sm:text-7xl font-bold font-outfit text-white leading-tight">
            Predicting Battery Failures <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400">
              Before They Happen.
            </span>
          </h2>
        </motion.div>
      </section>

      {/* Scene 3: Studio Vehicle Reveal */}
      <section className="relative z-10 h-screen snap-start flex flex-col justify-end p-12">
        <div className="max-w-xl p-8 rounded-3xl bg-slate-900/70 border border-white/10 backdrop-blur-xl space-y-3">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-mono">
            <Cpu className="w-4 h-4" /> SCENE 03 // VEHICLE CHASSIS
          </div>
          <h3 className="text-3xl font-bold font-outfit text-white">360° Predictive Telemetry</h3>
          <p className="text-slate-300 text-sm">
            Continuous real-time core temperature monitoring across high-voltage EV battery floorpans.
          </p>
        </div>
      </section>

      {/* Scene 4: Transparent Body & Battery Exposure */}
      <section className="relative z-10 h-screen snap-start flex flex-col justify-end p-12">
        <div className="max-w-xl p-8 rounded-3xl bg-slate-900/70 border border-cyan-500/30 backdrop-blur-xl space-y-3">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono">
            <ShieldCheck className="w-4 h-4" /> SCENE 04 // INTERNAL EXPOSURE
          </div>
          <h3 className="text-3xl font-bold font-outfit text-white">Chassis Articulation</h3>
          <p className="text-slate-300 text-sm">
            Separating outer body panels to reveal integrated modular battery pack architectures.
          </p>
        </div>
      </section>

      {/* Scene 5: Exploded Battery Pack Layers */}
      <section className="relative z-10 h-screen snap-start flex flex-col justify-end p-12">
        <div className="max-w-xl p-8 rounded-3xl bg-slate-900/70 border border-amber-500/30 backdrop-blur-xl space-y-3">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-mono">
            <Flame className="w-4 h-4" /> SCENE 05 // LAYER ELEVATION
          </div>
          <h3 className="text-3xl font-bold font-outfit text-white">3D Voxel Heatmap Grid</h3>
          <p className="text-slate-300 text-sm">
            Decoupled spatial dissipation kernels reconstruct internal thermal gradients across 75 discrete voxel nodes.
          </p>
        </div>
      </section>

      {/* Scene 6 & 7: Macro Zoom & Launch Platform CTA */}
      <section className="relative z-10 h-screen snap-start flex flex-col items-center justify-center p-8 text-center bg-black/40 backdrop-blur-md space-y-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="space-y-4 max-w-2xl"
        >
          <span className="text-xs font-mono text-cyan-400 tracking-widest uppercase">READY FOR DEPLOYMENT</span>
          <h2 className="text-4xl sm:text-6xl font-extrabold font-outfit text-white">
            EXPLORE THE DIGITAL TWIN
          </h2>
          <p className="text-slate-300 text-base">
            Access interactive 3D inspection, live AI thermal predictions, and automated risk mitigations.
          </p>
        </motion.div>

        <div className="flex items-center gap-6">
          <button
            onClick={onOpenWizard}
            className="px-8 py-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-base backdrop-blur-xl transition-all duration-300 shadow-xl"
          >
            Configure Wizard
          </button>
          <button
            onClick={onEnterDashboard}
            className="px-10 py-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-white font-bold text-base transition-all duration-300 shadow-2xl shadow-cyan-500/30 flex items-center gap-3"
          >
            Launch Platform
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </section>

    </div>
  );
};
