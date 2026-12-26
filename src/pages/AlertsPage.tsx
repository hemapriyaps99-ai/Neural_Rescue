import React, { useState, useEffect } from 'react';
import { AlertItem, RegionNER, RiskLevel, AlertStatus } from '../types';
import { RiskBadge } from '../components/RiskBadge';
import { NlpSmsDispatchModal, SentSmsRecord } from '../components/NlpSmsDispatchModal';
import { getRegionPrimaryDialect, NER_DIALECT_DICTIONARY } from '../utils/nlpEngine';
import { audioSynth } from '../utils/audioSynth';
import {
  Bell,
  CheckCircle2,
  History,
  Sliders,
  Filter,
  Search,
  PhoneCall,
  MessageSquare,
  Radio,
  Send,
  Plus,
  Trash2,
  ShieldAlert,
  ArrowRight,
  Globe,
  Languages,
  Volume2,
  Smartphone,
  Signal,
  Check,
  Clock,
  Sparkles,
  Users,
  FileText,
} from 'lucide-react';

interface AlertsPageProps {
  alerts: AlertItem[];
  regions: RegionNER[];
  currentPath: string;
  onNavigate: (path: string) => void;
  onUpdateAlertStatus: (alertId: string, status: AlertStatus) => void;
}

export const AlertsPage: React.FC<AlertsPageProps> = ({
  alerts: initialAlerts,
  regions,
  currentPath,
  onNavigate,
  onUpdateAlertStatus,
}) => {
  const isHistoryTab = currentPath === '/alerts/history';
  const isSettingsTab = currentPath === '/alerts/settings';
  const isSmsTab = currentPath === '/alerts/sms';

  // Alerts local state to reflect real-time SMS increments
  const [alerts, setAlerts] = useState<AlertItem[]>(initialAlerts);

  useEffect(() => {
    setAlerts(initialAlerts);
  }, [initialAlerts]);

  // Filters
  const [selectedRisk, setSelectedRisk] = useState<string>('all');
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // NLP SMS Dispatch Modal State
  const [selectedAlertForSms, setSelectedAlertForSms] = useState<AlertItem | null>(null);
  const [isSmsModalOpen, setIsSmsModalOpen] = useState(false);

  // Initial SMS Records showcasing the 4 key indigenous dialects
  const [sentSmsRecords, setSentSmsRecords] = useState<SentSmsRecord[]>([
    {
      id: 'sms-init-1',
      alertCode: 'ALT-2025-081',
      zoneName: 'Dima Hasao Hill Rail Corridor',
      region: 'Assam',
      dialect: 'Assamese',
      messageText:
        'সতৰ্কবাৰ্তা: ডিমা হাছাও অঞ্চলত প্ৰচণ্ড বৰষুণৰ ফলত ভূমিস্খলনৰ সম্ভাৱনা। পাহাৰীয়া পথ ত্যাগ কৰি সুৰক্ষিত স্থানলৈ আশ্ৰয় লওক।',
      mode: 'Vernacular Native',
      recipientCount: 8,
      recipientsList: [
        { name: 'Haflong Village Gaon Burah', phone: '+91 94350 22119', role: 'Gaon Burah' },
        { name: 'Dima Hasao District EOC', phone: '+91 3673 236324', role: 'District EOC' },
        { name: '12th Bn NDRF Guwahati Base', phone: '+91 361 2840284', role: 'NDRF Base' },
        { name: 'N.F. Railway Lumding Div Control', phone: '+91 3674 263101', role: 'Rail Safety' },
      ],
      timestamp: '09:45 AM IST',
      cellTower: 'BSNL-NER-TOWER-ASS-04',
      deliveryStatus: 'Delivered (100% Ack)',
    },
    {
      id: 'sms-init-2',
      alertCode: 'ALT-2025-084',
      zoneName: 'Noney Valley Railway Cut',
      region: 'Manipur',
      dialect: 'Manipuri (Meiteilon)',
      messageText:
        'চেকশিনবা: নোনে জিলাদা নোং কন্ন চুবা মরম্না চিংশিৎ থোকপগী খুদোংথিবা লৈরে। খুদক্তা তোরা পান্দা লৈবা মফমদা চৎলু।',
      mode: 'Vernacular Native',
      recipientCount: 6,
      recipientsList: [
        { name: 'Tupul Village Chief (Khullakpa)', phone: '+91 98620 44321', role: 'Village Chief' },
        { name: 'Noney District Emergency Operations', phone: '+91 3874 241011', role: 'District EOC' },
        { name: 'Manipur SDRF Imphal Rapid Squad', phone: '+91 385 2450100', role: 'SDRF Base' },
      ],
      timestamp: '10:12 AM IST',
      cellTower: 'AIRTEL-MN-BTS-NONEY-01',
      deliveryStatus: 'Delivered (100% Ack)',
    },
    {
      id: 'sms-init-3',
      alertCode: 'ALT-2025-080',
      zoneName: 'Chungthang Valley',
      region: 'North Sikkim',
      dialect: 'Nepali',
      messageText:
        'सतर्कता चेतावनी: चुङथाङ क्षेत्रमा अत्यधिक वर्षाका कारण पहिरो जाने उच्च जोखिम छ। तुरुन्त सुरक्षित स्थान वा राहत शिविरमा जानुहोस्।',
      mode: 'Vernacular Native',
      recipientCount: 9,
      recipientsList: [
        { name: 'Chungthang Gram Panchayat Head', phone: '+91 94341 55662', role: 'Panchayat Head' },
        { name: 'Mangan District Magistrate EOC', phone: '+91 3592 234120', role: 'District EOC' },
        { name: 'Sikkim SDRF High Altitude Rescue', phone: '+91 3592 202888', role: 'SDRF Team' },
      ],
      timestamp: '08:30 AM IST',
      cellTower: 'BSNL-SK-BTS-CHUNG-02',
      deliveryStatus: 'Delivered (100% Ack)',
    },
    {
      id: 'sms-init-4',
      alertCode: 'ALT-2025-085',
      zoneName: 'Tura Peak Ridge Corridor',
      region: 'Meghalaya',
      dialect: 'Garo (A·chik)',
      messageText:
        'Mikrakbo: Tura a·bri jolrango mikka jimesa a·a be·ani dal·begipa kenani donga. Bakbak chel·e katbo aro dongchakramona re·angbo.',
      mode: 'GSM-7 Romanized',
      recipientCount: 7,
      recipientsList: [
        { name: 'Tura Nokma / Community Elder', phone: '+91 94361 77884', role: 'Nokma' },
        { name: 'West Garo Hills DEOC Control', phone: '+91 3651 223835', role: 'District EOC' },
        { name: 'Meghalaya SDRF Garo Hills Wing', phone: '+91 3651 232014', role: 'SDRF Squad' },
      ],
      timestamp: '07:15 AM IST',
      cellTower: 'BSNL-ML-BTS-TURA-09',
      deliveryStatus: 'Delivered (100% Ack)',
    },
  ]);

  // Settings State
  const [recipients, setRecipients] = useState([
    { id: 1, name: 'Sikkim State Disaster Management Authority (SSDMA)', phone: '+91 3592 201075', role: 'State EOC', enabled: true },
    { id: 2, name: 'Assam SDMA Dispur Control Room', phone: '+91 361 2237011', role: 'State EOC', enabled: true },
    { id: 3, name: 'NDRF 1st Battalion Patgaon Base', phone: '+91 361 2840284', role: 'First Responder', enabled: true },
    { id: 4, name: 'District Collector Mangan North Sikkim', phone: '+91 94340 77112', role: 'District Magistrate', enabled: true },
    { id: 5, name: 'BRO Project Pushpak Control Room', phone: '+91 389 2321456', role: 'Infrastructure', enabled: false },
  ]);

  const [newRecipientName, setNewRecipientName] = useState('');
  const [newRecipientPhone, setNewRecipientPhone] = useState('');
  const [newRecipientRole, setNewRecipientRole] = useState('District Magistrate');

  const [channels, setChannels] = useState({
    smsBlast: true,
    multilingualVoiceDrop: true,
    cellBroadcast: true,
    sdrfRadioStation: true,
  });

  const [thresholds, setThresholds] = useState({
    highRiskScore: 75,
    rainfallTriggerMm: 120,
    tiltDisplacementDeg: 5.0,
  });

  // Filter alerts based on active vs history
  const displayedAlerts = alerts.filter((item) => {
    if (isHistoryTab) {
      if (item.status !== 'resolved') return false;
    } else if (!isSettingsTab && !isSmsTab) {
      if (item.status === 'resolved') return false;
    }

    if (selectedRisk !== 'all' && item.riskLevel !== selectedRisk) return false;
    if (selectedRegion !== 'all' && item.region !== selectedRegion) return false;

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.zoneName.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.triggerCause.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleOpenSmsModal = (alt: AlertItem) => {
    setSelectedAlertForSms(alt);
    setIsSmsModalOpen(true);
  };

  const handleDispatchSuccess = (alertId: string, recipientCount: number, sentRecord: SentSmsRecord) => {
    // 1. Update local alerts state to increment SMS count
    setAlerts((prev) =>
      prev.map((alt) =>
        alt.id === alertId
          ? {
              ...alt,
              smsDispatchedCount: alt.smsDispatchedCount + recipientCount,
              status: alt.status === 'new' ? 'acknowledged' : alt.status,
            }
          : alt
      )
    );

    // 2. Prepend to audit records
    setSentSmsRecords((prev) => [sentRecord, ...prev]);

    // 3. Mark alert acknowledged in parent app
    onUpdateAlertStatus(alertId, 'acknowledged');
  };

  const handleAddRecipient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRecipientName || !newRecipientPhone) return;
    setRecipients((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: newRecipientName,
        phone: newRecipientPhone,
        role: newRecipientRole,
        enabled: true,
      },
    ]);
    setNewRecipientName('');
    setNewRecipientPhone('');
  };

  const handleToggleRecipient = (id: number) => {
    setRecipients((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const handleDeleteRecipient = (id: number) => {
    setRecipients((prev) => prev.filter((r) => r.id !== id));
  };

  const activeWarningsCount = alerts.filter((a) => a.status !== 'resolved').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Sub-Navigation */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-xl shadow-lg">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-rose-950 text-rose-400 border border-rose-800 shadow-sm">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold font-display text-white">
                Disaster Warning & Alert Dispatch Hub
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 font-semibold">
                NDMA CAP-Compliant
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Integrated National Disaster Alerting Protocol with Autonomous NLP Vernacular SMS & Interactive Voice Calling.
            </p>
          </div>
        </div>

        {/* Sub-routing buttons */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
          <button
            id="alerts-tab-active"
            onClick={() => onNavigate('/alerts')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              !isHistoryTab && !isSettingsTab && !isSmsTab
                ? 'bg-rose-950 text-rose-300 border border-rose-700 font-semibold shadow'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Active Warnings ({activeWarningsCount})
          </button>

          <button
            id="alerts-tab-sms"
            onClick={() => onNavigate('/alerts/sms')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg transition-all ${
              isSmsTab
                ? 'bg-teal-950 text-teal-300 border border-teal-600 font-semibold shadow'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-teal-400" />
            <span>NLP SMS Dispatch Hub ({sentSmsRecords.length})</span>
          </button>

          <button
            id="alerts-tab-history"
            onClick={() => onNavigate('/alerts/history')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              isHistoryTab
                ? 'bg-purple-950 text-purple-300 border border-purple-700 font-semibold shadow'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Alert Archive / History
          </button>

          <button
            id="alerts-tab-settings"
            onClick={() => onNavigate('/alerts/settings')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              isSettingsTab
                ? 'bg-teal-950 text-teal-300 border border-teal-700 font-semibold shadow'
                : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Notification Settings
          </button>
        </div>
      </div>

      {/* VIEW 1: NLP SMS DISPATCH HUB TAB */}
      {isSmsTab && (
        <div className="space-y-6">
          {/* Cell Broadcast Gateway Telemetry Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-950 border border-teal-900/60 flex items-center space-x-3">
              <span className="p-2 rounded-lg bg-teal-950 text-teal-400 border border-teal-800">
                <Signal className="w-4 h-4" />
              </span>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
                  BSNL CELL BROADCAST
                </span>
                <span className="text-xs font-bold text-white font-mono">
                  Online (8 NER States BTS)
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-teal-900/60 flex items-center space-x-3">
              <span className="p-2 rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-800">
                <Smartphone className="w-4 h-4" />
              </span>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
                  GSM-7 & UCS-2 ENGINE
                </span>
                <span className="text-xs font-bold text-emerald-300 font-mono">
                  160-Char 2G / 4G Support
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-teal-900/60 flex items-center space-x-3">
              <span className="p-2 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800">
                <Clock className="w-4 h-4" />
              </span>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
                  DISPATCH LATENCY
                </span>
                <span className="text-xs font-bold text-cyan-300 font-mono">
                  1.4s Average Broadcast Time
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-teal-900/60 flex items-center space-x-3">
              <span className="p-2 rounded-lg bg-amber-950 text-amber-400 border border-amber-800">
                <Languages className="w-4 h-4" />
              </span>
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
                  SUPPORTED DIALECTS
                </span>
                <span className="text-xs font-bold text-amber-300 font-mono">
                  18 Indigenous NLP Models
                </span>
              </div>
            </div>
          </div>

          {/* Quick Dispatch Launcher for Active Landslide Threats */}
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div>
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-teal-400" />
                  <h2 className="text-sm font-bold font-display text-white uppercase tracking-wider">
                    Instant NLP Emergency SMS Dispatcher
                  </h2>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Select any active threat zone to compose, verify phonetic pronunciation, and transmit GSM-7 or Native Script SMS alerts.
                </p>
              </div>
              <span className="text-xs font-mono text-teal-400 font-semibold bg-teal-950 px-2.5 py-1 rounded-full border border-teal-800 self-start sm:self-auto">
                {activeWarningsCount} Active Zones Ready for Broadcast
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {alerts
                .filter((a) => a.status !== 'resolved')
                .map((alt) => {
                  const dialect = getRegionPrimaryDialect(alt.region, alt.zoneName);
                  return (
                    <div
                      key={alt.id}
                      className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-teal-600/70 transition-all space-y-2.5 flex flex-col justify-between group"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono text-slate-400 font-bold">
                            {alt.code}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-teal-950 text-teal-300 border border-teal-700 font-bold">
                            {dialect}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-white font-display group-hover:text-teal-300 transition-colors">
                          {alt.zoneName}
                        </h4>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {alt.region} • <span className="text-rose-400 font-semibold">{alt.riskLevel} Risk</span>
                        </div>
                        <p className="text-[11px] text-slate-300 line-clamp-2 pt-1 font-sans">
                          {alt.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                        <span className="text-[10px] font-mono text-slate-400">
                          Dispatched: <b className="text-white">{alt.smsDispatchedCount} SMS</b>
                        </span>
                        <button
                          id={`hub-dispatch-btn-${alt.id}`}
                          onClick={() => handleOpenSmsModal(alt)}
                          className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-500 text-slate-950 font-bold font-mono text-xs flex items-center space-x-1.5 shadow transition-transform active:scale-95"
                        >
                          <Send className="w-3 h-3" />
                          <span>Dispatch SMS</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Audit Trail of Dispatched SMS Broadcasts */}
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Radio className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold font-display text-white uppercase tracking-wider">
                  Dispatched NLP SMS Audit Trail & Cell Tower Confirmations ({sentSmsRecords.length})
                </h3>
              </div>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-800">
                100% Delivery DLR Verified
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
              <table className="w-full text-left text-xs border-collapse font-mono">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                    <th className="p-3">Alert & Target Zone</th>
                    <th className="p-3">Dialect & Encoding</th>
                    <th className="p-3">Synthesized Disaster Message Text</th>
                    <th className="p-3">Endpoints</th>
                    <th className="p-3">BTS Cell Tower</th>
                    <th className="p-3">Timestamp</th>
                    <th className="p-3 text-right">Channel Mode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {sentSmsRecords.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-900/50 transition-colors">
                      <td className="p-3">
                        <div className="font-bold text-white font-sans">{item.zoneName}</div>
                        <div className="text-[10px] text-teal-400 font-mono">
                          {item.alertCode} ({item.region})
                        </div>
                      </td>

                      <td className="p-3">
                        <span className="px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-700 font-bold block w-fit text-[10px]">
                          {item.dialect}
                        </span>
                        <span className="text-[10px] text-slate-400 mt-1 block">
                          {item.mode}
                        </span>
                      </td>

                      <td className="p-3 max-w-sm">
                        <p className="text-xs font-sans text-amber-200/95 leading-relaxed break-words">
                          "{item.messageText}"
                        </p>
                      </td>

                      <td className="p-3">
                        <div className="font-bold text-white flex items-center space-x-1">
                          <Users className="w-3.5 h-3.5 text-teal-400" />
                          <span>{item.recipientCount} Recipients</span>
                        </div>
                        <div className="text-[10px] text-emerald-400 font-semibold mt-0.5 flex items-center space-x-1">
                          <Check className="w-3 h-3" />
                          <span>{item.deliveryStatus}</span>
                        </div>
                      </td>

                      <td className="p-3 text-[11px] text-slate-300 font-mono">
                        {item.cellTower}
                      </td>

                      <td className="p-3 text-[11px] text-slate-400 font-mono">
                        {item.timestamp}
                      </td>

                      <td className="p-3 text-right">
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-teal-950/90 text-teal-300 border border-teal-800 text-[11px] font-mono">
                          <FileText className="w-3 h-3 text-teal-400" />
                          <span>Text SMS Only</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: ACTIVE WARNINGS & ARCHIVE TABS */}
      {!isSettingsTab && !isSmsTab && (
        <div className="space-y-4">
          {/* Filters and Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-3 rounded-xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
              <div className="flex items-center space-x-1.5 text-slate-400">
                <Filter className="w-3.5 h-3.5" />
                <span>Filters:</span>
              </div>

              {/* Severity Filter */}
              <select
                id="alert-risk-filter"
                value={selectedRisk}
                onChange={(e) => setSelectedRisk(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-slate-200 focus:border-teal-500 focus:outline-none"
              >
                <option value="all">All Severities</option>
                <option value="High">High Severity</option>
                <option value="Medium">Medium Severity</option>
                <option value="Low">Low Severity</option>
              </select>

              {/* Region Filter */}
              <select
                id="alert-region-filter"
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-slate-200 focus:border-teal-500 focus:outline-none"
              >
                <option value="all">All 8 NER Regions</option>
                {regions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                id="alert-search-input"
                type="text"
                placeholder="Search warning codes, zones..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 font-mono focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Alerts Table / List */}
          <div className="space-y-3">
            {displayedAlerts.length > 0 ? (
              displayedAlerts.map((alt) => {
                const primaryDialect = getRegionPrimaryDialect(alt.region, alt.zoneName);
                return (
                  <div
                    key={alt.id}
                    className={`p-4 rounded-xl border transition-all shadow-md ${
                      alt.riskLevel === 'High'
                        ? 'bg-slate-950 border-rose-900/70 hover:border-rose-600'
                        : alt.riskLevel === 'Medium'
                        ? 'bg-slate-950 border-amber-900/70 hover:border-amber-600'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-2 border-b border-slate-800/80">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-xs font-bold text-slate-400">
                            {alt.code}
                          </span>
                          <span className="text-xs font-mono text-teal-400 font-semibold">
                            {alt.region} • {alt.zoneName}
                          </span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-950 text-teal-300 border border-teal-800">
                            Dialect: {primaryDialect}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-white mt-1 font-display">
                          {alt.title}
                        </h3>
                      </div>

                      <div className="flex items-center space-x-2">
                        <RiskBadge level={alt.riskLevel} size="sm" showPulse />
                        <span
                          className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                            alt.status === 'new'
                              ? 'bg-rose-950 text-rose-300 border border-rose-700'
                              : alt.status === 'acknowledged'
                              ? 'bg-amber-950 text-amber-300 border border-amber-700'
                              : 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                          }`}
                        >
                          {alt.status}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 mt-2.5 leading-relaxed font-sans">
                      {alt.description}
                    </p>

                    <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                      <div>
                        <span className="text-slate-400">Trigger Threshold:</span>{' '}
                        <span className="text-rose-300">{alt.triggerCause}</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Action Mandate:</span>{' '}
                        <span className="text-teal-300">{alt.recommendedAction}</span>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs font-mono pt-2 border-t border-slate-800/80">
                      <div className="flex items-center space-x-4 text-[11px] text-slate-400">
                        <span>Time: {alt.timestamp}</span>
                        <span>SMS Dispatched: <b className="text-teal-300 font-bold">{alt.smsDispatchedCount}</b></span>
                        <span>Voice Calls: <b className="text-teal-300">{alt.voiceCallsTriggered}</b></span>
                      </div>

                      {/* Action buttons (SMS Dispatch, Acknowledge, Resolve, Map) */}
                      <div className="flex flex-wrap items-center gap-2">
                        {/* NLP SMS Dispatch Trigger Button */}
                        <button
                          id={`dispatch-sms-btn-${alt.id}`}
                          onClick={() => handleOpenSmsModal(alt)}
                          className="flex items-center space-x-1.5 px-3 py-1 rounded bg-teal-950 hover:bg-teal-900 text-teal-300 border border-teal-600 transition-all font-semibold shadow-sm active:scale-95"
                          title={`Dispatch NLP Emergency SMS in ${primaryDialect}`}
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-teal-400" />
                          <span>Dispatch NLP SMS ({primaryDialect})</span>
                        </button>

                        {alt.status === 'new' && (
                          <button
                            onClick={() => onUpdateAlertStatus(alt.id, 'acknowledged')}
                            className="px-2.5 py-1 rounded bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-700 transition-colors"
                          >
                            Acknowledge Warning
                          </button>
                        )}
                        {alt.status !== 'resolved' && (
                          <button
                            onClick={() => onUpdateAlertStatus(alt.id, 'resolved')}
                            className="px-2.5 py-1 rounded bg-emerald-950/80 hover:bg-emerald-900 text-emerald-200 border border-emerald-700 transition-colors"
                          >
                            Mark Resolved
                          </button>
                        )}
                        <button
                          onClick={() => onNavigate(`/risk-map/${alt.zoneId}`)}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 transition-colors"
                        >
                          Inspect Zone Map →
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center bg-slate-900 border border-slate-800 rounded-xl text-slate-400 font-mono text-xs">
                No alert entries matched your active filters.
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 3: SETTINGS SUB-PAGE */}
      {isSettingsTab && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Notification Channels & Threshold Triggers */}
          <div className="space-y-4">
            {/* Channels Card */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <h3 className="text-sm font-bold font-mono text-white flex items-center space-x-2">
                <Radio className="w-4 h-4 text-teal-400" />
                <span>ALERT BROADCAST CHANNELS</span>
              </h3>

              <div className="space-y-2 text-xs font-mono">
                {Object.entries(channels).map(([key, val]) => (
                  <label
                    key={key}
                    className="flex items-center justify-between p-2.5 rounded bg-slate-950 border border-slate-800 hover:border-slate-700 cursor-pointer"
                  >
                    <span className="capitalize text-slate-200">
                      {key.replace(/([A-Z])/g, ' $1')}
                    </span>
                    <input
                      type="checkbox"
                      checked={val}
                      onChange={() =>
                        setChannels((prev: any) => ({ ...prev, [key]: !prev[key] }))
                      }
                      className="accent-teal-500 h-4 w-4 rounded"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* Threshold Configuration Card */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <h3 className="text-sm font-bold font-mono text-white flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <span>AI TRIGGER THRESHOLDS</span>
              </h3>

              <div className="space-y-3 text-xs font-mono">
                <div>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span>High Risk Probability:</span>
                    <span className="text-rose-400 font-bold">{thresholds.highRiskScore}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="95"
                    value={thresholds.highRiskScore}
                    onChange={(e) =>
                      setThresholds((prev) => ({
                        ...prev,
                        highRiskScore: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-rose-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span>24h Rainfall Trigger:</span>
                    <span className="text-sky-400 font-bold">{thresholds.rainfallTriggerMm} mm</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="250"
                    value={thresholds.rainfallTriggerMm}
                    onChange={(e) =>
                      setThresholds((prev) => ({
                        ...prev,
                        rainfallTriggerMm: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-sky-500"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-slate-300 mb-1">
                    <span>IoT Tilt Displacement:</span>
                    <span className="text-amber-400 font-bold">{thresholds.tiltDisplacementDeg}°</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="0.5"
                    value={thresholds.tiltDisplacementDeg}
                    onChange={(e) =>
                      setThresholds((prev) => ({
                        ...prev,
                        tiltDisplacementDeg: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-amber-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right 2 Columns: Recipient Management Table & Add Form */}
          <div className="lg:col-span-2 space-y-4">
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold font-mono text-white flex items-center space-x-2">
                  <PhoneCall className="w-4 h-4 text-teal-400" />
                  <span>EMERGENCY DISPATCH RECIPIENTS ({recipients.length})</span>
                </h3>
                <span className="text-xs font-mono text-slate-400">
                  Auto-Enrolled in SMS / Voice Drop
                </span>
              </div>

              {/* Recipients Table */}
              <div className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950">
                <table className="w-full text-left text-xs border-collapse font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400">
                      <th className="p-2.5">Recipient Authority</th>
                      <th className="p-2.5">Contact Number</th>
                      <th className="p-2.5">EOC Role</th>
                      <th className="p-2.5 text-center">Active</th>
                      <th className="p-2.5 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {recipients.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-900/40">
                        <td className="p-2.5 font-sans font-semibold text-white">
                          {r.name}
                        </td>
                        <td className="p-2.5 text-slate-300">{r.phone}</td>
                        <td className="p-2.5 text-teal-300">{r.role}</td>
                        <td className="p-2.5 text-center">
                          <input
                            type="checkbox"
                            checked={r.enabled}
                            onChange={() => handleToggleRecipient(r.id)}
                            className="accent-teal-500 h-3.5 w-3.5"
                          />
                        </td>
                        <td className="p-2.5 text-right">
                          <button
                            onClick={() => handleDeleteRecipient(r.id)}
                            className="text-slate-500 hover:text-rose-400 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Add New Recipient Form */}
              <form
                onSubmit={handleAddRecipient}
                className="pt-3 border-t border-slate-800 space-y-3"
              >
                <span className="text-xs font-mono font-semibold text-slate-300 block">
                  Add New Emergency Contact / District Collector:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
                  <input
                    type="text"
                    placeholder="Agency / Officer Name"
                    value={newRecipientName}
                    onChange={(e) => setNewRecipientName(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-white focus:border-teal-500 focus:outline-none"
                    required
                  />
                  <input
                    type="text"
                    placeholder="+91 Mobile / Satellite Phone"
                    value={newRecipientPhone}
                    onChange={(e) => setNewRecipientPhone(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-white focus:border-teal-500 focus:outline-none"
                    required
                  />
                  <select
                    value={newRecipientRole}
                    onChange={(e) => setNewRecipientRole(e.target.value)}
                    className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 text-white focus:border-teal-500 focus:outline-none"
                  >
                    <option value="District Magistrate">District Magistrate</option>
                    <option value="State EOC">State EOC</option>
                    <option value="First Responder">First Responder (NDRF/SDRF)</option>
                    <option value="Gram Panchayat Head">Gram Panchayat Head</option>
                    <option value="BRO Infrastructure">BRO Infrastructure</option>
                  </select>
                </div>

                <button
                  id="add-recipient-submit-btn"
                  type="submit"
                  className="px-4 py-1.5 rounded bg-teal-600 hover:bg-teal-500 text-slate-950 font-bold font-mono text-xs flex items-center space-x-1.5 shadow"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Register Contact</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* NLP SMS Dispatch Modal */}
      {selectedAlertForSms && (
        <NlpSmsDispatchModal
          alert={selectedAlertForSms}
          isOpen={isSmsModalOpen}
          onClose={() => {
            setIsSmsModalOpen(false);
            setSelectedAlertForSms(null);
          }}
          onDispatchSuccess={handleDispatchSuccess}
        />
      )}
    </div>
  );
};
