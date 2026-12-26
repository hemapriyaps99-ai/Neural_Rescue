import React, { useState } from 'react';
import { RoadObstructionRoute } from '../types';
import {
  Navigation,
  AlertOctagon,
  ShieldCheck,
  Truck,
  ArrowRight,
  Clock,
  MapPin,
  RefreshCw,
  Sliders,
  CheckCircle2,
  Route,
  Compass,
} from 'lucide-react';

interface SmartRoutingPanelProps {
  roads: RoadObstructionRoute[];
}

export const SmartRoutingPanel: React.FC<SmartRoutingPanelProps> = ({ roads }) => {
  const [selectedRoad, setSelectedRoad] = useState<RoadObstructionRoute>(roads[0]);
  const [origin, setOrigin] = useState('Guwahati NDRF Sector Base (Patgaon)');
  const [destination, setDestination] = useState('Haflong Railway Hospital & Disaster Hub');
  const [isRerouting, setIsRerouting] = useState(false);
  const [calculatedDetour, setCalculatedDetour] = useState<any>({
    recommendedCorridor: 'Lanka - Umrangso - Mahur Highway Link (Corridor A-7)',
    distanceKm: 192,
    transitTimeHrs: '5h 15m',
    clearanceStatus: 'BRO & SDRF Green Flagged',
    bridgeSafetyMaxTons: '40 MT (Military Class 40)',
    avoidedBlockages: ['NH-54E Jatinga Washaway (Km 44/2)'],
  });

  const handleRecalculate = () => {
    setIsRerouting(true);
    setTimeout(() => {
      setIsRerouting(false);
      setCalculatedDetour({
        recommendedCorridor: selectedRoad.alternateRouteName || 'Optimized Tactical Mountain Detour',
        distanceKm: selectedRoad.distanceKm,
        transitTimeHrs: `${Math.floor(selectedRoad.transitDelayMins / 60) + 3}h ${
          selectedRoad.transitDelayMins % 60
        }m`,
        clearanceStatus: 'Verified by Drone Recon Squad',
        bridgeSafetyMaxTons: '35 MT Class',
        avoidedBlockages: [`${selectedRoad.highwayCode}: ${selectedRoad.blockageCause}`],
      });
    }, 900);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-md bg-amber-950 text-amber-400 border border-amber-800">
              <Navigation className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold font-display text-white tracking-wide">
              Smart Infrastructure & Relief Routing Module
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-700">
              AI Logistics Engine
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Real-time geospatial rerouting computing safe mountain corridors for NDRF heavy rescue convoys, medical ambulances, and relief trucks bypassing blocked highways.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono">
          <button
            id="routing-recalculate-btn"
            onClick={handleRecalculate}
            disabled={isRerouting}
            className="px-3 py-1.5 rounded-md bg-teal-600 hover:bg-teal-500 text-slate-950 font-bold flex items-center space-x-1.5 transition-colors shadow disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRerouting ? 'animate-spin' : ''}`} />
            <span>{isRerouting ? 'Computing Safe Detours...' : 'Run Route Recalculation'}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Corridor Status & Tactical Detour Dispatcher */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Corridor Status List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-slate-300">
            <span className="font-semibold flex items-center space-x-1.5">
              <AlertOctagon className="w-4 h-4 text-rose-400" />
              <span>KEY NER LIFELINE HIGHWAYS</span>
            </span>
            <span className="text-slate-500">{roads.length} Monitored</span>
          </div>

          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {roads.map((road) => {
              const isSelected = selectedRoad.id === road.id;
              const isBlocked = road.status === 'Blocked';
              const isCaution = road.status === 'High Risk (Single Lane)';

              return (
                <div
                  key={road.id}
                  onClick={() => setSelectedRoad(road)}
                  className={`p-3 rounded-lg border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-950 border-teal-500 shadow-md ring-1 ring-teal-500/40'
                      : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-white text-xs px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700">
                          {road.highwayCode}
                        </span>
                        <span className="text-xs font-semibold text-slate-200 truncate max-w-[150px]">
                          {road.name}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono mt-1">
                        Region: {road.region}
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        isBlocked
                          ? 'bg-rose-950 text-rose-300 border border-rose-800'
                          : isCaution
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      }`}
                    >
                      {road.status}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 mt-2 line-clamp-2">
                    {road.blockageCause}
                  </p>

                  <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-400">Est. Clearance:</span>
                    <span className="text-amber-400 font-bold">
                      {road.estimatedClearanceHours > 0
                        ? `${road.estimatedClearanceHours} Hours`
                        : 'Open / Nominal'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 2 Columns: AI Route Rerouting Calculator & Visual Roadmap */}
        <div className="lg:col-span-2 space-y-4">
          {/* Active Corridor Card */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono text-rose-400 uppercase tracking-wide">
                  Active Hazard Zone
                </span>
                <h3 className="text-base font-bold text-white font-display">
                  {selectedRoad.highwayCode} — {selectedRoad.name}
                </h3>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono text-slate-400 block">Delay on Main Route:</span>
                <span className="text-sm font-bold font-mono text-rose-400">
                  +{selectedRoad.transitDelayMins} mins
                </span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-rose-950/30 border border-rose-900/60 text-xs text-rose-200">
              <span className="font-bold font-mono">OBSTRUCTION DETAILS:</span> {selectedRoad.blockageCause}
            </div>

            {/* Tactical Recalculated Bypass Route */}
            <div className="p-4 rounded-lg bg-teal-950/40 border border-teal-700/60 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-teal-300 flex items-center space-x-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-400" />
                  <span>RECOMMENDED SAFE RELIEF DETOUR (AI OPTIMIZED)</span>
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                  {calculatedDetour.clearanceStatus}
                </span>
              </div>

              <div className="text-sm font-semibold text-white font-mono bg-slate-950 p-2.5 rounded border border-slate-800">
                {selectedRoad.alternateRouteName}
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <div className="text-slate-400 text-[10px]">Detour Distance</div>
                  <div className="text-teal-300 font-bold text-sm">{selectedRoad.distanceKm} km</div>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <div className="text-slate-400 text-[10px]">Transit Window</div>
                  <div className="text-amber-300 font-bold text-sm">{calculatedDetour.transitTimeHrs}</div>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <div className="text-slate-400 text-[10px]">Bridge Rating</div>
                  <div className="text-emerald-300 font-bold text-sm">{calculatedDetour.bridgeSafetyMaxTons}</div>
                </div>
              </div>
            </div>

            {/* Simulated Convoy Dispatch Form */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-800">
              <div className="flex items-center space-x-2 text-xs text-slate-300">
                <Truck className="w-4 h-4 text-teal-400" />
                <span>NDRF Battalion Convoy: <b>4 Heavy Earthmovers + 6 Supply Vans</b></span>
              </div>
              <button
                id="routing-dispatch-convoy-btn"
                onClick={() => alert(`Convoy route dispatched to Driver Telemetry Terminals along: ${selectedRoad.alternateRouteName}`)}
                className="w-full sm:w-auto px-4 py-2 rounded bg-teal-600 hover:bg-teal-500 text-slate-950 font-mono text-xs font-bold transition-all shadow"
              >
                Dispatch Detour Telemetry to Fleet →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
