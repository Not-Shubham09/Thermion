import React, { useState } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'secondary' | 'glass' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  children,
  className = '',
  onClick,
  ...props
}) => {
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);

  const handleRipple = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const newRipple = { x, y, id: Date.now() };
    setRipples((prev) => [...prev, newRipple]);
    setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== newRipple.id));
    }, 600);

    if (onClick) onClick(e);
  };

  const variantStyles = {
    primary:
      'bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white font-bold border border-cyan-400/40 shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:brightness-110',
    secondary:
      'bg-white text-slate-900 font-bold border border-slate-200/90 shadow-md hover:bg-slate-50 hover:border-cyan-500/40 hover:text-cyan-600',
    glass:
      'bg-white/80 backdrop-blur-md text-slate-900 font-semibold border border-slate-200 shadow-sm hover:bg-white hover:border-cyan-500/40 hover:text-cyan-600',
    ghost:
      'bg-transparent text-slate-600 font-medium hover:text-slate-900 hover:bg-slate-100/80'
  };

  const sizeStyles = {
    sm: 'px-4 py-2 text-xs rounded-xl space-x-1.5',
    md: 'px-6 py-3 text-sm rounded-xl space-x-2',
    lg: 'px-8 py-4 text-base rounded-2xl space-x-2.5'
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleRipple}
      className={`relative overflow-hidden inline-flex items-center justify-center font-display tracking-wider uppercase transition-all duration-300 cursor-pointer ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {/* Ripple Animation Layer */}
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          style={{ left: ripple.x, top: ripple.y }}
          className="absolute w-4 h-4 rounded-full bg-white/40 pointer-events-none transform -translate-x-1/2 -translate-y-1/2 animate-ping"
        />
      ))}

      {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0" />}
      <span className="relative z-10">{children}</span>
      {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 shrink-0" />}
    </motion.button>
  );
};

export default Button;
