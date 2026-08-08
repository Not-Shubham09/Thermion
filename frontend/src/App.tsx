import React, { useState } from 'react';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { MissionControlPage } from './pages/MissionControlPage';
import { DigitalTwinPage } from './pages/DigitalTwinPage';
import { BatterySystemsPage } from './pages/BatterySystemsPage';
import { AiPredictionsPage } from './pages/AiPredictionsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AlertsPage } from './pages/AlertsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { VehicleConnectionPage } from './pages/VehicleConnectionPage';
import { Header } from './components/Header';
import { useTelemetry } from './hooks/useTelemetry';

export type AppView =
  | 'vehicle'
  | 'home'
  | 'dashboard'
  | 'twin'
  | 'systems'
  | 'predictions'
  | 'analytics'
  | 'alerts'
  | 'reports'
  | 'settings'
  | 'mission';

export const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'health' | 'alerts'>('dashboard');

  const telemetryState = useTelemetry();

  const handleNavigateView = (viewKey: string) => {
    setActiveView(viewKey as AppView);
  };

  return (
    <div className="min-h-screen bg-[#050608] text-[#F6F8FA]">
      {/* Global Header for workbench / telemetry view */}
      {activeView === 'dashboard' && (
        <Header
          geometry={telemetryState.geometry}
          onGeometryChange={telemetryState.changeGeometry}
          activePreset={telemetryState.activePreset}
          onPresetChange={telemetryState.applyPreset}
          isStreaming={telemetryState.isStreaming}
          onToggleStreaming={() => telemetryState.setIsStreaming(!telemetryState.isStreaming)}
          riskLevel={telemetryState.safety?.risk_level || 'SAFE'}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      )}

      {/* Top Floating Page Switcher Pill */}
      <div className="fixed top-3 right-4 z-50 flex items-center space-x-1.5 p-1.5 bg-[#0a0f14]/90 border border-white/10 rounded-xl backdrop-blur-xl shadow-2xl text-[11px] font-mono overflow-x-auto max-w-[92vw]">
        {[
          { key: 'vehicle', label: '🚗 Vehicle Connection' },
          { key: 'home', label: 'Hero 3D' },
          { key: 'dashboard', label: 'Dashboard' },
          { key: 'twin', label: 'Digital Twin' },
          { key: 'systems', label: 'Systems' },
          { key: 'predictions', label: 'AI Predict' },
          { key: 'analytics', label: 'Analytics' },
          { key: 'alerts', label: 'Alerts' },
          { key: 'reports', label: 'Reports' },
          { key: 'settings', label: 'Settings' },
          { key: 'mission', label: 'Mission' },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setActiveView(item.key as AppView)}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              activeView === item.key
                ? 'bg-[#3FD8FF] text-black font-extrabold shadow-md shadow-[#3FD8FF]/20'
                : 'text-[#9DA8B5] hover:text-white hover:bg-white/5'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* View Router */}
      {activeView === 'vehicle' && <VehicleConnectionPage />}

      {activeView === 'home' && (
        <HomePage onNavigateView={handleNavigateView} currentView={activeView} />
      )}

      {activeView === 'dashboard' && (
        <div className="p-4 lg:p-6">
          <DashboardPage
            input={telemetryState.input}
            onInputChange={telemetryState.setInput}
            prediction={telemetryState.prediction}
            safety={telemetryState.safety}
            recommendation={telemetryState.recommendation}
            geometry={telemetryState.geometry}
            history={telemetryState.history}
            mitigationActive={telemetryState.mitigationActive}
            onActivateMitigation={telemetryState.activateMitigation}
          />
        </div>
      )}

      {activeView === 'twin' && <DigitalTwinPage />}

      {activeView === 'systems' && <BatterySystemsPage />}

      {activeView === 'predictions' && <AiPredictionsPage />}

      {activeView === 'analytics' && <AnalyticsPage />}

      {activeView === 'alerts' && <AlertsPage />}

      {activeView === 'reports' && <ReportsPage />}

      {activeView === 'settings' && <SettingsPage />}

      {activeView === 'mission' && <MissionControlPage />}
    </div>
  );
};

export default App;
