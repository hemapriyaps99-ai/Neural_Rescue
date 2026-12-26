import React, { useState, useEffect } from 'react';
import {
  LandslideZone,
  SensorNode,
  HistoricalLandslideEvent,
  RoadObstructionRoute,
} from '../types';
import { InteractiveMap } from '../components/InteractiveMap';
import { RiskBadge } from '../components/RiskBadge';
import {
  MapPin,
  Flame,
  CloudRain,
  Radio,
  History,
  TrendingUp,
  ArrowLeft,
  Sliders,
  Compass,
  AlertTriangle,
  Info,
  Users,
  Shield,
  Activity,
  Layers,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';

interface RiskMapPageProps {
  zones: LandslideZone[];
  sensors: SensorNode[];
  historicalEvents: HistoricalLandslideEvent[];
  roads: RoadObstructionRoute[];
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const RiskMapPage: React.FC<RiskMapPageProps> = ({
  zones,
  sensors,
  historicalEvents,
  roads,
  currentPath,
  onNavigate,
}) => {
  // Check if viewing history subpage or zone drill-down
  const isHistoryView = currentPath === '/risk-map/history';
  const zoneIdFromPath = currentPath.startsWith('/risk-map/zone-')
    ? currentPath.replace('/risk-map/', '')
    : null;

  const [selectedZoneId, setSelectedZoneId] = useState<string | null>(
    zoneIdFromPath || 'zone-skm-01'
  );

  useEffect(() => {
    if (zoneIdFromPath) {
      setSelectedZoneId(zoneIdFromPath);
    }
  }, [zoneIdFromPath]);

  const selectedZone = zones.find((z) => z.id === selectedZoneId) || zones[0];

  // Find sensors in this zone
  const zoneSensors = sensors.filter(
    (s) => s.zoneId === selectedZone.id || s.zoneName === selectedZone.name
  );

  return (
    <div className="space-y-4 pb-12">
      {/* Top Controls & Sub-routing tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-3 sm:p-4 rounded-xl shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-rose-950 border border-rose-800 text-rose-400">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base sm:text-lg font-bold font-display text-white">
                NER Landslide Susceptibility Heatmap
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800">
                GSI Zonation Grid
              </span>
            </div>
            <p className="text-xs text-slate-400">
              High-resolution gradient-boosted spatial risk polygons with real-time IMD precipitation overlays.
            </p>
          </div>
        </div>

        {/* Sub-routing buttons */}
        <div className="flex items-center space-x-1.5 text-xs font-mono">
          <button
            id="risk-map-subtab-live"
            onClick={() => onNavigate('/risk-map')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              !isHistoryView && !zoneIdFromPath
                ? 'bg-teal-950 text-teal-300 border border-teal-700 shadow font-semibold'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Live Risk Heatmap
          </button>

          <button
            id="risk-map-subtab-history"
            onClick={() => onNavigate('/risk-map/history')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              isHistoryView
                ? 'bg-purple-950 text-purple-300 border border-purple-700 shadow font-semibold'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Historical Incidents
          </button>

          {zoneIdFromPath && (
            <button
              onClick={() => onNavigate('/risk-map')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Map</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Map + Zone Drill-Down Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left / Center Map (7 or 8 columns on large screens) */}
        <div className={`${zoneIdFromPath ? 'lg:col-span-7' : 'lg:col-span-8'} h-[620px] rounded-xl overflow-hidden shadow-2xl relative`}>
          <InteractiveMap
            zones={zones}
            sensors={sensors}
            historicalEvents={historicalEvents}
            roads={roads}
            selectedZoneId={selectedZoneId}
            onSelectZone={(zoneId) => {
              setSelectedZoneId(zoneId);
              if (zoneIdFromPath) {
                onNavigate(`/risk-map/${zoneId}`);
              }
            }}
            onSelectSensor={(sensorId) => onNavigate(`/sensors/${sensorId}`)}
            activeLayers={{
              riskHeatmap: true,
              rainfall: true,
              sensors: true,
              history: isHistoryView,
              roads: true,
            }}
          />
        </div>

        {/* Right Side Panel / Zone Drill-Down (5 or 4 columns) */}
        <div
          className={`${
            zoneIdFromPath ? 'lg:col-span-5' : 'lg:col-span-4'
          } bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col space-y-4 overflow-y-auto max-h-[620px]`}
        >
          {/* Zone Header */}
          <div className="flex items-start justify-between pb-3 border-b border-slate-800">
            <div>
              <div className="flex items-center space-x-1.5 text-xs font-mono text-teal-400">
                <MapPin className="w-3.5 h-3.5" />
                <span>{selectedZone.district}, {selectedZone.region}</span>
              </div>
              <h2 className="text-base font-bold font-display text-white mt-1">
                {selectedZone.name}
              </h2>
            </div>
            <RiskBadge
              level={selectedZone.riskLevel}
              score={selectedZone.riskScore}
              size="md"
              showPulse
            />
          </div>

          {/* If on sub-page /risk-map/:zoneId, show deep drill-down */}
          <div className="space-y-4 text-xs font-sans">
            {/* Primary Hazard Factor Box */}
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
              <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">
                Primary Slope Failure Driver:
              </span>
              <p className="text-slate-200 leading-relaxed font-mono">
                {selectedZone.primaryRiskFactor}
              </p>
            </div>

            {/* Critical Slope & Hydro Met Telemetry Grid */}
            <div className="grid grid-cols-2 gap-2 font-mono">
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400">Slope Angle (DEM)</div>
                <div className="text-base font-bold text-white mt-0.5">
                  {selectedZone.slopeAngleDeg}°
                </div>
                <div className="text-[10px] text-rose-400 mt-0.5">
                  {selectedZone.slopeAngleDeg > 40 ? 'Steep (>40° critical)' : 'Moderate angle'}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400">Soil Saturation</div>
                <div className="text-base font-bold text-cyan-300 mt-0.5">
                  {selectedZone.soilMoisturePercent}%
                </div>
                <div className="text-[10px] text-cyan-400 mt-0.5">
                  Pore: {selectedZone.porePressureKPa} kPa
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400">Rainfall (24h)</div>
                <div className="text-base font-bold text-sky-400 mt-0.5">
                  {selectedZone.rainfall24hMm} mm
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  IMD Doppler verified
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400">Rainfall (7 Days)</div>
                <div className="text-base font-bold text-indigo-300 mt-0.5">
                  {selectedZone.rainfall7dMm} mm
                </div>
                <div className="text-[10px] text-amber-400 mt-0.5">
                  High Antecedent Moisture
                </div>
              </div>
            </div>

            {/* 24-Hour Risk Score Progression Chart (Recharts) */}
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-semibold text-slate-300 flex items-center space-x-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-teal-400" />
                  <span>24-Hour Risk Score Trend</span>
                </span>
                <span className="text-[10px] font-mono text-teal-400">
                  Confidence: {selectedZone.confidenceScore}%
                </span>
              </div>

              <div className="h-28 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={selectedZone.historicalTrend}>
                    <defs>
                      <linearGradient id="zoneRiskGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="time"
                      stroke="#64748b"
                      fontSize={10}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      stroke="#64748b"
                      fontSize={10}
                      tickLine={false}
                      width={25}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontFamily: 'monospace',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#f43f5e"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#zoneRiskGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Vulnerable Population & Lifeline Assets */}
            <div className="space-y-1.5 p-3 rounded-lg bg-slate-950 border border-slate-800">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-400 flex items-center space-x-1">
                  <Users className="w-3 h-3 text-amber-400" />
                  <span>Vulnerable Population:</span>
                </span>
                <span className="text-white font-bold">
                  {selectedZone.vulnerablePopulation.toLocaleString()} Residents
                </span>
              </div>
              <div className="pt-2 border-t border-slate-800/80">
                <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
                  Critical Lifeline Infrastructure:
                </span>
                <div className="flex flex-wrap gap-1">
                  {selectedZone.criticalInfrastructure.map((item, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Nearby Sensor Nodes Table */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-semibold text-slate-300 flex items-center space-x-1">
                  <Radio className="w-3.5 h-3.5 text-teal-400" />
                  <span>Collocated IoT Sensor Nodes ({zoneSensors.length})</span>
                </span>
                <button
                  onClick={() => onNavigate('/sensors')}
                  className="text-[10px] font-mono text-teal-400 hover:underline"
                >
                  View All Sensors →
                </button>
              </div>

              <div className="space-y-1.5">
                {zoneSensors.length > 0 ? (
                  zoneSensors.map((s) => (
                    <div
                      key={s.id}
                      onClick={() => onNavigate(`/sensors/${s.id}`)}
                      className="p-2 rounded bg-slate-950 border border-slate-800 hover:border-teal-600 transition-colors flex items-center justify-between cursor-pointer font-mono text-[11px]"
                    >
                      <div>
                        <span className="font-bold text-teal-300">{s.code}</span>
                        <span className="text-slate-400 ml-1.5">({s.type})</span>
                      </div>
                      <div className="text-right">
                        <span className="text-white font-bold">
                          {s.currentValue} {s.unit}
                        </span>
                        <span className="text-[9px] text-slate-400 block">{s.status}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-[11px] text-slate-500 font-mono">
                    No dedicated nodes bound to this sector. Using regional mesh telemetry.
                  </p>
                )}
              </div>
            </div>

            {/* Deep Drill-down Navigation Link if not on drill-down page */}
            {!zoneIdFromPath && (
              <button
                id="view-zone-details-btn"
                onClick={() => onNavigate(`/risk-map/${selectedZone.id}`)}
                className="w-full py-2 bg-teal-600 hover:bg-teal-500 text-slate-950 font-bold font-mono text-xs rounded-lg transition-colors shadow flex items-center justify-center space-x-1.5"
              >
                <span>View Full {selectedZone.name} Drill-Down</span>
                <span>→</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
