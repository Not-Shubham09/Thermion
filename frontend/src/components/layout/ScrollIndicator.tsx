import React from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export const ScrollIndicator: React.FC = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1, duration: 0.6 }}
      className="flex flex-col items-center space-y-2 cursor-pointer group"
      onClick={() => {
        window.scrollTo({ top: window.innerHeight * 0.85, behavior: 'smooth' });
      }}
    >
      <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400 group-hover:text-cyan-400 transition-colors">
        Scroll to Explore Keynote
      </span>
      <motion.div
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        className="p-2 rounded-full bg-[#0b1020]/80 border border-white/10 shadow-2xl text-slate-300 group-hover:text-cyan-400 group-hover:border-cyan-400/40 transition-colors"
      >
        <ChevronDown className="w-4 h-4" />
      </motion.div>
    </motion.div>
  );
};

export default ScrollIndicator;
