import React, { useState } from 'react';
import { Background } from '../components/layout/Background';
import { Particles } from '../components/layout/Particles';
import { Navbar } from '../components/layout/Navbar';
import { Hero } from '../components/layout/Hero';
import { HeroCanvas } from '../components/3d/HeroCanvas';
import { StoryController } from '../components/ScrollStory/StoryController';
import { FadeSection } from '../components/ScrollStory/FadeSection';
import { Parallax } from '../components/ScrollStory/Parallax';
import { RevealSequence } from '../components/3d/Animation/RevealSequence';
import { getRevealState } from '../components/3d/Animation/ScrollTimeline';
import { DigitalTwinCanvas } from '../components/3d/DigitalTwinCanvas';
import { ConfigWizardModal } from '../components/wizard/ConfigWizardModal';
import { Container } from '../components/ui/Container';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Cpu, ShieldCheck, Layers, Zap, Activity, Eye, Sliders } from 'lucide-react';
import { ScrollStageUI } from '../components/layout/ScrollStageUI';


interface HomePageProps {
  onLaunchPlatform?: () => void;
}

export const HomePage: React.FC<HomePageProps> = () => {
  const [digitalTwinActive, setDigitalTwinActive] = useState<boolean>(false);
  const [wizardOpen, setWizardOpen] = useState<boolean>(false);

  const handleLaunchClick = () => {
    setWizardOpen(true);
  };

  const handleStartSimulation = () => {
    setWizardOpen(false);
    setDigitalTwinActive(true);
  };

  if (digitalTwinActive) {
    return <DigitalTwinCanvas onBackToVehicle={() => setDigitalTwinActive(false)} />;
  }

  return (
    <StoryController>
      {(scrollProgress) => {
        const revealState = getRevealState(scrollProgress);

        return (
          <div className="relative w-full min-h-screen bg-[#040507] text-white overflow-x-hidden selection:bg-cyan-500 selection:text-white">
            
            {/* Background Light Gradients & Subtle Floating Particles */}
            <Background />
            <Particles />

            {/* Fixed 3D R3F Canvas reacting to scroll progress & vehicle reveal */}
            <HeroCanvas scrollProgress={scrollProgress} fixedPosition={true} />

            {/* Scroll-driven stage UI panel — transitions text across all 4 scroll stages */}
            <ScrollStageUI scrollProgress={scrollProgress} />

            {/* Floating Transition Text Card & "Explore Battery" CTA during Battery Reveal */}
            <RevealSequence show={revealState.stageIndex >= 3} />


            {revealState.stageIndex >= 3 && (
              <div className="fixed bottom-32 left-1/2 transform -translate-x-1/2 z-40">
                <Button
                  size="lg"
                  variant="primary"
                  icon={Eye}
                  iconPosition="right"
                  onClick={() => setDigitalTwinActive(true)}
                  className="shadow-2xl shadow-cyan-500/40 animate-bounce"
                >
                  Explore Battery Digital Twin
                </Button>
              </div>
            )}

            {/* 5-Step Battery Configuration Wizard Modal */}
            <ConfigWizardModal
              isOpen={wizardOpen}
              onClose={() => setWizardOpen(false)}
              onStartSimulation={handleStartSimulation}
            />

            {/* Fixed Glass Navigation Bar */}
            <Navbar onLaunch={handleLaunchClick} />

            {/* STAGE 1: Fullscreen Hero Section */}
            <Hero
              scrollProgress={scrollProgress}
              onLaunch={handleLaunchClick}
              onExplore={() => {
                const el = document.getElementById('technology');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {/* STAGE 2: Technology & Physics Architecture */}
            <FadeSection id="technology" className="pt-32">
              <Container>
                <div className="max-w-xl space-y-4">
                  <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20">
                    STAGE 02 // PHYSICS ARCHITECTURE
                  </span>
                  <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-display uppercase tracking-tight">
                    PHYSICS-INFORMED NEURAL SOLVERS
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 font-sans font-medium leading-relaxed">
                    Thermion embeds non-linear transient heat equations directly into deep neural operators ($u_t - \alpha \nabla^2 u = q$). Reconstruct internal cell core thermal profiles in real-time.
                  </p>
                  <div className="pt-2">
                    <GlassCard variant="glow" className="!p-4 max-w-md">
                      <div className="flex items-center space-x-3 text-xs font-mono">
                        <Cpu className="w-5 h-5 text-cyan-400" />
                        <div>
                          <span className="font-bold text-white block">PyTorch PINN Engine</span>
                          <span className="text-slate-400">Sub-10ms Inference Latency</span>
                        </div>
                      </div>
                    </GlassCard>
                  </div>
                </div>
              </Container>
            </FadeSection>

            {/* STAGE 3: AI Prediction & Risk Assessment */}
            <FadeSection id="prediction">
              <Container>
                <div className="max-w-xl ml-auto space-y-4 text-right">
                  <span className="text-xs font-mono font-bold text-blue-400 uppercase tracking-widest px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
                    STAGE 03 // PREDICTIVE THERMOGRAPHY
                  </span>
                  <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-display uppercase tracking-tight">
                    10-MINUTE HORIZON FORECASTING
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 font-sans font-medium leading-relaxed">
                    Predict localized hotspot formation before surface sensors register thermal shifts. Preemptively throttle charging c-rates and trigger convective cooling loops.
                  </p>
                  <div className="pt-2 flex justify-end">
                    <GlassCard variant="standard" className="!p-4 max-w-md text-left">
                      <div className="flex items-center space-x-3 text-xs font-mono">
                        <Activity className="w-5 h-5 text-blue-400" />
                        <div>
                          <span className="font-bold text-white block">Risk Score Index</span>
                          <span className="text-emerald-400 font-bold">99.8% Prediction Accuracy</span>
                        </div>
                      </div>
                    </GlassCard>
                  </div>
                </div>
              </Container>
            </FadeSection>

            {/* STAGE 4: 3D Digital Twin Engine */}
            <FadeSection id="simulation">
              <Container>
                <Parallax speed={-0.1}>
                  <div className="max-w-xl space-y-4">
                    <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-widest px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                      STAGE 04 // 3D DIGITAL TWIN ENGINE
                    </span>
                    <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-display uppercase tracking-tight">
                      HIGH-FIDELITY VOXEL MESH
                    </h2>
                    <p className="text-sm sm:text-base text-slate-300 font-sans font-medium leading-relaxed">
                      Interactive 3D WebGL thermography mapping 125 internal spatial nodes per cell. Exploded pack disassembly, cooling channel fluid dynamics, and nickel busbar pulse streams.
                    </p>
                    <div className="pt-2">
                      <GlassCard variant="accent" className="!p-4 max-w-md">
                        <div className="flex items-center space-x-3 text-xs font-mono">
                          <Layers className="w-5 h-5 text-indigo-400" />
                          <div>
                            <span className="font-bold text-white block">WebGL 60 FPS Renderer</span>
                            <span className="text-slate-400">React Three Fiber & Drei</span>
                          </div>
                        </div>
                      </GlassCard>
                    </div>
                  </div>
                </Parallax>
              </Container>
            </FadeSection>

            {/* STAGE 5: Battery Intelligence & Safety Agents */}
            <FadeSection id="intelligence">
              <Container>
                <div className="max-w-xl ml-auto space-y-4 text-right">
                  <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    STAGE 05 // AUTONOMOUS SAFETY
                  </span>
                  <h2 className="text-3xl sm:text-5xl font-extrabold text-white font-display uppercase tracking-tight">
                    AGENTIC CLOSED-LOOP CONTROL
                  </h2>
                  <p className="text-sm sm:text-base text-slate-300 font-sans font-medium leading-relaxed">
                    Autonomous LLM safety agents analyze spatial temperature fields 24/7, executing closed-loop thermal mitigation overrides without human latency.
                  </p>
                  <div className="pt-2 flex justify-end">
                    <GlassCard variant="standard" className="!p-4 max-w-md text-left">
                      <div className="flex items-center space-x-3 text-xs font-mono">
                        <ShieldCheck className="w-5 h-5 text-emerald-400" />
                        <div>
                          <span className="font-bold text-white block">Zero Thermal Runaways</span>
                          <span className="text-slate-400 font-semibold">Self-Healing Mitigation</span>
                        </div>
                      </div>
                    </GlassCard>
                  </div>
                </div>
              </Container>
            </FadeSection>

            {/* SECTION 7: Reassembly & Final Hero Showcase */}
            <FadeSection id="platform" className="pb-32">
              <Container>
                <div className="max-w-3xl mx-auto text-center space-y-6">
                  <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20">
                    SECTION 07 // FULL REASSEMBLY & HERO SHOT
                  </span>
                  <h2 className="text-4xl sm:text-6xl font-extrabold text-white font-display uppercase tracking-tight">
                    THE FUTURE OF ELECTRIC MOBILITY
                  </h2>
                  <p className="text-base sm:text-lg text-slate-300 font-sans font-medium leading-relaxed max-w-2xl mx-auto">
                    Explore the full power of Thermion's 3D Battery Digital Twin, Physics-Informed AI Solvers, and Autonomous Safety Control.
                  </p>
                  <div className="pt-4 flex items-center justify-center space-x-4">
                    <Button
                      size="lg"
                      variant="primary"
                      icon={Zap}
                      iconPosition="right"
                      onClick={handleLaunchClick}
                      className="shadow-2xl shadow-cyan-500/40"
                    >
                      LAUNCH SIMULATION
                    </Button>
                    <Button
                      size="lg"
                      variant="secondary"
                      onClick={() => setWizardOpen(true)}
                    >
                      REQUEST DEMO
                    </Button>
                  </div>
                </div>
              </Container>
            </FadeSection>

          </div>
        );
      }}
    </StoryController>
  );
};

export default HomePage;
