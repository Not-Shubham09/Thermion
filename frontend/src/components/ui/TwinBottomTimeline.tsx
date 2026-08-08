import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Clock, Sparkles } from 'lucide-react';

export const TwinBottomTimeline: React.FC = () => {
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
    <div className="w-full bg-[#12161C]/90 border border-white/10 rounded-2xl p-3 px-6 backdrop-blur-2xl flex flex-col sm:flex-row items-center justify-between gap-4 font-mono">
      
      {/* Controls */}
      <div className="flex items-center space-x-3">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
            isPlaying
              ? 'bg-[#33D6FF]/10 border-[#33D6FF]/30 text-[#33D6FF] hover:bg-[#33D6FF]/20'
              : 'bg-[#FFB547]/10 border-[#FFB547]/30 text-[#FFB547] hover:bg-[#FFB547]/20'
          }`}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>

        <button
          onClick={() => setCurrentTimeSec(0)}
          className="p-2.5 rounded-xl bg-[#1A2028] border border-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        <div className="flex items-center space-x-1.5 text-xs text-slate-300">
          <Clock className="w-3.5 h-3.5 text-[#33D6FF]" />
          <span className="font-bold text-[#F5F7FA]">{formatTime(currentTimeSec)}</span>
          <span className="text-slate-400">/ 10:00</span>
        </div>
      </div>

      {/* Timeline Scrubber */}
      <div className="flex-1 w-full max-w-2xl flex items-center space-x-3">
        <span className="text-[10px] text-slate-400 uppercase">T = 0s</span>
        <input
          type="range"
          min="0"
          max="600"
          value={currentTimeSec}
          onChange={(e) => setCurrentTimeSec(parseInt(e.target.value))}
          className="flex-1 h-1.5 bg-[#1A2028] rounded-lg appearance-none cursor-pointer accent-[#33D6FF]"
        />
        <span className="text-[10px] text-[#33D6FF] uppercase flex items-center space-x-1 font-bold">
          <Sparkles className="w-3 h-3" />
          <span>PINN HORIZON</span>
        </span>
      </div>

    </div>
  );
};

export default TwinBottomTimeline;
