import React from 'react';
import { Flame, ShieldCheck, Cpu, Terminal } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-[#09090b] border-t border-white/10 py-10 px-6 lg:px-12 text-slate-400 font-mono text-xs">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-white/5">
        
        {/* Brand Info */}
        <div className="space-y-3 md:col-span-2">
          <div className="flex items-center space-x-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Flame className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold text-white font-display uppercase tracking-wider">
              THERMION
            </h2>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed max-w-md">
            Enterprise Autonomous Battery Intelligence Platform. Solving real-time 3D heat equations and thermal degradation using Physics-Informed Neural Networks (PINN/PINO) and cognitive LLM safety agents.
          </p>
        </div>

        {/* Diagnostic Status */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold text-white uppercase tracking-wider block font-display">
            System Diagnostic
          </span>
          <ul className="space-y-1.5 text-[11px]">
            <li className="flex items-center space-x-2 text-cyan-400">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              <span>PINN 3D Solvers: 0.01s Latency</span>
            </li>
            <li className="flex items-center space-x-2 text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Agentic Safety: Active</span>
            </li>
            <li className="flex items-center space-x-2 text-amber-400">
              <Cpu className="w-3.5 h-3.5" />
              <span>Arrhenius SOH: 99.8% Precision</span>
            </li>
          </ul>
        </div>

        {/* Quick Links */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold text-white uppercase tracking-wider block font-display">
            Platform Modules
          </span>
          <ul className="space-y-1.5 text-[11px] text-slate-400">
            <li className="hover:text-white cursor-pointer transition-colors">01. 3D Twin Voxel Mesh</li>
            <li className="hover:text-white cursor-pointer transition-colors">02. Prediction Engine</li>
            <li className="hover:text-white cursor-pointer transition-colors">03. Battery Safety Agent</li>
            <li className="hover:text-white cursor-pointer transition-colors">04. Recommendation Control</li>
          </ul>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2">
        <span>© 2026 THERMION ENTERPRISE PLATFORM. ALL RIGHTS RESERVED.</span>
        <span>ENGINEERED FOR HACKATHON DEMONSTRATION</span>
      </div>
    </footer>
  );
};

export default Footer;
