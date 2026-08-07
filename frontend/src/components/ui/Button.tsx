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
      'bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold border border-cyan-400/50 shadow-lg shadow-cyan-500/25 hover:shadow-xl hover:shadow-cyan-500/40 hover:brightness-110',
    secondary:
      'bg-white text-slate-900 font-bold border border-slate-200/90 shadow-md hover:bg-slate-50 hover:border-cyan-500/40 hover:text-cyan-600',
    glass:
      'bg-white/80 text-slate-900 font-semibold border border-slate-200 backdrop-blur-md shadow-md hover:bg-white hover:border-cyan-500/40 hover:text-cyan-600',
    danger:
      'bg-red-600 text-white font-bold border border-red-500 shadow-md hover:bg-red-500',
    ghost:
      'bg-transparent text-slate-600 font-medium hover:text-slate-900 hover:bg-slate-100'
  };

  const sizeStyles = {
    sm: 'px-4 py-2 text-xs rounded-xl space-x-1.5',
    md: 'px-6 py-3 text-sm rounded-xl space-x-2',
    lg: 'px-8 py-4 text-base rounded-2xl space-x-2.5'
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
