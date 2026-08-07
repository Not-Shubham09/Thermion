import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Cpu, ShieldCheck } from 'lucide-react';

interface LoadingScreenProps {
  onComplete?: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [logIndex, setLogIndex] = useState(0);

  const logs = [
    'BOOT SEQUENCE INITIALIZED...',
    'LOADING PINN / PINO RESIDUAL SOLVERS...',
    'MAPPING 3D CELL THERMOGRAPHY GRID...',
    'AGENTIC SAFETY MONITOR: ONLINE...',
    'THERMION ENTERPRISE PLATFORM READY.'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => onComplete && onComplete(), 400);
          return 100;
        }
        return prev + 25;
      });
      setLogIndex((prev) => (prev < logs.length - 1 ? prev + 1 : prev));
    }, 350);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {progress <= 100 && (
        <motion.div
          exit={{ opacity: 0, transition: { duration: 0.5 } }}
          className="fixed inset-0 z-50 bg-[#09090b] flex flex-col items-center justify-center p-6 text-center select-none"
        >
          {/* Glowing Emblem */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="relative flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-[0_0_50px_rgba(6,182,212,0.4)] mb-6"
          >
            <Flame className="w-10 h-10 text-black animate-pulse" />
          </motion.div>

          {/* Brand Title */}
          <h1 className="text-3xl font-extrabold tracking-widest text-white font-display uppercase mb-2">
            THERMION
          </h1>
          <p className="text-xs text-cyan-400 font-mono tracking-wider uppercase mb-8">
            Autonomous Battery Intelligence Platform
          </p>

          {/* Progress Bar Container */}
          <div className="w-64 sm:w-80 space-y-3">
            <div className="w-full h-1.5 bg-space-900 rounded-full overflow-hidden border border-white/10 p-0.5">
              <motion.div
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full shadow-[0_0_15px_#06b6d4]"
                style={{ width: `${progress}%` }}
                transition={{ ease: 'easeInOut' }}
              />
            </div>

            {/* Diagnostic Log */}
            <div className="flex justify-between items-center text-[11px] font-mono text-slate-400 px-1">
              <span className="text-cyan-400 font-semibold">{logs[logIndex]}</span>
              <span>{progress}%</span>
            </div>
          </div>

        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoadingScreen;
