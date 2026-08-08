import React, { useState, useEffect, useMemo } from 'react';
import { Search, Filter, RotateCcw, Battery, Zap, Flame, ShieldAlert, CheckCircle2, AlertTriangle, Activity, SlidersHorizontal } from 'lucide-react';
import { BatteryFleetItem } from '../types/telemetry';
import { ApiService } from '../services/api';

// Canonical fallback fleet dataset if backend is loading / unreachable
const INITIAL_FLEET_DATA: BatteryFleetItem[] = [
  {
    battery_id: 'cell_18650_001',
    battery_type: '18650',
    state_of_health_pct: 98.2,
    soh_status: 'HEALTHY',
    risk_level: 'NORMAL',
    remaining_useful_life_cycles: 620,
    rul_category: 'HIGH',
    voltage: 3.84,
    current: 4.5,
    max_temp: 32.5,
    cumulative_cycles: 180,
  },
  {
    battery_id: 'CELL_2_3',
    battery_type: '18650',
    state_of_health_pct: 88.4,
    soh_status: 'WARNING',
    risk_level: 'WARNING',
    remaining_useful_life_cycles: 320,
    rul_category: 'MEDIUM',
    voltage: 3.92,
    current: 12.0,
    max_temp: 48.2,
    cumulative_cycles: 450,
  },
  {
    battery_id: 'CELL_1_4',
    battery_type: 'prismatic',
    state_of_health_pct: 74.5,
    soh_status: 'CRITICAL',
    risk_level: 'CRITICAL',
    remaining_useful_life_cycles: 140,
    rul_category: 'LOW',
    voltage: 4.15,
    current: 22.0,
    max_temp: 56.4,
    cumulative_cycles: 920,
  },
  {
    battery_id: 'cell_prismatic_002',
    battery_type: 'prismatic',
    state_of_health_pct: 94.0,
    soh_status: 'HEALTHY',
    risk_level: 'NORMAL',
    remaining_useful_life_cycles: 580,
    rul_category: 'HIGH',
    voltage: 3.80,
    current: 5.0,
    max_temp: 29.8,
    cumulative_cycles: 210,
  },
  {
    battery_id: 'cell_pouch_003',
    battery_type: 'pouch',
    state_of_health_pct: 84.1,
    soh_status: 'WARNING',
    risk_level: 'WARNING',
    remaining_useful_life_cycles: 280,
    rul_category: 'MEDIUM',
    voltage: 3.75,
    current: 8.5,
    max_temp: 46.1,
    cumulative_cycles: 510,
  },
  {
    battery_id: 'CELL_3_1',
    battery_type: 'cylindrical',
    state_of_health_pct: 96.5,
    soh_status: 'HEALTHY',
    risk_level: 'NORMAL',
    remaining_useful_life_cycles: 710,
    rul_category: 'HIGH',
    voltage: 3.82,
    current: 3.2,
    max_temp: 28.5,
    cumulative_cycles: 130,
  },
  {
    battery_id: 'cell_cylindrical_004',
    battery_type: 'cylindrical',
    state_of_health_pct: 78.0,
    soh_status: 'CRITICAL',
    risk_level: 'CRITICAL',
    remaining_useful_life_cycles: 160,
    rul_category: 'LOW',
    voltage: 3.65,
    current: 18.0,
    max_temp: 58.9,
    cumulative_cycles: 880,
  },
  {
    battery_id: 'PACK_NMC_811_001',
    battery_type: 'prismatic',
    state_of_health_pct: 92.4,
    soh_status: 'HEALTHY',
    risk_level: 'NORMAL',
    remaining_useful_life_cycles: 540,
    rul_category: 'HIGH',
    voltage: 3.88,
    current: 6.0,
    max_temp: 31.2,
    cumulative_cycles: 300,
  },
  {
    battery_id: 'CELL_4_2',
    battery_type: '18650',
    state_of_health_pct: 82.5,
    soh_status: 'WARNING',
    risk_level: 'WARNING',
    remaining_useful_life_cycles: 240,
    rul_category: 'MEDIUM',
    voltage: 3.70,
    current: 11.5,
    max_temp: 47.5,
    cumulative_cycles: 600,
  },
  {
    battery_id: 'cell_pouch_005',
    battery_type: 'pouch',
    state_of_health_pct: 71.8,
    soh_status: 'CRITICAL',
    risk_level: 'WARNING',
    remaining_useful_life_cycles: 90,
    rul_category: 'LOW',
    voltage: 3.55,
    current: 14.0,
    max_temp: 51.0,
    cumulative_cycles: 1100,
  },
  {
    battery_id: 'cell_18650_008',
    battery_type: '18650',
    state_of_health_pct: 99.1,
    soh_status: 'HEALTHY',
    risk_level: 'NORMAL',
    remaining_useful_life_cycles: 850,
    rul_category: 'HIGH',
    voltage: 3.85,
    current: 2.5,
    max_temp: 27.2,
    cumulative_cycles: 60,
  },
  {
    battery_id: 'cell_prismatic_009',
    battery_type: 'prismatic',
    state_of_health_pct: 86.0,
    soh_status: 'WARNING',
    risk_level: 'NORMAL',
    remaining_useful_life_cycles: 380,
    rul_category: 'MEDIUM',
    voltage: 3.78,
    current: 7.0,
    max_temp: 33.0,
    cumulative_cycles: 480,
  },
];

interface BatteryHealthFilterViewProps {
  onSelectBattery?: (batteryId: string) => void;
}

export const BatteryHealthFilterView: React.FC<BatteryHealthFilterViewProps> = ({ onSelectBattery }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sohFilter, setSohFilter] = useState<'ALL' | 'HEALTHY' | 'WARNING' | 'CRITICAL'>('ALL');
  const [riskFilter, setRiskFilter] = useState<'ALL' | 'NORMAL' | 'WARNING' | 'CRITICAL'>('ALL');
  const [rulFilter, setRulFilter] = useState<'ALL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL');

  const [fleetList, setFleetList] = useState<BatteryFleetItem[]>(INITIAL_FLEET_DATA);
  const [totalCount, setTotalCount] = useState<number>(INITIAL_FLEET_DATA.length);

  // Fetch filtered list from backend REST API with client fallback
  useEffect(() => {
    let isMounted = true;
    const fetchFilteredFleet = async () => {
      try {
        const res = await ApiService.filterFleet(sohFilter, riskFilter, rulFilter, searchQuery);
        if (isMounted && res) {
          setFleetList(res.batteries);
          setTotalCount(res.total_count);
        }
      } catch (err) {
        console.warn('Backend fleet filter API fallback to client execution:', err);
      }
    };
    fetchFilteredFleet();
    return () => {
      isMounted = false;
    };
  }, [sohFilter, riskFilter, rulFilter, searchQuery]);

  // Client-side instant evaluation
  const filteredBatteries = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();
    return fleetList.filter((item) => {
      // 1. Search Battery ID
      if (search) {
        const bid = item.battery_id.toLowerCase();
        const btype = item.battery_type.toLowerCase();
        if (!bid.includes(search) && !btype.includes(search)) return false;
      }
      // 2. SOH Filter
      if (sohFilter !== 'ALL' && item.soh_status !== sohFilter) return false;

      // 3. Thermal Risk Filter
      if (riskFilter !== 'ALL') {
        if (riskFilter === 'NORMAL' && item.risk_level !== 'NORMAL' && item.risk_level !== 'SAFE') return false;
        if (riskFilter !== 'NORMAL' && item.risk_level !== riskFilter) return false;
      }
      // 4. RUL Category Filter
      if (rulFilter !== 'ALL' && item.rul_category !== rulFilter) return false;

      return true;
    });
  }, [fleetList, searchQuery, sohFilter, riskFilter, rulFilter]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setSohFilter('ALL');
    setRiskFilter('ALL');
    setRulFilter('ALL');
  };

  const isFiltered = searchQuery !== '' || sohFilter !== 'ALL' || riskFilter !== 'ALL' || rulFilter !== 'ALL';

  return (
    <div className="space-y-6 font-mono select-none">
      
      {/* Filter Toolbar Container */}
      <div className="p-5 rounded-2xl bg-[#0a0f14]/90 border border-white/10 space-y-4 shadow-xl">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center space-x-2 text-cyan-400">
            <SlidersHorizontal className="w-5 h-5" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider font-outfit">
              BATTERY HEALTH FILTERS & FLEET SEARCH
            </h2>
          </div>

          <div className="flex items-center space-x-3">
            <span className="text-xs text-slate-300 bg-space-950 px-3 py-1.5 rounded-xl border border-white/10">
              Showing <strong className="text-cyan-400">{filteredBatteries.length}</strong> of{' '}
              <strong className="text-white">{totalCount}</strong> batteries
            </span>

            {isFiltered && (
              <button
                onClick={handleClearFilters}
                className="px-3 py-1.5 rounded-xl bg-red-500/20 text-red-300 border border-red-500/40 hover:bg-red-500/30 text-xs font-bold transition-all cursor-pointer flex items-center space-x-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          
          {/* Search Battery ID Input */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Battery ID (e.g. CELL_1_4, 18650)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-black/60 border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 text-xs font-mono transition-all"
            />
          </div>

          {/* SOH Filter Select */}
          <div className="flex items-center space-x-2">
            <label className="text-[11px] text-slate-400 font-bold whitespace-nowrap">SOH:</label>
            <select
              value={sohFilter}
              onChange={(e) => setSohFilter(e.target.value as typeof sohFilter)}
              className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-white focus:outline-none focus:border-cyan-500 text-xs font-mono cursor-pointer"
            >
              <option value="ALL">All Health Levels</option>
              <option value="HEALTHY">Healthy (≥ 90%)</option>
              <option value="WARNING">Warning (80–90%)</option>
              <option value="CRITICAL">Critical (&lt; 80%)</option>
            </select>
          </div>

          {/* Thermal Risk Select */}
          <div className="flex items-center space-x-2">
            <label className="text-[11px] text-slate-400 font-bold whitespace-nowrap">Thermal Risk:</label>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value as typeof riskFilter)}
              className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-white focus:outline-none focus:border-cyan-500 text-xs font-mono cursor-pointer"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="NORMAL">Normal / Safe</option>
              <option value="WARNING">Warning</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>

          {/* RUL Category Select */}
          <div className="flex items-center space-x-2">
            <label className="text-[11px] text-slate-400 font-bold whitespace-nowrap">RUL:</label>
            <select
              value={rulFilter}
              onChange={(e) => setRulFilter(e.target.value as typeof rulFilter)}
              className="w-full px-3 py-2 rounded-xl bg-black/60 border border-white/10 text-white focus:outline-none focus:border-cyan-500 text-xs font-mono cursor-pointer"
            >
              <option value="ALL">All RUL Ranges</option>
              <option value="HIGH">High (≥ 500 cycles)</option>
              <option value="MEDIUM">Medium (200–500 cycles)</option>
              <option value="LOW">Low (&lt; 200 cycles)</option>
            </select>
          </div>

        </div>

      </div>

      {/* Filtered Battery Grid */}
      {filteredBatteries.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredBatteries.map((item) => {
            const isCriticalSoh = item.soh_status === 'CRITICAL';
            const isWarningSoh = item.soh_status === 'WARNING';

            const isCriticalRisk = item.risk_level === 'CRITICAL';
            const isWarningRisk = item.risk_level === 'WARNING';

            const isLowRul = item.rul_category === 'LOW';

            return (
              <div
                key={item.battery_id}
                onClick={() => onSelectBattery && onSelectBattery(item.battery_id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                  isCriticalRisk || isCriticalSoh
                    ? 'bg-red-500/10 border-red-500/30 hover:border-red-500/60 shadow-lg shadow-red-500/5'
                    : isWarningRisk || isWarningSoh
                    ? 'bg-amber-500/10 border-amber-500/30 hover:border-amber-500/60 shadow-lg shadow-amber-500/5'
                    : 'bg-[#0a0f14]/85 border-white/10 hover:border-cyan-500/40 shadow-lg'
                }`}
              >
                {/* Top Card Header */}
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <div className="flex items-center space-x-2">
                    <Battery className={`w-4 h-4 ${isCriticalSoh ? 'text-red-400' : isWarningSoh ? 'text-amber-400' : 'text-cyan-400'}`} />
                    <span className="text-xs font-bold text-white font-outfit uppercase">
                      {item.battery_id}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 bg-white/5 px-2 py-0.5 rounded uppercase">
                    {item.battery_type}
                  </span>
                </div>

                {/* Badges Grid */}
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold font-mono">
                  {/* SOH Badge */}
                  <span
                    className={`px-2 py-0.5 rounded-md border ${
                      isCriticalSoh
                        ? 'bg-red-500/20 text-red-400 border-red-500/40'
                        : isWarningSoh
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                        : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                    }`}
                  >
                    SOH: {item.state_of_health_pct}% ({item.soh_status})
                  </span>

                  {/* Thermal Risk Badge */}
                  <span
                    className={`px-2 py-0.5 rounded-md border ${
                      isCriticalRisk
                        ? 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse'
                        : isWarningRisk
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                        : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                    }`}
                  >
                    Risk: {item.risk_level}
                  </span>

                  {/* RUL Category Badge */}
                  <span
                    className={`px-2 py-0.5 rounded-md border ${
                      isLowRul
                        ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                        : item.rul_category === 'MEDIUM'
                        ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                        : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    }`}
                  >
                    RUL: {item.remaining_useful_life_cycles} cycles ({item.rul_category})
                  </span>
                </div>

                {/* Telemetry Metrics Line */}
                <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-slate-300 border-t border-white/5">
                  <div>
                    <span className="text-[9px] text-slate-500 block uppercase">Voltage</span>
                    <span className="font-bold text-white">{item.voltage} V</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block uppercase">Current</span>
                    <span className="font-bold text-amber-400">{item.current} A</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 block uppercase">Peak Core</span>
                    <span className={`font-bold ${item.max_temp > 50 ? 'text-red-400' : 'text-cyan-400'}`}>
                      {item.max_temp}°C
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State Warning */
        <div className="p-12 text-center rounded-2xl bg-[#0a0f14]/85 border border-white/10 space-y-3 shadow-xl">
          <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-outfit">
            No batteries match the selected filters.
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto font-mono">
            Try adjusting your search string, SOH health level, thermal risk, or RUL categories to view matching battery pack records.
          </p>
          <button
            onClick={handleClearFilters}
            className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 text-xs font-bold transition-all cursor-pointer inline-flex items-center space-x-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset All Filters</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default BatteryHealthFilterView;
