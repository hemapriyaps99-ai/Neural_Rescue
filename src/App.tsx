import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { RiskMapPage } from './pages/RiskMapPage';
import { AlertsPage } from './pages/AlertsPage';
import { SensorsPage } from './pages/SensorsPage';
import { ReportsPage } from './pages/ReportsPage';
import { CommandPage } from './pages/CommandPage';
import { AboutPage } from './pages/AboutPage';
import { GANComparisonView } from './components/GANComparisonView';
import { VoiceDropPanel } from './components/VoiceDropPanel';
import { SmartRoutingPanel } from './components/SmartRoutingPanel';

import {
  MOCK_ZONES,
  MOCK_SENSORS,
  MOCK_ALERTS,
  MOCK_HISTORICAL_EVENTS,
  MOCK_ROADS,
  MOCK_VOICE_ALERT_LOGS,
  MOCK_GAN_TILES,
  NER_REGIONS,
} from './data/mockData';
import {
  LandslideZone,
  SensorNode,
  AlertItem,
  AlertStatus,
  RegionNER,
} from './types';
import { ShieldCheck, Radio, Clock, AlertTriangle } from 'lucide-react';

export function App() {
  // Navigation path state (supports browser pushState/popState and hash/path fallback)
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname && window.location.pathname !== '/'
      ? window.location.pathname
      : '/';
  });

  // State management
  const [zones, setZones] = useState<LandslideZone[]>(MOCK_ZONES);
  const [sensors, setSensors] = useState<SensorNode[]>(MOCK_SENSORS);
  const [alerts, setAlerts] = useState<AlertItem[]>(MOCK_ALERTS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync with browser navigation
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    setCurrentPath(path);
    window.history.pushState({}, '', path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Alert status updater
  const handleUpdateAlertStatus = (alertId: string, newStatus: AlertStatus) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: newStatus } : a))
    );
    showToast(`Alert ${alertId} updated to: ${newStatus.toUpperCase()}`);
  };

  // Sensor addition handler
  const handleAddSensor = (newSensor: SensorNode) => {
    setSensors((prev) => [newSensor, ...prev]);
    showToast(`Sensor node ${newSensor.code} successfully commissioned!`);
  };

  // Sensor calibration handler
  const handleCalibrateSensor = (sensorId: string) => {
    setSensors((prev) =>
      prev.map((s) =>
        s.id === sensorId
          ? {
              ...s,
              lastCalibrated: 'Just now',
              status: 'online',
              currentValue: s.type === 'tilt' ? 0.05 : s.type === 'pore-pressure' ? 22.0 : 0.0,
            }
          : s
      )
    );
    showToast(`Zero-point offset re-calibrated for sensor ID: ${sensorId}`);
  };

  const activeAlertCount = alerts.filter((a) => a.status !== 'resolved').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-teal-500 selection:text-slate-950">
      {/* Persistent Disaster Console Navigation */}
      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        activeAlertCount={activeAlertCount}
      />

      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-teal-500 text-teal-300 px-4 py-2.5 rounded-xl shadow-2xl font-mono text-xs flex items-center space-x-2 animate-bounce">
          <ShieldCheck className="w-4 h-4 text-teal-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Content Router */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Router Matching */}
        {currentPath === '/' && (
          <HomePage
            zones={zones}
            sensors={sensors}
            alerts={alerts}
            regions={NER_REGIONS}
            onNavigate={navigate}
            onSelectZone={(zoneId) => navigate(`/risk-map/${zoneId}`)}
          />
        )}

        {(currentPath === '/risk-map' ||
          currentPath.startsWith('/risk-map/')) && (
          <RiskMapPage
            zones={zones}
            sensors={sensors}
            historicalEvents={MOCK_HISTORICAL_EVENTS}
            roads={MOCK_ROADS}
            currentPath={currentPath}
            onNavigate={navigate}
          />
        )}

        {(currentPath === '/alerts' ||
          currentPath.startsWith('/alerts/')) && (
          <AlertsPage
            alerts={alerts}
            regions={NER_REGIONS}
            currentPath={currentPath}
            onNavigate={navigate}
            onUpdateAlertStatus={handleUpdateAlertStatus}
          />
        )}

        {(currentPath === '/sensors' ||
          currentPath.startsWith('/sensors/')) && (
          <SensorsPage
            sensors={sensors}
            zones={zones}
            currentPath={currentPath}
            onNavigate={navigate}
            onAddSensor={handleAddSensor}
            onCalibrateSensor={handleCalibrateSensor}
          />
        )}

        {currentPath === '/reports' && (
          <ReportsPage
            zones={zones}
            sensors={sensors}
            regions={NER_REGIONS}
          />
        )}

        {currentPath === '/command' && (
          <CommandPage regions={NER_REGIONS} />
        )}

        {currentPath === '/about' && <AboutPage />}

        {/* Dedicated Routes for the 3 Innovation Modules */}
        {currentPath === '/gan-visibility' && (
          <div className="space-y-4 pb-12">
            <GANComparisonView tiles={MOCK_GAN_TILES} />
          </div>
        )}

        {currentPath === '/voice-dispatch' && (
          <div className="space-y-4 pb-12">
            <VoiceDropPanel initialLogs={MOCK_VOICE_ALERT_LOGS} />
          </div>
        )}

        {currentPath === '/smart-routing' && (
          <div className="space-y-4 pb-12">
            <SmartRoutingPanel roads={MOCK_ROADS} />
          </div>
        )}
      </main>

      {/* Persistent Console Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-4 px-4 sm:px-8 text-xs font-mono text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>NeuralRescue NER v2.4 • Ingestion Grid: Operational</span>
          </div>

          <div className="flex items-center space-x-4 text-[11px]">
            <span>ISRO Bhuvan SAR Feed: Nominal</span>
            <span>IMD Doppler AWS: Synced</span>
            <span>GSI Susceptibility Layer: Active</span>
          </div>

          <div className="text-slate-600 text-[10px]">
            Compliant with NDMA National Guidelines for Landslide Risk Management
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
