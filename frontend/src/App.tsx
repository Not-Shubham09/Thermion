import React, { useState } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { Footer } from './components/layout/Footer';
import { PageTransition } from './components/layout/PageTransition';
import { CustomCursor } from './components/ui/CustomCursor';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { HomePage } from './pages/HomePage';
import { MissionControlPage } from './pages/MissionControlPage';
import { HealthDegradationView } from './components/HealthDegradationView';
import { AlertHistoryModal } from './components/AlertHistoryModal';
import { useTelemetry } from './hooks/useTelemetry';

export const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'home' | 'mission' | 'twin' | 'health' | 'alerts' | 'agents' | 'docs'>('home');

  const { health, alertLogs } = useTelemetry();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-cyan-500 selection:text-white">
      
      {/* Telemetry Boot Loader Sequence */}
      {isLoading && <LoadingScreen onComplete={() => setIsLoading(false)} />}

      {/* Interactive Custom Cyber Cursor */}
      <CustomCursor />

      {/* Floating Top Navbar */}
      <Navbar
        onToggleSidebar={() => setSidebarOpen(true)}
        onNavigate={(tab) => setActiveTab(tab as any)}
        onLaunchPlatform={() => setActiveTab('mission')}
      />

      {/* Slide-out Navigation Drawer */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNavigate={(tab) => setActiveTab(tab as any)}
      />

      {/* Main Content Router View */}
      <main className="flex-1 w-full">
        <PageTransition key={activeTab}>
          {activeTab === 'home' && (
            <HomePage onLaunchPlatform={() => setActiveTab('mission')} />
          )}

          {(activeTab === 'mission' || activeTab === 'twin') && (
            <MissionControlPage />
          )}

          {activeTab === 'health' && (
            <div className="max-w-[1800px] w-full mx-auto p-4 lg:p-8">
              <HealthDegradationView health={health} />
            </div>
          )}

          {(activeTab === 'alerts' || activeTab === 'agents') && (
            <div className="max-w-[1800px] w-full mx-auto p-4 lg:p-8">
              <AlertHistoryModal logs={alertLogs} />
            </div>
          )}

          {activeTab === 'docs' && (
            <div className="max-w-5xl w-full mx-auto p-8 font-mono text-sm space-y-6">
              <h1 className="text-3xl font-extrabold text-slate-900 font-display uppercase tracking-wider">
                THERMION STARTUP ENGINEERING HANDBOOK
              </h1>
              <p className="text-slate-600">
                Single source of truth for the Thermion Autonomous Battery Intelligence Ecosystem.
              </p>
              <div className="p-6 rounded-2xl glass-panel space-y-3">
                <p className="text-cyan-600 font-bold">• AI Core: PyTorch PINN / PINO heat solvers</p>
                <p className="text-amber-600 font-bold">• Backend: FastAPI inference & WebSockets streaming</p>
                <p className="text-emerald-600 font-bold">• Frontend: React 18, Vite, Three.js & Framer Motion</p>
              </div>
            </div>
          )}
        </PageTransition>
      </main>

      {/* Industrial Footer */}
      <Footer />

    </div>
  );
};

export default App;
