import React, { useState } from 'react';
import { EVHeroExperience } from '../components/ev_hero/EVHeroExperience';
import { ConfigWizardModal } from '../components/wizard/ConfigWizardModal';

interface HomePageProps {
  onNavigateView?: (viewKey: string) => void;
  currentView?: string;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigateView, currentView }) => {
  const [wizardOpen, setWizardOpen] = useState<boolean>(false);

  const handleLaunchWizard = () => {
    setWizardOpen(true);
  };

  const handleStartSimulationFromWizard = () => {
    setWizardOpen(false);
  };

  return (
    <div className="w-full min-h-screen bg-[#050608] text-[#F6F8FA]">
      <EVHeroExperience
        onOpenWizard={handleLaunchWizard}
        onNavigateView={onNavigateView}
        currentView={currentView}
      />

      <ConfigWizardModal
        isOpen={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onStartSimulation={handleStartSimulationFromWizard}
      />
    </div>
  );
};

export default HomePage;
