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
    id: 'vehicle',
    fromP: 0.18,
    toP: 0.28,
    badge: 'STAGE 01 // COMPLETE VEHICLE',
    title: 'ELECTRIC VEHICLE',
    subtitle: 'ENERGY INTELLIGENCE',
    description: 'Explore the energy system inside the vehicle.',
    icon: Zap,
  },
  {
    id: 'architecture',
    fromP: 0.28,
    toP: 0.54,
    badge: 'STAGE 02 // VEHICLE ARCHITECTURE',
    title: 'VEHICLE',
    subtitle: 'ARCHITECTURE',
    description: 'Understanding structural layers and powertrain integration.',
    icon: Layers,
  },
  {
    id: 'battery',
    fromP: 0.54,
    toP: 0.78,
    badge: 'STAGE 03 // BATTERY SYSTEM',
    title: 'BATTERY',
    subtitle: 'SYSTEM',
    description: 'High-voltage lithium-ion pack — the heart of the EV.',
    icon: Battery,
  },
  {
    id: 'telemetry',
    fromP: 0.78,
    toP: 1.00,
    badge: 'STAGE 04 // LIVE BATTERY TELEMETRY',
    title: 'BATTERY',
    subtitle: 'INTELLIGENCE',
    description: 'Real-time monitoring of pack state, thermal profile, and health.',
    icon: Activity,
    showTelemetry: true,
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
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[10px] font-mono font-bold text-cyan-600 uppercase tracking-widest">
            <activeStage.icon className="w-3 h-3" />
            <span>{activeStage.badge}</span>
          </div>

          {/* Headline */}
          <div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 font-display tracking-tight uppercase leading-[1.05]">
              {activeStage.title}
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600">
                {activeStage.subtitle}
              </span>
            </h2>
          </div>

          {/* Description */}
          <p className="text-slate-600 text-sm leading-relaxed font-sans font-medium max-w-[280px]">
            {activeStage.description}
          </p>

          {/* Battery Telemetry Panel — visible in stage 4 only */}
          {activeStage.showTelemetry && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, ...spring }}
              className="bg-white/90 backdrop-blur-xl border border-slate-200/80 rounded-2xl p-4 shadow-lg space-y-3"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest">BATTERY STATUS</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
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
                    <span className="text-xs font-bold font-mono text-slate-900">{value}</span>
                  </div>
                ))}
              </div>

              {/* Cooling status */}
              <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[9px] font-mono text-slate-500">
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
