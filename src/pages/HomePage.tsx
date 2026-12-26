import React, { useState } from 'react';
import {
  LandslideZone,
  SensorNode,
  AlertItem,
  RegionNER,
} from '../types';
import {
  ShieldAlert,
  Radio,
  Bell,
  MapPin,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Layers,
  PhoneCall,
  Navigation,
  Compass,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  BarChart3,
  Lock,
  Info,
} from 'lucide-react';
import { RiskBadge } from '../components/RiskBadge';
import { InteractiveMap } from '../components/InteractiveMap';

interface HomePageProps {
  zones: LandslideZone[];
  sensors: SensorNode[];
  alerts: AlertItem[];
  regions: RegionNER[];
  onNavigate: (path: string) => void;
  onSelectZone: (zoneId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  zones,
  sensors,
  alerts,
  regions,
  onNavigate,
  onSelectZone,
}) => {
  const [selectedRegion, setSelectedRegion] = useState<string>('All Regions');

  // Computed metrics
  const activeAlerts = alerts.filter((a) => a.status !== 'resolved');
  const onlineSensors = sensors.filter((s) => s.status === 'online');
  const highRiskZones = zones.filter((z) => z.riskLevel === 'High');

  // Filtered zones for mini map and preview
  const filteredZones =
    selectedRegion === 'All Regions'
      ? zones
      : zones.filter((z) => z.region === selectedRegion);

  const topAlerts = alerts.slice(0, 3);

  const quickNavCards = [
    {
      title: 'Risk Heatmap',
      desc: 'Interactive GIS terrain map with color-coded susceptibility polygons & isohyets.',
      path: '/risk-map',
      icon: Compass,
      color: 'border-rose-800/60 hover:border-rose-500 bg-rose-950/20 text-rose-400',
    },
    {
      title: 'Active Alerts',
      desc: `${activeAlerts.length} Critical warnings issued across NER districts.`,
      path: '/alerts',
      icon: Bell,
      color: 'border-amber-800/60 hover:border-amber-500 bg-amber-950/20 text-amber-400',
    },
    {
      title: 'Sensor Telemetry',
      desc: `${onlineSensors.length} / ${sensors.length} Nodes online transmitting tilt & pore pressure.`,
      path: '/sensors',
      icon: Radio,
      color: 'border-teal-800/60 hover:border-teal-500 bg-teal-950/20 text-teal-400',
    },
    {
      title: 'Reports & Analytics',
      desc: '30-day rainfall trends, model confidence curves & PDF/CSV export.',
      path: '/reports',
      icon: BarChart3,
      color: 'border-cyan-800/60 hover:border-cyan-500 bg-cyan-950/20 text-cyan-400',
    },
    {
      title: 'Central Command',
      desc: 'NDRF / MDoNER evacuation broadcast authority console & resource logs.',
      path: '/command',
      icon: Lock,
      color: 'border-purple-800/60 hover:border-purple-500 bg-purple-950/20 text-purple-400',
    },
    {
      title: 'Architecture & About',
      desc: '5-Tier ingestion, ISRO SAR radar, IMD APIs & GSI methodology.',
      path: '/about',
      icon: Info,
      color: 'border-slate-800 hover:border-slate-600 bg-slate-900/40 text-slate-300',
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Top Summary Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Regional Risk Status Widget */}
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-rose-950/70 border border-rose-600/60 flex items-center justify-center text-rose-400 shadow-lg shadow-rose-950/50">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono uppercase text-slate-400">
                  Regional Alert Status (NER)
                </span>
                <RiskBadge level="High" score={89} size="sm" showPulse />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold font-display text-white mt-0.5">
                Active Monsoon Inundation & Slope Shear Alert
              </h1>
            </div>
          </div>

          {/* Quick Metrics & Region Selector */}
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            {/* Active Alerts Count */}
            <div className="px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 flex items-center space-x-2.5">
              <Bell className="w-4 h-4 text-rose-400" />
              <div>
                <div className="text-[10px] text-slate-400 uppercase">Active Alerts</div>
                <div className="text-sm font-bold text-rose-300">
                  {activeAlerts.length} High-Risk Zones
                </div>
              </div>
            </div>

            {/* Online Sensors Count */}
            <div className="px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 flex items-center space-x-2.5">
              <Radio className="w-4 h-4 text-teal-400" />
              <div>
                <div className="text-[10px] text-slate-400 uppercase">IoT Sensor Fleet</div>
                <div className="text-sm font-bold text-teal-300">
                  {onlineSensors.length} / {sensors.length} Online ({Math.round((onlineSensors.length / sensors.length) * 100)}%)
                </div>
              </div>
            </div>

            {/* Region Selector Dropdown */}
            <div className="flex items-center space-x-1.5 bg-slate-950 border border-teal-800/80 rounded-lg px-3 py-1.5">
              <MapPin className="w-3.5 h-3.5 text-teal-400" />
              <select
                id="home-region-select"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="bg-transparent text-slate-200 text-xs font-mono font-medium focus:outline-none cursor-pointer"
              >
                <option value="All Regions" className="bg-slate-900 text-white">
                  All 8 NER States
                </option>
                {regions.map((reg) => (
                  <option key={reg} value={reg} className="bg-slate-900 text-white">
                    {reg}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Section: Embedded Mini Risk Map & Latest Alerts Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Embedded Mini Map */}
        <div className="lg:col-span-2 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Compass className="w-4 h-4 text-teal-400" />
              <h2 className="text-sm font-bold font-mono text-white tracking-wide uppercase">
                Live Regional Risk Map Overview
              </h2>
            </div>
            <button
              id="home-view-full-map-btn"
              onClick={() => onNavigate('/risk-map')}
              className="text-xs font-mono text-teal-400 hover:text-teal-300 flex items-center space-x-1 transition-colors"
            >
              <span>Expand Fullscreen Map</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="h-[380px] rounded-xl overflow-hidden shadow-2xl relative">
            <InteractiveMap
              zones={filteredZones}
              sensors={sensors}
              isMini={true}
              onSelectZone={(zoneId) => {
                onSelectZone(zoneId);
                onNavigate(`/risk-map/${zoneId}`);
              }}
            />
          </div>
        </div>

        {/* Right Column: Latest 3 Alerts Feed */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Bell className="w-4 h-4 text-rose-400" />
              <h2 className="text-sm font-bold font-mono text-white tracking-wide uppercase">
                Latest 3 Emergency Alerts
              </h2>
            </div>
            <button
              id="home-view-all-alerts-btn"
              onClick={() => onNavigate('/alerts')}
              className="text-xs font-mono text-slate-400 hover:text-teal-300 transition-colors"
            >
              View All ({alerts.length}) →
            </button>
          </div>

          <div className="space-y-2.5">
            {topAlerts.map((alt) => (
              <div
                key={alt.id}
                onClick={() => onNavigate('/alerts')}
                className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-teal-700/80 transition-all cursor-pointer shadow group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-[10px] text-slate-400">
                        {alt.code}
                      </span>
                      <span className="text-[10px] font-mono text-teal-400">
                        {alt.region}
                      </span>
                    </div>
                    <h3 className="text-xs font-bold text-white mt-1 group-hover:text-teal-300 transition-colors line-clamp-2">
                      {alt.title}
                    </h3>
                  </div>
                  <RiskBadge level={alt.riskLevel} size="sm" />
                </div>

                <p className="text-[11px] text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                  {alt.description}
                </p>

                <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span>{alt.timestamp}</span>
                  <span className="text-rose-400 font-semibold uppercase">{alt.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Innovative AI Highlight Cards Banner */}
      <div className="bg-gradient-to-r from-teal-950/60 via-slate-900 to-cyan-950/60 rounded-xl p-4 border border-teal-800/40 space-y-3">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-mono uppercase font-bold text-cyan-300 tracking-wider">
            Innovative AI Disaster Modules
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Card 1: GAN Cloud-Free */}
          <div
            id="home-innovations-gan-card"
            onClick={() => onNavigate('/gan-visibility')}
            className="p-3.5 rounded-lg bg-slate-950/80 border border-cyan-800/50 hover:border-cyan-400 transition-all cursor-pointer shadow group"
          >
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-white group-hover:text-cyan-300">
                GAN Cloud-Free Visibility
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 line-clamp-2">
              All-weather synthetic aperture radar + optical GAN fusing ISRO data to see through dense monsoon clouds.
            </p>
            <div className="mt-2 flex items-center text-[10px] font-mono text-cyan-400">
              <span>Interactive Before / After →</span>
            </div>
          </div>

          {/* Card 2: Voice-Drop IVR */}
          <div
            id="home-innovations-voice-card"
            onClick={() => onNavigate('/voice-dispatch')}
            className="p-3.5 rounded-lg bg-slate-950/80 border border-teal-800/50 hover:border-teal-400 transition-all cursor-pointer shadow group"
          >
            <div className="flex items-center space-x-2">
              <PhoneCall className="w-4 h-4 text-teal-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-white group-hover:text-teal-300">
                Multilingual Voice-Drop (18 Dialects)
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 line-clamp-2">
              Lightweight IVR calling system speaking Assamese, Khasi, Mizo, Manipuri, Nagamese & more.
            </p>
            <div className="mt-2 flex items-center text-[10px] font-mono text-teal-400">
              <span>Inspect Dispatch Log →</span>
            </div>
          </div>

          {/* Card 3: Smart Routing */}
          <div
            id="home-innovations-routing-card"
            onClick={() => onNavigate('/smart-routing')}
            className="p-3.5 rounded-lg bg-slate-950/80 border border-amber-800/50 hover:border-amber-400 transition-all cursor-pointer shadow group"
          >
            <div className="flex items-center space-x-2">
              <Navigation className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-white group-hover:text-amber-300">
                Smart Infrastructure Routing
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5 line-clamp-2">
              Dynamic bypass rerouting around blocked highways (NH-10, NH-29, NH-37) for NDRF relief convoys.
            </p>
            <div className="mt-2 flex items-center text-[10px] font-mono text-amber-400">
              <span>Recalculate Routes →</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Quick Nav Cards to Top 6 Sections */}
      <div className="space-y-3">
        <h2 className="text-xs font-mono uppercase text-slate-400 tracking-wider">
          Quick Console Navigation
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {quickNavCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.path}
                id={`quick-nav-${card.title.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => onNavigate(card.path)}
                className={`p-4 rounded-xl border transition-all cursor-pointer shadow-lg group ${card.color}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-700/80">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="font-bold text-sm text-white font-display group-hover:text-teal-300 transition-colors">
                      {card.title}
                    </h3>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </div>
                <p className="text-xs text-slate-300 mt-2.5 leading-relaxed font-sans">
                  {card.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
