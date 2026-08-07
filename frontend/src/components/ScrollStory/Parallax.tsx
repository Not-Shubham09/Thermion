import React from 'react';
import { useParallax } from '../../hooks/useParallax';

interface ParallaxProps {
  speed?: number;
  children: React.ReactNode;
  className?: string;
}

export const Parallax: React.FC<ParallaxProps> = ({ speed = 0.15, children, className = '' }) => {
  const offsetY = useParallax(speed);

  return (
    <div style={{ transform: `translateY(${offsetY}px)` }} className={`transition-transform duration-100 ease-out ${className}`}>
      {children}
    </div>
  );
};

export default Parallax;
