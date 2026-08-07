import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Clock, Sparkles } from 'lucide-react';

export const Timeline: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTimeSec, setCurrentTimeSec] = useState<number>(120);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTimeSec((prev) => (prev >= 600 ? 0 : prev + 2));
      }, 500);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="w-full bg-white/90 border border-slate-200 shadow-2xl rounded-2xl p-3 px-6 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-slate-900">
      
      {/* Controls */}
      <div className="flex items-center space-x-3">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
            isPlaying
              ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-600 hover:bg-cyan-500/20'
              : 'bg-amber-500/10 border-amber-500/30 text-amber-600 hover:bg-amber-500/20'
          }`}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>

        <button
          onClick={() => setCurrentTimeSec(0)}
          className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-1.5 text-xs text-slate-700">
          <Clock className="w-3.5 h-3.5 text-cyan-600" />
          <span className="font-bold text-slate-900">{formatTime(currentTimeSec)}</span>
          <span className="text-slate-400">/ 10:00</span>
        </div>
      </div>

      {/* Timeline Scrubber */}
      <div className="flex-1 w-full max-w-2xl flex items-center space-x-3">
        <span className="text-[10px] text-slate-500 uppercase">T = 0s</span>
        <input
          type="range"
          min="0"
          max="600"
          value={currentTimeSec}
          onChange={(e) => setCurrentTimeSec(parseInt(e.target.value))}
          className="flex-1 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-500"
        />
        <span className="text-[10px] text-cyan-600 font-bold uppercase flex items-center space-x-1">
          <Sparkles className="w-3 h-3" />
          <span>PINN HORIZON</span>
        </span>
      </div>

    </div>
  );
};

export default Timeline;
