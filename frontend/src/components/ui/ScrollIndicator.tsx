import React from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export const ScrollIndicator: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 0.6 }}
      className="flex flex-col items-center space-y-2 cursor-pointer select-none"
    >
      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
        SCROLL TO EXPLORE ARCHITECTURE
      </span>
      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
        className="p-2 rounded-full border border-white/10 bg-white/5 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
      >
        <ChevronDown className="w-4 h-4" />
      </motion.div>
    </motion.div>
  );
};

export default ScrollIndicator;
