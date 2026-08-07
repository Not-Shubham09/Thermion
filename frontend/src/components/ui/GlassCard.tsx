import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

export interface GlassCardProps extends HTMLMotionProps<'div'> {
  variant?: 'standard' | 'glow' | 'accent';
  hoverEffect?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  variant = 'standard',
  hoverEffect = false,
  children,
  className = '',
  ...props
}) => {
  const variantStyles = {
    standard: 'bg-[#0b1020]/75 backdrop-blur-xl border border-white/10 shadow-2xl text-white',
    glow: 'bg-[#0b1020]/85 backdrop-blur-xl border border-cyan-500/30 shadow-[0_10px_30px_rgba(6,182,212,0.2)] text-white',
    accent: 'bg-gradient-to-br from-[#0b1020]/90 to-[#040507]/90 backdrop-blur-xl border border-white/10 shadow-2xl text-white'
  };

  return (
    <motion.div
      whileHover={hoverEffect ? { y: -4, transition: { duration: 0.2 } } : undefined}
      className={`rounded-2xl p-6 relative overflow-hidden ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default GlassCard;
