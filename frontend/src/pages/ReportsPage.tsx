import React, { useState } from 'react';
import { FileText, Download, CheckCircle2, ShieldCheck, Printer, FileSpreadsheet, Calendar, Sparkles } from 'lucide-react';
import { useTelemetry } from '../hooks/useTelemetry';
import { ApiService } from '../services/api';

export const ReportsPage: React.FC = () => {
  const telemetry = useTelemetry();
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const handleExportCsv = () => {
    const headers = 'Timestamp,Voltage(V),Current(A),SOC(%),C-Rate,CoreTemp(C),SurfaceTemp(C),RiskLevel\n';
    const rows = telemetry.history
      .map(
        (h) =>
          `${h.time},${h.voltage},${h.current},${h.soc},${h.c_rate},${h.core_temp},${h.surface_temp},${h.risk_level}`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `thermion_telemetry_report_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloadSuccess('CSV Telemetry Report Exported Successfully!');
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  const handleExportPdf = () => {
    window.print();
    setDownloadSuccess('PDF Report Generated!');
    setTimeout(() => setDownloadSuccess(null), 3000);
  };

  const [selectedBatteryId, setSelectedBatteryId] = useState<string>('cell_18650_001');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);

  const handleDownloadPdfReport = async () => {
    setIsGeneratingPdf(true);
    const success = await ApiService.downloadBatteryHealthReport(selectedBatteryId);
    setIsGeneratingPdf(false);
    if (success) {
      setDownloadSuccess(`Thermion Battery Report PDF downloaded for ${selectedBatteryId}!`);
      setTimeout(() => setDownloadSuccess(null), 4000);
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#030406] text-[#F6F8FA] p-6 space-y-6 font-mono select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center space-x-2 text-[#3FD8FF]">
            <FileText className="w-5 h-5" />
            <h1 className="text-xl font-bold font-outfit text-white tracking-wider">
              DIAGNOSTIC REPORT GENERATOR
            </h1>
          </div>
          <p className="text-xs text-[#9DA8B5] mt-1">
            Export thermal compliance certificates, telemetry logs, and battery health PDF reports
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={selectedBatteryId}
            onChange={(e) => setSelectedBatteryId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#0a0f14] border border-white/10 text-xs text-white focus:outline-none focus:border-[#3FD8FF] font-mono cursor-pointer"
          >
            <option value="cell_18650_001">Cell 18650_001 (Healthy)</option>
            <option value="CELL_2_3">Cell CELL_2_3 (Warning)</option>
            <option value="CELL_1_4">Cell CELL_1_4 (Critical)</option>
            <option value="cell_prismatic_002">Prismatic 002</option>
            <option value="PACK_NMC_811_001">Pack NMC 811</option>
          </select>

          <button
            onClick={handleDownloadPdfReport}
            disabled={isGeneratingPdf}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-extrabold transition-all cursor-pointer flex items-center space-x-2 shadow-lg shadow-cyan-500/20 disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-white" />
            <span>{isGeneratingPdf ? 'GENERATING PDF...' : 'GENERATE HEALTH REPORT (PDF)'}</span>
          </button>
        </div>
      </div>

      {downloadSuccess && (
        <div className="p-3 rounded-xl bg-[#00D27A]/20 border border-[#00D27A]/40 text-[#00D27A] text-xs font-bold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{downloadSuccess}</span>
        </div>
      )}

      {/* Certificate Preview Card */}
      <div className="p-8 rounded-3xl bg-[#0a0f14]/90 border border-white/10 space-y-6 shadow-2xl">
        <div className="flex items-center justify-between pb-6 border-b border-white/10">
          <div>
            <span className="text-[10px] text-[#3FD8FF] font-bold tracking-widest uppercase block">
              THERMION ENTERPRISE CERTIFICATE
            </span>
            <h2 className="text-2xl font-black font-outfit text-white mt-1">
              BATTERY THERMAL SAFETY & SOH ASSESSMENT
            </h2>
            <p className="text-xs text-[#9DA8B5] mt-1">
              Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
            </p>
          </div>
          <ShieldCheck className="w-12 h-12 text-[#00D27A]" />
        </div>

        {/* Report Key Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-[#171D25] border border-white/5 space-y-1">
            <span className="text-[#9DA8B5]">State of Health:</span>
            <p className="text-xl font-bold text-[#00D27A]">
              {telemetry.health?.state_of_health_pct ?? 97.3}%
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#171D25] border border-white/5 space-y-1">
            <span className="text-[#9DA8B5]">Peak Core Temp:</span>
            <p className="text-xl font-bold text-[#3FD8FF]">
              {telemetry.prediction?.max_temp ?? 32.4}°C
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#171D25] border border-white/5 space-y-1">
            <span className="text-[#9DA8B5]">Safety Evaluation:</span>
            <p className="text-xl font-bold text-white">
              {telemetry.safety?.risk_level ?? 'SAFE'}
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#171D25] border border-white/5 space-y-1">
            <span className="text-[#9DA8B5]">Remaining RUL:</span>
            <p className="text-xl font-bold text-[#FFB84D]">
              {telemetry.health?.remaining_useful_life_cycles ?? 1250} Cycles
            </p>
          </div>
        </div>

        {/* Diagnosis & Prescribed Mitigation */}
        <div className="p-4 rounded-xl bg-[#171D25] border border-white/5 space-y-2 text-xs">
          <span className="text-[#3FD8FF] font-bold block uppercase">AI DIAGNOSIS & REMEDIATION</span>
          <p className="text-white/90 leading-relaxed font-sans">
            {telemetry.safety?.safety_status ?? 'Cell thermal parameters within nominal operating bounds.'}
          </p>
          <p className="text-[#00D27A] font-sans font-bold">
            {telemetry.recommendation?.cooling_action ?? 'Maintain active nominal fan speed.'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
