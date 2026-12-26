import React, { useState } from 'react';
import {
  ShieldAlert,
  Lock,
  Unlock,
  Radio,
  Send,
  Truck,
  Users,
  AlertTriangle,
  Building2,
  CheckCircle2,
  PhoneCall,
  MapPin,
  Volume2,
  FileCheck,
} from 'lucide-react';
import { RiskBadge } from '../components/RiskBadge';
import { RegionNER } from '../types';

interface CommandPageProps {
  regions: RegionNER[];
  onTriggerAlert?: (newAlert: any) => void;
}

export const CommandPage: React.FC<CommandPageProps> = ({ regions }) => {
  // Passcode authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState(false);

  // Evacuation tracker state
  const [districtsEvac, setDistrictsEvac] = useState([
    {
      id: 'd-1',
      district: 'Mangan (North Sikkim)',
      region: 'Sikkim',
      evacuatedCount: 4200,
      totalAtRisk: 6800,
      activeShelters: 8,
      shelterCapacity: 5500,
      roadClosures: 3,
      status: 'Mandatory Evacuation Ongoing',
    },
    {
      id: 'd-2',
      district: 'Dima Hasao (Haflong)',
      region: 'Assam',
      evacuatedCount: 8900,
      totalAtRisk: 12500,
      activeShelters: 14,
      shelterCapacity: 11000,
      roadClosures: 5,
      status: 'Emergency Red Alert',
    },
    {
      id: 'd-3',
      district: 'Noney (Tupul Valley)',
      region: 'Manipur',
      evacuatedCount: 3100,
      totalAtRisk: 4200,
      activeShelters: 5,
      shelterCapacity: 4000,
      roadClosures: 2,
      status: 'Relief Staging Active',
    },
    {
      id: 'd-4',
      district: 'Tawang & Dirang',
      region: 'Arunachal Pradesh',
      evacuatedCount: 1850,
      totalAtRisk: 3900,
      activeShelters: 4,
      shelterCapacity: 3200,
      roadClosures: 2,
      status: 'Precautionary Advisory',
    },
  ]);

  // Resource deployment tracker state
  const [resources, setResources] = useState([
    {
      id: 'res-1',
      unitName: 'NDRF 1st Battalion (Team Alpha)',
      base: 'Patgaon Base, Guwahati',
      assignedTo: 'Dima Hasao, Assam',
      personnel: 45,
      equipment: 'Deep Search Avalanche Gear & Life Detectors',
      status: 'Deployed On-Site',
    },
    {
      id: 'res-2',
      unitName: 'BRO Heavy Earthmoving Taskforce (Project Swastik)',
      base: 'Singtam Workshop',
      assignedTo: 'NH-10 Teesta Corridor, Sikkim',
      personnel: 28,
      equipment: '6 Hydraulic Excavators + 4 Dozers',
      status: 'Clearing Debris',
    },
    {
      id: 'res-3',
      unitName: 'Armed Forces Medical Emergency Triage (Field Unit 12)',
      base: 'Siliguri Military Hospital',
      assignedTo: 'Mangan North Sikkim',
      personnel: 22,
      equipment: 'Mobile Trauma Resuscitation ICU & Plasma Units',
      status: 'En Route (Detour Active)',
    },
    {
      id: 'res-4',
      unitName: 'SDRF Rapid Rescue Column (Manipur)',
      base: 'Imphal Central HQ',
      assignedTo: 'Noney Tupul Camp',
      personnel: 35,
      equipment: 'Inflatable Rafts & High-Angle Rope Rescue',
      status: 'Deployed On-Site',
    },
  ]);

  // Alert Composer Form
  const [targetRegion, setTargetRegion] = useState<RegionNER>('Sikkim');
  const [targetSeverity, setTargetSeverity] = useState<'Critical' | 'Warning' | 'Advisory'>('Critical');
  const [alertHeadline, setAlertHeadline] = useState('IMMEDIATE EVACUATION ORDER: MANGAN SECTOR');
  const [alertBody, setAlertBody] = useState(
    'Geological survey confirms imminent slope breach above Dikchu-Sankalang bridge. All residents must evacuate immediately to designated relief shelters on Ridge 4. Do not travel on NH-10.'
  );
  const [channels, setChannels] = useState({
    smsBlast: true,
    multilingualVoiceDrop: true,
    sirens: true,
    capApp: true,
  });
  const [dispatchStatus, setDispatchStatus] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim().toLowerCase() === 'admin' || passcode.trim() === 'ndrf2024') {
      setIsAuthenticated(true);
      setAuthError(false);
    } else {
      setAuthError(true);
    }
  };

  const handleDispatchBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    setDispatchStatus('Broadcasting via satellite & telecom relays...');

    setTimeout(() => {
      setDispatchStatus(
        `Dispatched successfully at ${new Date().toLocaleTimeString()}! Delivered to 14,200 mobile handsets, 8 siren clusters, and IVR lines.`
      );
    }, 1200);
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-rose-950 border border-rose-800 text-rose-400 flex items-center justify-center mx-auto shadow-lg shadow-rose-950/60">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold font-display text-white">
            Central Command & Tactical EOC
          </h1>
          <p className="text-xs text-slate-400">
            Restricted National Disaster Management Authority (NDMA) & MDoNER evacuation authorization console.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-mono text-slate-300 block mb-1">
              Authorized Passcode:
            </label>
            <input
              id="command-passcode-input"
              type="password"
              placeholder="Enter 'admin' or 'ndrf2024'"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2 text-white font-mono text-sm focus:border-rose-500 focus:outline-none"
              autoFocus
            />
            {authError && (
              <p className="text-rose-400 text-xs font-mono mt-1.5 flex items-center space-x-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Invalid credentials. Use <b>admin</b> for demo access.</span>
              </p>
            )}
          </div>

          <button
            id="command-login-btn"
            type="submit"
            className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-mono text-xs font-bold transition-all shadow-lg flex items-center justify-center space-x-2"
          >
            <Unlock className="w-4 h-4" />
            <span>Authenticate EOC Console</span>
          </button>
        </form>

        <div className="pt-3 border-t border-slate-800 text-center">
          <button
            onClick={() => {
              setPasscode('admin');
              setIsAuthenticated(true);
            }}
            className="text-xs font-mono text-teal-400 hover:underline"
          >
            Click here for Instant Demo Access (Passcode: admin)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-rose-950 text-rose-400 border border-rose-800">
            <ShieldAlert className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold font-display text-white">
                CENTRAL EMERGENCY COMMAND CONSOLE
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                ACTIVE EOC SESSION
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Joint Operations: NDRF HQ, State SDMAs, Border Roads Organisation & Army Eastern Command.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAuthenticated(false)}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs border border-slate-700 self-start sm:self-auto"
        >
          Lock Console
        </button>
      </div>

      {/* 1. Evacuation Status Tracker per District */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold font-mono text-white flex items-center space-x-2">
            <Users className="w-4 h-4 text-teal-400" />
            <span>DISTRICT EVACUATION & RELIEF SHELTER AUDIT</span>
          </h2>
          <span className="text-xs font-mono text-slate-400">4 Monitored Districts</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {districtsEvac.map((d) => {
            const percentEvac = Math.round((d.evacuatedCount / d.totalAtRisk) * 100);
            return (
              <div
                key={d.id}
                className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3 shadow-lg"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-teal-400">{d.region}</span>
                    <h3 className="text-sm font-bold text-white font-display">{d.district}</h3>
                  </div>
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800">
                    {d.roadClosures} Road Cuts
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Evacuated:</span>
                    <span className="text-white font-bold">
                      {d.evacuatedCount.toLocaleString()} / {d.totalAtRisk.toLocaleString()} ({percentEvac}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                    <div
                      className="bg-teal-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${percentEvac}%` }}
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 text-[11px] font-mono flex items-center justify-between text-slate-400">
                  <span>Active Shelters: <b className="text-white">{d.activeShelters}</b></span>
                  <span>Capacity: <b className="text-emerald-300">{d.shelterCapacity}</b></span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Broadcast Emergency Alert Composer & Resource Tracker Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 6 or 7 Columns: Emergency Alert Composer */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-5 rounded-xl bg-slate-900 border border-rose-900/60 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2 text-rose-400">
                <Radio className="w-5 h-5" />
                <h3 className="text-base font-bold font-display text-white">
                  Broadcast Emergency Alert Composer
                </h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800">
                CAP Protocol v1.2
              </span>
            </div>

            <form onSubmit={handleDispatchBroadcast} className="space-y-4 text-xs font-mono">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Target Region / State:</label>
                  <select
                    id="command-target-region-select"
                    value={targetRegion}
                    onChange={(e) => setTargetRegion(e.target.value as RegionNER)}
                    className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-white focus:border-rose-500 focus:outline-none"
                  >
                    {regions.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Severity Tier:</label>
                  <select
                    id="command-target-severity-select"
                    value={targetSeverity}
                    onChange={(e) => setTargetSeverity(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-white focus:border-rose-500 focus:outline-none"
                  >
                    <option value="Critical">Critical (Immediate Evacuation)</option>
                    <option value="Warning">Warning (Prepare to Move)</option>
                    <option value="Advisory">Advisory (Watchful Waiting)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Broadcast Headline:</label>
                <input
                  id="command-alert-headline-input"
                  type="text"
                  value={alertHeadline}
                  onChange={(e) => setAlertHeadline(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white focus:border-rose-500 focus:outline-none font-bold"
                  required
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">
                  Public Emergency Instruction (SMS / IVR Script):
                </label>
                <textarea
                  id="command-alert-body-input"
                  rows={3}
                  value={alertBody}
                  onChange={(e) => setAlertBody(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white focus:border-rose-500 focus:outline-none"
                  required
                />
                <span className="text-[10px] text-slate-500">
                  Character count: {alertBody.length} / 320 max for single SMS packet
                </span>
              </div>

              {/* Delivery Channels */}
              <div className="space-y-2">
                <span className="text-slate-400 block">Outbound Blast Channels:</span>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <label className="flex items-center space-x-2 p-2 rounded bg-slate-950 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={channels.smsBlast}
                      onChange={(e) => setChannels({ ...channels, smsBlast: e.target.checked })}
                      className="accent-rose-500"
                    />
                    <span className="text-slate-200">Cell Broadcast SMS</span>
                  </label>

                  <label className="flex items-center space-x-2 p-2 rounded bg-slate-950 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={channels.multilingualVoiceDrop}
                      onChange={(e) => setChannels({ ...channels, multilingualVoiceDrop: e.target.checked })}
                      className="accent-rose-500"
                    />
                    <span className="text-slate-200">Voice-Drop IVR</span>
                  </label>

                  <label className="flex items-center space-x-2 p-2 rounded bg-slate-950 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={channels.sirens}
                      onChange={(e) => setChannels({ ...channels, sirens: e.target.checked })}
                      className="accent-rose-500"
                    />
                    <span className="text-slate-200">Village Outdoor Sirens</span>
                  </label>

                  <label className="flex items-center space-x-2 p-2 rounded bg-slate-950 border border-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={channels.capApp}
                      onChange={(e) => setChannels({ ...channels, capApp: e.target.checked })}
                      className="accent-rose-500"
                    />
                    <span className="text-slate-200">Sachet App / GSI Push</span>
                  </label>
                </div>
              </div>

              <button
                id="command-dispatch-broadcast-btn"
                type="submit"
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold font-mono text-xs flex items-center justify-center space-x-2 shadow-lg transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Transmit Emergency Broadcast Order</span>
              </button>
            </form>

            {dispatchStatus && (
              <div className="p-3 bg-emerald-950/80 border border-emerald-600 rounded-lg text-xs font-mono text-emerald-200 flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>{dispatchStatus}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right 6 Columns: Resource Deployment Tracker */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2 text-teal-400">
                <Truck className="w-5 h-5" />
                <h3 className="text-base font-bold font-display text-white">
                  Field Resource Deployment Tracker
                </h3>
              </div>
              <span className="text-xs font-mono text-slate-400">
                NDRF / BRO Assets
              </span>
            </div>

            <div className="space-y-3">
              {resources.map((res) => (
                <div
                  key={res.id}
                  className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2 text-xs font-mono"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-white text-sm font-display">
                        {res.unitName}
                      </h4>
                      <div className="text-[11px] text-teal-400">
                        Assigned Sector: {res.assignedTo}
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800">
                      {res.status}
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-300">
                    <span className="text-slate-500">Equipment:</span> {res.equipment}
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                    <span>Base: {res.base}</span>
                    <span>Personnel: <b className="text-white">{res.personnel} Rescuers</b></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
