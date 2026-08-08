import React, { useState, useEffect } from 'react';
import { Settings, Cpu, HardDrive, RefreshCw, CheckCircle2, ShieldAlert, Sliders, Globe, Monitor, Terminal } from 'lucide-react';
import { ApiService } from '../services/api';
import { SystemStatusResponse } from '../types/system';
import { API_BASE_URL } from '../config';
import { VehicleConnectionManager } from '../services/vehicleConnectionManager';

export const SettingsPage: React.FC = () => {
  const [systemStatus, setSystemStatus] = useState<SystemStatusResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');
  const [graphicsQuality, setGraphicsQuality] = useState<'HIGH' | 'MEDIUM' | 'LOW'>('HIGH');
  const [devMode, setDevMode] = useState<boolean>(true);
  const [reconnectMsg, setReconnectMsg] = useState<string | null>(null);

  const fetchStatus = async () => {
    setLoading(true);
    const status = await ApiService.getSystemStatus();
    setSystemStatus(status);
    setLoading(false);
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleTestConnection = async () => {
    setReconnectMsg('Testing API connection...');
    const ok = await ApiService.checkBackendHealth();
    if (ok) {
      setReconnectMsg('Backend Connected Successfully! (HTTP 200 OK)');
      fetchStatus();
    } else {
      setReconnectMsg('Backend Offline — Running in Local Physics Simulation Mode.');
    }
    setTimeout(() => setReconnectMsg(null), 4000);
  };

  return (
    <div className="w-full min-h-screen bg-[#030406] text-[#F6F8FA] p-6 space-y-6 font-mono select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center space-x-2 text-[#3FD8FF]">
            <Settings className="w-5 h-5" />
            <h1 className="text-xl font-bold font-outfit text-white tracking-wider">
              SYSTEM DIAGNOSTICS & CONFIGURATION
            </h1>
          </div>
          <p className="text-xs text-[#9DA8B5] mt-1">
            Configure application runtime settings and inspect FastAPI backend / PyTorch engine state
          </p>
        </div>

        <button
          onClick={fetchStatus}
          className="px-4 py-2 rounded-xl bg-[#171D25] border border-white/10 text-xs text-white hover:text-[#3FD8FF] transition-all cursor-pointer flex items-center space-x-2 font-bold"
        >
          <RefreshCw className={`w-4 h-4 text-[#3FD8FF] ${loading ? 'animate-spin' : ''}`} />
          <span>REFRESH DIAGNOSTICS</span>
        </button>
      </div>

      {reconnectMsg && (
        <div className="p-3 rounded-xl bg-[#3FD8FF]/20 border border-[#3FD8FF]/40 text-[#3FD8FF] text-xs font-bold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{reconnectMsg}</span>
        </div>
      )}

      {/* Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Backend & ML Engine Status */}
        <div className="p-6 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-5">
          <h2 className="text-xs font-bold text-[#3FD8FF] uppercase tracking-wider flex items-center space-x-2">
            <Cpu className="w-4 h-4" />
            <span>FASTAPI & PYTORCH ENGINE STATE</span>
          </h2>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between pb-2 border-b border-white/5">
              <span className="text-[#9DA8B5]">API Base Endpoint:</span>
              <span className="text-white font-bold">{API_BASE_URL}</span>
            </div>
            <div className="flex justify-between pb-2 border-b border-white/5">
              <span className="text-[#9DA8B5]">Backend Status:</span>
              <span className="text-[#00D27A] font-bold">
                {ApiService.isBackendConnected ? 'CONNECTED (ONLINE)' : 'DEMO MOCK MODE'}
              </span>
            </div>
            <div className="flex justify-between pb-2 border-b border-white/5">
              <span className="text-[#9DA8B5]">PyTorch Framework:</span>
              <span className="text-white font-bold">
                {systemStatus?.pytorch_info?.torch_installed ? 'v2.13.0+cpu' : 'PyTorch v2.13'}
              </span>
            </div>
            <div className="flex justify-between pb-2 border-b border-white/5">
              <span className="text-[#9DA8B5]">CUDA Acceleration:</span>
              <span className="text-[#FFB84D] font-bold">
                {systemStatus?.pytorch_info?.cuda_available ? 'Enabled (GPU)' : 'Disabled (CPU Mode)'}
              </span>
            </div>
            <div className="flex justify-between pb-2 border-b border-white/5">
              <span className="text-[#9DA8B5]">Model Checkpoint:</span>
              <span className="text-[#3FD8FF] font-bold">
                {systemStatus?.model_info?.model_path || 'ai/pretrained_models/thermal_pino_latest.pt'}
              </span>
            </div>
            <div className="flex justify-between pb-2 border-b border-white/5">
              <span className="text-[#9DA8B5]">Host Operating System:</span>
              <span className="text-white font-bold">
                {systemStatus?.system_info?.operating_system || 'Windows 11'}
              </span>
            </div>
          </div>

          <button
            onClick={handleTestConnection}
            className="w-full py-2.5 rounded-xl bg-[#171D25] border border-white/10 hover:border-[#3FD8FF]/40 text-xs text-[#3FD8FF] font-bold transition-all cursor-pointer"
          >
            TEST BACKEND API CONNECTION
          </button>
        </div>

        {/* Right: User Preferences */}
        <div className="p-6 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-5">
          <h2 className="text-xs font-bold text-[#3FD8FF] uppercase tracking-wider flex items-center space-x-2">
            <Sliders className="w-4 h-4" />
            <span>USER PREFERENCES & 3D RENDERING</span>
          </h2>

          <div className="space-y-4 text-xs">
            {/* Preferred Data Source */}
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div>
                <span className="text-white font-bold block">Preferred Data Source:</span>
                <span className="text-[10px] text-[#9DA8B5]">Default telemetry provider mode</span>
              </div>
              <div className="flex items-center space-x-1 bg-[#171D25] p-1 rounded-xl">
                {['SIMULATION', 'MANUAL', 'CSV', 'BLUETOOTH_OBD2'].map((s) => (
                  <button
                    key={s}
                    onClick={() => VehicleConnectionManager.switchSource(s as any)}
                    className="px-2 py-0.5 text-[10px] rounded font-bold text-[#3FD8FF] hover:bg-white/10 cursor-pointer"
                  >
                    {s.replace('_OBD2', '')}
                  </button>
                ))}
              </div>
            </div>

            {/* Telemetry Sampling Rate */}
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div>
                <span className="text-white font-bold block">Telemetry Sampling Rate:</span>
                <span className="text-[10px] text-[#9DA8B5]">Stream update frequency</span>
              </div>
              <span className="px-3 py-1 rounded-lg bg-[#171D25] text-[#00D27A] font-bold text-xs">
                1 Hz (1000 ms)
              </span>
            </div>

            {/* Units */}
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div>
                <span className="text-white font-bold block">Temperature Unit:</span>
                <span className="text-[10px] text-[#9DA8B5]">Celsius (°C) vs Fahrenheit (°F)</span>
              </div>
              <div className="flex items-center space-x-1 bg-[#171D25] p-1 rounded-xl">
                <button
                  onClick={() => setTempUnit('C')}
                  className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                    tempUnit === 'C' ? 'bg-[#3FD8FF] text-black' : 'text-[#9DA8B5]'
                  }`}
                >
                  °C
                </button>
                <button
                  onClick={() => setTempUnit('F')}
                  className={`px-3 py-1 rounded-lg font-bold cursor-pointer ${
                    tempUnit === 'F' ? 'bg-[#3FD8FF] text-black' : 'text-[#9DA8B5]'
                  }`}
                >
                  °F
                </button>
              </div>
            </div>

            {/* Graphics Quality */}
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div>
                <span className="text-white font-bold block">3D Graphics Mode:</span>
                <span className="text-[10px] text-[#9DA8B5]">R3F MSAA & Bloom Postprocessing</span>
              </div>
              <div className="flex items-center space-x-1 bg-[#171D25] p-1 rounded-xl">
                {(['HIGH', 'MEDIUM', 'LOW'] as const).map((q) => (
                  <button
                    key={q}
                    onClick={() => setGraphicsQuality(q)}
                    className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                      graphicsQuality === q ? 'bg-[#3FD8FF] text-black' : 'text-[#9DA8B5]'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Dev Mode */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-white font-bold block">Developer Mode:</span>
                <span className="text-[10px] text-[#9DA8B5]">Show FPS counter & PINN tensor inspector</span>
              </div>
              <button
                onClick={() => setDevMode(!devMode)}
                className={`px-3 py-1 rounded-xl font-bold cursor-pointer ${
                  devMode ? 'bg-[#00D27A]/20 text-[#00D27A] border border-[#00D27A]/40' : 'bg-[#171D25] text-[#9DA8B5]'
                }`}
              >
                {devMode ? 'ENABLED' : 'DISABLED'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
