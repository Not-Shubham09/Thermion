import React from 'react';
import { motion } from 'framer-motion';

interface HeroTransitionProps {
  scrollProgress: number;
  children: React.ReactNode;
}

export const HeroTransition: React.FC<HeroTransitionProps> = ({ scrollProgress, children }) => {
  // Hero text fades out smoothly between scroll progress 0.0 and 0.18
  const opacity = Math.max(0, 1 - scrollProgress * 5.5);
  const yOffset = -scrollProgress * 120;

  return (
    <motion.div
      style={{
        opacity,
        transform: `translateY(${yOffset}px)`,
        pointerEvents: opacity < 0.1 ? 'none' : 'auto'
      }}
      className="transition-all duration-300 ease-out"
    >
      {children}
    </motion.div>
  );
};

export default HeroTransition;
