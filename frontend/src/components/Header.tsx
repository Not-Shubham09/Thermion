import React, { useState, useEffect } from 'react';
import { Play, Pause, RefreshCw, Flame, Cpu, ShieldAlert, Zap, Layers, Wifi } from 'lucide-react';
import { CellGeometry, CyclingPreset, RiskLevel } from '../types/telemetry';
import { VehicleConnectionManager, VehicleStatusInfo } from '../services/vehicleConnectionManager';

interface HeaderProps {
  geometry: CellGeometry;
  onGeometryChange: (geom: CellGeometry) => void;
  activePreset: CyclingPreset;
  onPresetChange: (preset: CyclingPreset) => void;
  isStreaming: boolean;
  onToggleStreaming: () => void;
  riskLevel: RiskLevel;
  activeTab: 'dashboard' | 'health' | 'alerts';
  onTabChange: (tab: 'dashboard' | 'health' | 'alerts') => void;
}

export const Header: React.FC<HeaderProps> = ({
  geometry,
  onGeometryChange,
  activePreset,
  onPresetChange,
  isStreaming,
  onToggleStreaming,
  riskLevel,
  activeTab,
  onTabChange
}) => {
  const [vStatus, setVStatus] = useState<VehicleStatusInfo>(() => VehicleConnectionManager.getStatus());

  useEffect(() => {
    return VehicleConnectionManager.subscribe(setVStatus);
  }, []);

  const badge = VehicleConnectionManager.getStatusBadgeLabel();

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-white/10 px-4 lg:px-8 py-3 transition-all">
      <div className="max-w-[1800px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand Logo & Title */}
        <div className="flex items-center space-x-4">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20">
            <Flame className="w-6 h-6 text-black" />
            <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold tracking-wider text-white font-display uppercase">
                THERMION
              </h1>
              <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${badge.color}`}>
                {badge.label}
              </span>
            </div>
            <p className="text-xs text-slate-400 tracking-wide">
              Autonomous Battery Intelligence Platform · VIN: {vStatus.vin}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center p-1 bg-space-900/80 rounded-xl border border-white/5">
          <button
            onClick={() => onTabChange('dashboard')}
            className={`flex items-center space-x-2 px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'dashboard'
                ? 'bg-cyan-500 text-black font-semibold shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Digital Twin</span>
          </button>
          
          <button
            onClick={() => onTabChange('health')}
            className={`flex items-center space-x-2 px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'health'
                ? 'bg-cyan-500 text-black font-semibold shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Health & SOH</span>
          </button>

          <button
            onClick={() => onTabChange('alerts')}
            className={`flex items-center space-x-2 px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'alerts'
                ? 'bg-cyan-500 text-black font-semibold shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Alert Center</span>
          </button>
        </div>

        {/* Controls: Geometry Picker & Cycling Profiles */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Cell Geometry Dropdown */}
          <div className="flex items-center space-x-1.5 bg-space-900/90 px-3 py-1.5 rounded-xl border border-white/10">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[11px] font-mono text-slate-400 uppercase">Geometry:</span>
            <select
              value={geometry}
              onChange={(e) => onGeometryChange(e.target.value as CellGeometry)}
              className="bg-transparent text-xs text-cyan-300 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="18650_cylindrical" className="bg-space-950 text-white">18650 Cylindrical (NMC)</option>
              <option value="prismatic" className="bg-space-950 text-white">Prismatic Pack (LFP)</option>
              <option value="pouch" className="bg-space-950 text-white">Pouch Cell (NMC-811)</option>
            </select>
          </div>

          {/* Cycling Profiles Presets */}
          <div className="flex items-center space-x-1 bg-space-900/90 p-1 rounded-xl border border-white/10">
            <button
              onClick={() => onPresetChange('normal')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-lg transition-all ${
                activePreset === 'normal'
                  ? 'bg-white/15 text-cyan-300 font-semibold border border-cyan-500/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Nominal 1C
            </button>
            <button
              onClick={() => onPresetChange('fast_charge_4c')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-lg transition-all ${
                activePreset === 'fast_charge_4c'
                  ? 'bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Fast Charge 4C
            </button>
            <button
              onClick={() => onPresetChange('thermal_stress')}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-lg transition-all ${
                activePreset === 'thermal_stress'
                  ? 'bg-red-500/25 text-red-300 font-semibold border border-red-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Stress 6C
            </button>
          </div>

          {/* Simulation Stream Play/Pause Toggle */}
          <button
            onClick={onToggleStreaming}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl border transition-all text-xs font-semibold ${
              isStreaming
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
            }`}
          >
            {isStreaming ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Live Feed</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Paused</span>
              </>
            )}
          </button>

          {/* System Safety Status Pill */}
          <div
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
              riskLevel === 'CRITICAL'
                ? 'bg-red-500/20 text-red-400 border-red-500/50 animate-pulse'
                : riskLevel === 'WARNING'
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                : 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                riskLevel === 'CRITICAL'
                  ? 'bg-red-500 animate-ping'
                  : riskLevel === 'WARNING'
                  ? 'bg-amber-400'
                  : 'bg-emerald-400'
              }`}
            />
            <span>{riskLevel}</span>
          </div>

        </div>

      </div>
    </header>
  );
};
