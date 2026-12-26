import React from 'react';
import {
  Layers,
  Cpu,
  Radio,
  Server,
  MonitorCheck,
  Satellite,
  CloudRain,
  Mountain,
  History,
  ShieldCheck,
  Languages,
  CheckCircle2,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  const fiveTiers = [
    {
      tierNumber: 'Tier 1',
      title: 'Data Source Layer',
      icon: Satellite,
      color: 'border-cyan-700 bg-cyan-950/40 text-cyan-400',
      bullets: [
        'Satellite & SAR: ISRO Bhuvan Synthetic Aperture Radar (SAR) imagery for cloud-penetrating terrain deformation detection pulled on scheduled satellite passes.',
        'Meteorological Precipitation: IMD Doppler Weather Radar & automated weather station (AWS) rainfall / soil moisture APIs polled at 15-minute intervals.',
        'IoT Ground Sensors: Micro-inclinometer tilt meters, vibrating-wire pore-pressure probes, and pluviometers reporting over 865 MHz LoRaWAN mesh networks with solar harvesting.',
      ],
    },
    {
      tierNumber: 'Tier 2',
      title: 'Ingestion & Edge Preprocessing Layer',
      icon: Radio,
      color: 'border-teal-700 bg-teal-950/40 text-teal-400',
      bullets: [
        'Resilient Normalization Pipeline: Normalizes heterogeneous sensor schemas, UTC timestamps, and EPSG spatial coordinate projections.',
        'Spatial Zonation Mapping: GIS spatial join combining sensor telemetry onto GSI 1:50,000 historical landslide susceptibility maps.',
        'Edge Resilience & Missing Data Handling: Microcontroller-level dead reckoning and Kalman filtering during severe mountain cellular blackouts.',
      ],
    },
    {
      tierNumber: 'Tier 3',
      title: 'AI / ML Landslide Predictive Layer',
      icon: Cpu,
      color: 'border-rose-700 bg-rose-950/40 text-rose-400',
      bullets: [
        'Gradient-Boosted Ensemble & Physics Coupling: Hybrid model fusing empirical Factor of Safety (FoS) geotechnical slope mechanics with XGBoost / Random Forest algorithms.',
        'Dynamic Rainfall Thresholds: Antecedent Precipitation Index (API) calculating critical cumulative thresholds for 24h, 72h, and 7-day windows.',
        'Cloud-Free GAN Reconstructive Engine: Pix2Pix conditional GAN converting cloudy optical bands into sharp synthetic radar terrain visibility.',
      ],
    },
    {
      tierNumber: 'Tier 4',
      title: 'Backend & Routing Engine',
      icon: Server,
      color: 'border-amber-700 bg-amber-950/40 text-amber-400',
      bullets: [
        'Geospatial REST & WebSocket APIs: High-throughput telemetry pipelines serving GeoJSON risk isohyets and live sensor feeds.',
        'Smart Infrastructure Routing: Dijkstra / A* algorithm dynamically routing rescue convoys around washed-away mountain corridors (NH-10, NH-29).',
        'Stateful Session & Security: Role-based access control protecting district collector evacuation authorizations and siren triggers.',
      ],
    },
    {
      tierNumber: 'Tier 5',
      title: 'Output & Actionable Alerting Layer',
      icon: MonitorCheck,
      color: 'border-purple-700 bg-purple-950/40 text-purple-400',
      bullets: [
        'Common Alerting Protocol (CAP): Interoperable XML payloads pushed to NDMA Sachet, district EOCs, and telecom cell broadcast relays.',
        'Hyper-Local Multilingual Voice-Drop: Automated IVR dispatching spoken evacuation routes in 18 indigenous Northeast dialects.',
        'Live Tactical Console: High-density interactive GIS operations console optimized for zero-latency district management decision-making.',
      ],
    },
  ];

  const nerChallenges = [
    {
      title: 'Dense Monsoon Cloud Cover',
      solution: 'ISRO SAR Cloud Penetration + GAN Synthesis',
      desc: 'Conventional optical satellites are blinded by months of torrential monsoon cloud cover. NeuralRescue relies on C-band and L-band Synthetic Aperture Radar (SAR) combined with a deep learning GAN to detect micro-scale slope deformations through heavy cumulonimbus clouds.',
    },
    {
      title: 'Severe Mountain Terrain Connectivity Blackouts',
      solution: 'LoRaWAN Edge Mesh & Offline Fallback',
      desc: 'Landslides sever fiber cables and cellular towers. Sensor nodes operate in ultra-low-power LoRaWAN mesh (865 MHz) transmitting telemetry to hill-peak satellite gateways, with edge memory storing up to 30 days of buffered readings.',
    },
    {
      title: 'Ethnolinguistic Diversity Across 8 States',
      solution: '18-Language Automated Voice-Drop Alerts',
      desc: 'Over 200 distinct dialects are spoken across the Northeast. Rather than relying on English or Hindi text messages that may fail to reach remote tribal communities, our IVR system auto-detects dialect by mobile tower cell and speaks directly in Khasi, Garo, Mizo, Bodo, Nagamese, and more.',
    },
  ];

  return (
    <div className="space-y-8 pb-16 max-w-5xl mx-auto">
      {/* Page Title */}
      <div className="text-center space-y-3 pt-2">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-950 border border-teal-800 text-teal-400 text-xs font-mono">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Technical Architecture & Geological Methodology</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold font-display text-white tracking-tight">
          Engineering India's Next-Gen Landslide Early Warning
        </h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
          NeuralRescue integrates spaceborne radar, IoT geotechnical slope telemetry, and localized AI intelligence to safeguard the vulnerable populations of the North Eastern Region.
        </p>
      </div>

      {/* 1. The Five-Tier Architecture */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
          <Layers className="w-5 h-5 text-teal-400" />
          <h2 className="text-lg font-bold font-display text-white">
            Five-Tier System Architecture
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {fiveTiers.map((tier) => {
            const Icon = tier.icon;
            return (
              <div
                key={tier.tierNumber}
                className={`p-5 rounded-xl border ${tier.color} shadow-lg space-y-3`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-white">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block">
                        {tier.tierNumber}
                      </span>
                      <h3 className="text-base font-bold text-white font-display">
                        {tier.title}
                      </h3>
                    </div>
                  </div>
                </div>

                <ul className="space-y-2 text-xs font-sans text-slate-300">
                  {tier.bullets.map((b, idx) => (
                    <li key={idx} className="flex items-start space-x-2">
                      <span className="text-teal-400 mt-0.5">•</span>
                      <span className="leading-relaxed">{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Overcoming the Northeast's Unique Challenges */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center space-x-2 border-b border-slate-800 pb-2">
          <Mountain className="w-5 h-5 text-amber-400" />
          <h2 className="text-lg font-bold font-display text-white">
            Overcoming the Northeast's Unique Geophysical Challenges
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {nerChallenges.map((c, i) => (
            <div
              key={i}
              className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5 shadow-md flex flex-col justify-between"
            >
              <div className="space-y-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 text-teal-300 border border-slate-800 inline-block font-semibold">
                  {c.solution}
                </span>
                <h3 className="text-sm font-bold text-white font-display">
                  {c.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {c.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Methodology Behind Landslide Risk Calculation */}
      <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center space-x-2 text-rose-400">
          <Cpu className="w-5 h-5" />
          <h2 className="text-base font-bold font-display text-white">
            Geotechnical Risk Calculation Methodology
          </h2>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          The hazard score (0–100) computed for each grid polygon combines deterministic limit-equilibrium geotechnical formulas with machine-learning feature vectors:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="font-bold text-teal-300 block">1. Dynamic Rainfall Threshold (I-D Curve)</span>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Calculates Intensity-Duration thresholds: <i>I = α · D<sup>-β</sup></i> where accumulated 24-hour and 72-hour rain triggers pore-pressure build-up beyond soil shear capacity.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="font-bold text-cyan-300 block">2. Digital Elevation Model (DEM) Slope Gradient</span>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              CartoDEM 30m resolution analyzes slope gradients (&gt;35° critical), aspect, profile curvature, and toe erosion along active river meanders.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="font-bold text-amber-300 block">3. In-Situ Pore Water Pressure & Soil Moisture</span>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Telemetry from vibrating wire piezometers measuring positive pore pressures that neutralize effective normal stress and trigger liquefaction slip.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="font-bold text-rose-300 block">4. GSI Historical Landslide Inventory Spatial Prior</span>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              Superimposed on Geological Survey of India national landslide susceptibility zonation (NLSM), geological lithology faults, and tectonic thrust zones (MCT/MBT).
            </p>
          </div>
        </div>
      </div>

      {/* 4. Official Data Sources Credited */}
      <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
        <h3 className="text-xs font-mono uppercase text-slate-400 tracking-wider">
          Official Geospatial & Meteorological Data Sources Credited
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-white font-bold block">ISRO Bhuvan</span>
            <span className="text-[11px] text-slate-400 block">
              SAR & CartoDEM terrain elevation, RISAT-1 / EOS-04 radar passes.
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-white font-bold block">India Meteorological Dept (IMD)</span>
            <span className="text-[11px] text-slate-400 block">
              Automatic Weather Stations (AWS), Doppler radar rainfall grids.
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
            <span className="text-white font-bold block">Geological Survey of India (GSI)</span>
            <span className="text-[11px] text-slate-400 block">
              National Landslide Susceptibility Mapping (NLSM) 1:50,000 lithology.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
