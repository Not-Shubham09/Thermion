import React from 'react';
import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { fadeUpVariants } from '../../styles/animations';

export const HeroContent: React.FC = () => {
  return (
    <motion.div variants={fadeUpVariants} className="space-y-6 max-w-2xl">
      
      {/* Top Badge */}
      <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-600 border border-cyan-500/20 text-xs font-mono font-semibold">
        <Flame className="w-3.5 h-3.5 text-cyan-500" />
        <span>NEXT-GEN AI BATTERY INTELLIGENCE</span>
      </div>

      {/* Main Large Headline */}
      <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-slate-900 font-display tracking-tight uppercase leading-[1.08]">
        AI POWERED <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600">
          BATTERY INTELLIGENCE
        </span>
      </h1>

      {/* Short Description Text */}
      <p className="text-slate-600 text-base sm:text-lg leading-relaxed font-sans font-medium">
        Thermion transforms electric vehicle thermal management using Physics-Informed Neural Networks. Real-time 3D core thermography, predictive degradation modeling, and autonomous AI safety controls engineered for high-performance mobility.
      </p>

    </motion.div>
  );
};

export default HeroContent;
