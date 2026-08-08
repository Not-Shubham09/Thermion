import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, ShieldCheck, Activity, ChevronRight, Zap, Flame } from 'lucide-react';

interface OverlayUIProps {
  scrollProgress: number;
  onLaunchWizard: () => void;
  onOpenDigitalTwin: () => void;
  predictedTemp?: number;
}

export const CinematicOverlayUI: React.FC<OverlayUIProps> = ({
  scrollProgress,
  onLaunchWizard,
  onOpenDigitalTwin,
  predictedTemp = 38.4,
}) => {
  const p = Math.min(1.0, Math.max(0.0, scrollProgress));

  // Determine Active Cinematic Story Stage
  const stage =
    p < 0.15 ? 1 : p < 0.35 ? 2 : p < 0.55 ? 3 : p < 0.75 ? 4 : p < 0.90 ? 5 : 6;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between p-6 sm:p-10">
      
      {/* Top Navbar HUD Overlay */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="flex items-center justify-between w-full max-w-7xl mx-auto"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-outfit tracking-wider text-white">THERMION</h1>
            <p className="text-xs text-cyan-400 font-mono tracking-widest uppercase">Battery Intelligence Platform</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pointer-events-auto flex items-center gap-4">
          <button
            onClick={onLaunchWizard}
            className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-medium text-sm backdrop-blur-md transition-all duration-300 flex items-center gap-2 shadow-lg"
          >
            <SlidersIcon className="w-4 h-4 text-cyan-400" />
            Config Wizard
          </button>
          <button
            onClick={onOpenDigitalTwin}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-sm transition-all duration-300 shadow-xl shadow-cyan-500/25 flex items-center gap-2"
          >
            Digital Twin 3D
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>

      {/* Floating Story Text HUD (Center Left) */}
      <div className="max-w-xl my-auto">
        <AnimatePresence mode="wait">
          {stage === 1 && (
            <motion.div
              key="stage1"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono">
                <Cpu className="w-3.5 h-3.5" /> PyTorch Neural Operator Engine
              </div>
              <h2 className="text-4xl sm:text-6xl font-extrabold font-outfit text-white leading-tight">
                PHYSICS-INFORMED <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400">
                  BATTERY SOLVERS
                </span>
              </h2>
              <p className="text-slate-300 text-base leading-relaxed">
                Predicting transient cell core temperatures in sub-15ms latency to prevent thermal runaway before surface thermistors react.
              </p>
            </motion.div>
          )}

          {stage === 2 && (
            <motion.div
              key="stage2"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-mono">
                <Activity className="w-3.5 h-3.5" /> Hardware-in-the-Loop Simulation
              </div>
              <h2 className="text-4xl sm:text-5xl font-bold font-outfit text-white">
                360° VEHICLE DISCOVERY
              </h2>
              <p className="text-slate-300 text-base">
                Continuous real-time telemetry streaming across battery pack floorpan architectures.
              </p>
            </motion.div>
          )}

          {stage === 3 && (
            <motion.div
              key="stage3"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
                <ShieldCheck className="w-3.5 h-3.5" /> Mechanical Articulation
              </div>
              <h2 className="text-4xl sm:text-5xl font-bold font-outfit text-white">
                INTERNAL PACK EXPOSURE
              </h2>
              <p className="text-slate-300 text-base">
                Automated vehicle shell lifting reveals internal module layout, copper busbar circuits, and cooling plates.
              </p>
            </motion.div>
          )}

          {stage === 4 && (
            <motion.div
              key="stage4"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.6 }}
              className="space-y-4"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono">
                <Flame className="w-3.5 h-3.5" /> Exploded Layer Elevation
              </div>
              <h2 className="text-4xl sm:text-5xl font-bold font-outfit text-white">
                3D VOXEL HEATMAP GRID
              </h2>
              <p className="text-slate-300 text-base">
                Decoupled spatial dissipation kernels reconstruct internal thermal gradients across 75 discrete voxel nodes.
              </p>
            </motion.div>
          )}

          {stage >= 5 && (
            <motion.div
              key="stage5"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="p-6 rounded-2xl bg-slate-900/80 border border-cyan-500/30 backdrop-blur-xl shadow-2xl space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">LIVE BACKEND INFERENCE</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold">200 OK</span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-extrabold font-outfit text-white">{predictedTemp.toFixed(1)}°C</span>
                <span className="text-sm font-medium text-slate-400">Predicted Core Temperature</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 via-amber-500 to-red-500 transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(0, ((predictedTemp - 25) / 35) * 100))}%` }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Scroll Progress Bar Indicator */}
      <div className="w-full max-w-7xl mx-auto flex items-center justify-between text-xs font-mono text-slate-400">
        <span>STAGE 0{stage} // 06</span>
        <div className="w-48 bg-white/10 h-1 rounded-full overflow-hidden">
          <div className="bg-cyan-400 h-full transition-all duration-150" style={{ width: `${p * 100}%` }} />
        </div>
        <span>SCROLL TO DISCOVER</span>
      </div>

    </div>
  );
};

function SlidersIcon(props: any) {
  return (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
    </svg>
  );
}
