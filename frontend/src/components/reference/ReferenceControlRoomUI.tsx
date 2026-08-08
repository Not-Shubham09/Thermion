import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap, Home, LayoutDashboard, Cpu, ShieldCheck, Activity, AlertTriangle,
  FileText, Settings, Bell, ChevronRight, CheckCircle2, Flame, Layers, Box, Wind, Eye
} from 'lucide-react';
import { ReferenceHeroCanvas } from './ReferenceHeroCanvas';

interface ReferenceControlRoomUIProps {
  onOpenWizard: () => void;
}

type ViewMode = 'OVERVIEW' | 'EXPLODED VIEW' | 'CELL VIEW' | 'THERMAL VIEW' | 'COOLING SYSTEM' | 'AI ANALYSIS';

export const ReferenceControlRoomUI: React.FC<ReferenceControlRoomUIProps> = ({ onOpenWizard }) => {
  const [activeTab, setActiveTab] = useState<string>('Home');
  const [activeStep, setActiveStep] = useState<number>(2); // 01 to 05
  const [viewMode, setViewMode] = useState<ViewMode>('EXPLODED VIEW');
  const [predictedTemp, setPredictedTemp] = useState<number>(32.4);

  return (
    <div className="relative w-full h-screen bg-[#05070B] text-[#F4F7FA] overflow-hidden flex font-sans selection:bg-[#2FD6FF] selection:text-black">
      
      {/* LEFT NAVIGATION SIDEBAR (Matching Reference Image) */}
      <aside className="w-64 h-full glass-sidebar flex flex-col justify-between p-5 z-20 shrink-0">
        <div className="space-y-6">
          {/* Thermion Logo Header */}
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#2FD6FF] to-[#4E8DFF] flex items-center justify-center shadow-lg shadow-[#2FD6FF]/25">
              <Zap className="w-5 h-5 text-black font-bold" />
            </div>
            <div>
              <h1 className="text-lg font-black font-outfit tracking-wider text-[#F4F7FA]">THERMION</h1>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1">
            {[
              { id: 'Home', icon: Home },
              { id: 'Dashboard', icon: LayoutDashboard },
              { id: 'Digital Twin', icon: Box },
              { id: 'Battery Systems', icon: Layers },
              { id: 'AI Predictions', icon: Cpu },
              { id: 'Analytics', icon: Activity },
              { id: 'Alerts', icon: AlertTriangle },
              { id: 'Reports', icon: FileText },
              { id: 'Settings', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-[#161F2A] text-[#2FD6FF] border border-[#2FD6FF]/30 shadow-md'
                      : 'text-[#9FAEC0] hover:text-[#F4F7FA] hover:bg-[#111922]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.id}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* System Status Card (Matching Reference Bottom Left) */}
        <div className="p-3.5 rounded-2xl bg-[#111922] border border-white/5 space-y-2 text-xs">
          <div className="flex items-center space-x-2 text-[#00D27A] font-mono text-[10px] font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#00D27A] animate-pulse" />
            <span>All Systems Operational</span>
          </div>
          <div className="space-y-0.5 text-[10px] text-[#9FAEC0]">
            <div className="flex justify-between">
              <span>AI Model:</span>
              <span className="text-[#F4F7FA] font-mono">Thermion Net v2.4</span>
            </div>
            <div className="flex justify-between">
              <span>Lead Engineer:</span>
              <span className="text-[#F4F7FA]">Arjun Mehta</span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 h-full flex flex-col justify-between relative overflow-hidden">
        
        {/* 3D WEBGL HERO CANVAS (Center 70% Viewport) */}
        <div className="absolute inset-0 z-0">
          <ReferenceHeroCanvas viewMode={viewMode} predictedTemp={predictedTemp} />
        </div>

        {/* TOP HEADER BAR */}
        <header className="relative z-10 w-full p-6 flex items-center justify-between pointer-events-none">
          <div className="pointer-events-auto" />
          
          <div className="pointer-events-auto flex items-center space-x-4">
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-[#111922]/80 border border-white/10 text-xs font-mono text-[#00D27A]">
              <span className="w-2 h-2 rounded-full bg-[#00D27A] animate-ping" />
              <span>Live Streaming</span>
            </div>
            <div className="text-xs font-mono text-[#9FAEC0]">
              10:24:53 AM // MAY 29, 2026
            </div>
            <button className="p-2.5 rounded-xl bg-[#111922] border border-white/10 text-[#9FAEC0] hover:text-white transition-colors cursor-pointer">
              <Bell className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* HERO TITLE & CTA OVERLAY (Top Left Overlay - Matching Reference Image) */}
        <div className="relative z-10 px-10 max-w-xl space-y-4 pointer-events-none">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <h2 className="text-4xl sm:text-5xl font-extrabold font-outfit text-[#F4F7FA] leading-tight">
              Predict Battery <br />
              Failures <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#2FD6FF] to-[#4E8DFF]">Before</span> <br />
              They Happen.
            </h2>
            <p className="text-xs sm:text-sm text-[#9FAEC0] leading-relaxed max-w-md">
              AI-Powered Battery Intelligence Platform. Real-time monitoring. Advanced AI predictions. Smarter decisions for a safer tomorrow.
            </p>
            <div className="pt-2 pointer-events-auto">
              <button
                onClick={onOpenWizard}
                className="px-6 py-3 rounded-xl bg-[#111922]/90 border border-[#2FD6FF]/40 text-[#2FD6FF] hover:bg-[#2FD6FF] hover:text-black font-semibold text-xs transition-all duration-300 shadow-xl shadow-[#2FD6FF]/10 flex items-center space-x-2 cursor-pointer"
              >
                <span>Launch Digital Twin</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* RIGHT TELEMETRY INSPECTOR CARDS (Matching Reference Image Right Stack) */}
        <div className="absolute top-20 right-8 z-10 w-72 space-y-3 pointer-events-auto font-mono text-xs">
          
          {/* Battery Health */}
          <div className="p-3.5 rounded-2xl glass-card space-y-1">
            <div className="flex items-center justify-between text-[#9FAEC0] text-[10px]">
              <span>BATTERY HEALTH</span>
              <ShieldCheck className="w-3.5 h-3.5 text-[#00D27A]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold font-outfit text-[#00D27A]">97.3%</span>
              <span className="text-[10px] text-[#00D27A]">Excellent</span>
            </div>
          </div>

          {/* Risk Level */}
          <div className="p-3.5 rounded-2xl glass-card space-y-1">
            <div className="flex items-center justify-between text-[#9FAEC0] text-[10px]">
              <span>RISK LEVEL</span>
              <ShieldCheck className="w-3.5 h-3.5 text-[#00D27A]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold font-outfit text-[#00D27A]">Low</span>
              <span className="text-[10px] text-[#9FAEC0]">No immediate issues</span>
            </div>
          </div>

          {/* Temperature */}
          <div className="p-3.5 rounded-2xl glass-card space-y-1">
            <div className="flex items-center justify-between text-[#9FAEC0] text-[10px]">
              <span>TEMPERATURE</span>
              <Flame className="w-3.5 h-3.5 text-[#2FD6FF]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold font-outfit text-[#2FD6FF]">{predictedTemp}°C</span>
              <span className="text-[10px] text-[#2FD6FF]">Optimal Range</span>
            </div>
          </div>

          {/* Prediction Confidence */}
          <div className="p-3.5 rounded-2xl glass-card space-y-1">
            <div className="flex items-center justify-between text-[#9FAEC0] text-[10px]">
              <span>PREDICTION CONFIDENCE</span>
              <Cpu className="w-3.5 h-3.5 text-[#4E8DFF]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold font-outfit text-[#4E8DFF]">91.7%</span>
              <span className="text-[10px] text-[#4E8DFF]">High Confidence</span>
            </div>
          </div>

          {/* Cells Monitored */}
          <div className="p-3.5 rounded-2xl glass-card space-y-1">
            <div className="flex items-center justify-between text-[#9FAEC0] text-[10px]">
              <span>CELLS MONITORED</span>
              <Layers className="w-3.5 h-3.5 text-[#F4F7FA]" />
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-xl font-bold font-outfit text-[#F4F7FA]">6,217</span>
              <span className="text-[10px] text-[#9FAEC0]">Live tracking</span>
            </div>
          </div>

        </div>

        {/* BOTTOM STEP PROGRESSION BAR (01 to 05 - Matching Reference Image) */}
        <div className="relative z-10 px-10 my-4">
          <div className="max-w-4xl mx-auto p-3 rounded-2xl bg-[#0B1118]/90 border border-white/10 backdrop-blur-xl flex items-center justify-between text-xs font-mono">
            {[
              { num: '01', title: 'Vehicle Scan', sub: 'System check complete' },
              { num: '02', title: 'Battery Access', sub: 'Opening battery pack' },
              { num: '03', title: 'Thermal Mapping', sub: 'Analyzing cell health' },
              { num: '04', title: 'AI Prediction', sub: 'Generating insights' },
              { num: '05', title: 'Smart Protection', sub: 'Preventing failures' },
            ].map((step, idx) => {
              const isActive = activeStep === idx + 1;
              return (
                <React.Fragment key={step.num}>
                  <button
                    onClick={() => setActiveStep(idx + 1)}
                    className={`flex items-center space-x-3 px-3 py-2 rounded-xl transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#161F2A] border border-[#2FD6FF]/40 text-[#2FD6FF]'
                        : 'text-[#9FAEC0] hover:text-white'
                    }`}
                  >
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isActive ? 'bg-[#2FD6FF] text-black' : 'bg-[#161F2A] text-[#9FAEC0]'
                    }`}>
                      {step.num}
                    </span>
                    <div className="text-left">
                      <div className="font-bold text-xs">{step.title}</div>
                      <div className="text-[9px] text-[#9FAEC0]">{step.sub}</div>
                    </div>
                  </button>
                  {idx < 4 && <ChevronRight className="w-3.5 h-3.5 text-white/20" />}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* BOTTOM INTERACTIVE MODE SELECTOR CAROUSEL (Matching Reference Image Bottom Cards) */}
        <div className="relative z-10 px-10 pb-4">
          <div className="grid grid-cols-6 gap-3 max-w-7xl mx-auto">
            {[
              { id: 'OVERVIEW', title: 'OVERVIEW', sub: 'Full view of vehicle and battery system.' },
              { id: 'EXPLODED VIEW', title: 'EXPLODED VIEW', sub: 'See internal structure of battery pack.' },
              { id: 'CELL VIEW', title: 'CELL VIEW', sub: 'Inspect individual cells in real-time detail.' },
              { id: 'THERMAL VIEW', title: 'THERMAL VIEW', sub: 'Live thermal mapping and anomaly detection.' },
              { id: 'COOLING SYSTEM', title: 'COOLING SYSTEM', sub: 'Monitor liquid cooling performance.' },
              { id: 'AI ANALYSIS', title: 'AI ANALYSIS', sub: 'AI analyzing health and performance.' },
            ].map((card) => {
              const isActive = viewMode === card.id;
              return (
                <button
                  key={card.id}
                  onClick={() => setViewMode(card.id as ViewMode)}
                  className={`p-3.5 rounded-2xl text-left transition-all duration-300 cursor-pointer ${
                    isActive ? 'glass-card-active' : 'glass-card hover:border-white/20'
                  }`}
                >
                  <div className="text-[10px] font-bold font-outfit text-[#F4F7FA] uppercase tracking-wider mb-1">
                    {card.title}
                  </div>
                  <div className="text-[9px] text-[#9FAEC0] leading-snug">
                    {card.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* BOTTOM TELEMETRY TICKER STATUS BAR (Matching Reference Bottom Footer) */}
        <footer className="relative z-10 w-full px-10 py-2.5 bg-[#0B1118] border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-[#9FAEC0]">
          <div className="flex items-center space-x-2 text-[#00D27A]">
            <Activity className="w-3.5 h-3.5" />
            <span>Live Telemetry Streaming</span>
          </div>
          <div>Update Frequency: <span className="text-[#F4F7FA]">1.2 sec</span></div>
          <div>Model Inference Time: <span className="text-[#2FD6FF]">12.4 ms</span></div>
          <div>Next Prediction: <span className="text-[#F4F7FA]">00:00:38</span></div>
          <div>Data Integrity: <span className="text-[#00D27A]">100%</span></div>
          <div>System Uptime: <span className="text-[#00D27A]">99.98%</span></div>
        </footer>

      </div>

    </div>
  );
};

export default ReferenceControlRoomUI;
