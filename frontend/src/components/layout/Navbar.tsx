import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Menu, Cpu, ShieldAlert, Zap, Layers } from 'lucide-react';
import { Button } from '../ui/Button';

interface NavbarProps {
  onToggleSidebar: () => void;
  onNavigate?: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar, onNavigate }) => {
  return (
    <motion.nav
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="sticky top-0 z-40 w-full backdrop-blur-xl bg-[#09090b]/80 border-b border-white/10 px-4 lg:px-8 py-3"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Emblem */}
        <div
          onClick={() => onNavigate && onNavigate('home')}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-transform group-hover:scale-105">
            <Flame className="w-6 h-6 text-black" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-extrabold tracking-wider text-white font-display uppercase">
                THERMION
              </h1>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                v2.4
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono tracking-wide hidden sm:block">
              Autonomous Battery Intelligence
            </p>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center space-x-8 text-xs font-mono text-slate-300">
          <button
            onClick={() => onNavigate && onNavigate('home')}
            className="hover:text-cyan-400 transition-colors cursor-pointer"
          >
            01 // ARCHITECTURE
          </button>
          <button
            onClick={() => onNavigate && onNavigate('twin')}
            className="hover:text-cyan-400 transition-colors cursor-pointer"
          >
            02 // 3D DIGITAL TWIN
          </button>
          <button
            onClick={() => onNavigate && onNavigate('agents')}
            className="hover:text-cyan-400 transition-colors cursor-pointer"
          >
            03 // SAFETY AGENTS
          </button>
          <button
            onClick={() => onNavigate && onNavigate('docs')}
            className="hover:text-cyan-400 transition-colors cursor-pointer"
          >
            04 // BLUEPRINT
          </button>
        </div>

        {/* Right CTA & Menu Drawer Button */}
        <div className="flex items-center space-x-3">
          <Button
            size="sm"
            variant="primary"
            icon={Zap}
            onClick={() => onNavigate && onNavigate('twin')}
            className="hidden sm:inline-flex"
          >
            LAUNCH PLATFORM
          </Button>

          <button
            onClick={onToggleSidebar}
            className="p-2.5 rounded-xl bg-space-900 border border-white/10 text-slate-300 hover:text-white hover:border-cyan-500/40 transition-all cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>

      </div>
    </motion.nav>
  );
};

export default Navbar;
