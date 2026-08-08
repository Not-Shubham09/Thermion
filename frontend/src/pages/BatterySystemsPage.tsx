import React, { useState } from 'react';
import { Cpu, Layers, Zap, Flame, ShieldAlert, CheckCircle2, Box, Info } from 'lucide-react';
import { CellGeometry } from '../types/telemetry';
import { useTelemetry } from '../hooks/useTelemetry';

export const BatterySystemsPage: React.FC = () => {
  const telemetry = useTelemetry();
  const [activeTab, setActiveTab] = useState<'architecture' | 'modules' | 'cooling' | 'specs'>('architecture');

  const layers = [
    { num: 1, name: 'Aerospace Polycarbonate Cover', function: 'Dielectric insulation & splash protection', material: 'PC-ABS Compound', thickness: '3.5 mm' },
    { num: 2, name: 'Microchannel Cold Plate', function: 'Active liquid glycol thermal dissipation', material: 'Al-6061 T6 Alloy', thickness: '8.0 mm' },
    { num: 3, name: 'Laser-Welded Copper Busbars', function: 'High-current electrical interconnects', material: 'C11000 ETP Copper', thickness: '2.0 mm' },
    { num: 4, name: 'Structural Module Trays', function: 'Cell housing & mechanical vibration dampening', material: 'Carbon Fiber / Epoxy', thickness: '12.0 mm' },
    { num: 5, name: 'Cell Matrix Array', function: 'Electrochemical energy storage cells (6,217 units)', material: 'NMC-811 / Graphite', thickness: '65.0 mm' },
    { num: 6, name: 'Sub-Cell Coolant Passages', function: 'Direct bottom-tab convective heat extraction', material: 'Ethylene Glycol (50/50)', flow: '18.5 L/min' },
    { num: 7, name: 'Underbody Protection Shield', function: 'Ballistic debris protection & crash extrusion', material: '7000-Series Aluminum', thickness: '15.0 mm' },
  ];

  return (
    <div className="w-full min-h-screen bg-[#030406] text-[#F6F8FA] p-6 space-y-6 font-mono select-none">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center space-x-2 text-[#3FD8FF]">
            <Cpu className="w-5 h-5" />
            <h1 className="text-xl font-bold font-outfit text-white tracking-wider">
              BATTERY SYSTEMS ARCHITECTURE
            </h1>
          </div>
          <p className="text-xs text-[#9DA8B5] mt-1">
            Thermion Apex-800 High-Voltage Pack Blueprint & Component Specifications
          </p>
        </div>

        {/* Geometry Switcher */}
        <div className="flex items-center space-x-2 bg-[#0a0f14] p-1.5 rounded-xl border border-white/10 text-xs">
          {(['18650_cylindrical', 'prismatic', 'pouch'] as CellGeometry[]).map((geom) => (
            <button
              key={geom}
              onClick={() => telemetry.changeGeometry(geom)}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                telemetry.geometry === geom
                  ? 'bg-[#3FD8FF] text-black font-extrabold shadow-lg shadow-[#3FD8FF]/20'
                  : 'text-[#9DA8B5] hover:text-white'
              }`}
            >
              {geom.replace('_', ' ').toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center space-x-2 border-b border-white/10 pb-3">
        {[
          { id: 'architecture', label: 'Pack Architecture', icon: Layers },
          { id: 'modules', label: 'Module Breakdown', icon: Box },
          { id: 'cooling', label: 'Cooling Loop', icon: Flame },
          { id: 'specs', label: 'Chemistry & Specs', icon: Zap },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#3FD8FF]/10 text-[#3FD8FF] border border-[#3FD8FF]/30'
                  : 'text-[#9DA8B5] hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Pack Architecture */}
      {activeTab === 'architecture' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 7 Layer List */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-bold text-[#3FD8FF] uppercase tracking-wider">
              7 PRECISION HARDWARE LAYERS
            </h2>
            <div className="space-y-2">
              {layers.map((layer) => (
                <div
                  key={layer.num}
                  className="p-4 rounded-xl bg-[#0a0f14]/85 border border-white/5 hover:border-[#3FD8FF]/30 transition-all flex items-center justify-between"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-8 h-8 rounded-lg bg-[#171D25] border border-white/10 flex items-center justify-center font-bold text-[#3FD8FF]">
                      0{layer.num}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white font-outfit">
                        {layer.name}
                      </h3>
                      <p className="text-xs text-[#9DA8B5]">{layer.function}</p>
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <span className="text-[#3FD8FF] block font-bold">{layer.material}</span>
                    <span className="text-[#9DA8B5] text-[10px]">
                      {layer.thickness || layer.flow}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Specs Sidebar */}
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-4">
              <h2 className="text-xs font-bold text-[#3FD8FF] uppercase tracking-wider flex items-center space-x-2">
                <Info className="w-4 h-4" />
                <span>PACK SPECIFICATIONS</span>
              </h2>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between pb-2 border-b border-white/5">
                  <span className="text-[#9DA8B5]">Energy Capacity:</span>
                  <span className="text-white font-bold">102.4 kWh</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-white/5">
                  <span className="text-[#9DA8B5]">Nominal Voltage:</span>
                  <span className="text-white font-bold">400 V (HV Bus)</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-white/5">
                  <span className="text-[#9DA8B5]">Peak Current:</span>
                  <span className="text-[#FFB84D] font-bold">450 A (Cont.)</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-white/5">
                  <span className="text-[#9DA8B5]">Chemistry:</span>
                  <span className="text-white font-bold">NMC 811</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-white/5">
                  <span className="text-[#9DA8B5]">Cell Count:</span>
                  <span className="text-white font-bold">6,217 Cells</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-white/5">
                  <span className="text-[#9DA8B5]">Cooling Flow:</span>
                  <span className="text-[#3FD8FF] font-bold">18.5 L/min Active</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#00D27A]/10 border border-[#00D27A]/20 space-y-1 text-xs text-[#00D27A]">
              <div className="flex items-center space-x-2 font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>THERMAL COMPLIANCE</span>
              </div>
              <p className="text-[11px] text-white/80">
                Meets ISO 26262 ASIL-D structural & thermal runway propagation requirements.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Module Breakdown */}
      {activeTab === 'modules' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#3FD8FF]">
                  MODULE {idx + 1}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#00D27A]/20 text-[#00D27A] text-[10px] font-bold">
                  HEALTHY
                </span>
              </div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#9DA8B5]">Cell Count:</span>
                  <span className="text-white">1,554</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9DA8B5]">Avg Temp:</span>
                  <span className="text-[#3FD8FF]">{(32.0 + idx * 0.8).toFixed(1)}°C</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9DA8B5]">Max Temp:</span>
                  <span className="text-[#FFB84D]">{(36.5 + idx * 1.1).toFixed(1)}°C</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Cooling Loop */}
      {activeTab === 'cooling' && (
        <div className="p-6 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-4">
          <h2 className="text-xs font-bold text-[#3FD8FF] uppercase tracking-wider">
            LIQUID COOLING THERMAL MANAGEMENT
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#171D25] border border-white/5 space-y-1">
              <span className="text-[#9DA8B5]">Flow Rate:</span>
              <p className="text-xl font-bold text-[#3FD8FF]">18.5 L/min</p>
            </div>
            <div className="p-4 rounded-xl bg-[#171D25] border border-white/5 space-y-1">
              <span className="text-[#9DA8B5]">Inlet Temperature:</span>
              <p className="text-xl font-bold text-[#00D27A]">22.0°C</p>
            </div>
            <div className="p-4 rounded-xl bg-[#171D25] border border-white/5 space-y-1">
              <span className="text-[#9DA8B5]">Convective Coeff (h):</span>
              <p className="text-xl font-bold text-white">25 W/m²K</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Chemistry & Specs */}
      {activeTab === 'specs' && (
        <div className="p-6 rounded-2xl bg-[#0a0f14]/85 border border-white/5 space-y-4">
          <h2 className="text-xs font-bold text-[#3FD8FF] uppercase tracking-wider">
            ELECTROCHEMICAL PROPERTIES
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#171D25] space-y-2">
              <span className="text-[#9DA8B5] block">Cathode Material</span>
              <p className="text-sm font-bold text-white">Lithium Nickel Manganese Cobalt Oxide (NMC 8:1:1)</p>
            </div>
            <div className="p-4 rounded-xl bg-[#171D25] space-y-2">
              <span className="text-[#9DA8B5] block">Anode Material</span>
              <p className="text-sm font-bold text-white">Synthetic Graphite with 5% Silicon Composite</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BatterySystemsPage;
