import React, { useState, useEffect } from 'react';
import { Flame, Search, Bell, Sparkles, User, Settings, ShieldCheck, Clock } from 'lucide-react';
import { Button } from '../ui/Button';

interface TopNavProps {
  onToggleAiAssistant?: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({ onToggleAiAssistant }) => {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="w-full bg-[#09090b]/90 border-b border-white/10 px-6 py-3 backdrop-blur-xl sticky top-0 z-40 flex items-center justify-between font-mono">
      
      {/* Left Brand & System Status */}
      <div className="flex items-center space-x-4">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-[0_0_20px_rgba(6,182,212,0.4)]">
          <Flame className="w-5 h-5 text-black" />
        </div>

        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-extrabold text-white font-display uppercase tracking-wider">
              MISSION CONTROL
            </h1>
            <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>LIVE</span>
            </span>
          </div>
          <p className="text-[10px] text-slate-400">THERMION ENTERPRISE ENGINE v2.4</p>
        </div>
      </div>

      {/* Middle Global Search & Clock */}
      <div className="hidden md:flex items-center space-x-6">
        
        {/* Search */}
        <div className="relative w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="range"
            placeholder="Search cell telemetry, modules, alerts..."
            className="w-full bg-space-900 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/40 hidden"
          />
          <input
            type="text"
            placeholder="Search telemetry..."
            className="w-full bg-space-900 border border-white/10 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/40"
          />
        </div>

        {/* Live UTC Clock */}
        <div className="flex items-center space-x-1.5 text-xs text-slate-300 bg-space-900/80 px-3 py-1.5 rounded-xl border border-white/5">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-bold text-white">{timeStr}</span>
          <span className="text-[10px] text-slate-500">UTC</span>
        </div>

      </div>

      {/* Right AI Assistant & User Actions */}
      <div className="flex items-center space-x-3">
        
        <Button
          size="sm"
          variant="primary"
          icon={Sparkles}
          onClick={onToggleAiAssistant}
        >
          AI ASSISTANT
        </Button>

        <button className="p-2 rounded-xl bg-space-900 border border-white/10 text-slate-300 hover:text-white transition-colors relative cursor-pointer">
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 rounded-full bg-red-500 absolute top-1 right-1 animate-pulse" />
        </button>

        <button className="p-2 rounded-xl bg-space-900 border border-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer">
          <User className="w-4 h-4" />
        </button>

      </div>

    </header>
  );
};

export default TopNav;
