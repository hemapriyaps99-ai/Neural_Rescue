import React, { useState } from 'react';
import { SensorNode, SensorType, SensorStatus, RegionNER, LandslideZone } from '../types';
import { InteractiveMap } from '../components/InteractiveMap';
import {
  Radio,
  Sliders,
  Plus,
  Battery,
  BatteryCharging,
  BatteryWarning,
  Activity,
  ArrowLeft,
  RefreshCw,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Zap,
  MapPin,
  Clock,
  Compass,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

interface SensorsPageProps {
  sensors: SensorNode[];
  zones: LandslideZone[];
  currentPath: string;
  onNavigate: (path: string) => void;
  onAddSensor: (sensor: SensorNode) => void;
  onCalibrateSensor: (sensorId: string) => void;
}

export const SensorsPage: React.FC<SensorsPageProps> = ({
  sensors,
  zones,
  currentPath,
  onNavigate,
  onAddSensor,
  onCalibrateSensor,
}) => {
  const isManageTab = currentPath === '/sensors/manage';
  const sensorIdFromPath =
    currentPath.startsWith('/sensors/sen-') || currentPath.startsWith('/sensors/SKM-')
      ? currentPath.replace('/sensors/', '')
      : null;

  const [viewMode, setViewMode] = useState<'table' | 'map'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // New sensor form state for /sensors/manage
  const [newCode, setNewCode] = useState('ARP-TLT-12');
  const [newName, setNewName] = useState('Dirang Escarpment Micro-Tilt');
  const [newType, setNewType] = useState<SensorType>('tilt');
  const [newZoneId, setNewZoneId] = useState(zones[0]?.id || 'zone-skm-01');
  const [newLat, setNewLat] = useState('27.35');
  const [newLng, setNewLng] = useState('92.24');
  const [newElevation, setNewElevation] = useState('1640');
  const [newProtocol, setNewProtocol] = useState<'LoRaWAN' | 'GSM/4G' | 'Edge-Satellite Fallback'>('LoRaWAN');
  const [calibratingId, setCalibratingId] = useState<string | null>(null);

  const selectedSensor = sensorIdFromPath
    ? sensors.find((s) => s.id === sensorIdFromPath || s.code === sensorIdFromPath) || sensors[0]
    : null;

  // Filtered sensor list
  const filteredSensors = sensors.filter((s) => {
    if (filterType !== 'all' && s.type !== filterType) return false;
    if (filterStatus !== 'all' && s.status !== filterStatus) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.zoneName.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleCreateSensor = (e: React.FormEvent) => {
    e.preventDefault();
    const targetZone = zones.find((z) => z.id === newZoneId) || zones[0];
    const created: SensorNode = {
      id: `sen-${Date.now().toString().slice(-4)}`,
      code: newCode,
      name: newName,
      type: newType,
      zoneId: targetZone.id,
      zoneName: targetZone.name,
      region: targetZone.region,
      coordinates: [parseFloat(newLat) || 27.5, parseFloat(newLng) || 88.5],
      elevationM: parseInt(newElevation) || 1200,
      status: 'online',
      batteryPercent: 100,
      lastReadingTime: 'Just installed',
      currentValue: newType === 'tilt' ? 0.42 : newType === 'pore-pressure' ? 24.5 : 0.0,
      unit: newType === 'tilt' ? 'deg' : newType === 'pore-pressure' ? 'kPa' : 'mm/hr',
      normalRange: newType === 'tilt' ? [0, 4.0] : newType === 'pore-pressure' ? [10, 45] : [0, 15],
      transmissionProtocol: newProtocol,
      firmwareVersion: 'v3.3.0-edge',
      lastCalibrated: 'Today',
      readingsHistory: [
        { timestamp: 'Day 1', value: 0.1, ambientTempC: 19.5 },
        { timestamp: 'Day 2', value: 0.2, ambientTempC: 19.1 },
        { timestamp: 'Day 3', value: 0.25, ambientTempC: 18.8 },
        { timestamp: 'Day 4', value: 0.3, ambientTempC: 18.2 },
        { timestamp: 'Day 5', value: 0.35, ambientTempC: 18.0 },
        { timestamp: 'Day 6', value: 0.38, ambientTempC: 17.5 },
        { timestamp: 'Day 7', value: 0.42, ambientTempC: 17.2 },
      ],
    };

    onAddSensor(created);
    onNavigate('/sensors');
  };

  const triggerCalibration = (sensorId: string) => {
    setCalibratingId(sensorId);
    setTimeout(() => {
      onCalibrateSensor(sensorId);
      setCalibratingId(null);
    }, 1000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Subtabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-teal-950 text-teal-400 border border-teal-800">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold font-display text-white">
                IoT Slope Telemetry Sensor Network
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800">
                LoRaWAN Mesh / Satellite Fallback
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Real-time inclinometer tilt meters, vibrating wire piezometers, and automatic rain gauges deployed on steep cut-slopes.
            </p>
          </div>
        </div>

        {/* Sub-routing buttons */}
        <div className="flex items-center space-x-1.5 text-xs font-mono">
          <button
            id="sensors-tab-list"
            onClick={() => onNavigate('/sensors')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              !isManageTab && !sensorIdFromPath
                ? 'bg-teal-950 text-teal-300 border border-teal-700 font-semibold shadow'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            All Sensors ({sensors.length})
          </button>

          <button
            id="sensors-tab-manage"
            onClick={() => onNavigate('/sensors/manage')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              isManageTab
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-700 font-semibold shadow'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Add / Calibrate Sensor (Admin)
          </button>

          {sensorIdFromPath && (
            <button
              onClick={() => onNavigate('/sensors')}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center space-x-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to List</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-page 1: Sensor Detail View (/sensors/:sensorId) */}
      {selectedSensor ? (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <div className="flex items-center space-x-2 text-xs font-mono text-teal-400">
                  <span className="font-bold">{selectedSensor.code}</span>
                  <span>•</span>
                  <span>{selectedSensor.region} ({selectedSensor.zoneName})</span>
                </div>
                <h2 className="text-xl font-bold font-display text-white mt-1">
                  {selectedSensor.name}
                </h2>
              </div>

              <div className="flex items-center space-x-2">
                <span
                  className={`text-xs font-mono px-3 py-1 rounded font-bold uppercase ${
                    selectedSensor.status === 'online'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                      : selectedSensor.status === 'low-battery'
                      ? 'bg-amber-950 text-amber-300 border border-amber-700'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  {selectedSensor.status}
                </span>

                <button
                  onClick={() => triggerCalibration(selectedSensor.id)}
                  disabled={calibratingId === selectedSensor.id}
                  className="px-3 py-1 rounded bg-teal-600 hover:bg-teal-500 text-slate-950 text-xs font-mono font-bold flex items-center space-x-1.5 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${calibratingId === selectedSensor.id ? 'animate-spin' : ''}`} />
                  <span>{calibratingId === selectedSensor.id ? 'Calibrating...' : 'Calibrate Zero'}</span>
                </button>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Live Telemetry Value</span>
                <span className="text-xl font-bold text-white mt-1 block">
                  {selectedSensor.currentValue} {selectedSensor.unit}
                </span>
                <span className="text-[10px] text-teal-400">
                  Normal: {selectedSensor.normalRange[0]}–{selectedSensor.normalRange[1]} {selectedSensor.unit}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Battery Level</span>
                <div className="flex items-center space-x-2 mt-1">
                  <Battery className="w-5 h-5 text-teal-400" />
                  <span className="text-xl font-bold text-white">
                    {selectedSensor.batteryPercent}%
                  </span>
                </div>
                <span className="text-[10px] text-slate-400">Solar harvesting active</span>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Transmission Mode</span>
                <span className="text-sm font-bold text-cyan-300 mt-1 block">
                  {selectedSensor.transmissionProtocol}
                </span>
                <span className="text-[10px] text-slate-400">Firmware: {selectedSensor.firmwareVersion}</span>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Elevation & Location</span>
                <span className="text-sm font-bold text-amber-300 mt-1 block">
                  {selectedSensor.elevationM} m MSL
                </span>
                <span className="text-[10px] text-slate-400">
                  {selectedSensor.coordinates[0].toFixed(3)}°N, {selectedSensor.coordinates[1].toFixed(3)}°E
                </span>
              </div>
            </div>

            {/* 7-Day Time-Series Chart */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-slate-300 flex items-center space-x-1.5">
                  <Activity className="w-4 h-4 text-teal-400" />
                  <span>7-Day Telemetry Trend ({selectedSensor.unit}) vs Ambient Temp (°C)</span>
                </span>
                <span className="text-slate-400">Polled via LoRa Gateway hourly</span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={selectedSensor.readingsHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="timestamp" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} domain={['auto', 'auto']} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '6px',
                        fontFamily: 'monospace',
                        fontSize: '11px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      name={`${selectedSensor.name} (${selectedSensor.unit})`}
                      stroke="#2dd4bf"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: '#2dd4bf' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="ambientTempC"
                      name="Ambient Temp (°C)"
                      stroke="#38bdf8"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      ) : isManageTab ? (
        /* Sub-page 2: Sensor Management (Admin) */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
              <div className="flex items-center space-x-2">
                <Plus className="w-5 h-5 text-teal-400" />
                <h3 className="text-base font-bold font-display text-white">
                  Commission New Ground Sensor Node
                </h3>
              </div>
              <p className="text-xs text-slate-400">
                Register a new field inclinometer, vibrating wire piezometer, or rain gauge with coordinate anchoring.
              </p>

              <form onSubmit={handleCreateSensor} className="space-y-4 text-xs font-mono">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Node Code (ID):</label>
                    <input
                      id="sensor-code-input"
                      type="text"
                      value={newCode}
                      onChange={(e) => setNewCode(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white focus:border-teal-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Sensor Name / Tag:</label>
                    <input
                      id="sensor-name-input"
                      type="text"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white focus:border-teal-500 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Sensor Transducer Type:</label>
                    <select
                      id="sensor-type-select"
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as SensorType)}
                      className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white focus:border-teal-500 focus:outline-none"
                    >
                      <option value="tilt">Biaxial Tiltmeter / Inclinometer (deg)</option>
                      <option value="pore-pressure">Vibrating Wire Piezometer (kPa)</option>
                      <option value="rain-gauge">Tipping Bucket Rain Gauge (mm/hr)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1">Assigned Landslide Sector:</label>
                    <select
                      id="sensor-zone-select"
                      value={newZoneId}
                      onChange={(e) => setNewZoneId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white focus:border-teal-500 focus:outline-none"
                    >
                      {zones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.region}: {z.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1">Latitude (°N):</label>
                    <input
                      type="text"
                      value={newLat}
                      onChange={(e) => setNewLat(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white focus:border-teal-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Longitude (°E):</label>
                    <input
                      type="text"
                      value={newLng}
                      onChange={(e) => setNewLng(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white focus:border-teal-500 focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Elevation (m MSL):</label>
                    <input
                      type="text"
                      value={newElevation}
                      onChange={(e) => setNewElevation(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white focus:border-teal-500 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Telemetry Transmission Protocol:</label>
                  <select
                    value={newProtocol}
                    onChange={(e) => setNewProtocol(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white focus:border-teal-500 focus:outline-none"
                  >
                    <option value="LoRaWAN">LoRaWAN 865-867 MHz (Local Hill Mesh)</option>
                    <option value="GSM/4G">GSM / 4G Cellular Backhaul</option>
                    <option value="Edge-Satellite Fallback">Edge Microcontroller + GSAT Satellite Uplink</option>
                  </select>
                </div>

                <button
                  id="sensor-commission-btn"
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-slate-950 font-bold font-mono text-xs flex items-center space-x-2 shadow-lg"
                >
                  <Plus className="w-4 h-4" />
                  <span>Provision & Bind Sensor to Grid</span>
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Fleet Calibration Panel */}
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <h3 className="text-sm font-bold font-mono text-white flex items-center space-x-2">
                <RefreshCw className="w-4 h-4 text-cyan-400" />
                <span>FIELD SENSOR CALIBRATION</span>
              </h3>
              <p className="text-xs text-slate-400">
                Execute remote zero-point offset re-calibration over LoRa downlink.
              </p>

              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {sensors.map((s) => (
                  <div
                    key={s.id}
                    className="p-2.5 rounded bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono"
                  >
                    <div>
                      <div className="font-bold text-white">{s.code}</div>
                      <div className="text-[10px] text-slate-400">{s.name}</div>
                      <div className="text-[10px] text-teal-400">Calibrated: {s.lastCalibrated}</div>
                    </div>
                    <button
                      onClick={() => triggerCalibration(s.id)}
                      disabled={calibratingId === s.id}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-[10px] transition-colors"
                    >
                      {calibratingId === s.id ? 'Calibrating...' : 'Calibrate'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Standard View: Table of all sensors with Map toggle */
        <div className="space-y-4">
          {/* Controls: Search, Filters, Table/Map Switch */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-3 rounded-xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <div className="flex items-center space-x-1.5 text-slate-400">
                <Filter className="w-3.5 h-3.5" />
                <span>Filter:</span>
              </div>

              <select
                id="sensor-type-filter"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-slate-200 focus:border-teal-500 focus:outline-none"
              >
                <option value="all">All Transducer Types</option>
                <option value="tilt">Tiltmeters</option>
                <option value="pore-pressure">Pore-Pressure Piezometers</option>
                <option value="rain-gauge">Rain Gauges</option>
              </select>

              <select
                id="sensor-status-filter"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-slate-200 focus:border-teal-500 focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="online">Online</option>
                <option value="low-battery">Low Battery</option>
                <option value="offline">Offline</option>
              </select>
            </div>

            {/* Right: Search & View Mode */}
            <div className="flex items-center space-x-2">
              <div className="relative w-48 sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  id="sensor-search-input"
                  type="text"
                  placeholder="Search code, zone..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 font-mono focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div className="flex rounded-lg bg-slate-950 border border-slate-700 p-0.5 text-xs font-mono">
                <button
                  id="sensors-view-table-btn"
                  onClick={() => setViewMode('table')}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    viewMode === 'table' ? 'bg-teal-950 text-teal-300 font-bold' : 'text-slate-400'
                  }`}
                >
                  Table
                </button>
                <button
                  id="sensors-view-map-btn"
                  onClick={() => setViewMode('map')}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    viewMode === 'map' ? 'bg-teal-950 text-teal-300 font-bold' : 'text-slate-400'
                  }`}
                >
                  Map Pins
                </button>
              </div>
            </div>
          </div>

          {/* View Mode: Map or Table */}
          {viewMode === 'map' ? (
            <div className="h-[520px] rounded-xl overflow-hidden shadow-2xl relative">
              <InteractiveMap
                zones={zones}
                sensors={filteredSensors}
                onSelectSensor={(sensorId) => onNavigate(`/sensors/${sensorId}`)}
                activeLayers={{
                  riskHeatmap: false,
                  rainfall: false,
                  sensors: true,
                  history: false,
                  roads: false,
                }}
              />
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900 shadow-xl">
              <table className="w-full text-left text-xs border-collapse font-mono">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/80 text-slate-400">
                    <th className="py-3 px-3.5">Node ID / Name</th>
                    <th className="py-3 px-3.5">Sensor Type</th>
                    <th className="py-3 px-3.5">Zone & Region</th>
                    <th className="py-3 px-3.5">Live Reading</th>
                    <th className="py-3 px-3.5">Status / Battery</th>
                    <th className="py-3 px-3.5">Last Transmission</th>
                    <th className="py-3 px-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {filteredSensors.map((s) => (
                    <tr
                      key={s.id}
                      onClick={() => onNavigate(`/sensors/${s.id}`)}
                      className="hover:bg-slate-800/50 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-3.5">
                        <div className="font-bold text-white">{s.code}</div>
                        <div className="text-[11px] text-slate-400 font-sans">{s.name}</div>
                      </td>

                      <td className="py-3 px-3.5">
                        <span className="capitalize px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-teal-300 text-[11px]">
                          {s.type.replace('-', ' ')}
                        </span>
                      </td>

                      <td className="py-3 px-3.5">
                        <div className="text-slate-200">{s.zoneName}</div>
                        <div className="text-[10px] text-slate-400">{s.region}</div>
                      </td>

                      <td className="py-3 px-3.5">
                        <div className="font-bold text-white text-sm">
                          {s.currentValue} {s.unit}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Range: {s.normalRange[0]}–{s.normalRange[1]}
                        </div>
                      </td>

                      <td className="py-3 px-3.5">
                        <div className="flex items-center space-x-1.5">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              s.status === 'online'
                                ? 'bg-emerald-400'
                                : s.status === 'low-battery'
                                ? 'bg-amber-400 animate-ping'
                                : 'bg-slate-500'
                            }`}
                          />
                          <span
                            className={`capitalize text-[11px] font-semibold ${
                              s.status === 'online'
                                ? 'text-emerald-300'
                                : s.status === 'low-battery'
                                ? 'text-amber-300'
                                : 'text-slate-400'
                            }`}
                          >
                            {s.status}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          Battery: {s.batteryPercent}%
                        </div>
                      </td>

                      <td className="py-3 px-3.5 text-slate-300 text-[11px]">
                        {s.lastReadingTime}
                      </td>

                      <td className="py-3 px-3.5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onNavigate(`/sensors/${s.id}`);
                          }}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 text-[11px]"
                        >
                          Telemetry Chart →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
