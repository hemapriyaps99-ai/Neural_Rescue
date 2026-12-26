import React, { useState, useEffect, useRef } from 'react';
import { VoiceAlertRecord } from '../types';
import { audioSynth } from '../utils/audioSynth';
import {
  processDisasterNLP,
  NER_DIALECT_DICTIONARY,
  getDialectProfile,
  NLPExtractedResult,
} from '../utils/nlpEngine';
import {
  PhoneCall,
  PhoneForwarded,
  PhoneOff,
  Volume2,
  VolumeX,
  Play,
  Square,
  Globe,
  Radio,
  CheckCircle2,
  Clock,
  Send,
  Sparkles,
  MapPin,
  Languages,
  Mic,
  Cpu,
  ShieldAlert,
  HelpCircle,
  FileText,
  UserCheck,
  Hash,
  Activity,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

interface VoiceDropPanelProps {
  initialLogs?: VoiceAlertRecord[];
}

export const VoiceDropPanel: React.FC<VoiceDropPanelProps> = ({ initialLogs = [] }) => {
  const [logs, setLogs] = useState<VoiceAlertRecord[]>(initialLogs);
  const [selectedLog, setSelectedLog] = useState<VoiceAlertRecord>(logs[0] || initialLogs[0]);
  const [activeTab, setActiveTab] = useState<'simulator' | 'nlp-studio' | 'dispatch-log'>('simulator');

  // Interactive Live Call State
  const [isCalling, setIsCalling] = useState(false);
  const [callPhase, setCallPhase] = useState<'idle' | 'dialing' | 'ringing' | 'connected' | 'ended'>('idle');
  const [callDuration, setCallDuration] = useState(0);
  const [spokenProgress, setSpokenProgress] = useState(0);
  const [currentSpokenWord, setCurrentSpokenWord] = useState('');
  const [activeDTMFLog, setActiveDTMFLog] = useState<string[]>([]);
  const [lastDTMFKey, setLastDTMFKey] = useState<string | null>(null);

  // Audio spectrum visualization state
  const [spectrumBars, setSpectrumBars] = useState<number[]>([15, 25, 40, 65, 80, 50, 30, 20, 10]);

  // NLP Interactive Studio State
  const [nlpInputText, setNlpInputText] = useState(
    'Warning to all villagers in Nongpoh valley! Severe rain has caused deep slope fractures. Evacuate immediately along Ridge Path 2 to District EOC Community Shelter.'
  );
  const [nlpTargetDialect, setNlpTargetDialect] = useState('Khasi');
  const [nlpAnalysis, setNlpAnalysis] = useState<NLPExtractedResult>(() =>
    processDisasterNLP(
      'Warning to all villagers in Nongpoh valley! Severe rain has caused deep slope fractures. Evacuate immediately along Ridge Path 2 to District EOC Community Shelter.',
      'Khasi'
    )
  );
  const [isProcessingNLP, setIsProcessingNLP] = useState(false);

  // Quick village dispatch form state
  const [targetPhone, setTargetPhone] = useState('+91 98620-41092');
  const [recipientTitle, setRecipientTitle] = useState('Rangbah Shnong (Village Headman)');
  const [filterLang, setFilterLang] = useState<string>('all');

  const stopCallRef = useRef<(() => void) | null>(null);
  const timerRef = useRef<number | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const allSupportedDialects = Object.keys(NER_DIALECT_DICTIONARY);

  // Sync selectedLog if logs update
  useEffect(() => {
    if (!selectedLog && logs.length > 0) {
      setSelectedLog(logs[0]);
    }
  }, [logs, selectedLog]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      audioSynth.stopAll();
      if (timerRef.current) clearInterval(timerRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  // Animate spectrum bars when connected and speaking
  useEffect(() => {
    if (callPhase === 'connected') {
      const interval = setInterval(() => {
        setSpectrumBars(
          Array.from({ length: 12 }, () => Math.floor(Math.random() * 75) + 15)
        );
      }, 90);
      return () => clearInterval(interval);
    } else {
      setSpectrumBars([10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]);
    }
  }, [callPhase]);

  // Run NLP Analysis
  const handleRunNLP = () => {
    setIsProcessingNLP(true);
    setTimeout(() => {
      const res = processDisasterNLP(nlpInputText, nlpTargetDialect);
      setNlpAnalysis(res);
      setIsProcessingNLP(false);
    }, 450);
  };

  // Trigger Live Phone Call Simulation
  const handleStartLiveCall = async (recordToCall?: VoiceAlertRecord) => {
    const target = recordToCall || selectedLog;
    if (!target) return;

    // Reset previous
    handleEndCall();

    setIsCalling(true);
    setCallPhase('dialing');
    setCallDuration(0);
    setSpokenProgress(0);
    setCurrentSpokenWord('');
    setActiveDTMFLog([]);

    // 1. Dial tone sound
    audioSynth.playDTMF('5', 180);

    // 2. Ringing phase (1.8s)
    setTimeout(async () => {
      setCallPhase('ringing');
      await audioSynth.playRingTone(2.0);

      // 3. Connect phase
      audioSynth.playConnectTone();
      setCallPhase('connected');

      // Start call duration timer
      timerRef.current = window.setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);

      // 4. Start speech synthesis audio + visualizer
      const profile = getDialectProfile(target.detectedLanguage);
      const speechSnippet =
        target.nativeScriptText ||
        target.audioSampleSnippet ||
        profile?.sampleNativeScript ||
        target.evacuationRouteGiven;
      const phoneticSnippet =
        target.phoneticGuide ||
        profile?.phonetic ||
        target.audioSampleSnippet ||
        target.nativeScriptText ||
        target.evacuationRouteGiven;

      stopCallRef.current = audioSynth.speakAlert({
        text: speechSnippet,
        phoneticText: phoneticSnippet,
        dialect: target.detectedLanguage,
        forcePhonetic: true, // Guarantees speaking authentic dialect phonetics rather than English translation
        onProgress: (progressPercent, word) => {
          setSpokenProgress(progressPercent);
          setCurrentSpokenWord(word);
        },
        onEnd: () => {
          // Call finishes speaking
          setTimeout(() => {
            handleEndCall();
          }, 2000);
        },
      });
    }, 800);
  };

  const handleEndCall = () => {
    if (stopCallRef.current) {
      stopCallRef.current();
      stopCallRef.current = null;
    }
    audioSynth.stopAll();
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setCallPhase('idle');
    setIsCalling(false);
    setSpokenProgress(0);
    setCurrentSpokenWord('');
  };

  // DTMF keypad press simulation during call
  const handlePressDTMF = (key: string) => {
    audioSynth.playDTMF(key, 200);
    setLastDTMFKey(key);
    setTimeout(() => setLastDTMFKey(null), 300);

    let actionNotice = `Pressed [${key}]`;
    if (key === '1') {
      actionNotice = 'DTMF [1] Received: Evacuation Confirmed Uphill';
    } else if (key === '2') {
      actionNotice = 'DTMF [2] Received: Requesting SDRF / NDRF Evac Boat';
    } else if (key === '3') {
      actionNotice = 'DTMF [3] Received: Replaying Advisory in English';
      // Re-trigger in English
      if (selectedLog) {
        audioSynth.speakAlert({
          text: selectedLog.englishTranslation || selectedLog.evacuationRouteGiven,
          dialect: 'English',
          onProgress: (prog, w) => {
            setSpokenProgress(prog);
            setCurrentSpokenWord(w);
          },
        });
      }
    }
    setActiveDTMFLog((prev) => [actionNotice, ...prev.slice(0, 4)]);
  };

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Dispatch from NLP Studio into Logs
  const handleDispatchNLPAdvisory = () => {
    const newRecord: VoiceAlertRecord = {
      id: `voice-${Date.now()}`,
      villageName: nlpAnalysis.entities.targetLocation,
      district: nlpAnalysis.entities.district,
      region: 'Meghalaya',
      detectedLanguage: nlpAnalysis.detectedLanguage,
      populationReach: 2150,
      callStatus: 'Completed (Delivered)',
      evacuationRouteGiven: nlpAnalysis.entities.safeRoute,
      timestamp: 'Just now',
      audioSampleSnippet: nlpAnalysis.nativeScriptText,
      durationSec: 36,
      nativeScriptText: nlpAnalysis.nativeScriptText,
      englishTranslation: nlpAnalysis.englishTranslation,
      recipientContact: targetPhone,
      recipientRole: recipientTitle,
      nlpConfidence: nlpAnalysis.confidenceScore,
      nlpEntities: {
        hazard: nlpAnalysis.entities.hazardType,
        location: nlpAnalysis.entities.targetLocation,
        safeRoute: nlpAnalysis.entities.safeRoute,
        urgencyLevel: nlpAnalysis.entities.urgencyLevel,
      },
    };

    setLogs((prev) => [newRecord, ...prev]);
    setSelectedLog(newRecord);
    setActiveTab('simulator');
    handleStartLiveCall(newRecord);
  };

  const filteredLogs = logs.filter((item) => {
    if (filterLang === 'all') return true;
    return item.detectedLanguage.toLowerCase().includes(filterLang.toLowerCase());
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="p-2 rounded-lg bg-teal-950 text-teal-400 border border-teal-800 shadow-sm">
              <PhoneCall className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold font-display text-white tracking-wide">
              AI Innovative Voice Call with NLP (Northeast Regional Dialects)
            </h2>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-teal-950 text-teal-300 border border-teal-700 font-semibold flex items-center gap-1">
              <Cpu className="w-3 h-3 text-teal-400" />
              NLP Engine v3.1 • Neural IVR
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-3xl">
            Autonomous Natural Language Processing (NLP) pipeline parsing landslide threat alerts, extracting geographic entities, translating into 18 indigenous Northeast dialects, and executing interactive automated voice calls with DTMF verification.
          </p>
        </div>

        {/* Tab Navigation Controls */}
        <div className="flex items-center rounded-lg bg-slate-950 p-1 border border-slate-800 text-xs font-mono">
          <button
            onClick={() => setActiveTab('simulator')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md transition-all ${
              activeTab === 'simulator'
                ? 'bg-teal-950 text-teal-300 border border-teal-700 shadow font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-teal-400" />
            <span>Live Call Simulator</span>
          </button>
          <button
            onClick={() => setActiveTab('nlp-studio')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md transition-all ${
              activeTab === 'nlp-studio'
                ? 'bg-teal-950 text-teal-300 border border-teal-700 shadow font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>NLP Dialect Studio</span>
          </button>
          <button
            onClick={() => setActiveTab('dispatch-log')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md transition-all ${
              activeTab === 'dispatch-log'
                ? 'bg-teal-950 text-teal-300 border border-teal-700 shadow font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-amber-400" />
            <span>Dispatch Log ({logs.length})</span>
          </button>
        </div>
      </div>

      {/* Language Dialects Coverage Ribbon */}
      <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2 text-slate-300 font-mono">
          <Globe className="w-4 h-4 text-teal-400 shrink-0" />
          <span className="font-semibold text-white">18 Indigenous Northeast Dialects Loaded:</span>
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          {allSupportedDialects.map((lang) => (
            <button
              key={lang}
              onClick={() => {
                setNlpTargetDialect(lang);
                const found = logs.find((l) => l.detectedLanguage.includes(lang));
                if (found) setSelectedLog(found);
              }}
              className={`text-[11px] font-mono px-2 py-0.5 rounded transition-all ${
                selectedLog?.detectedLanguage.includes(lang) || nlpTargetDialect === lang
                  ? 'bg-teal-950 text-teal-300 border border-teal-500 font-bold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: LIVE CALL SIMULATOR */}
      {activeTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Interactive Phone Screen (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border-2 border-teal-700/60 p-5 shadow-2xl relative overflow-hidden">
              {/* Phone Notch & Top Status */}
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pb-3 border-b border-slate-800">
                <span className="flex items-center space-x-1.5 text-teal-400 font-semibold">
                  <Radio className="w-3.5 h-3.5 animate-pulse text-teal-400" />
                  <span>CELL TOWER: NONGPOH-SEC4</span>
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  VoLTE / 4G GSM
                </span>
                <span className="font-bold text-white">100%</span>
              </div>

              {/* Calling Recipient Avatar & Identity */}
              <div className="text-center py-4 space-y-2">
                <div className="relative inline-block">
                  <div
                    className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center border-2 transition-all duration-300 ${
                      callPhase === 'connected'
                        ? 'bg-teal-950 border-teal-400 shadow-[0_0_20px_rgba(20,184,166,0.5)]'
                        : callPhase === 'ringing'
                        ? 'bg-amber-950 border-amber-400 animate-bounce'
                        : 'bg-slate-800 border-slate-700'
                    }`}
                  >
                    <UserCheck className="w-8 h-8 text-teal-300" />
                  </div>
                  {callPhase === 'connected' && (
                    <span className="absolute bottom-0 right-0 w-4 h-4 bg-emerald-500 rounded-full border-2 border-slate-900 animate-pulse" />
                  )}
                </div>

                <div>
                  <h3 className="text-base font-bold text-white font-display">
                    {selectedLog?.recipientRole || 'Rangbah Shnong (Village Head)'}
                  </h3>
                  <div className="text-xs font-mono text-teal-400">
                    {selectedLog?.recipientContact || '+91 98620-41092'}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {selectedLog?.villageName}, {selectedLog?.district}
                  </div>
                </div>

                {/* Call Status Phase Badge */}
                <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-mono font-semibold">
                  {callPhase === 'idle' && (
                    <span className="text-slate-400 bg-slate-800/80 px-2.5 py-0.5 rounded-full">
                      Ready to Initiate Voice Call
                    </span>
                  )}
                  {callPhase === 'dialing' && (
                    <span className="text-cyan-300 bg-cyan-950/80 border border-cyan-700 px-2.5 py-0.5 rounded-full animate-pulse">
                      Dialing GSM Subscriber...
                    </span>
                  )}
                  {callPhase === 'ringing' && (
                    <span className="text-amber-300 bg-amber-950/80 border border-amber-700 px-2.5 py-0.5 rounded-full animate-bounce">
                      Ringing Telephone... (Playing 440+480Hz)
                    </span>
                  )}
                  {callPhase === 'connected' && (
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      <span className="text-emerald-300 bg-emerald-950/90 border border-emerald-600 px-2.5 py-0.5 rounded-full flex items-center space-x-1.5 shadow">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                        <span>Connected • {formatTime(callDuration)}</span>
                      </span>
                      <span className="text-pink-300 bg-pink-950/80 border border-pink-700/80 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                        AI Women Voice
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Dynamic Audio Waveform Oscilloscope */}
              <div className="bg-slate-950 rounded-xl p-3 border border-slate-800 my-2">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1.5">
                  <span className="flex items-center space-x-1">
                    <Activity className="w-3 h-3 text-teal-400" />
                    <span>Real-Time Voice Spectrum (Web Audio Formant)</span>
                  </span>
                  <span className="text-teal-400">
                    {callPhase === 'connected' ? '800 Hz Bandpass Active' : 'Muted'}
                  </span>
                </div>
                <div className="h-10 flex items-end justify-between gap-1 px-1">
                  {spectrumBars.map((height, idx) => (
                    <div
                      key={idx}
                      className="flex-1 bg-gradient-to-t from-teal-600 to-cyan-400 rounded-t transition-all duration-75"
                      style={{
                        height: `${callPhase === 'connected' ? height : 4}%`,
                        opacity: callPhase === 'connected' ? 0.9 : 0.25,
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Live Spoken Word Karaoke & Transcript Highlight */}
              {callPhase === 'connected' && (
                <div className="p-3 bg-teal-950/50 rounded-xl border border-teal-800 text-xs space-y-1.5 animate-fadeIn">
                  <div className="flex items-center justify-between text-[10px] font-mono text-teal-300">
                    <span>LIVE VOICE RECOGNITION / TTS STREAM:</span>
                    <span>{Math.round(spokenProgress)}%</span>
                  </div>
                  <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-teal-400 to-cyan-300 h-full transition-all duration-150"
                      style={{ width: `${spokenProgress}%` }}
                    />
                  </div>
                  <p className="text-xs text-amber-200 font-sans italic leading-relaxed pt-1">
                    "{selectedLog?.audioSampleSnippet}"
                  </p>
                  {currentSpokenWord && (
                    <div className="text-[11px] font-mono text-cyan-300">
                      Spoken Token: <b className="text-white underline">{currentSpokenWord}</b>
                    </div>
                  )}
                </div>
              )}

              {/* Interactive DTMF Telephony Keypad */}
              <div className="pt-2">
                <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between mb-1.5">
                  <span>INTERACTIVE DTMF KEYPAD (PRESS TO TEST):</span>
                  <span className="text-teal-400">IVR Command Matrix</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center font-mono">
                  {[
                    { key: '1', label: 'Confirm Evac', sub: 'Acknowledge' },
                    { key: '2', label: 'Rescue Req', sub: 'SDRF / Boat' },
                    { key: '3', label: 'Replay Eng', sub: 'Translate' },
                    { key: '4', label: 'Ward 4', sub: '' },
                    { key: '5', label: 'Shelter', sub: '' },
                    { key: '6', label: 'Medical', sub: '' },
                  ].map((btn) => (
                    <button
                      key={btn.key}
                      onClick={() => handlePressDTMF(btn.key)}
                      className={`p-2 rounded-lg border text-xs transition-all ${
                        lastDTMFKey === btn.key
                          ? 'bg-teal-500 text-slate-950 border-white scale-95 shadow'
                          : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-200'
                      }`}
                    >
                      <div className="font-bold text-sm text-white">{btn.key}</div>
                      <div className="text-[9px] text-teal-400 truncate">{btn.label}</div>
                    </button>
                  ))}
                </div>

                {/* DTMF Action Log Banner */}
                {activeDTMFLog.length > 0 && (
                  <div className="mt-2 p-2 bg-slate-950 rounded border border-slate-800 text-[10px] font-mono text-emerald-300">
                    {activeDTMFLog[0]}
                  </div>
                )}
              </div>

              {/* Call Action Primary Buttons */}
              <div className="pt-4 flex flex-col sm:flex-row items-center gap-2.5">
                {callPhase === 'idle' ? (
                  <>
                    <button
                      id="initiate-voice-call-btn"
                      onClick={() => handleStartLiveCall(selectedLog)}
                      className="flex-1 w-full py-3 bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-slate-950 font-bold font-mono text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all transform active:scale-95"
                    >
                      <PhoneCall className="w-4 h-4 fill-current" />
                      <span>Initiate AI Voice Call</span>
                    </button>
                    <button
                      id="instant-voice-preview-btn"
                      onClick={() => {
                        if (!selectedLog) return;
                        const profile = getDialectProfile(selectedLog.detectedLanguage);
                        const text =
                          selectedLog.nativeScriptText ||
                          selectedLog.audioSampleSnippet ||
                          profile?.sampleNativeScript ||
                          selectedLog.evacuationRouteGiven;
                        const phonetic =
                          selectedLog.phoneticGuide ||
                          profile?.phonetic ||
                          selectedLog.audioSampleSnippet ||
                          text;
                        audioSynth.speakAlert({
                          text,
                          phoneticText: phonetic,
                          dialect: selectedLog.detectedLanguage,
                          forcePhonetic: true,
                          onProgress: (p, word) => {
                            setSpokenProgress(p);
                            setCurrentSpokenWord(word);
                          },
                        });
                      }}
                      className="py-3 px-3 bg-slate-800 hover:bg-slate-700 border border-teal-500/50 text-teal-300 font-bold font-mono text-xs rounded-xl shadow-lg flex items-center justify-center space-x-1.5 transition-all whitespace-nowrap"
                      title="Instant audio playback with female AI voice for Nagamese, Kokborok, Assamese, Manipuri, Nepali, Garo, etc."
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>Instant Voice Preview</span>
                    </button>
                  </>
                ) : (
                  <button
                    id="hangup-voice-call-btn"
                    onClick={handleEndCall}
                    className="w-full py-3 bg-gradient-to-r from-rose-700 to-red-600 hover:from-rose-600 hover:to-red-500 text-white font-bold font-mono text-sm rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all"
                  >
                    <PhoneOff className="w-4 h-4" />
                    <span>Hang Up Call ({formatTime(callDuration)})</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Dialect NLP Decomposition & Audio Script (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Village Selector Quick Card */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono uppercase text-teal-400 block font-bold">
                    ACTIVE CALL TARGET CORRIDOR:
                  </span>
                  <h3 className="text-lg font-bold text-white font-display">
                    {selectedLog?.villageName}
                  </h3>
                  <div className="text-xs text-slate-400">
                    District: <b className="text-slate-200">{selectedLog?.district}</b> ({selectedLog?.region}) • Reach: <b className="text-teal-300">{selectedLog?.populationReach.toLocaleString()} residents</b>
                  </div>
                </div>

                <div className="text-right">
                  <span className="px-3 py-1 rounded-full bg-teal-950 text-teal-300 border border-teal-600 font-mono text-xs font-bold block w-fit ml-auto">
                    {selectedLog?.detectedLanguage}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mono mt-1 block">
                    NLP Match Confidence: {selectedLog?.nlpConfidence || 98.4}%
                  </span>
                </div>
              </div>

              {/* Multi-Script Display Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {/* Native Dialect Script */}
                <div className="p-3 bg-slate-900 rounded-lg border border-teal-800/80 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase text-teal-300 font-bold flex items-center gap-1">
                      <Languages className="w-3 h-3 text-teal-400" />
                      Indigenous Native Script ({selectedLog?.detectedLanguage}):
                    </span>
                    <button
                      onClick={() => handleStartLiveCall(selectedLog)}
                      className="text-[10px] font-mono text-teal-400 hover:text-white flex items-center gap-1"
                    >
                      <Volume2 className="w-3 h-3" />
                      <span>Hear Dialect</span>
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-amber-200/95 leading-relaxed">
                    "{selectedLog?.nativeScriptText || selectedLog?.audioSampleSnippet}"
                  </p>
                </div>

                {/* English Translation */}
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                  <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">
                    Verified English Translation (NDMA Standard):
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    "{selectedLog?.englishTranslation || selectedLog?.evacuationRouteGiven}"
                  </p>
                </div>
              </div>

              {/* Extracted NLP Critical Disaster Entities */}
              <div className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono text-slate-400 uppercase font-bold flex items-center gap-1">
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                  NLP Named Entity Recognition (NER) Tokens:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <span className="text-[9px] text-slate-500 block">HAZARD TRIGGER</span>
                    <span className="text-rose-400 font-bold truncate block">
                      {selectedLog?.nlpEntities?.hazard || 'Acute Slope Failure'}
                    </span>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <span className="text-[9px] text-slate-500 block">TARGET ZONE</span>
                    <span className="text-cyan-300 font-bold truncate block">
                      {selectedLog?.villageName}
                    </span>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <span className="text-[9px] text-slate-500 block">SAFE ROUTE</span>
                    <span className="text-emerald-400 font-bold truncate block">
                      {selectedLog?.nlpEntities?.safeRoute || selectedLog?.evacuationRouteGiven}
                    </span>
                  </div>
                  <div className="p-2 rounded bg-slate-950 border border-slate-800">
                    <span className="text-[9px] text-slate-500 block">URGENCY CODE</span>
                    <span className="text-amber-300 font-bold truncate block">
                      {selectedLog?.nlpEntities?.urgencyLevel || 'CRITICAL (Level 4)'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Evacuation Route Directive Box */}
              <div className="p-3 bg-rose-950/40 rounded-lg border border-rose-900/60 text-xs flex items-start space-x-2">
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-mono font-bold text-rose-300 block">
                    MANDATED EVACUATION LIFELINE:
                  </span>
                  <span className="text-slate-200 text-xs">
                    {selectedLog?.evacuationRouteGiven}
                  </span>
                </div>
              </div>

              {/* Fast switch village chips */}
              <div className="pt-2">
                <span className="text-[10px] font-mono text-slate-400 block mb-1.5">
                  SELECT RECIPIENT VILLAGE FROM RECENT DISPATCHES:
                </span>
                <div className="flex flex-wrap gap-2">
                  {logs.slice(0, 6).map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setSelectedLog(item);
                        handleEndCall();
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all text-left border ${
                        selectedLog?.id === item.id
                          ? 'bg-teal-950 text-teal-300 border-teal-500 font-bold shadow'
                          : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-800'
                      }`}
                    >
                      <div className="truncate font-semibold">{item.villageName}</div>
                      <div className="text-[10px] text-slate-400 truncate">{item.detectedLanguage}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: AI NLP TRANSLATION & ENTITY EXTRACTION STUDIO */}
      {activeTab === 'nlp-studio' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Input & Dialect Selection */}
          <div className="p-5 bg-slate-950 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-center space-x-2 text-white font-display font-bold">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>AI NLP Advisory Composer & Multi-Dialect Translator</span>
            </div>
            <p className="text-xs text-slate-400">
              Input any emergency advisory in English or local dialect. The NLP pipeline performs Named Entity Recognition (NER), assigns danger vectors, and synthesizes accurate regional dialect grammar.
            </p>

            <div className="space-y-1.5 text-xs font-mono">
              <label className="text-slate-300 font-semibold">Emergency Advisory Prompt (English or Vernacular):</label>
              <textarea
                value={nlpInputText}
                onChange={(e) => setNlpInputText(e.target.value)}
                rows={4}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-white text-xs leading-relaxed focus:border-teal-500 focus:outline-none font-sans"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="space-y-1">
                <label className="text-slate-400">Target Indigenous Dialect:</label>
                <select
                  value={nlpTargetDialect}
                  onChange={(e) => setNlpTargetDialect(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-2 text-white focus:border-teal-500 focus:outline-none"
                >
                  {allSupportedDialects.map((d) => (
                    <option key={d} value={d}>
                      {d} ({NER_DIALECT_DICTIONARY[d]?.state})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-slate-400">Target Headman Phone:</label>
                <input
                  type="text"
                  value={targetPhone}
                  onChange={(e) => setTargetPhone(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2.5 py-2 text-white focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleRunNLP}
                disabled={isProcessingNLP}
                className="flex-1 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold font-mono text-xs rounded-lg transition-all shadow flex items-center justify-center space-x-1.5 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isProcessingNLP ? 'Processing NLP Pipeline...' : 'Run NLP Entity & Dialect Extraction'}</span>
              </button>

              <button
                onClick={() => {
                  setNlpInputText(
                    'Warning to all villagers in Nongpoh valley! Severe rain has caused deep slope fractures. Evacuate immediately along Ridge Path 2 to District EOC Community Shelter.'
                  );
                  handleRunNLP();
                }}
                className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-lg text-xs font-mono"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right: Real-time NLP Processing Results */}
          <div className="p-5 bg-slate-950 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-teal-400 font-mono text-xs font-bold">
                <Cpu className="w-4 h-4" />
                <span>NLP INFERENCE OUTPUT & PHONETIC SYNTHESIS</span>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700">
                Confidence: {nlpAnalysis.confidenceScore}%
              </span>
            </div>

            {/* Generated Dialect Script Box */}
            <div className="p-3 bg-slate-900 rounded-lg border border-teal-700/80 space-y-2">
              <div className="text-[10px] font-mono text-teal-400 uppercase font-bold flex items-center justify-between">
                <span>Synthesized Indigenous Script ({nlpAnalysis.detectedLanguage}):</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Voice Ready
                </span>
              </div>
              <p className="text-sm font-bold text-amber-200 leading-relaxed font-sans">
                "{nlpAnalysis.nativeScriptText}"
              </p>
              <div className="text-[10px] font-mono text-slate-400 pt-1 border-t border-slate-800">
                Phonetic Guide: <span className="text-slate-200">{nlpAnalysis.phoneticGuide}</span>
              </div>

              {/* Instant Audio Synthesis Trigger Buttons */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  onClick={() => {
                    audioSynth.speakAlert({
                      text: nlpAnalysis.nativeScriptText,
                      phoneticText: nlpAnalysis.phoneticGuide,
                      dialect: nlpAnalysis.detectedLanguage,
                    });
                  }}
                  className="px-2.5 py-1.5 rounded bg-teal-950 hover:bg-teal-900 border border-teal-600 text-teal-300 font-mono text-[11px] font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <Volume2 className="w-3.5 h-3.5 text-teal-400" />
                  <span>Speak Dialect ({nlpAnalysis.detectedLanguage})</span>
                </button>
                <button
                  onClick={() => {
                    audioSynth.speakAlert({
                      text: nlpAnalysis.phoneticGuide,
                      phoneticText: nlpAnalysis.phoneticGuide,
                      dialect: 'en-IN',
                      forcePhonetic: true,
                    });
                  }}
                  className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-mono text-[11px] flex items-center gap-1.5 transition-colors"
                >
                  <Languages className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Speak Phonetic Transliteration</span>
                </button>
              </div>
            </div>

            {/* Extracted Entities Grid */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-slate-400 uppercase font-bold block">
                NLP Extracted Disaster Entities:
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[9px] text-slate-500 block">INTENT CLASSIFICATION</span>
                  <span className="text-teal-300 font-bold">{nlpAnalysis.intent}</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[9px] text-slate-500 block">HAZARD PHENOMENON</span>
                  <span className="text-rose-400 font-bold">{nlpAnalysis.entities.hazardType}</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[9px] text-slate-500 block">TARGET COMMUNITY</span>
                  <span className="text-white font-bold">{nlpAnalysis.entities.targetLocation}</span>
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  <span className="text-[9px] text-slate-500 block">DESIGNATED SAFE ROUTE</span>
                  <span className="text-emerald-300 font-bold">{nlpAnalysis.entities.safeRoute}</span>
                </div>
              </div>
            </div>

            {/* Dispatch Action */}
            <div className="pt-2">
              <button
                onClick={handleDispatchNLPAdvisory}
                className="w-full py-3 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-slate-950 font-bold font-mono text-xs rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Deploy & Initiate Live Call with this NLP Message</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DISPATCH LOG TABLE */}
      {activeTab === 'dispatch-log' && (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-bold font-mono text-white flex items-center space-x-2">
              <span>OUTBOUND VOICE ALERT ARCHIVE & RECIPIENTS</span>
              <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-normal">
                {filteredLogs.length} Records
              </span>
            </h3>

            {/* Language filter */}
            <div className="flex items-center space-x-2 text-xs font-mono">
              <span className="text-slate-400">Filter Dialect:</span>
              <select
                value={filterLang}
                onChange={(e) => setFilterLang(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-slate-200 text-xs focus:border-teal-500 focus:outline-none"
              >
                <option value="all">All Languages</option>
                {allSupportedDialects.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 shadow-inner">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 font-mono text-slate-400 text-[11px]">
                  <th className="py-2.5 px-3">Village / Recipient</th>
                  <th className="py-2.5 px-3">Detected Dialect</th>
                  <th className="py-2.5 px-3">NLP Confidence</th>
                  <th className="py-2.5 px-3">Call Status</th>
                  <th className="py-2.5 px-3">Evacuation Directive</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {filteredLogs.map((log) => {
                  const isSelected = selectedLog?.id === log.id;
                  return (
                    <tr
                      key={log.id}
                      onClick={() => setSelectedLog(log)}
                      className={`hover:bg-slate-900/60 transition-colors cursor-pointer ${
                        isSelected ? 'bg-teal-950/40 border-l-2 border-teal-500' : ''
                      }`}
                    >
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-white">{log.villageName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {log.recipientRole || log.district} • {log.recipientContact || '+91 98620-XXXXX'}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 font-mono">
                        <span className="px-2 py-0.5 rounded bg-slate-900 text-teal-300 border border-slate-700 text-[11px]">
                          {log.detectedLanguage}
                        </span>
                      </td>

                      <td className="py-2.5 px-3 font-mono text-emerald-400">
                        {log.nlpConfidence || 98.2}%
                      </td>

                      <td className="py-2.5 px-3 font-mono">
                        <span
                          className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-medium ${
                            log.callStatus.includes('Completed')
                              ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
                              : log.callStatus.includes('In Progress')
                              ? 'bg-amber-950/80 text-amber-300 border border-amber-800 animate-pulse'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>{log.callStatus}</span>
                        </span>
                      </td>

                      <td className="py-2.5 px-3 text-slate-300 text-[11px] max-w-xs truncate">
                        {log.evacuationRouteGiven}
                      </td>

                      <td className="py-2.5 px-3 text-right space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedLog(log);
                            setActiveTab('simulator');
                            handleStartLiveCall(log);
                          }}
                          className="px-2.5 py-1 rounded bg-teal-600 hover:bg-teal-500 text-slate-950 font-mono text-[10px] font-bold inline-flex items-center space-x-1 shadow"
                        >
                          <PhoneCall className="w-3 h-3" />
                          <span>Call</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
