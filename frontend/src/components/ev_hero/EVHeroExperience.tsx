import React, { useState, useEffect } from 'react';
import { EVHeroCanvas } from './EVHeroCanvas';
import { EVHeroOverlayUI } from './EVHeroOverlayUI';
import { useThermionEngine } from '../../hooks/useThermionEngine';

interface EVHeroExperienceProps {
  onOpenWizard: () => void;
  onNavigateView?: (viewKey: string) => void;
  currentView?: string;
}

export const EVHeroExperience: React.FC<EVHeroExperienceProps> = ({
  onOpenWizard,
  onNavigateView,
  currentView,
}) => {
  const [scrollProgress, setScrollProgress] = useState<number>(0.0);

  // Synchronize page scroll position with scrollProgress (0.0 to 1.0)
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        const progress = Math.min(1.0, Math.max(0.0, window.scrollY / totalScroll));
        setScrollProgress(progress);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScrollTo = (progress: number) => {
    const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: progress * totalScroll,
      behavior: 'smooth',
    });
    setScrollProgress(progress);
  };

  // Live backend data hook — triggers AI sequence at Stage 10, polls at Stage 11
  const engine = useThermionEngine(scrollProgress);

  const isInteractive = scrollProgress >= 0.92;

  return (
    <div className="relative w-full bg-[#020304] text-[#F6F8FA] select-none">
      {/* Scroll height spacer – 800vh gives fine-grained control across 11 stages */}
      <div className="h-[800vh] w-full pointer-events-none" />

      {/* Fixed Fullscreen 3D WebGL Canvas */}
      <div className="fixed inset-0 z-0">
        <EVHeroCanvas
          scrollProgress={scrollProgress}
          isInteractive={isInteractive}
          predictedTemp={engine.maxTemp > 0 ? engine.maxTemp : 32.4}
          tempDistribution={engine.tempDistribution}
        />
      </div>

      {/* Fixed Fullscreen HUD & Integrated Dashboard Overlay */}
      <EVHeroOverlayUI
        scrollProgress={scrollProgress}
        onScrollTo={handleScrollTo}
        onOpenWizard={onOpenWizard}
        engine={engine}
        onNavigateView={onNavigateView}
        currentView={currentView}
      />
    </div>
  );
};

export default EVHeroExperience;
