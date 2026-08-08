import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cpu, ShieldCheck, Activity, Flame, CheckCircle2 } from 'lucide-react';

interface AIThinkingProps {
  onComplete: () => void;
}

const STEPS = [
  { id: 'telemetry', text: 'ANALYZING LIVE TELEMETRY STREAM...', icon: Activity, duration: 600 },
  { id: 'neural', text: 'LOADING PYTORCH NEURAL MODEL...', icon: Cpu, duration: 700 },
  { id: 'thermal', text: 'EVALUATING 3D THERMAL FIELD & VOXELS...', icon: Flame, duration: 700 },
  { id: 'physics', text: 'RUNNING PHYSICS BOUNDARY VALIDATION...', icon: ShieldCheck, duration: 600 },
  { id: 'complete', text: 'PREDICTION COMPLETE // INFERENCE LATENCY 12.4ms', icon: CheckCircle2, duration: 800 },
];

export const AIThinkingSequence: React.FC<AIThinkingProps> = ({ onComplete }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    if (currentStepIndex < STEPS.length - 1) {
      const timer = setTimeout(() => {
        setCurrentStepIndex((prev) => prev + 1);
      }, STEPS[currentStepIndex].duration);
      return () => clearTimeout(timer);
    } else {
      const finalTimer = setTimeout(() => {
        onComplete();
      }, STEPS[currentStepIndex].duration);
      return () => clearTimeout(finalTimer);
    }
  }, [currentStepIndex, onComplete]);

  const currentStep = STEPS[currentStepIndex];
  const IconComponent = currentStep.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#040507]/90 backdrop-blur-2xl">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg p-8 rounded-3xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl shadow-cyan-500/20 text-center space-y-6"
      >
        {/* Animated AI Brain Glow Icon */}
        <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-cyan-500/20 animate-ping" />
          <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <IconComponent className="w-8 h-8 text-white animate-pulse" />
          </div>
        </div>

        {/* Status Text & Step Animation */}
        <div className="space-y-2">
          <span className="text-xs font-mono text-cyan-400 tracking-widest uppercase">THERMION AI INFERENCE ENGINE</span>
          <AnimatePresence mode="wait">
            <motion.h3
              key={currentStep.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-lg font-bold font-mono text-white tracking-wide"
            >
              {currentStep.text}
            </motion.h3>
          </AnimatePresence>
        </div>

        {/* Step Progress Bar */}
        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden p-0.5 border border-white/5">
          <motion.div
            className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-400 rounded-full"
            initial={{ width: '0%' }}
            animate={{ width: `${((currentStepIndex + 1) / STEPS.length) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-slate-400 pt-2">
          <span>STEP 0{currentStepIndex + 1} / 05</span>
          <span>LATENCY: ~12ms</span>
        </div>
      </motion.div>
    </div>
  );
};
