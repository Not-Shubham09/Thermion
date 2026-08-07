import React from 'react';
import { motion } from 'framer-motion';
import { HeroContent } from './HeroContent';
import { HeroButtons } from './HeroButtons';
import { ScrollIndicator } from './ScrollIndicator';
import { HeroCanvas } from '../3d/HeroCanvas';
import { staggerContainerVariants } from '../../styles/animations';

interface HeroProps {
  onLaunch?: () => void;
  onExplore?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onLaunch, onExplore }) => {
  return (
    <section id="home" className="relative w-full min-h-screen flex flex-col justify-between pt-28 pb-10 px-6 lg:px-12 z-10 overflow-hidden">
      
      {/* Main Fullscreen Split Grid */}
      <div className="max-w-7xl mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12 my-auto">
        
        {/* Left Side Content & Buttons (7 Columns) */}
        <motion.div
          variants={staggerContainerVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-6 xl:col-span-7 space-y-8"
        >
          <HeroContent />
          <HeroButtons onLaunch={onLaunch} onExplore={onExplore} />
        </motion.div>

        {/* Right Side 3D R3F Vehicle Canvas Viewport (5 Columns) */}
        <div className="lg:col-span-6 xl:col-span-5 relative w-full h-[360px] sm:h-[460px] lg:h-[520px]">
          <HeroCanvas />
        </div>

      </div>

      {/* Bottom Animated Scroll Indicator */}
      <div className="w-full flex justify-center pt-6">
        <ScrollIndicator />
      </div>

    </section>
  );
};

export default Hero;
