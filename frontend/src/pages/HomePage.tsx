import React, { useRef } from 'react';
import { Background } from '../components/layout/Background';
import { Particles } from '../components/layout/Particles';
import { Navbar } from '../components/layout/Navbar';
import { Hero } from '../components/layout/Hero';
import { Container } from '../components/ui/Container';
import { Section } from '../components/ui/Section';
import { GlassCard } from '../components/ui/GlassCard';
import { Cpu, ShieldCheck, Layers } from 'lucide-react';

interface HomePageProps {
  onLaunchPlatform?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onLaunchPlatform }) => {
  const techSectionRef = useRef<HTMLDivElement>(null);

  const handleExplore = () => {
    techSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative w-full min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden selection:bg-cyan-500 selection:text-white">
      
      {/* Background Animated Gradients & Subtle Floating Particles */}
      <Background />
      <Particles />

      {/* Fixed Glass Navigation Bar */}
      <Navbar onLaunch={onLaunchPlatform} />

      {/* Fullscreen Hero Section */}
      <Hero onLaunch={onLaunchPlatform} onExplore={handleExplore} />

      {/* Technology Section (Smooth scroll target) */}
      <div ref={techSectionRef}>
        <Section id="technology" className="bg-white/60 border-t border-slate-200/80">
          <Container>
            
            <div className="text-center space-y-3 mb-16 max-w-2xl mx-auto">
              <span className="text-xs font-mono font-bold text-cyan-600 uppercase tracking-widest px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20">
                TECHNOLOGY & ARCHITECTURE
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-display uppercase tracking-tight">
                ENGINEERED FOR EXTREME PRECISION
              </h2>
              <p className="text-sm text-slate-600 font-sans font-medium">
                Thermion bridges deep physics with autonomous control systems for next-generation electric mobility.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              <GlassCard variant="glow" hoverEffect={true}>
                <div className="p-3.5 rounded-xl bg-cyan-500/10 text-cyan-600 border border-cyan-500/20 w-fit mb-4">
                  <Cpu className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-display uppercase mb-2">
                  Physics-Informed AI
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans font-medium">
                  Solves partial differential heat equations in real-time, accurately reconstructing 3D core temperature fields from non-invasive telemetry.
                </p>
              </GlassCard>

              <GlassCard variant="glow" hoverEffect={true}>
                <div className="p-3.5 rounded-xl bg-blue-500/10 text-blue-600 border border-blue-500/20 w-fit mb-4">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-display uppercase mb-2">
                  Predictive Safety
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans font-medium">
                  Identifies localized hotspot anomalies before thermal runaway occurs, triggering automated cooling and charge thottling mitigations.
                </p>
              </GlassCard>

              <GlassCard variant="glow" hoverEffect={true}>
                <div className="p-3.5 rounded-xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 w-fit mb-4">
                  <Layers className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 font-display uppercase mb-2">
                  Modular Architecture
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans font-medium">
                  Decoupled UI design system built for multi-platform integration across passenger EVs, grid storage, and high-performance racing.
                </p>
              </GlassCard>

            </div>

          </Container>
        </Section>
      </div>

    </div>
  );
};

export default HomePage;
