import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame } from 'lucide-react';

interface RevealSequenceProps {
  show: boolean;
}

export const RevealSequence: React.FC<RevealSequenceProps> = ({ show }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-12 left-1/2 transform -translate-x-1/2 z-30 pointer-events-none max-w-lg w-full px-6"
        >
          <div className="bg-white/90 backdrop-blur-2xl border border-cyan-500/30 rounded-2xl p-5 shadow-[0_20px_50px_rgba(6,182,212,0.15)] text-center space-y-2 font-mono">
            <div className="flex items-center justify-center space-x-2 text-cyan-600">
              <Flame className="w-4 h-4 text-cyan-500" />
              <span className="text-xs font-bold uppercase tracking-widest">
                BATTERY INTELLIGENCE PLATFORM
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 font-sans font-medium">
              Every prediction begins inside the battery.
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default RevealSequence;
