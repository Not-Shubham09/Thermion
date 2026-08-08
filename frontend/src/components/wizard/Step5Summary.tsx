import React from 'react';
import { FullSystemConfig } from '../../types/config';
import { CheckCircle2, Battery, Zap, Thermometer, Cpu, Play } from 'lucide-react';
import { Button } from '../ui/Button';

interface Step5Props {
  config: FullSystemConfig;
  onGoToStep: (step: number) => void;
  onStartSimulation: (config: FullSystemConfig) => void;
}

export const Step5Summary: React.FC<Step5Props> = ({ config, onGoToStep, onStartSimulation }) => {
  return (
    <div className="space-y-5 font-mono text-slate-900">
      <div className="flex items-center space-x-2 pb-2 border-b border-slate-200 text-emerald-600">
        <CheckCircle2 className="w-5 h-5" />
        <h3 className="text-sm font-bold uppercase tracking-wider font-display text-slate-900">
          STEP 05 // SYSTEM CONFIGURATION VERIFICATION
        </h3>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        
        {/* Step 1 Card */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
          <div className="flex justify-between items-center text-cyan-600 font-bold">
            <span className="flex items-center space-x-1">
              <Battery className="w-3.5 h-3.5" />
              <span>01. Battery Architecture</span>
            </span>
            <button onClick={() => onGoToStep(1)} className="text-[10px] text-slate-500 hover:text-cyan-600 underline cursor-pointer">
              Edit
            </button>
          </div>
          <div className="text-slate-700 space-y-0.5 text-[11px]">
            <p><span className="text-slate-400">Pack Name:</span> {config.battery.name}</p>
            <p><span className="text-slate-400">Capacity:</span> {config.battery.capacityKwh} kWh ({config.battery.chemistry})</p>
            <p><span className="text-slate-400">Form Factor:</span> {config.battery.type}</p>
          </div>
        </div>

        {/* Step 2 Card */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
          <div className="flex justify-between items-center text-amber-600 font-bold">
            <span className="flex items-center space-x-1">
              <Zap className="w-3.5 h-3.5" />
              <span>02. Electrical Load</span>
            </span>
            <button onClick={() => onGoToStep(2)} className="text-[10px] text-slate-500 hover:text-amber-600 underline cursor-pointer">
              Edit
            </button>
          </div>
          <div className="text-slate-700 space-y-0.5 text-[11px]">
            <p><span className="text-slate-400">Voltage/Current:</span> {config.electrical.nominalVoltageV}V / {config.electrical.maxCurrentA}A</p>
            <p><span className="text-slate-400">Stress Mode:</span> {config.electrical.chargingMode}</p>
            <p><span className="text-slate-400">Cooling Loop:</span> {config.electrical.coolingMode}</p>
          </div>
        </div>

        {/* Step 3 Card */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
          <div className="flex justify-between items-center text-blue-600 font-bold">
            <span className="flex items-center space-x-1">
              <Thermometer className="w-3.5 h-3.5" />
              <span>03. Operating Environment</span>
            </span>
            <button onClick={() => onGoToStep(3)} className="text-[10px] text-slate-500 hover:text-blue-600 underline cursor-pointer">
              Edit
            </button>
          </div>
          <div className="text-slate-700 space-y-0.5 text-[11px]">
            <p><span className="text-slate-400">Ambient Temp:</span> {config.environment.ambientTempC}°C</p>
            <p><span className="text-slate-400">Speed / Power:</span> {config.environment.vehicleSpeedKmh} km/h ({config.environment.motorLoadKw} kW)</p>
            <p><span className="text-slate-400">Drive Mode:</span> {config.environment.drivingMode}</p>
          </div>
        </div>

        {/* Step 4 Card */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
          <div className="flex justify-between items-center text-indigo-600 font-bold">
            <span className="flex items-center space-x-1">
              <Cpu className="w-3.5 h-3.5" />
              <span>04. Solver Engine</span>
            </span>
            <button onClick={() => onGoToStep(4)} className="text-[10px] text-slate-500 hover:text-indigo-600 underline cursor-pointer">
              Edit
            </button>
          </div>
          <div className="text-slate-700 space-y-0.5 text-[11px]">
            <p><span className="text-slate-400">Thermal Model:</span> {config.simulation.thermalModel}</p>
            <p><span className="text-slate-400">Horizon / Refresh:</span> {config.simulation.predictionHorizonMin} min horizon / {config.simulation.refreshRateHz} Hz</p>
          </div>
        </div>

      </div>

      {/* Start Simulation CTA Button */}
      <div className="pt-3 flex justify-center">
        <Button
          size="lg"
          variant="primary"
          icon={Play}
          iconPosition="right"
          onClick={() => onStartSimulation(config)}
          className="shadow-2xl shadow-emerald-500/30 font-bold tracking-wide"
        >
          START SIMULATION PLATFORM
        </Button>
      </div>
    </div>
  );
};

export default Step5Summary;
