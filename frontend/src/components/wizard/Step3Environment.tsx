import React from 'react';
import { EnvironmentConfiguration } from '../../types/config';
import { Thermometer, Gauge, Wind } from 'lucide-react';

interface Step3Props {
  environment: EnvironmentConfiguration;
  onChange: (patch: Partial<EnvironmentConfiguration>) => void;
}

export const Step3Environment: React.FC<Step3Props> = ({ environment, onChange }) => {
  return (
    <div className="space-y-4 font-mono text-slate-900">
      <div className="flex items-center space-x-2 pb-2 border-b border-slate-200 text-blue-600">
        <Thermometer className="w-5 h-5" />
        <h3 className="text-sm font-bold uppercase tracking-wider font-display text-slate-900">
          STEP 03 // AMBIENT & VEHICLE OPERATING CONDITIONS
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Ambient Temperature (°C) */}
        <div className="space-y-1">
          <div className="flex justify-between">
            <label className="text-slate-600 font-medium">Ambient Temperature (°C):</label>
            <span className="font-bold text-blue-600">{environment.ambientTempC}°C</span>
          </div>
          <input
            type="range"
            min="-10"
            max="55"
            step="1"
            value={environment.ambientTempC}
            onChange={(e) => onChange({ ambientTempC: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        {/* Vehicle Speed (km/h) */}
        <div className="space-y-1">
          <div className="flex justify-between">
            <label className="text-slate-600 font-medium">Vehicle Velocity (km/h):</label>
            <span className="font-bold text-blue-600">{environment.vehicleSpeedKmh} km/h</span>
          </div>
          <input
            type="range"
            min="0"
            max="250"
            step="5"
            value={environment.vehicleSpeedKmh}
            onChange={(e) => onChange({ vehicleSpeedKmh: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>

        {/* Motor Load (kW) */}
        <div className="space-y-1">
          <label className="text-slate-600 font-medium block">Inverter/Motor Power Demand (kW):</label>
          <input
            type="number"
            value={environment.motorLoadKw}
            onChange={(e) => onChange({ motorLoadKw: parseFloat(e.target.value) })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Driving Mode */}
        <div className="space-y-1">
          <label className="text-slate-600 font-medium block">Drive Profile Mode:</label>
          <select
            value={environment.drivingMode}
            onChange={(e) => onChange({ drivingMode: e.target.value as any })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="ECO">Eco Regeneration</option>
            <option value="NORMAL">Standard Highway Cruise</option>
            <option value="SPORT">Sport Acceleration</option>
            <option value="TRACK">Continuous Lap Track Mode</option>
          </select>
        </div>

        {/* Cooling Efficiency (%) */}
        <div className="space-y-1 col-span-1 md:col-span-2">
          <div className="flex justify-between">
            <label className="text-slate-600 font-medium">Coolant Radiator Efficiency (%):</label>
            <span className="font-bold text-blue-600">{environment.coolingEfficiencyPct}%</span>
          </div>
          <input
            type="range"
            min="40"
            max="100"
            step="1"
            value={environment.coolingEfficiencyPct}
            onChange={(e) => onChange({ coolingEfficiencyPct: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
      </div>
    </div>
  );
};

export default Step3Environment;
