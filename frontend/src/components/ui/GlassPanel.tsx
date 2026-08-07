import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

export interface GlassPanelProps extends HTMLMotionProps<'div'> {
  variant?: 'standard' | 'glow' | 'warning' | 'critical';
  hoverEffect?: boolean;
  children: React.ReactNode;
  className?: string;
}

export const GlassPanel: React.FC<GlassPanelProps> = ({
  variant = 'standard',
  hoverEffect = false,
  children,
  className = '',
  ...props
}) => {
  const variantStyles = {
    standard: 'bg-white/80 backdrop-blur-xl border border-slate-200/80 shadow-xl shadow-slate-200/40 text-slate-900',
    glow: 'bg-white/90 backdrop-blur-xl border border-cyan-500/30 shadow-[0_10px_30px_rgba(6,182,212,0.15)] text-slate-900',
    warning: 'bg-white/90 backdrop-blur-xl border border-amber-500/40 shadow-[0_10px_30px_rgba(245,158,11,0.15)] text-slate-900',
    critical: 'bg-white/90 backdrop-blur-xl border border-red-500/50 shadow-[0_10px_30px_rgba(239,68,68,0.15)] text-slate-900'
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

export default GlassPanel;
