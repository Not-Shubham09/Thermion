import React from 'react';
import { motion } from 'framer-motion';
import { HeroContent } from './HeroContent';
import { HeroButtons } from './HeroButtons';
import { ScrollIndicator } from './ScrollIndicator';
import { staggerContainerVariants } from '../../styles/animations';

interface HeroProps {
  onLaunch?: () => void;
  onExplore?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onLaunch, onExplore }) => {
  return (
    <section id="home" className="relative w-full min-h-screen flex flex-col justify-between pt-28 pb-10 px-6 lg:px-12 z-10 overflow-hidden">
      
      {/* Main Fullscreen Split Grid */}
      <div className="max-w-7xl mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-12 my-auto">
        
        {/* Left Side Content & Buttons (7 Columns) */}
        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-7 space-y-8"
        >
          <HeroContent />
          <HeroButtons onLaunch={onLaunch} onExplore={onExplore} />
        </motion.div>

        {/* Right Side Reserved Space for Future 3D R3F Vehicle Canvas (5 Columns) */}
        <div className="lg:col-span-5 relative w-full h-[320px] sm:h-[420px] lg:h-[500px] flex items-center justify-center pointer-events-none">
          {/* Subtle Placeholder Grid Container indicating reserved 3D canvas viewport */}
          <div className="w-full h-full rounded-3xl border border-slate-200/60 bg-white/40 backdrop-blur-sm p-6 flex flex-col items-center justify-center text-center space-y-3 shadow-inner">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-600 font-mono font-bold text-xs">
              3D R3F
            </div>
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider font-semibold">
              [ Reserved Viewport Space ]
            </span>
            <p className="text-[11px] text-slate-400 max-w-xs font-mono">
              Ready for React Three Fiber 3D EV Vehicle & Pack Canvas insertion.
            </p>
          </div>
        </div>

      </div>

      {/* Bottom Animated Scroll Indicator */}
      <div className="w-full flex justify-center pt-8">
        <ScrollIndicator />
      </div>

    </section>
  );
};

export default Hero;
