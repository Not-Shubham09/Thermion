import React from 'react';
import { CameraPresetView } from '../3d/Camera';
import { Box, Eye, Grid, Wind } from 'lucide-react';

interface ViewSelectorProps {
  currentView: CameraPresetView;
  onSelectView: (view: CameraPresetView) => void;
}

export const ViewSelector: React.FC<ViewSelectorProps> = ({ currentView, onSelectView }) => {
  const views: { id: CameraPresetView; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'PACK_OVERVIEW', label: 'Pack Overview', icon: Box },
    { id: 'CELL_FOCUS', label: 'Cell Focus', icon: Eye },
    { id: 'CORE_SLICE', label: 'PINN Heatmap', icon: Grid },
    { id: 'COOLING_LOOP', label: 'Cooling Stream', icon: Wind }
  ];

  return (
    <div className="flex items-center space-x-1.5 bg-space-950/80 p-1.5 rounded-2xl border border-white/10 backdrop-blur-md">
      {views.map((v) => {
        const Icon = v.icon;
        const isActive = currentView === v.id;
        return (
          <button
            key={v.id}
            onClick={() => onSelectView(v.id)}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold font-mono transition-all cursor-pointer ${
              isActive
                ? 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/25'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{v.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ViewSelector;
