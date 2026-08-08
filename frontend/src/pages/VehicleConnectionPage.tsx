import React, { useState, useEffect } from 'react';
import { Wifi, Cpu, FileSpreadsheet, Bluetooth, CheckCircle2, Sliders, ShieldCheck, Upload, AlertCircle, RefreshCw } from 'lucide-react';
import { VehicleConnectionManager, TelemetrySourceType, VehicleStatusInfo } from '../services/vehicleConnectionManager';

export const VehicleConnectionPage: React.FC = () => {
  const [status, setStatus] = useState<VehicleStatusInfo>(() => VehicleConnectionManager.getStatus());
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<TelemetrySourceType>('SIMULATION');

  useEffect(() => {
    const unsubscribe = VehicleConnectionManager.subscribe((s) => {
      setStatus(s);
      setActiveTab(s.connection_type);
    });
    return () => unsubscribe();
  }, []);

  const handleSelectSource = async (type: TelemetrySourceType) => {
    if (type === 'BLUETOOTH_OBD2') {
      // Hardware required warning state
      setActiveTab('BLUETOOTH_OBD2');
      await VehicleConnectionManager.switchSource('BLUETOOTH_OBD2');
      return;
    }
    await VehicleConnectionManager.switchSource(type);
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFile(file);
    setIsUploading(true);

    const text = await file.text();
    await VehicleConnectionManager.switchSource('CSV', {
      csv_content: text,
      filename: file.name,
    });

    setIsUploading(false);
  };

  const badge = VehicleConnectionManager.getStatusBadgeLabel();

  return (
    <div className="w-full min-h-screen bg-[#030406] text-[#F6F8FA] p-6 space-y-6 font-mono select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center space-x-2 text-[#3FD8FF]">
            <Wifi className="w-5 h-5 animate-pulse" />
            <h1 className="text-xl font-bold font-outfit text-white tracking-wider">
              VEHICLE CONNECTIVITY CENTER
            </h1>
          </div>
          <p className="text-xs text-[#9DA8B5] mt-1">
            Connect live electric vehicle data sources, upload driving log CSVs, or inspect OBD-II Bluetooth architecture
          </p>
        </div>

        <span className={`px-4 py-2 rounded-xl text-xs font-bold border ${badge.color}`}>
          {badge.label}
        </span>
      </div>

      {/* Active Vehicle Session Card */}
      <div className="p-6 rounded-3xl bg-[#0a0f14]/90 border border-white/10 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#171D25] border border-white/10 flex items-center justify-center text-[#3FD8FF] font-bold">
              EV
            </div>
            <div>
              <h2 className="text-base font-bold font-outfit text-white">
                {status.vehicle_name}
              </h2>
              <p className="text-xs text-[#9DA8B5]">VIN: {status.vin}</p>
            </div>
          </div>

          <div className="text-right text-xs">
            <span className="text-[#3FD8FF] font-bold block">{status.provider_name}</span>
            <span className="text-[#9DA8B5] text-[10px]">Signal: {status.signal_strength}</span>
          </div>
        </div>
      </div>

      {/* 4 Connection Methods Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Method 1: Demo Simulation */}
        <div
          className={`p-6 rounded-2xl border transition-all space-y-4 flex flex-col justify-between ${
            activeTab === 'SIMULATION'
              ? 'bg-[#3FD8FF]/10 border-[#3FD8FF]/40 shadow-xl shadow-[#3FD8FF]/10'
              : 'bg-[#0a0f14]/85 border-white/5 hover:border-white/20'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-[#3FD8FF]">
                <Cpu className="w-5 h-5" />
                <h3 className="text-sm font-bold text-white uppercase font-outfit">
                  ① DEMO SIMULATION
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#00D27A]/20 text-[#00D27A] text-[10px] font-bold">
                AVAILABLE
              </span>
            </div>
            <p className="text-xs text-[#9DA8B5] leading-relaxed">
              Uses realistic physics-based simulated battery telemetry streaming continuously every second. Perfect for demonstration.
            </p>
          </div>

          <button
            onClick={() => handleSelectSource('SIMULATION')}
            className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'SIMULATION'
                ? 'bg-[#3FD8FF] text-black shadow-lg shadow-[#3FD8FF]/20'
                : 'bg-[#171D25] text-white hover:bg-white/10'
            }`}
          >
            {activeTab === 'SIMULATION' ? 'CURRENTLY ACTIVE SOURCE' : 'SELECT SIMULATION'}
          </button>
        </div>

        {/* Method 2: Manual Input */}
        <div
          className={`p-6 rounded-2xl border transition-all space-y-4 flex flex-col justify-between ${
            activeTab === 'MANUAL'
              ? 'bg-[#FFB84D]/10 border-[#FFB84D]/40 shadow-xl shadow-[#FFB84D]/10'
              : 'bg-[#0a0f14]/85 border-white/5 hover:border-white/20'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-[#FFB84D]">
                <Sliders className="w-5 h-5" />
                <h3 className="text-sm font-bold text-white uppercase font-outfit">
                  ② MANUAL ENGINEERING INPUT
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#00D27A]/20 text-[#00D27A] text-[10px] font-bold">
                AVAILABLE
              </span>
            </div>
            <p className="text-xs text-[#9DA8B5] leading-relaxed">
              Allows precise engineering parameter tuning (Current, Voltage, SOC, C-rate, Ambient Temp) for controlled testing.
            </p>
          </div>

          <button
            onClick={() => handleSelectSource('MANUAL')}
            className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'MANUAL'
                ? 'bg-[#FFB84D] text-black shadow-lg shadow-[#FFB84D]/20'
                : 'bg-[#171D25] text-white hover:bg-white/10'
            }`}
          >
            {activeTab === 'MANUAL' ? 'CURRENTLY ACTIVE SOURCE' : 'SELECT MANUAL INPUT'}
          </button>
        </div>

        {/* Method 3: CSV Log Upload */}
        <div
          className={`p-6 rounded-2xl border transition-all space-y-4 flex flex-col justify-between ${
            activeTab === 'CSV'
              ? 'bg-[#3FD8FF]/10 border-[#3FD8FF]/40 shadow-xl shadow-[#3FD8FF]/10'
              : 'bg-[#0a0f14]/85 border-white/5 hover:border-white/20'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-[#3FD8FF]">
                <FileSpreadsheet className="w-5 h-5" />
                <h3 className="text-sm font-bold text-white uppercase font-outfit">
                  ③ CSV / DRIVING LOG UPLOAD
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded bg-[#00D27A]/20 text-[#00D27A] text-[10px] font-bold">
                AVAILABLE
              </span>
            </div>
            <p className="text-xs text-[#9DA8B5] leading-relaxed">
              Import recorded vehicle telemetry files (CSV) from track runs or dyno testing to replay live predictions.
            </p>

            <label className="block p-4 rounded-xl border border-dashed border-white/20 bg-[#171D25]/50 hover:bg-[#171D25] transition-all cursor-pointer text-center">
              <Upload className="w-5 h-5 text-[#3FD8FF] mx-auto mb-1" />
              <span className="text-xs text-white block">
                {csvFile ? csvFile.name : 'Click to Upload Driving Log (.csv)'}
              </span>
              <input
                type="file"
                accept=".csv"
                onChange={handleCsvUpload}
                className="hidden"
              />
            </label>
          </div>

          <button
            onClick={() => handleSelectSource('CSV')}
            className={`w-full py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'CSV'
                ? 'bg-[#3FD8FF] text-black shadow-lg shadow-[#3FD8FF]/20'
                : 'bg-[#171D25] text-white hover:bg-white/10'
            }`}
          >
            {activeTab === 'CSV' ? 'REPLAY CSV LOG' : 'SELECT CSV SOURCE'}
          </button>
        </div>

        {/* Method 4: Bluetooth OBD-II (Hardware Required - Coming Soon) */}
        <div className="p-6 rounded-2xl bg-[#0a0f14]/50 border border-amber-500/30 space-y-4 flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-amber-400">
                <Bluetooth className="w-5 h-5" />
                <h3 className="text-sm font-bold text-white uppercase font-outfit">
                  ④ BLUETOOTH OBD-II DONGLE
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 text-[10px] font-bold border border-amber-500/30">
                COMING SOON
              </span>
            </div>

            <p className="text-xs text-[#9DA8B5] leading-relaxed">
              Direct wireless CAN bus telemetry ingestion via BLE / ELM327 OBD-II adapter.
            </p>

            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs space-y-1">
              <div className="flex items-center space-x-1.5 font-bold">
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <span>HARDWARE REQUIRED</span>
              </div>
              <p className="text-[11px] text-white/80">
                Requires physical ELM327 Bluetooth dongle paired to vehicle OBD-II port.
              </p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#171D25] text-center text-xs font-bold text-slate-400">
            ARCHITECTURE READY — HARDWARE REQUIRED
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleConnectionPage;
