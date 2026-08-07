import React from 'react';
import { PredictionResponse } from '../types/telemetry';
import { Sliders, Grid } from 'lucide-react';

interface HeatmapSliceProps {
  prediction: PredictionResponse | null;
}

export const HeatmapSliceView: React.FC<HeatmapSliceProps> = ({ prediction }) => {
  const nodes = prediction?.temp_distribution || [];
  const maxTemp = prediction?.max_temp || 25.0;

  // Filter 2D slice grid nodes
  const sliceNodes = nodes.filter((n) => Math.abs(n.z - 0.5) < 0.25).slice(0, 25);

  return (
    <div className="p-4 rounded-2xl glass-panel border border-white/10 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Grid className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">
            2D Radial Core Heatmap Slice
          </h3>
        </div>
        <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
          Z = 0.5 (Mid-Core)
        </span>
      </div>

      {/* 2D Voxel Matrix Grid Display */}
      <div className="grid grid-cols-5 gap-1.5 p-3 bg-space-950/80 rounded-xl border border-white/5 my-2">
        {sliceNodes.map((node, idx) => {
          // Calculate color intensity
          const norm = Math.max(0, Math.min(1, (node.temp - 25) / 35));
          const bgColor =
            norm > 0.8
              ? 'bg-red-500/90 text-white shadow-lg shadow-red-500/40'
              : norm > 0.5
              ? 'bg-amber-500/80 text-black'
              : norm > 0.3
              ? 'bg-emerald-500/70 text-black'
              : 'bg-blue-600/60 text-white';

          return (
            <div
              key={`slice_cell_${idx}`}
              className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all hover:scale-110 font-mono text-[10px] font-bold ${bgColor}`}
            >
              <span>{node.temp}°</span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-white/5 pt-2 font-mono">
        <span>Nodes Analyzed: {nodes.length}</span>
        <span className="text-amber-400">Peak Delta: +{(prediction ? prediction.core_temp - prediction.surface_temp : 0).toFixed(1)}°C Core</span>
      </div>
    </div>
  );
};
