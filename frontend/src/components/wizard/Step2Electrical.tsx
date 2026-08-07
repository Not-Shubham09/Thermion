import React from 'react';
import { ElectricalConfiguration } from '../../types/config';
import { Zap, Flame, Wind } from 'lucide-react';

interface Step2Props {
  electrical: ElectricalConfiguration;
  onChange: (patch: Partial<ElectricalConfiguration>) => void;
}

export const Step2Electrical: React.FC<Step2Props> = ({ electrical, onChange }) => {
  return (
    <div className="space-y-4 font-mono text-slate-900">
      <div className="flex items-center space-x-2 pb-2 border-b border-slate-200 text-amber-600">
        <Zap className="w-5 h-5" />
        <h3 className="text-sm font-bold uppercase tracking-wider font-display text-slate-900">
          STEP 02 // ELECTRICAL & THERMAL LOAD PARAMETERS
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Nominal Voltage (V) */}
        <div className="space-y-1">
          <div className="flex justify-between">
            <label className="text-slate-600 font-medium">Nominal Pack Voltage (V):</label>
            <span className="font-bold text-amber-600">{electrical.nominalVoltageV} V</span>
          </div>
          <input
            type="range"
            min="200"
            max="800"
            step="10"
            value={electrical.nominalVoltageV}
            onChange={(e) => onChange({ nominalVoltageV: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>

        {/* Max Current (A) */}
        <div className="space-y-1">
          <div className="flex justify-between">
            <label className="text-slate-600 font-medium">Max Continuous Current (A):</label>
            <span className="font-bold text-amber-600">{electrical.maxCurrentA} A</span>
          </div>
          <input
            type="range"
            min="50"
            max="600"
            step="10"
            value={electrical.maxCurrentA}
            onChange={(e) => onChange({ maxCurrentA: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>

        {/* Internal Resistance (mΩ) */}
        <div className="space-y-1">
          <label className="text-slate-600 font-medium block">Internal Resistance (mΩ):</label>
          <input
            type="number"
            value={electrical.internalResistanceMohm}
            onChange={(e) => onChange({ internalResistanceMohm: parseFloat(e.target.value) })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-amber-500"
          />
        </div>

        {/* Charging Profile */}
        <div className="space-y-1">
          <label className="text-slate-600 font-medium block">C-Rate Stress Profile:</label>
          <select
            value={electrical.chargingMode}
            onChange={(e) => onChange({ chargingMode: e.target.value as any })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-amber-500 cursor-pointer"
          >
            <option value="NOMINAL">Nominal (1C Standard Drive)</option>
            <option value="FAST_CHARGE_4C">4C Ultra-Fast Charge</option>
            <option value="HIGH_DRAIN_5C">5C High-Drain Acceleration</option>
            <option value="THERMAL_STRESS_6C">6C Extreme Thermal Stress Test</option>
          </select>
        </div>

        {/* Cooling Mode */}
        <div className="space-y-1 col-span-1 md:col-span-2">
          <label className="text-slate-600 font-medium block">Cooling System Loop:</label>
          <select
            value={electrical.coolingMode}
            onChange={(e) => onChange({ coolingMode: e.target.value as any })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-amber-500 cursor-pointer"
          >
            <option value="LIQUID_ACTIVE">Active Water-Glycol Cold Plate</option>
            <option value="CONVECTIVE_AIR">Forced Air Convective Ducting</option>
            <option value="IMMERSION">Direct Dielectric Liquid Immersion</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default Step2Electrical;
