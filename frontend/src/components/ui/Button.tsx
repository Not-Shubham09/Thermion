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
      'bg-[#0b1020] text-white font-bold border border-white/20 shadow-xl hover:border-cyan-400 hover:text-cyan-400 hover:shadow-cyan-500/20',
    glass:
      'bg-[#0b1020]/80 backdrop-blur-md text-white font-semibold border border-white/10 shadow-lg hover:bg-[#0b1020] hover:border-cyan-400/50 hover:text-cyan-400',
    ghost:
      'bg-transparent text-slate-300 font-medium hover:text-white hover:bg-white/5'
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
