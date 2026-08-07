import React, { useState } from 'react';
import { Header } from './components/Header';
import { DashboardPage } from './pages/DashboardPage';
import { HealthDegradationView } from './components/HealthDegradationView';
import { AlertHistoryModal } from './components/AlertHistoryModal';
import { useTelemetry } from './hooks/useTelemetry';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'health' | 'alerts'>('dashboard');

  const {
    geometry,
    changeGeometry,
    activePreset,
    applyPreset,
    isStreaming,
    setIsStreaming,
    input,
    setInput,
    prediction,
    safety,
    recommendation,
    health,
    history,
    alertLogs,
    mitigationActive,
    activateMitigation
  } = useTelemetry();

  return (
    <div className="min-h-screen bg-[#09090b] text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-black">
      
      {/* Top Navigation Bar */}
      <Header
        geometry={geometry}
        onGeometryChange={changeGeometry}
        activePreset={activePreset}
        onPresetChange={applyPreset}
        isStreaming={isStreaming}
        onToggleStreaming={() => setIsStreaming(!isStreaming)}
        riskLevel={safety?.risk_level || 'SAFE'}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1800px] w-full mx-auto p-4 lg:p-8">
        {activeTab === 'dashboard' && (
          <DashboardPage
            input={input}
            onInputChange={setInput}
            prediction={prediction}
            safety={safety}
            recommendation={recommendation}
            geometry={geometry}
            history={history}
            mitigationActive={mitigationActive}
            onActivateMitigation={activateMitigation}
          />
        )}

        {activeTab === 'health' && (
          <HealthDegradationView health={health} />
        )}

        {activeTab === 'alerts' && (
          <AlertHistoryModal logs={alertLogs} />
        )}
      </main>

      {/* Industrial Footer */}
      <footer className="border-t border-white/10 py-4 px-8 text-center text-xs font-mono text-slate-500 bg-space-950">
        <div className="max-w-[1800px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>THERMION © 2026 — Enterprise Autonomous Battery Intelligence Platform</span>
          <div className="flex items-center space-x-4">
            <span className="text-cyan-400">PINN 3D Solvers: Active</span>
            <span className="text-emerald-400">Agentic Safety: Online</span>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default App;
