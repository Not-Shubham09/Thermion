import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

export const Particles: React.FC = () => {
  const particleCount = 20;

  const particles = useMemo(() => {
    return Array.from({ length: particleCount }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 6 + 3,
      duration: Math.random() * 8 + 10,
      delay: Math.random() * 5
    }));
  }, [particleCount]);

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 0.2, y: 0 }}
          animate={{
            opacity: [0.2, 0.6, 0.2],
            y: [-20, 20, -20]
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeInOut'
          }}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`
          }}
          className="absolute rounded-full bg-cyan-500/20 blur-[1px]"
        />
      ))}
    </div>
  );
};

export default Particles;
