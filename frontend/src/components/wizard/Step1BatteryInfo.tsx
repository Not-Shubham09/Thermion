import React from 'react';
import { BatteryConfiguration } from '../../types/config';
import { Battery, Zap, Shield, Cpu } from 'lucide-react';

interface Step1Props {
  battery: BatteryConfiguration;
  onChange: (patch: Partial<BatteryConfiguration>) => void;
}

export const Step1BatteryInfo: React.FC<Step1Props> = ({ battery, onChange }) => {
  return (
    <div className="space-y-4 font-mono text-slate-900">
      <div className="flex items-center space-x-2 pb-2 border-b border-slate-200 text-cyan-600">
        <Battery className="w-5 h-5" />
        <h3 className="text-sm font-bold uppercase tracking-wider font-display text-slate-900">
          STEP 01 // BATTERY IDENTIFICATION & ARCHITECTURE
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Battery Name */}
        <div className="space-y-1">
          <label className="text-slate-600 font-medium block">Battery Pack Name:</label>
          <input
            type="text"
            value={battery.name}
            onChange={(e) => onChange({ name: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Cell Geometry Type */}
        <div className="space-y-1">
          <label className="text-slate-600 font-medium block">Cell Form Factor:</label>
          <select
            value={battery.type}
            onChange={(e) => onChange({ type: e.target.value as any })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="18650_cylindrical">Cylindrical (18650 / 21700)</option>
            <option value="prismatic">Prismatic Aluminum Shell</option>
            <option value="pouch">Laminated Pouch Cell</option>
          </select>
        </div>

        {/* Capacity (kWh) */}
        <div className="space-y-1">
          <div className="flex justify-between">
            <label className="text-slate-600 font-medium">Pack Capacity (kWh):</label>
            <span className="font-bold text-cyan-600">{battery.capacityKwh} kWh</span>
          </div>
          <input
            type="range"
            min="40"
            max="180"
            step="5"
            value={battery.capacityKwh}
            onChange={(e) => onChange({ capacityKwh: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-500"
          />
        </div>

        {/* Chemistry */}
        <div className="space-y-1">
          <label className="text-slate-600 font-medium block">Cathode Chemistry:</label>
          <select
            value={battery.chemistry}
            onChange={(e) => onChange({ chemistry: e.target.value as any })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="NMC_811">NMC 811 (Nickel Manganese Cobalt)</option>
            <option value="LFP">LFP (Lithium Iron Phosphate)</option>
            <option value="NCA">NCA (Nickel Cobalt Aluminum)</option>
            <option value="SOLID_STATE">Solid State Electrolyte</option>
          </select>
        </div>

        {/* Manufacturer */}
        <div className="space-y-1">
          <label className="text-slate-600 font-medium block">Manufacturer:</label>
          <input
            type="text"
            value={battery.manufacturer}
            onChange={(e) => onChange({ manufacturer: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Pack Topology Config */}
        <div className="space-y-1">
          <label className="text-slate-600 font-medium block">Series/Parallel Array Config:</label>
          <input
            type="text"
            value={battery.packConfig}
            onChange={(e) => onChange({ packConfig: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>
    </div>
  );
};

export default Step1BatteryInfo;
