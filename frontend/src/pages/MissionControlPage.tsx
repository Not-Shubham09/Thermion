import React, { useState } from 'react';
import { TopNav } from '../components/mission/TopNav';
import { KpiCardsGrid } from '../components/mission/KpiCardsGrid';
import { AiPredictionCard } from '../components/mission/AiPredictionCard';
import { LiveAlertCenter } from '../components/mission/LiveAlertCenter';
import { SystemHealthScores } from '../components/mission/SystemHealthScores';
import { TelemetryChartsGrid } from '../components/mission/TelemetryChartsGrid';
import { MissionTimeline } from '../components/mission/MissionTimeline';
import { DigitalTwinScene } from '../components/3d/DigitalTwinScene';
import { useBattery } from '../hooks/useBattery';
import { usePrediction } from '../hooks/usePrediction';
import { useTelemetryData } from '../hooks/useTelemetryData';
import { useAlerts } from '../hooks/useAlerts';

export const MissionControlPage: React.FC = () => {
  const [selectedCellId, setSelectedCellId] = useState<string>('CELL_2_3');
  const { telemetry, healthReport } = useBattery(selectedCellId);
  const { prediction } = usePrediction(selectedCellId);
  const { history } = useTelemetryData();
  const { alerts, dismissAlert } = useAlerts();

  return (
    <div className="min-h-screen bg-[#09090b] text-slate-100 flex flex-col font-sans">
      
      {/* Top Header Navigation */}
      <TopNav />

      {/* Main Mission Control Body */}
      <div className="flex-1 max-w-[1800px] w-full mx-auto p-4 lg:p-6 space-y-6">
        
        {/* KPI Cards Grid */}
        <KpiCardsGrid telemetry={telemetry} />

        {/* 3D Digital Twin & AI Prediction Split Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left 2 Columns: 3D Digital Twin Scene */}
          <div className="lg:col-span-2">
            <DigitalTwinScene />
          </div>

          {/* Right Column: AI Prediction Card & Live Alert Center & Health Scores */}
          <div className="space-y-6">
            <AiPredictionCard prediction={prediction} />
            <LiveAlertCenter alerts={alerts} onDismiss={dismissAlert} onSelectCell={setSelectedCellId} />
            <SystemHealthScores health={healthReport} />
          </div>

        </div>

        {/* Dynamic Telemetry Curves Charts */}
        <TelemetryChartsGrid history={history} />

        {/* Mission Simulation Scrubber */}
        <MissionTimeline />

      </div>

    </div>
  );
};

export default MissionControlPage;
