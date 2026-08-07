import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'secondary' | 'glass' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  isLoading?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  isLoading = false,
  children,
  className = '',
  ...props
}) => {
  const variantStyles = {
    primary:
      'bg-cyan-500 text-black font-bold border border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:bg-cyan-400 hover:shadow-[0_0_30px_rgba(6,182,212,0.7)]',
    secondary:
      'bg-amber-500 text-black font-bold border border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:bg-amber-400 hover:shadow-[0_0_30px_rgba(245,158,11,0.7)]',
    glass:
      'bg-space-900/80 text-white font-semibold border border-white/15 backdrop-blur-md shadow-lg hover:border-cyan-500/50 hover:bg-cyan-500/10 hover:text-cyan-300',
    danger:
      'bg-red-600 text-white font-bold border border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:bg-red-500 hover:shadow-[0_0_30px_rgba(239,68,68,0.7)]',
    ghost:
      'bg-transparent text-slate-300 font-medium hover:text-white hover:bg-white/5'
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs rounded-xl space-x-1.5',
    md: 'px-5 py-2.5 text-sm rounded-xl space-x-2',
    lg: 'px-7 py-3.5 text-base rounded-2xl space-x-2.5'
  };

  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={`inline-flex items-center justify-center font-display tracking-wider uppercase transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <div className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
      ) : (
        <>
          {Icon && iconPosition === 'left' && <Icon className="w-4 h-4 shrink-0" />}
          <span>{children}</span>
          {Icon && iconPosition === 'right' && <Icon className="w-4 h-4 shrink-0" />}
        </>
      )}
    </motion.button>
  );
};

export default Button;
