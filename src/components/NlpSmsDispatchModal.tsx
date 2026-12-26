import React, { useState, useEffect } from 'react';
import { AlertItem } from '../types';
import {
  NER_DIALECT_DICTIONARY,
  generateDisasterSMS,
  getRegionPrimaryDialect,
  GeneratedDisasterSMS,
} from '../utils/nlpEngine';
import { audioSynth } from '../utils/audioSynth';
import {
  MessageSquare,
  Send,
  Radio,
  CheckCircle2,
  Globe,
  Languages,
  FileText,
  SmartphoneNfc,
  ShieldAlert,
  Smartphone,
  Users,
  Plus,
  Trash2,
  X,
  RotateCcw,
  Sparkles,
  Signal,
  Clock,
  Check,
} from 'lucide-react';

interface NlpSmsDispatchModalProps {
  alert: AlertItem;
  isOpen: boolean;
  onClose: () => void;
  onDispatchSuccess: (alertId: string, recipientCount: number, sentSmsLog: SentSmsRecord) => void;
}

export interface SentSmsRecord {
  id: string;
  alertCode: string;
  zoneName: string;
  region: string;
  dialect: string;
  messageText: string;
  mode: 'Vernacular Native' | 'GSM-7 Romanized' | 'Bilingual';
  recipientCount: number;
  recipientsList: { name: string; phone: string; role: string }[];
  timestamp: string;
  cellTower: string;
  deliveryStatus: 'Delivered (100% Ack)' | 'Queued' | 'Transmitting';
}

export const NlpSmsDispatchModal: React.FC<NlpSmsDispatchModalProps> = ({
  alert,
  isOpen,
  onClose,
  onDispatchSuccess,
}) => {
  const defaultDialect = getRegionPrimaryDialect(alert.region, alert.zoneName);
  const [selectedDialect, setSelectedDialect] = useState<string>(defaultDialect);
  const [activeFormat, setActiveFormat] = useState<'vernacular' | 'gsm' | 'bilingual'>('vernacular');
  const [smsData, setSmsData] = useState<GeneratedDisasterSMS>(() =>
    generateDisasterSMS(alert, defaultDialect)
  );

  // Editable message content
  const [customText, setCustomText] = useState<string>('');
  const [recipients, setRecipients] = useState(smsData.suggestedRecipients);
  const [newRecipientName, setNewRecipientName] = useState('');
  const [newRecipientPhone, setNewRecipientPhone] = useState('');
  const [showAddRecipient, setShowAddRecipient] = useState(false);

  // Transmission state
  const [isTransmitting, setIsTransmitting] = useState(false);
  const [transmissionStep, setTransmissionStep] = useState<number>(0);
  const [isSuccess, setIsSuccess] = useState(false);

  // Regenerate when dialect or alert changes
  useEffect(() => {
    const generated = generateDisasterSMS(alert, selectedDialect);
    setSmsData(generated);
    setRecipients(generated.suggestedRecipients);

    if (activeFormat === 'vernacular') {
      setCustomText(generated.vernacularSMS);
    } else if (activeFormat === 'gsm') {
      setCustomText(generated.gsmPhoneticSMS);
    } else {
      setCustomText(generated.bilingualSMS);
    }
  }, [selectedDialect, alert]);

  // Update text when switching format
  const handleSwitchFormat = (format: 'vernacular' | 'gsm' | 'bilingual') => {
    setActiveFormat(format);
    if (format === 'vernacular') {
      setCustomText(smsData.vernacularSMS);
    } else if (format === 'gsm') {
      setCustomText(smsData.gsmPhoneticSMS);
    } else {
      setCustomText(smsData.bilingualSMS);
    }
  };

  // Reset to default NLP text
  const handleResetToNlpDefault = () => {
    if (activeFormat === 'vernacular') {
      setCustomText(smsData.vernacularSMS);
    } else if (activeFormat === 'gsm') {
      setCustomText(smsData.gsmPhoneticSMS);
    } else {
      setCustomText(smsData.bilingualSMS);
    }
  };

  // Recipient Toggles
  const handleToggleRecipient = (id: string) => {
    setRecipients((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  };

  const handleToggleAll = (enable: boolean) => {
    setRecipients((prev) => prev.map((r) => ({ ...r, enabled: enable })));
  };

  const handleAddCustomRecipient = () => {
    if (!newRecipientName.trim() || !newRecipientPhone.trim()) return;
    setRecipients((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        name: newRecipientName.trim(),
        phone: newRecipientPhone.trim(),
        role: 'Field Officer / Custom Lead',
        enabled: true,
      },
    ]);
    setNewRecipientName('');
    setNewRecipientPhone('');
    setShowAddRecipient(false);
  };

  const handleRemoveRecipient = (id: string) => {
    setRecipients((prev) => prev.filter((r) => r.id !== id));
  };

  // Execute Dispatch Sequence
  const handleDispatchSms = async () => {
    const selectedRecipients = recipients.filter((r) => r.enabled);
    if (selectedRecipients.length === 0) return;

    setIsTransmitting(true);
    setTransmissionStep(1);

    // Step 1: Tower connect
    await new Promise((resolve) => setTimeout(resolve, 600));
    setTransmissionStep(2);

    // Step 2: NLP message encoding & gateway route
    await new Promise((resolve) => setTimeout(resolve, 750));
    setTransmissionStep(3);

    // Step 3: Broadcast packets
    await new Promise((resolve) => setTimeout(resolve, 850));
    setTransmissionStep(4);

    // Step 4: ACK received & play tone
    audioSynth.playSmsSentTone();
    setIsSuccess(true);
    setIsTransmitting(false);

    const logRecord: SentSmsRecord = {
      id: `sms-${Date.now()}`,
      alertCode: alert.code,
      zoneName: alert.zoneName,
      region: alert.region,
      dialect: selectedDialect,
      messageText: customText,
      mode:
        activeFormat === 'vernacular'
          ? 'Vernacular Native'
          : activeFormat === 'gsm'
          ? 'GSM-7 Romanized'
          : 'Bilingual',
      recipientCount: selectedRecipients.length,
      recipientsList: selectedRecipients.map((r) => ({
        name: r.name,
        phone: r.phone,
        role: r.role,
      })),
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) + ' IST',
      cellTower: `BSNL-NER-TOWER-${alert.region.substring(0, 3).toUpperCase()}-09`,
      deliveryStatus: 'Delivered (100% Ack)',
    };

    onDispatchSuccess(alert.id, selectedRecipients.length, logRecord);
  };

  if (!isOpen) return null;

  const activeCount = recipients.filter((r) => r.enabled).length;
  const charCount = customText.length;
  const isGsm7 = activeFormat === 'gsm';
  const segmentLimit = isGsm7 ? 160 : 70; // 160 chars for GSM-7, 70 chars for UCS-2 Unicode
  const segmentCount = Math.ceil(charCount / segmentLimit) || 1;

  const dialectsList = Object.keys(NER_DIALECT_DICTIONARY);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border-2 border-teal-600/80 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden font-sans my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Top Header */}
        <div className="bg-slate-950 border-b border-slate-800 p-4 sm:px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <span className="p-2 rounded-xl bg-teal-950 text-teal-400 border border-teal-700 shadow-sm">
              <MessageSquare className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-mono font-bold text-teal-400">
                  NLP EMERGENCY SMS BLAST ENGINE
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-800 font-semibold uppercase">
                  {alert.riskLevel} Hazard
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-white font-display">
                {alert.code}: {alert.zoneName} ({alert.region})
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {isSuccess ? (
            /* Transmission Success Screen */
            <div className="py-8 px-4 text-center space-y-4 max-w-lg mx-auto bg-slate-950/80 border border-emerald-700/60 rounded-2xl p-6 shadow-xl">
              <div className="w-16 h-16 rounded-full bg-emerald-950 border-2 border-emerald-400 flex items-center justify-center mx-auto text-emerald-300 shadow-[0_0_25px_rgba(16,185,129,0.4)]">
                <Check className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white font-display">
                  NLP Emergency SMS Broadcast Dispatched!
                </h3>
                <p className="text-xs text-slate-300">
                  Successfully transmitted over BSNL/Airtel 2G/4G Cell Broadcast Gateway in{' '}
                  <b className="text-teal-300">{selectedDialect}</b> to{' '}
                  <b className="text-emerald-300">{activeCount} field endpoints</b>.
                </p>
              </div>

              {/* Message snapshot */}
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-left font-mono text-xs text-slate-200">
                <div className="text-[10px] text-slate-400 uppercase font-bold mb-1 flex justify-between">
                  <span>Delivered Text Payload</span>
                  <span className="text-emerald-400 font-bold">100% Delivery DLR Ack</span>
                </div>
                <p className="leading-relaxed font-sans text-amber-200">
                  "{customText}"
                </p>
              </div>

              <div className="flex justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setIsSuccess(false);
                    setTransmissionStep(0);
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs"
                >
                  Send Another SMS
                </button>
                <button
                  onClick={onClose}
                  className="px-5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-slate-950 font-mono text-xs font-bold shadow"
                >
                  Close Console
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Dialect Selector & Format Switcher Row */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center bg-slate-950 p-3 rounded-xl border border-slate-800">
                {/* Dialect Picker */}
                <div className="md:col-span-6 space-y-1">
                  <label className="text-[11px] font-mono text-slate-400 font-bold flex items-center space-x-1.5">
                    <Globe className="w-3.5 h-3.5 text-teal-400" />
                    <span>Target Indigenous Dialect:</span>
                  </label>
                  <select
                    value={selectedDialect}
                    onChange={(e) => setSelectedDialect(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white font-mono focus:border-teal-500 focus:outline-none"
                  >
                    {dialectsList.map((d) => (
                      <option key={d} value={d}>
                        {d} — ({NER_DIALECT_DICTIONARY[d]?.state})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Format Mode Tabs */}
                <div className="md:col-span-6 space-y-1">
                  <label className="text-[11px] font-mono text-slate-400 font-bold flex items-center space-x-1.5">
                    <Languages className="w-3.5 h-3.5 text-cyan-400" />
                    <span>NLP SMS Encoding Mode:</span>
                  </label>
                  <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-[11px] font-mono">
                    <button
                      type="button"
                      onClick={() => handleSwitchFormat('vernacular')}
                      className={`py-1 px-1.5 rounded text-center transition-all ${
                        activeFormat === 'vernacular'
                          ? 'bg-teal-950 text-teal-300 border border-teal-600 font-bold shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Native Script
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchFormat('gsm')}
                      className={`py-1 px-1.5 rounded text-center transition-all ${
                        activeFormat === 'gsm'
                          ? 'bg-teal-950 text-teal-300 border border-teal-600 font-bold shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                      title="160 chars GSM-7 for 2G handsets"
                    >
                      GSM-7 (2G)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwitchFormat('bilingual')}
                      className={`py-1 px-1.5 rounded text-center transition-all ${
                        activeFormat === 'bilingual'
                          ? 'bg-teal-950 text-teal-300 border border-teal-600 font-bold shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Bilingual
                    </button>
                  </div>
                </div>
              </div>

              {/* Composition Workspace & Phone Preview Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Left: Text Composition & Quota (7 cols) */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-300 font-semibold flex items-center space-x-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                      <span>NLP Processed SMS Message Body:</span>
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={handleResetToNlpDefault}
                        className="text-[10px] text-slate-400 hover:text-teal-300 flex items-center space-x-1 transition-colors"
                        title="Revert modifications to NLP recommended translation"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset NLP</span>
                      </button>
                    </div>
                  </div>

                  {/* Textarea */}
                  <div className="relative">
                    <textarea
                      value={customText}
                      onChange={(e) => setCustomText(e.target.value)}
                      rows={5}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-xs text-white leading-relaxed focus:border-teal-500 focus:outline-none font-sans resize-none shadow-inner"
                      placeholder="Write or edit disaster message payload..."
                    />
                    <div className="absolute bottom-2.5 right-3 flex items-center space-x-2 text-[10px] font-mono">
                      <span
                        className={`px-2 py-0.5 rounded font-bold ${
                          charCount > segmentLimit * 2
                            ? 'bg-rose-950 text-rose-300 border border-rose-800'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {charCount} chars • {segmentCount} SMS {segmentCount > 1 ? 'parts' : 'part'}
                      </span>
                    </div>
                  </div>

                  {/* Pure Text SMS Protocol & NLP Encoding Info */}
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-1 rounded-md bg-teal-950 border border-teal-700/80 text-teal-300 font-bold flex items-center space-x-1.5">
                        <FileText className="w-3.5 h-3.5 text-teal-400" />
                        <span>Text-Only SMS Mode (Voice Excluded)</span>
                      </span>
                      <span className="text-[11px] text-slate-400 hidden sm:inline">
                        • Verified NLP Script
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400 flex items-center space-x-2">
                      <span>Standard:</span>
                      <span className="text-teal-400 font-bold">
                        {isGsm7 ? 'GSM-7 (7-bit)' : 'UCS-2 Unicode'}
                      </span>
                      <span>• Speed:</span>
                      <span className="text-emerald-400 font-bold">&lt; 3s Delivery</span>
                    </div>
                  </div>

                  {/* Evacuation Route Alert Directive Banner */}
                  <div className="p-3 bg-rose-950/30 rounded-xl border border-rose-900/60 text-xs flex items-start space-x-2.5">
                    <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-mono font-bold text-rose-300 block">
                        EVACUATION LIFELINE ENCODED:
                      </span>
                      <span className="text-slate-300 text-[11px]">
                        Mandatory corridor provided:{' '}
                        <b className="text-white font-mono">{alert.recommendedAction}</b>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Phone Live Handset Preview (5 cols) */}
                <div className="lg:col-span-5 space-y-2">
                  <span className="text-xs font-mono text-slate-400 font-bold flex items-center space-x-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Recipient Handset Live Screen:</span>
                  </span>

                  {/* Handset Frame */}
                  <div className="rounded-2xl bg-slate-950 border-2 border-slate-700 p-4 shadow-xl relative overflow-hidden font-sans space-y-3">
                    {/* Phone Header Bar */}
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pb-2 border-b border-slate-800">
                      <div className="flex items-center space-x-1 text-teal-400">
                        <Signal className="w-3 h-3" />
                        <span>BSNL 4G</span>
                      </div>
                      <span className="text-white font-bold">10:42 AM</span>
                      <div className="flex items-center space-x-1 text-slate-300">
                        <span>100%</span>
                      </div>
                    </div>

                    {/* Notification Banner on Phone */}
                    <div className="p-3 bg-slate-900 rounded-xl border border-teal-500/60 shadow-lg space-y-1.5 animate-pulse">
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="text-teal-400 font-bold flex items-center space-x-1">
                          <Radio className="w-3 h-3 text-rose-400 animate-ping" />
                          <span>PRIORITY DISASTER ALERT</span>
                        </span>
                        <span className="text-slate-500">now</span>
                      </div>
                      <div className="text-[11px] font-bold text-white">
                        SDRF / EOC Alert ({selectedDialect})
                      </div>
                      <p className="text-xs text-amber-200/95 leading-snug font-sans break-words line-clamp-6">
                        {customText || 'Message payload is empty...'}
                      </p>
                      <div className="pt-1 text-[9px] font-mono text-slate-400 flex justify-between border-t border-slate-800/80">
                        <span>Sender: NDMA-GOI</span>
                        <span>DLR Ack: Active</span>
                      </div>
                    </div>

                    <div className="text-center text-[10px] font-mono text-slate-500">
                      Auto-converts to 2G SMS if recipient phone lacks 4G/VoLTE
                    </div>
                  </div>
                </div>
              </div>

              {/* Recipient Targeting Matrix */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4 text-teal-400" />
                    <span className="text-xs font-mono font-bold text-white">
                      TARGET RECIPIENT ENDPOINTS ({activeCount} selected):
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 text-xs font-mono">
                    <button
                      type="button"
                      onClick={() => handleToggleAll(true)}
                      className="text-teal-400 hover:text-teal-300 underline"
                    >
                      Select All
                    </button>
                    <span className="text-slate-600">•</span>
                    <button
                      type="button"
                      onClick={() => handleToggleAll(false)}
                      className="text-slate-400 hover:text-white"
                    >
                      Clear All
                    </button>
                    <span className="text-slate-600">•</span>
                    <button
                      type="button"
                      onClick={() => setShowAddRecipient(!showAddRecipient)}
                      className="text-cyan-400 hover:text-cyan-300 flex items-center space-x-1"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Number</span>
                    </button>
                  </div>
                </div>

                {/* Add Custom Recipient Row */}
                {showAddRecipient && (
                  <div className="p-3 bg-slate-900 rounded-lg border border-teal-700/60 flex flex-wrap items-center gap-2 text-xs font-mono">
                    <input
                      type="text"
                      placeholder="Recipient / Headman Name"
                      value={newRecipientName}
                      onChange={(e) => setNewRecipientName(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-white flex-1 min-w-[140px] focus:outline-none focus:border-teal-500"
                    />
                    <input
                      type="text"
                      placeholder="Phone (+91 XXXXX-XXXXX)"
                      value={newRecipientPhone}
                      onChange={(e) => setNewRecipientPhone(e.target.value)}
                      className="bg-slate-950 border border-slate-700 rounded px-2.5 py-1 text-white flex-1 min-w-[140px] focus:outline-none focus:border-teal-500"
                    />
                    <button
                      onClick={handleAddCustomRecipient}
                      className="px-3 py-1 bg-teal-600 hover:bg-teal-500 text-slate-950 font-bold rounded"
                    >
                      Save
                    </button>
                  </div>
                )}

                {/* Recipient Checkboxes List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                  {recipients.map((rcp) => (
                    <div
                      key={rcp.id}
                      onClick={() => handleToggleRecipient(rcp.id)}
                      className={`p-2.5 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                        rcp.enabled
                          ? 'bg-teal-950/40 border-teal-700 text-teal-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 truncate">
                        <input
                          type="checkbox"
                          checked={rcp.enabled}
                          onChange={() => {}} // handled by parent div
                          className="w-4 h-4 rounded text-teal-600 bg-slate-950 border-slate-700 focus:ring-0 cursor-pointer"
                        />
                        <div className="truncate">
                          <div className="font-semibold text-white truncate text-[11px]">
                            {rcp.name}
                          </div>
                          <div className="text-[10px] text-slate-400 flex items-center space-x-1.5">
                            <span>{rcp.phone}</span>
                            <span>•</span>
                            <span className="text-teal-400">{rcp.role}</span>
                          </div>
                        </div>
                      </div>

                      {rcp.id.startsWith('custom-') && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveRecipient(rcp.id);
                          }}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Transmission Stepper / Status Progress */}
              {isTransmitting && (
                <div className="p-4 bg-slate-950 rounded-xl border border-teal-500/80 space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between text-teal-300 font-bold">
                    <span className="flex items-center space-x-2">
                      <Radio className="w-4 h-4 text-teal-400 animate-spin" />
                      <span>GSM Cell Broadcast Gateway In Progress...</span>
                    </span>
                    <span>Step {transmissionStep} of 4</span>
                  </div>

                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-teal-400 transition-all duration-300"
                      style={{ width: `${(transmissionStep / 4) * 100}%` }}
                    />
                  </div>

                  <div className="text-[11px] text-slate-400">
                    {transmissionStep === 1 && 'Connecting to BSNL / Airtel Regional Gateway Tower...'}
                    {transmissionStep === 2 && 'Encoding NLP Vernacular Message Buffer (GSM-7 / UCS-2)...'}
                    {transmissionStep === 3 && `Broadcasting to ${activeCount} selected field endpoints...`}
                    {transmissionStep === 4 && 'Delivery Receipts Verified (100% Delivery Rate confirmed)!'}
                  </div>
                </div>
              )}

              {/* Modal Footer Primary Actions */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-800">
                <div className="text-xs font-mono text-slate-400">
                  Transmission Gateway: <b className="text-slate-200">BSNL-NER-CELL-4G</b>
                </div>

                <div className="flex items-center space-x-3 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={isTransmitting}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs transition-colors"
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    id="transmit-nlp-sms-btn"
                    onClick={handleDispatchSms}
                    disabled={isTransmitting || activeCount === 0 || !customText.trim()}
                    className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-slate-950 font-bold font-mono text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {isTransmitting
                        ? 'Broadcasting SMS...'
                        : `Transmit NLP SMS Blast (${activeCount} Recipients)`}
                    </span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
