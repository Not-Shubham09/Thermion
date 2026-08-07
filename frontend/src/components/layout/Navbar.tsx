import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Menu, Zap } from 'lucide-react';
import { Button } from '../ui/Button';

interface NavbarProps {
  onToggleSidebar?: () => void;
  onNavigate?: (tab: string) => void;
  onLaunchPlatform: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, onNavigate, onLaunchPlatform }) => {
  return (
    <motion.nav
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="sticky top-0 z-50 w-full backdrop-blur-xl bg-white/75 border-b border-slate-200/80 px-6 lg:px-12 py-3.5 shadow-sm"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Emblem & Logo */}
        <div
          onClick={() => onNavigate && onNavigate('home')}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-md shadow-cyan-500/20 transition-transform group-hover:scale-105">
            <Flame className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold tracking-wider text-slate-900 font-display uppercase">
                THERMION
              </h1>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 border border-cyan-500/20">
                v2.4
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-mono tracking-wide hidden sm:block">
              Autonomous Battery Intelligence
            </p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center space-x-8 text-xs font-mono font-semibold text-slate-600">
          <button
            onClick={() => onNavigate && onNavigate('home')}
            className="hover:text-cyan-600 transition-colors cursor-pointer"
          >
            TECHNOLOGY
          </button>
          <button
            onClick={onLaunchPlatform}
            className="hover:text-cyan-600 transition-colors cursor-pointer"
          >
            3D DIGITAL TWIN
          </button>
          <button
            onClick={() => onNavigate && onNavigate('home')}
            className="hover:text-cyan-600 transition-colors cursor-pointer"
          >
            PHYSICS ARCHITECTURE
          </button>
          <button
            onClick={() => onNavigate && onNavigate('docs')}
            className="hover:text-cyan-600 transition-colors cursor-pointer"
          >
            HANDBOOK
          </button>
        </div>

        {/* Single Primary CTA Button & Drawer Trigger */}
        <div className="flex items-center space-x-3">
          <Button
            size="md"
            variant="primary"
            icon={Zap}
            iconPosition="right"
            onClick={onLaunchPlatform}
          >
            LAUNCH THERMION
          </Button>

          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="md:hidden p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 transition-all cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
        </div>

      </div>
    </motion.nav>
  );
};

export default Navbar;
