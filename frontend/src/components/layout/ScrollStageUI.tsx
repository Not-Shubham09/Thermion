import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Layers, Battery, Activity } from 'lucide-react';
import { DEFAULT_TELEMETRY } from '../../types/BatteryTelemetry';

interface ScrollStageUIProps {
  scrollProgress: number;
}

interface Stage {
  id: string;
  fromP: number;
  toP: number;
  title: string;
  subtitle: string;
  description: string;
  icon: React.ElementType;
  badge: string;
  showTelemetry?: boolean;
}

const STAGES: Stage[] = [
  {
    id: 'mechanical',
    fromP: 0.15,
    toP: 0.30,
    badge: 'SECTION 02 // MECHANICAL ARTICULATION',
    title: 'DOORS & HOOD',
    subtitle: 'OPENING',
    description: 'Precision mechanical hinges open doors, hood, trunk, and mirrors smoothly.',
    icon: Zap,
  },
  {
    id: 'disassembly',
    fromP: 0.30,
    toP: 0.45,
    badge: 'SECTION 03 // SEQUENTIAL DISASSEMBLY',
    title: 'ROOF LIFT &',
    subtitle: 'INTERIOR',
    description: 'Panoramic glass roof lifts, interior seats shift, and structural body panels decouple.',
    icon: Layers,
  },
  {
    id: 'underbody',
    fromP: 0.45,
    toP: 0.60,
    badge: 'SECTION 04 // FITTED UNDERBODY BATTERY',
    title: 'EXPOSED',
    subtitle: 'BATTERY PACK',
    description: 'Vehicle lifts slightly while high-voltage battery pack reveals itself directly underneath.',
    icon: Battery,
  },
  {
    id: 'cells',
    fromP: 0.60,
    toP: 0.75,
    badge: 'SECTION 05 // CELL MODULES & FLOW',
    title: '4680 CELLS &',
    subtitle: 'COOLING FLOW',
    description: 'Enclosure opens, 4680 cell modules separate, and liquid cooling channels emit electric blue flow.',
    icon: Activity,
    showTelemetry: true,
  },
  {
    id: 'ai',
    fromP: 0.75,
    toP: 0.90,
    badge: 'SECTION 06 // AGENTIC AI SYSTEM',
    title: 'PINN NEURAL',
    subtitle: 'SAFETY SOLVER',
    description: 'Physics-Informed Neural Networks reconstruct internal core temperatures and forecast hotspots 10 min ahead.',
    icon: Activity,
    showTelemetry: true,
  },
  {
    id: 'reassemble',
    fromP: 0.90,
    toP: 1.00,
    badge: 'SECTION 07 // FULL REASSEMBLY',
    title: 'THE FUTURE OF',
    subtitle: 'MOBILITY',
    description: 'Components return to position, doors close, and vehicle reassembles into the heroic Tesla Model 3.',
    icon: Zap,
  }
];

const spring = { duration: 0.7, ease: [0.22, 1, 0.36, 1] };

export const ScrollStageUI: React.FC<ScrollStageUIProps> = ({ scrollProgress }) => {
  const activeStage = useMemo(() => {
    return STAGES.find(s => scrollProgress >= s.fromP && scrollProgress < s.toP)
      || STAGES[STAGES.length - 1];
  }, [scrollProgress]);

  const t = DEFAULT_TELEMETRY;

  // Don't show stage UI while HeroContent is still visible (< 15% scroll)
  if (scrollProgress < 0.15) return null;

  return (
    <div className="fixed left-6 lg:left-12 top-1/2 -translate-y-1/2 z-20 pointer-events-none max-w-xs lg:max-w-sm">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeStage.id}
          initial={{ opacity: 0, x: -24, y: 8 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: -16, y: -8 }}
          transition={spring}
          className="space-y-4"
        >
          {/* Stage Badge */}
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest">
            <activeStage.icon className="w-3 h-3 text-cyan-400" />
            <span>{activeStage.badge}</span>
          </div>

          {/* Headline */}
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-display tracking-tight uppercase leading-[1.05]">
              {activeStage.title}
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-400">
                {activeStage.subtitle}
              </span>
            </h2>
          </div>

          {/* Description */}
          <p className="text-slate-300 text-sm leading-relaxed font-sans font-medium max-w-[280px]">
            {activeStage.description}
          </p>

          {/* Battery Telemetry Panel — visible in stage 4 only */}
          {activeStage.showTelemetry && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, ...spring }}
              className="bg-[#0b1020]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl space-y-3"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">BATTERY STATUS</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>

              {/* Telemetry Grid */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Voltage', value: `${t.packVoltageV.toFixed(1)} V` },
                  { label: 'Current', value: `${t.packCurrentA.toFixed(1)} A` },
                  { label: 'Power', value: `${t.powerKw.toFixed(1)} kW` },
                  { label: 'SoC', value: `${t.socPct} %` },
                  { label: 'Health', value: `${t.sohPct} %` },
                  { label: 'Temp', value: `${t.avgTempC.toFixed(1)} °C` },
                ].map(({ label, value }) => (
                  <div key={label} className="space-y-0.5">
                    <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">{label}</span>
                    <span className="text-xs font-bold font-mono text-white">{value}</span>
                  </div>
                ))}
              </div>

              {/* Cooling status */}
              <div className="pt-1 border-t border-white/10 flex items-center justify-between text-[9px] font-mono text-slate-400">
                <span>COOLING: {t.coolingStatus}</span>
                <span>LOAD: {t.vehicleLoad}</span>
              </div>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default ScrollStageUI;
