import React, { useState, useEffect, useRef } from 'react';
import { GANVisibilityTile } from '../types';
import { MOCK_GAN_TILES } from '../data/mockData';
import { audioSynth } from '../utils/audioSynth';
import {
  Layers,
  Sparkles,
  Eye,
  Activity,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Cpu,
  Satellite,
  Play,
  Pause,
  Maximize2,
  Download,
  Compass,
  MapPin,
  ChevronRight,
  ShieldAlert,
  Info,
} from 'lucide-react';

interface GANComparisonViewProps {
  tiles?: GANVisibilityTile[];
  passes?: GANVisibilityTile[];
}

export const GANComparisonView: React.FC<GANComparisonViewProps> = ({
  tiles,
  passes,
}) => {
  const activeTiles = tiles || passes || MOCK_GAN_TILES;
  const [selectedTileIndex, setSelectedTileIndex] = useState(0);
  const [sliderPos, setSliderPos] = useState(52); // percentage 0 - 100
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeMode, setActiveMode] = useState<'slider' | 'split' | 'sar-raw'>('slider');
  const [isAutoScanning, setIsAutoScanning] = useState(false);
  const [scanDirection, setScanDirection] = useState<'right' | 'left'>('right');
  const [showAnomaliesOnly, setShowAnomaliesOnly] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const scanIntervalRef = useRef<number | null>(null);

  const tile = activeTiles[selectedTileIndex] || activeTiles[0] || MOCK_GAN_TILES[0];

  // Auto-Scan Loop (sweeps slider back and forth like a radar pass)
  useEffect(() => {
    if (isAutoScanning && activeMode === 'slider') {
      scanIntervalRef.current = window.setInterval(() => {
        setSliderPos((prev) => {
          if (prev >= 92) {
            setScanDirection('left');
            return 91;
          }
          if (prev <= 8) {
            setScanDirection('right');
            return 9;
          }
          return scanDirection === 'right' ? prev + 1.2 : prev - 1.2;
        });
      }, 35);
    } else {
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
    }
    return () => {
      if (scanIntervalRef.current) clearInterval(scanIntervalRef.current);
    };
  }, [isAutoScanning, scanDirection, activeMode]);

  // Pointer drag event handlers for ultra-smooth slider dragging
  const handlePointerDown = (e: React.PointerEvent) => {
    if (activeMode !== 'slider') return;
    setIsAutoScanning(false);
    setIsDragging(true);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    updateSliderFromPointer(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    updateSliderFromPointer(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging) {
      setIsDragging(false);
      (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    }
  };

  const updateSliderFromPointer = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const offsetX = clientX - rect.left;
    const pct = Math.max(0, Math.min(100, (offsetX / rect.width) * 100));
    setSliderPos(pct);
  };

  // Trigger Satellite SAR Pass Simulation
  const handleSimulatePass = () => {
    setIsProcessing(true);
    audioSynth.playDTMF('9', 150);
    setTimeout(() => {
      setIsProcessing(false);
      setSliderPos(75); // reveal clear ground on synthesis
    }, 1400);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-6 shadow-2xl space-y-6">
      {/* Module Title & Badging */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="p-2 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold font-display text-white tracking-wide">
              All-Weather Ground Visibility (GAN-Enhanced SAR)
            </h2>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-700 font-semibold flex items-center gap-1">
              <Satellite className="w-3 h-3 text-cyan-400" />
              ISRO RISAT-1A + NISAR Generative Synthesis
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-3xl">
            Penetrating dense monsoonal cloud decks (&gt;90% obscuration) across the Himalayas. Fuses active microwave SAR polarimetric backscatter (C-band &amp; L-band) with conditional Generative Adversarial Networks (Pix2PixHD) to reveal active landslides invisible to optical satellites.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            id="gan-refresh-pass-btn"
            onClick={handleSimulatePass}
            disabled={isProcessing}
            className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-mono font-bold rounded-lg bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-slate-950 shadow transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin text-slate-950' : ''}`} />
            <span>{isProcessing ? 'Synthesizing SAR Tile...' : 'Trigger Orbital SAR Pass'}</span>
          </button>
        </div>
      </div>

      {/* Target Corridor Tabs & Viewing Modes */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Corridor selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-slate-400 font-semibold">Disaster Pass Corridor:</span>
          <div className="flex flex-wrap rounded-lg bg-slate-950 p-1 border border-slate-800 gap-1">
            {activeTiles.map((t, idx) => (
              <button
                key={t.id}
                onClick={() => {
                  setSelectedTileIndex(idx);
                  setIsAutoScanning(false);
                }}
                className={`px-3 py-1.5 text-xs font-mono rounded-md transition-all ${
                  selectedTileIndex === idx
                    ? 'bg-cyan-950 text-cyan-300 border border-cyan-700 shadow font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>{t.zoneName}</span>
                <span className="ml-1 text-[10px] text-slate-500">({t.region})</span>
              </button>
            ))}
          </div>
        </div>

        {/* Display Mode Selector */}
        <div className="flex items-center space-x-2 text-xs font-mono">
          <span className="text-slate-400">View Mode:</span>
          <div className="flex rounded-lg bg-slate-950 p-1 border border-slate-800">
            <button
              onClick={() => setActiveMode('slider')}
              className={`px-3 py-1.5 rounded-md transition-all ${
                activeMode === 'slider'
                  ? 'bg-cyan-950 text-cyan-200 border border-cyan-600 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Interactive Slider
            </button>
            <button
              onClick={() => setActiveMode('split')}
              className={`px-3 py-1.5 rounded-md transition-all ${
                activeMode === 'split'
                  ? 'bg-cyan-950 text-cyan-200 border border-cyan-600 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Side-by-Side
            </button>
            <button
              onClick={() => setActiveMode('sar-raw')}
              className={`px-3 py-1.5 rounded-md transition-all ${
                activeMode === 'sar-raw'
                  ? 'bg-cyan-950 text-cyan-200 border border-cyan-600 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              SAR Backscatter Radar
            </button>
          </div>
        </div>
      </div>

      {/* Corridor Quick Metadata Bar */}
      <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center space-x-3 text-slate-300">
          <span className="flex items-center space-x-1 text-cyan-400 font-bold">
            <Satellite className="w-3.5 h-3.5" />
            <span>{tile.acquisitionTime}</span>
          </span>
          <span className="text-slate-600">•</span>
          <span>Sensor: <b className="text-white">{tile.sarFrequency}</b></span>
          <span className="text-slate-600">•</span>
          <span>Optical Cloud Occlusion: <b className="text-rose-400">{tile.opticalCloudCoveragePercent}%</b></span>
        </div>

        <div className="flex items-center space-x-3">
          <span className="px-2.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-700 font-bold">
            GAN Confidence: {tile.ganReconstructionConfidence}%
          </span>
          <button
            onClick={() => setShowAnomaliesOnly(!showAnomaliesOnly)}
            className={`px-2.5 py-0.5 rounded text-[11px] border transition-all ${
              showAnomaliesOnly
                ? 'bg-rose-950 text-rose-300 border-rose-700 font-semibold'
                : 'bg-slate-900 text-slate-400 border-slate-800'
            }`}
          >
            {showAnomaliesOnly ? 'Anomalies Highlighted' : 'Show All Features'}
          </button>
        </div>
      </div>

      {/* MODE 1: INTERACTIVE DRAG SLIDER VIEWPORT */}
      {activeMode === 'slider' && (
        <div className="space-y-3">
          {/* Main Visual Comparison Frame with Pointer Dragging */}
          <div
            ref={containerRef}
            id="gan-comparison-viewport"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="relative w-full h-[440px] rounded-2xl overflow-hidden border-2 border-slate-700 select-none shadow-2xl bg-slate-950 cursor-ew-resize touch-none"
          >
            {/* UNDER LAYER: AI-GENERATED CLEAR TERRAIN MAP (SAR-PENETRATED) */}
            <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-950 flex flex-col justify-between p-5 overflow-hidden">
              {/* Topographic Contour Texture & Grid */}
              <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#14b8a6_1px,transparent_1px)] [background-size:16px_16px]" />

              {/* Realistic Topographic Contour Lines SVG */}
              <svg className="absolute inset-0 w-full h-full opacity-40" xmlns="http://www.w3.org/2000/svg">
                {/* Elevation contours */}
                <path d="M 0,80 Q 200,40 400,90 T 800,70 T 1200,110 L 1200,440 L 0,440 Z" fill="#042f2e" />
                <path d="M 0,160 Q 250,110 500,180 T 900,150 L 1200,200 L 1200,440 L 0,440 Z" fill="#064e3b" />
                <path d="M 0,240 Q 300,190 600,260 T 1000,230 L 1200,280 L 1200,440 L 0,440 Z" fill="#022c22" />
                <path d="M 0,320 Q 350,280 700,340 T 1200,310 L 1200,440 L 0,440 Z" fill="#031f18" />

                {/* River Valley Meander Line */}
                <path
                  d="M 50,440 C 200,380 300,260 450,200 S 700,140 850,50"
                  stroke="#38bdf8"
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray="4 2"
                  opacity="0.8"
                />

                {/* Highway corridor line */}
                <path
                  d="M 20,380 Q 250,320 520,240 T 1100,130"
                  stroke="#fbbf24"
                  strokeWidth="3"
                  fill="none"
                  opacity="0.7"
                />

                {/* Highlighted landslide scar in clear terrain */}
                <ellipse cx="680" cy="220" rx="55" ry="32" fill="#e11d48" opacity="0.65" />
                <ellipse cx="680" cy="220" rx="40" ry="22" fill="#fda4af" opacity="0.3" />
                <circle cx="680" cy="220" r="6" fill="#ffffff" />
              </svg>

              {/* Top Banner on Clear Side */}
              <div className="relative z-10 flex items-center justify-end">
                <div className="px-3.5 py-2 rounded-xl bg-teal-950/90 backdrop-blur border border-teal-500 text-right shadow-xl">
                  <span className="text-[11px] font-mono text-teal-300 block uppercase font-bold tracking-wider">
                    AFTER: GAN-Synthesized Cloud-Free Ground (10m DSM)
                  </span>
                  <span className="text-xs text-slate-200">
                    Active C-Band Radar Penetrators • Subsurface Shear Unveiled
                  </span>
                </div>
              </div>

              {/* Active Anomaly Callout Overlay (Clear side) */}
              {showAnomaliesOnly && (
                <div className="relative z-10 max-w-sm ml-auto bg-slate-950/85 backdrop-blur border-2 border-rose-600 rounded-xl p-3 shadow-2xl space-y-1.5">
                  <div className="flex items-center space-x-2 text-rose-400 font-mono text-xs font-bold">
                    <AlertTriangle className="w-4 h-4 animate-bounce" />
                    <span>⚠️ CRITICAL SCARP ANOMALY DETECTED</span>
                  </div>
                  <p className="text-[11px] text-slate-200 font-sans leading-relaxed">
                    {tile.detectedSlopeAnomalies[0]}
                  </p>
                  <div className="text-[10px] font-mono text-cyan-300 pt-0.5">
                    Deformation Velocity: <b>-14.2 mm/day</b> • Slump Scarp At 210m Elevation
                  </div>
                </div>
              )}

              {/* Bottom stats overlay right side */}
              <div className="relative z-10 flex justify-end">
                <div className="bg-slate-950/90 backdrop-blur border border-teal-700/80 rounded-lg px-3.5 py-1.5 text-xs font-mono text-teal-300 flex items-center space-x-2 shadow">
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" />
                  <span>Clear Optical Reconstruction • Latency: 1.2s • Resolution: 10m Ground Sample</span>
                </div>
              </div>
            </div>

            {/* TOP LAYER: CLOUDY OPTICAL SATELLITE IMAGE (CLIPPED BY SLIDER) */}
            <div
              className="absolute inset-0 h-full overflow-hidden border-r-2 border-cyan-400 shadow-2xl transition-all duration-75"
              style={{ width: `${sliderPos}%` }}
            >
              <div className="absolute inset-0 w-full h-full min-w-[850px] bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 flex flex-col justify-between p-5">
                {/* Dense Monsoonal Cloud Layer with Swirling Fog & Mist */}
                <div className="absolute inset-0 bg-slate-300/45 backdrop-blur-lg" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(255,255,255,0.85),transparent_45%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_65%_65%,rgba(255,255,255,0.75),transparent_55%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(240,240,240,0.8),transparent_40%)]" />

                {/* Monsoon rain streaks */}
                <div className="absolute inset-0 opacity-20 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,#ffffff_10px,#ffffff_11px)]" />

                {/* Top Banner on Cloudy Side */}
                <div className="relative z-10">
                  <div className="inline-block px-3.5 py-2 rounded-xl bg-slate-950/95 backdrop-blur border border-rose-500/80 shadow-xl">
                    <span className="text-[11px] font-mono text-rose-400 block uppercase font-bold tracking-wider">
                      BEFORE: Raw Optical Satellite (ISRO Bhuvan / CartoSat)
                    </span>
                    <span className="text-xs text-slate-300">
                      Heavy Monsoonal Stratocumulus ({tile.opticalCloudCoveragePercent}% Zero Visibility)
                    </span>
                  </div>
                </div>

                {/* Center obscuration indicator */}
                <div className="relative z-10 max-w-xs bg-slate-950/80 backdrop-blur border border-slate-700 rounded-lg p-2.5 text-xs text-rose-300 font-mono">
                  Ground surface 100% blocked. Traditional optical sensors cannot detect active ground displacement.
                </div>

                {/* Bottom stats overlay left side */}
                <div className="relative z-10">
                  <div className="inline-flex items-center space-x-2 bg-slate-950/90 backdrop-blur border border-slate-700 rounded-lg px-3 py-1.5 text-xs font-mono text-rose-300 shadow">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    <span>Optical Surface Sensor Blind • Microwave SAR Required</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Glowing Slider Divider Handle (Centered on split line) */}
            <div
              className="absolute top-0 bottom-0 z-30 flex items-center justify-center pointer-events-none"
              style={{ left: `calc(${sliderPos}% - 20px)` }}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.8)] border-2 border-white transition-transform ${
                  isDragging ? 'scale-110 bg-cyan-400 text-slate-950' : 'bg-cyan-500 text-slate-950 hover:scale-105'
                }`}
              >
                <Sliders className="w-5 h-5" />
              </div>
            </div>

            {/* Slider Percentage Badge on Line */}
            <div
              className="absolute bottom-3 z-30 pointer-events-none transform -translate-x-1/2 px-2.5 py-1 rounded-full bg-slate-950/95 border border-cyan-400 text-cyan-300 font-mono text-[11px] font-bold shadow-lg"
              style={{ left: `${sliderPos}%` }}
            >
              {Math.round(sliderPos)}%
            </div>
          </div>

          {/* Slider Control Toolbar with Presets & Auto-Scan */}
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            {/* Auto-Scan Play/Pause */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsAutoScanning(!isAutoScanning)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border transition-all ${
                  isAutoScanning
                    ? 'bg-cyan-950 text-cyan-300 border-cyan-500 font-bold'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
                }`}
              >
                {isAutoScanning ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    <span>Pause Radar Scan</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Auto Radar Sweep</span>
                  </>
                )}
              </button>

              <span className="text-slate-500">|</span>

              <span className="text-slate-400">Presets:</span>
              <button
                onClick={() => {
                  setIsAutoScanning(false);
                  setSliderPos(100);
                }}
                className={`px-2.5 py-1 rounded border transition-all ${
                  sliderPos >= 98
                    ? 'bg-teal-950 text-teal-300 border-teal-500'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                100% SAR Clear
              </button>
              <button
                onClick={() => {
                  setIsAutoScanning(false);
                  setSliderPos(50);
                }}
                className={`px-2.5 py-1 rounded border transition-all ${
                  sliderPos >= 45 && sliderPos <= 55
                    ? 'bg-cyan-950 text-cyan-300 border-cyan-500'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                50% Split
              </button>
              <button
                onClick={() => {
                  setIsAutoScanning(false);
                  setSliderPos(0);
                }}
                className={`px-2.5 py-1 rounded border transition-all ${
                  sliderPos <= 2
                    ? 'bg-rose-950 text-rose-300 border-rose-500'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                0% Optical Clouds
              </button>
            </div>

            {/* Drag instruction notice */}
            <div className="text-slate-400 text-[11px] flex items-center space-x-1.5">
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              <span>Drag handle horizontally or click anywhere on image to compare</span>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: SIDE-BY-SIDE MODE */}
      {activeMode === 'split' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Left: Raw Optical */}
          <div className="relative h-80 rounded-2xl overflow-hidden border border-slate-700 p-5 bg-slate-800 flex flex-col justify-between shadow-lg">
            <div className="absolute inset-0 bg-slate-300/40 backdrop-blur-md" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,255,255,0.7),transparent_50%)]" />
            <div className="relative z-10 px-3 py-1.5 rounded-lg bg-slate-950/95 text-rose-400 border border-slate-700 text-xs font-mono font-bold w-fit shadow">
              Raw Optical Imagery ({tile.opticalCloudCoveragePercent}% Cloud Cover)
            </div>
            <div className="relative z-10 text-xs text-slate-200 font-mono bg-slate-950/85 p-3 rounded-lg border border-slate-800">
              Zero surface visibility. Dense stratus and monsoon cloud top elevation at 4,200m ASL completely occlude mountain pass.
            </div>
          </div>

          {/* Right: GAN Clear DSM */}
          <div className="relative h-80 rounded-2xl overflow-hidden border-2 border-teal-500 p-5 bg-teal-950 flex flex-col justify-between shadow-lg">
            <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#14b8a6_1px,transparent_1px)] [background-size:16px_16px]" />
            <svg className="absolute inset-0 w-full h-full opacity-35" xmlns="http://www.w3.org/2000/svg">
              <path d="M 0,100 Q 200,60 400,120 T 800,100 L 800,320 L 0,320 Z" fill="#042f2e" />
              <ellipse cx="420" cy="180" rx="45" ry="25" fill="#e11d48" opacity="0.6" />
            </svg>
            <div className="relative z-10 px-3 py-1.5 rounded-lg bg-slate-950/95 text-teal-300 border border-teal-500 text-xs font-mono font-bold w-fit shadow">
              GAN Clear Terrain DSM (Synthesized)
            </div>
            <div className="relative z-10 text-xs text-slate-200 font-mono bg-slate-950/85 p-3 rounded-lg border border-teal-800">
              Clear 10m digital elevation synthesized via radar phase coherence. Landslide scarp subsidence identified on western spur.
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: SAR RAW BACKSCATTER INTERFEROGRAM */}
      {activeMode === 'sar-raw' && (
        <div className="relative h-80 rounded-2xl overflow-hidden border-2 border-cyan-800 p-5 bg-slate-950 flex flex-col justify-between font-mono shadow-2xl">
          {/* Simulated InSAR phase fringe rainbow gradient bands */}
          <div className="absolute inset-0 opacity-50 bg-[repeating-linear-gradient(45deg,#06b6d4,#10b981_30px,#f59e0b_60px,#ef4444_90px,#8b5cf6_120px)]" />
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" />

          <div className="relative z-10 flex justify-between items-start">
            <span className="px-3 py-1.5 rounded-lg bg-cyan-950 text-cyan-300 border border-cyan-700 text-xs font-bold shadow">
              Raw Radar Interferogram (InSAR Phase Fringe)
            </span>
            <span className="text-xs px-2.5 py-1 rounded bg-slate-900 text-slate-300 border border-slate-800">
              {tile.sarFrequency} • Interferometric Coherence: γ = 0.89
            </span>
          </div>

          <div className="relative z-10 text-xs text-slate-200 bg-slate-900/90 p-3 rounded-xl border border-slate-800 max-w-lg space-y-1">
            <div className="text-cyan-400 font-bold">RADAR INTERFEROMETRIC DISPLACEMENT:</div>
            <div>Phase cycle fringe density confirms ground deformation velocity: <b>-14.2 mm/day</b> along the active scarp boundary.</div>
          </div>
        </div>
      )}

      {/* Detected Geological Anomalies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-start space-x-3">
          <Satellite className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0" />
          <div className="text-xs">
            <div className="font-mono text-slate-400 uppercase text-[10px]">SAR Radar Ingestion</div>
            <div className="font-semibold text-slate-200">{tile.sarFrequency}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{tile.acquisitionTime}</div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-start space-x-3">
          <Cpu className="w-5 h-5 text-teal-400 mt-0.5 shrink-0" />
          <div className="text-xs">
            <div className="font-mono text-slate-400 uppercase text-[10px]">GAN Generator Pipeline</div>
            <div className="font-semibold text-slate-200">Pix2PixHD / TerrainFusion-v4</div>
            <div className="text-[11px] text-emerald-400 mt-0.5 font-mono">
              Reconstruction Confidence: {tile.ganReconstructionConfidence}%
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 mt-0.5 shrink-0" />
          <div className="text-xs">
            <div className="font-mono text-slate-400 uppercase text-[10px]">Detected Slope Anomalies</div>
            <div className="font-semibold text-rose-300">{tile.detectedSlopeAnomalies.length} Critical Faults</div>
            <div className="text-[11px] text-slate-300 mt-0.5 leading-tight">
              {tile.detectedSlopeAnomalies[0]}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
