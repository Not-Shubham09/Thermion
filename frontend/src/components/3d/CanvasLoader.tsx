import React from 'react';
import { Html, useProgress } from '@react-three/drei';
import { Cpu, Loader2 } from 'lucide-react';

export const CanvasLoader: React.FC = () => {
  const { progress } = useProgress();
  const roundedProgress = Math.round(progress);

  return (
    <Html center>
      <div className="w-80 p-6 rounded-3xl bg-white/95 border border-slate-200/90 shadow-2xl backdrop-blur-2xl text-center space-y-3 font-mono text-slate-900 pointer-events-none selection:bg-none">
        
        {/* Header Badge */}
        <div className="flex items-center justify-center space-x-2 text-cyan-600">
          <Cpu className="w-4 h-4 text-cyan-500 animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-widest">
            INITIALIZING VEHICLE SYSTEM
          </span>
        </div>

        <p className="text-xs text-slate-600 font-sans font-medium">
          Loading 3D Tesla Model 3 (GLTF 20.8 MB)
        </p>

        {/* Animated Progress Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex justify-between text-[10px]">
            <span className="text-slate-500 flex items-center space-x-1">
              <Loader2 className="w-3 h-3 text-cyan-500 animate-spin" />
              <span>Decoding GLB mesh...</span>
            </span>
            <span className="font-bold text-cyan-600 font-mono">{roundedProgress}%</span>
          </div>

          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 transition-all duration-200 rounded-full"
              style={{ width: `${roundedProgress}%` }}
            />
          </div>
        </div>

      </div>
    </Html>
  );
};

export default CanvasLoader;
