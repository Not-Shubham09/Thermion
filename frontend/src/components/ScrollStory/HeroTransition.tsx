import React from 'react';

interface HeroTransitionProps {
  scrollProgress: number;
  children: React.ReactNode;
}

export const HeroTransition: React.FC<HeroTransitionProps> = ({ scrollProgress, children }) => {
  // Hero text fades out smoothly from 0% → 25% scroll (was 5.5× multiplier, way too fast)
  const opacity = Math.max(0, Math.min(1, 1 - scrollProgress * 4));
  const yOffset = -scrollProgress * 60;

  if (opacity <= 0.01) return null; // Don't render when invisible

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${yOffset}px)`,
        pointerEvents: opacity < 0.1 ? 'none' : 'auto',
        willChange: 'opacity, transform',
        transition: 'opacity 0.15s ease-out, transform 0.15s ease-out',
      }}
    >
      {children}
    </div>
  );
};

export default HeroTransition;
