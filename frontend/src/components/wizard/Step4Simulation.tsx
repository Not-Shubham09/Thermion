import React from 'react';
import { SimulationConfiguration } from '../../types/config';
import { Cpu, Clock, Activity } from 'lucide-react';

interface Step4Props {
  simulation: SimulationConfiguration;
  onChange: (patch: Partial<SimulationConfiguration>) => void;
}

export const Step4Simulation: React.FC<Step4Props> = ({ simulation, onChange }) => {
  return (
    <div className="space-y-4 font-mono text-slate-900">
      <div className="flex items-center space-x-2 pb-2 border-b border-slate-200 text-indigo-600">
        <Cpu className="w-5 h-5" />
        <h3 className="text-sm font-bold uppercase tracking-wider font-display text-slate-900">
          STEP 04 // PINN SOLVER & SIMULATION SETTINGS
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* Thermal Model Engine */}
        <div className="space-y-1 col-span-1 md:col-span-2">
          <label className="text-slate-600 font-medium block">Physics-Informed Thermal Solver:</label>
          <select
            value={simulation.thermalModel}
            onChange={(e) => onChange({ thermalModel: e.target.value as any })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value="PINN_TRANSIENT_HEAT">Physics-Informed Neural Operator (Sub-10ms Heat Equation)</option>
            <option value="LUMPED_CAPACITANCE">Lumped Capacitance 1D RC Thermal Network</option>
            <option value="FEM_VOXEL">3D Voxel Finite Element Method Mesh</option>
          </select>
        </div>

        {/* Prediction Horizon (min) */}
        <div className="space-y-1">
          <div className="flex justify-between">
            <label className="text-slate-600 font-medium">Prediction Horizon (Minutes):</label>
            <span className="font-bold text-indigo-600">{simulation.predictionHorizonMin} min</span>
          </div>
          <input
            type="range"
            min="1"
            max="30"
            step="1"
            value={simulation.predictionHorizonMin}
            onChange={(e) => onChange({ predictionHorizonMin: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
        </div>

        {/* Simulation Duration (min) */}
        <div className="space-y-1">
          <div className="flex justify-between">
            <label className="text-slate-600 font-medium">Total Run Time (Minutes):</label>
            <span className="font-bold text-indigo-600">{simulation.durationMin} min</span>
          </div>
          <input
            type="range"
            min="5"
            max="60"
            step="5"
            value={simulation.durationMin}
            onChange={(e) => onChange({ durationMin: parseFloat(e.target.value) })}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
        </div>

        {/* Refresh Rate (Hz) */}
        <div className="space-y-1 col-span-1 md:col-span-2">
          <label className="text-slate-600 font-medium block">Telemetry Stream Refresh Frequency:</label>
          <select
            value={simulation.refreshRateHz}
            onChange={(e) => onChange({ refreshRateHz: parseInt(e.target.value) })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:outline-none focus:border-indigo-500 cursor-pointer"
          >
            <option value={60}>60 Hz Real-Time Graphics Sync</option>
            <option value={30}>30 Hz Standard Sync</option>
            <option value={10}>10 Hz Telemetry Logging Sync</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default Step4Simulation;
