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
    standard: 'bg-white/80 backdrop-blur-xl border border-slate-200/80 shadow-xl shadow-slate-200/40 text-slate-900',
    glow: 'bg-white/90 backdrop-blur-xl border border-cyan-500/30 shadow-[0_10px_30px_rgba(6,182,212,0.12)] text-slate-900',
    accent: 'bg-gradient-to-br from-white/90 to-slate-50/90 backdrop-blur-xl border border-slate-200 shadow-xl text-slate-900'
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
