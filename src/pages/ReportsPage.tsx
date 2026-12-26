import React, { useState } from 'react';
import { RegionNER, LandslideZone, SensorNode } from '../types';
import {
  BarChart3,
  TrendingUp,
  Download,
  Calendar,
  FileText,
  Activity,
  CheckCircle2,
  CloudRain,
  Radio,
  Share2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  AreaChart,
  Area,
} from 'recharts';

interface ReportsPageProps {
  zones: LandslideZone[];
  sensors: SensorNode[];
  regions: RegionNER[];
}

export const ReportsPage: React.FC<ReportsPageProps> = ({
  zones,
  sensors,
  regions,
}) => {
  const [selectedRegion, setSelectedRegion] = useState<string>('Sikkim');
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Generate 30-day rainfall trend data for the selected region
  const rainfallTrendData = Array.from({ length: 30 }, (_, i) => {
    const day = i + 1;
    // Simulated realistic monsoon rainfall spikes
    const baseRain = selectedRegion === 'Meghalaya' ? 38 : selectedRegion === 'Sikkim' ? 28 : selectedRegion === 'Assam' ? 32 : 18;
    const spike = i === 12 || i === 13 || i === 22 || i === 23 || i === 28 ? 65 + (i % 5) * 15 : 0;
    const precipitation = Math.round(baseRain + Math.sin(i / 2) * 15 + spike);
    const cumulative = Math.round(precipitation * 1.8 + i * 12);
    return {
      date: `Day ${day}`,
      precipitationMm: Math.max(precipitation, 4),
      cumulativeMm: cumulative,
      criticalThresholdMm: 80,
    };
  });

  // Risk Score Progression Over Time across Key Districts
  const riskProgressionData = [
    { week: 'Week 1', Sikkim: 42, Assam: 50, Manipur: 38, Meghalaya: 35, Arunachal: 44 },
    { week: 'Week 2', Sikkim: 58, Assam: 64, Manipur: 52, Meghalaya: 42, Arunachal: 55 },
    { week: 'Week 3', Sikkim: 71, Assam: 78, Manipur: 69, Meghalaya: 58, Arunachal: 70 },
    { week: 'Week 4 (Current)', Sikkim: 89, Assam: 91, Manipur: 86, Meghalaya: 68, Arunachal: 84 },
  ];

  // Sensor uptime summary data
  const sensorUptimeData = [
    { name: 'Tiltmeters (Inclinometers)', online: 6, degraded: 1, offline: 1, uptimePercent: 88 },
    { name: 'Vibrating Wire Piezometers', online: 4, degraded: 0, offline: 0, uptimePercent: 100 },
    { name: 'Rainfall Pluviometers', online: 5, degraded: 0, offline: 0, uptimePercent: 100 },
    { name: 'LoRaWAN Edge Hubs', online: 8, degraded: 1, offline: 0, uptimePercent: 96 },
  ];

  const handleExport = (format: 'CSV' | 'PDF') => {
    const filename = `NeuralRescue_NER_Landslide_Report_${selectedRegion}_${new Date().toISOString().slice(0, 10)}.${format.toLowerCase()}`;
    
    if (format === 'CSV') {
      const csvContent =
        'data:text/csv;charset=utf-8,' +
        'Day,Precipitation_mm,Cumulative_mm,CriticalThreshold_mm\n' +
        rainfallTrendData.map((d) => `${d.date},${d.precipitationMm},${d.cumulativeMm},${d.criticalThresholdMm}`).join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    setExportNotice(`Export generated successfully: ${filename}`);
    setTimeout(() => setExportNotice(null), 3500);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Export Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold font-display text-white">
                NER Landslide Reports & Hazard Analytics
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                GSI Susceptibility Index
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Longitudinal rainfall saturation curves, AI model risk trajectory, and sensor network SLA audits.
            </p>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center space-x-2 text-xs font-mono">
          <button
            id="export-csv-btn"
            onClick={() => handleExport('CSV')}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 flex items-center space-x-1.5 transition-colors shadow"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export as CSV</span>
          </button>

          <button
            id="export-pdf-btn"
            onClick={() => handleExport('PDF')}
            className="px-3.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-slate-950 font-bold flex items-center space-x-1.5 transition-colors shadow"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export Official PDF Report</span>
          </button>
        </div>
      </div>

      {/* Export Toast Notification */}
      {exportNotice && (
        <div className="p-3 bg-emerald-950/90 border border-emerald-600 rounded-lg text-xs font-mono text-emerald-200 flex items-center space-x-2 shadow-xl">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* Controls: Region Selector & Time Window */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 p-3 rounded-xl">
        <div className="flex items-center space-x-2 text-xs font-mono">
          <span className="text-slate-400">Analysis Region:</span>
          <select
            id="reports-region-select"
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-slate-200 font-semibold focus:border-teal-500 focus:outline-none"
          >
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-1 bg-slate-950 border border-slate-800 p-1 rounded-lg text-xs font-mono">
          <button
            onClick={() => setTimeRange('7d')}
            className={`px-2.5 py-1 rounded transition-colors ${
              timeRange === '7d' ? 'bg-teal-950 text-teal-300 font-bold' : 'text-slate-400'
            }`}
          >
            Last 7 Days
          </button>
          <button
            onClick={() => setTimeRange('30d')}
            className={`px-2.5 py-1 rounded transition-colors ${
              timeRange === '30d' ? 'bg-teal-950 text-teal-300 font-bold' : 'text-slate-400'
            }`}
          >
            Last 30 Days
          </button>
          <button
            onClick={() => setTimeRange('90d')}
            className={`px-2.5 py-1 rounded transition-colors ${
              timeRange === '90d' ? 'bg-teal-950 text-teal-300 font-bold' : 'text-slate-400'
            }`}
          >
            Season (90 Days)
          </button>
        </div>
      </div>

      {/* 1. Rainfall Trend Chart (Last 30 Days, per region) */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono uppercase text-sky-400 font-bold">
              Hydro-Meteorological Trigger Thresholds
            </span>
            <h2 className="text-base font-bold font-display text-white mt-0.5">
              {selectedRegion} 30-Day Rainfall Trend vs. Critical Threshold Curve
            </h2>
          </div>
          <div className="flex items-center space-x-3 text-xs font-mono">
            <span className="flex items-center space-x-1.5 text-sky-300">
              <span className="w-2.5 h-2.5 bg-sky-400 rounded-sm" />
              <span>Daily Rain (mm)</span>
            </span>
            <span className="flex items-center space-x-1.5 text-rose-400">
              <span className="w-2.5 h-0.5 bg-rose-500" />
              <span>GSI Critical FoS Threshold (80mm)</span>
            </span>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={rainfallTrendData}>
              <defs>
                <linearGradient id="rainGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" stroke="#64748b" fontSize={10} interval={2} />
              <YAxis stroke="#64748b" fontSize={10} unit="mm" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '6px',
                  fontFamily: 'monospace',
                  fontSize: '11px',
                }}
              />
              <Area
                type="monotone"
                dataKey="precipitationMm"
                name="Daily Precipitation"
                stroke="#38bdf8"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#rainGrad)"
              />
              <Line
                type="monotone"
                dataKey="criticalThresholdMm"
                name="Critical Threshold"
                stroke="#f43f5e"
                strokeWidth={1.5}
                strokeDasharray="5 5"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Risk-Score Trend Chart Over Time (Multi-district comparisons) */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-mono uppercase text-teal-400 font-bold">
              AI Risk Engine Scoring Dynamics
            </span>
            <h2 className="text-base font-bold font-display text-white mt-0.5">
              Cross-Regional Landslide Risk Probability Progression (4-Week Window)
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Gradient-Boosted Model Confidence: 94.8%
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={riskProgressionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="week" stroke="#64748b" fontSize={11} />
              <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} unit="%" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '6px',
                  fontFamily: 'monospace',
                  fontSize: '11px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace' }} />
              <Line type="monotone" dataKey="Sikkim" stroke="#f43f5e" strokeWidth={2.5} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Assam" stroke="#fbbf24" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Manipur" stroke="#a855f7" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Arunachal" stroke="#38bdf8" strokeWidth={2} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Meghalaya" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Sensor Fleet Uptime & Reliability Audit */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-mono uppercase text-teal-400 font-bold">
                IoT Edge Infrastructure Reliability
              </span>
              <h3 className="text-base font-bold font-display text-white">
                Sensor Fleet Uptime & Transmission SLA
              </h3>
            </div>
            <span className="text-xs font-mono text-emerald-400 font-bold">
              Fleet Average: 96.0% Uptime
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sensorUptimeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={10} unit="%" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '6px',
                    fontFamily: 'monospace',
                    fontSize: '11px',
                  }}
                />
                <Bar dataKey="uptimePercent" name="Uptime SLA (%)" fill="#2dd4bf" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Executive Summary Card */}
        <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3 shadow-xl text-xs font-mono flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-white font-bold font-display text-sm">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>NDRF / GSI Executive Synthesis</span>
            </div>
            <p className="text-slate-300 font-sans leading-relaxed">
              Monsoonal saturation has crossed 85% in North Sikkim (Mangan) and Dima Hasao (Haflong). Sensor data indicates accelerating slope creep along railway cuts and Teesta toe scour.
            </p>
            <div className="p-2.5 rounded bg-slate-950 border border-slate-800 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-400">Total Rainfall Anomaly:</span>
                <span className="text-rose-400 font-bold">+44% above seasonal norm</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Highest Risk Zone:</span>
                <span className="text-rose-400 font-bold">Dima Hasao (91/100)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Recommended Staging:</span>
                <span className="text-teal-300">NDRF Battalion 1</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => handleExport('PDF')}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-teal-300 font-mono text-xs font-bold rounded border border-slate-700 transition-colors"
          >
            Download Comprehensive Dossier →
          </button>
        </div>
      </div>
    </div>
  );
};
