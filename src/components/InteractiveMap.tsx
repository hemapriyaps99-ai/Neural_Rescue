import React, { useEffect, useRef, useState } from 'react';
import {
  LandslideZone,
  SensorNode,
  HistoricalLandslideEvent,
  RoadObstructionRoute,
} from '../types';
import {
  Layers,
  MapPin,
  Flame,
  CloudRain,
  History,
  Navigation,
  Radio,
  Maximize2,
  AlertTriangle,
  Compass,
} from 'lucide-react';
import { RiskBadge } from './RiskBadge';

interface InteractiveMapProps {
  zones: LandslideZone[];
  sensors?: SensorNode[];
  historicalEvents?: HistoricalLandslideEvent[];
  roads?: RoadObstructionRoute[];
  selectedZoneId?: string | null;
  onSelectZone?: (zoneId: string) => void;
  onSelectSensor?: (sensorId: string) => void;
  isMini?: boolean;
  activeLayers?: {
    riskHeatmap: boolean;
    rainfall: boolean;
    sensors: boolean;
    history: boolean;
    roads: boolean;
  };
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  zones,
  sensors = [],
  historicalEvents = [],
  roads = [],
  selectedZoneId,
  onSelectZone,
  onSelectSensor,
  isMini = false,
  activeLayers: propLayers,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<any>(null);
  const layersGroupRef = useRef<any>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  const [layers, setLayers] = useState(
    propLayers || {
      riskHeatmap: true,
      rainfall: true,
      sensors: true,
      history: false,
      roads: true,
    }
  );

  // Sync prop layers if changed
  useEffect(() => {
    if (propLayers) {
      setLayers(propLayers);
    }
  }, [propLayers]);

  // Leaflet initialization
  useEffect(() => {
    let isMounted = true;

    async function initLeaflet() {
      if (!mapContainerRef.current) return;

      try {
        const L = (await import('leaflet')).default;

        if (!isMounted || !mapContainerRef.current) return;

        // Clean up previous instance if exists
        if (leafletMapRef.current) {
          leafletMapRef.current.remove();
          leafletMapRef.current = null;
        }

        // Center on North East India (approx 26.2 N, 92.5 E)
        const map = L.map(mapContainerRef.current, {
          center: [26.0, 92.8],
          zoom: isMini ? 6 : 7,
          zoomControl: !isMini,
          attributionControl: false,
          scrollWheelZoom: !isMini,
        });

        // Dark Matter Basemap by CartoDB
        L.tileLayer(
          'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
          {
            maxZoom: 18,
            subdomains: 'abcd',
          }
        ).addTo(map);

        const layersGroup = L.layerGroup().addTo(map);
        layersGroupRef.current = layersGroup;
        leafletMapRef.current = map;

        setMapLoaded(true);
      } catch (err) {
        console.warn('Leaflet initialization fallback mode:', err);
      }
    }

    initLeaflet();

    return () => {
      isMounted = false;
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, [isMini]);

  // Redraw layers when zones, selections, or layer toggles change
  useEffect(() => {
    if (!leafletMapRef.current || !layersGroupRef.current) return;

    import('leaflet').then(({ default: L }) => {
      const map = leafletMapRef.current;
      const group = layersGroupRef.current;
      if (!map || !group) return;

      group.clearLayers();

      // 1. Render Zone Risk Polygons & Heatmap Circles
      if (layers.riskHeatmap) {
        zones.forEach((zone) => {
          const isSelected = zone.id === selectedZoneId;
          const color =
            zone.riskLevel === 'High'
              ? '#f43f5e'
              : zone.riskLevel === 'Medium'
              ? '#fbbf24'
              : '#10b981';

          // Zone Polygon
          const polygon = L.polygon(zone.polygon as any, {
            color: color,
            weight: isSelected ? 3 : 1.8,
            fillColor: color,
            fillOpacity: isSelected ? 0.45 : 0.25,
            dashArray: isSelected ? undefined : '4, 4',
          });

          polygon.on('click', () => {
            if (onSelectZone) onSelectZone(zone.id);
          });

          polygon.bindTooltip(
            `<div class="text-xs p-1 font-sans">
              <div class="font-bold text-white">${zone.name}</div>
              <div class="text-slate-300 font-mono">${zone.region} • Risk Score: ${zone.riskScore}</div>
            </div>`,
            { sticky: true, className: 'leaflet-tooltip-dark' }
          );

          group.addLayer(polygon);

          // Center Pulse Marker
          const radius = zone.riskScore * 350;
          const pulseCircle = L.circle(zone.coordinates as any, {
            radius: radius,
            color: color,
            weight: 1,
            fillColor: color,
            fillOpacity: 0.15,
          });
          group.addLayer(pulseCircle);
        });
      }

      // 2. Render Rainfall Isohyet Overlay
      if (layers.rainfall) {
        zones.forEach((zone) => {
          if (zone.rainfall24hMm > 50) {
            const rainCircle = L.circle(zone.coordinates as any, {
              radius: zone.rainfall24hMm * 200,
              color: '#38bdf8',
              weight: 1.2,
              dashArray: '3, 6',
              fillColor: '#0284c7',
              fillOpacity: 0.12,
            });
            rainCircle.bindTooltip(
              `<div class="text-xs font-mono font-bold text-sky-300">${zone.rainfall24hMm} mm / 24h</div>`,
              { sticky: true }
            );
            group.addLayer(rainCircle);
          }
        });
      }

      // 3. Render Smart Infrastructure / Road Blockages
      if (layers.roads && roads.length > 0) {
        roads.forEach((road) => {
          const isBlocked = road.status === 'Blocked';
          const isCaution = road.status === 'High Risk (Single Lane)';
          const color = isBlocked ? '#e11d48' : isCaution ? '#f59e0b' : '#10b981';

          const polyline = L.polyline(road.coordinates as any, {
            color: color,
            weight: isBlocked ? 4 : 3,
            dashArray: isBlocked ? '6, 6' : undefined,
            opacity: 0.9,
          });

          polyline.bindTooltip(
            `<div class="text-xs p-1 font-sans">
              <span class="font-bold font-mono text-white">${road.highwayCode}</span>: ${road.name}
              <div class="text-rose-400 font-semibold mt-0.5">${road.status}</div>
              <div class="text-[10px] text-slate-300">${road.blockageCause}</div>
            </div>`,
            { sticky: true }
          );

          group.addLayer(polyline);
        });
      }

      // 4. Render Historical Events
      if (layers.history && historicalEvents.length > 0) {
        historicalEvents.forEach((hist) => {
          const histMarker = L.circleMarker(hist.coordinates as any, {
            radius: 7,
            color: '#a855f7',
            fillColor: '#9333ea',
            fillOpacity: 0.8,
            weight: 2,
          });

          histMarker.bindPopup(`
            <div class="p-1 text-xs">
              <div class="font-bold text-purple-300 font-display">${hist.name}</div>
              <div class="text-slate-400 font-mono text-[10px]">${hist.date} • ${hist.region}</div>
              <div class="mt-1 text-slate-200">${hist.triggerFactor}</div>
              <div class="mt-1 text-rose-400 font-semibold font-mono">Casualties: ${hist.fatalities} | Debris: ${hist.debrisVolumeM3}</div>
            </div>
          `);

          group.addLayer(histMarker);
        });
      }

      // 5. Render Sensor Nodes
      if (layers.sensors && sensors.length > 0) {
        sensors.forEach((sensor) => {
          const color =
            sensor.status === 'online'
              ? '#2dd4bf'
              : sensor.status === 'low-battery'
              ? '#f59e0b'
              : '#64748b';

          const marker = L.circleMarker(sensor.coordinates as any, {
            radius: 5.5,
            color: '#0f172a',
            fillColor: color,
            fillOpacity: 1,
            weight: 2,
          });

          marker.on('click', () => {
            if (onSelectSensor) onSelectSensor(sensor.id);
          });

          marker.bindTooltip(
            `<div class="text-xs p-1 font-mono">
              <div class="font-bold text-teal-300">${sensor.code}</div>
              <div class="text-slate-300">${sensor.name}</div>
              <div class="text-slate-200 mt-0.5">Value: <b>${sensor.currentValue} ${sensor.unit}</b></div>
              <div class="text-[10px] text-slate-400 font-sans">Status: ${sensor.status} | Batt: ${sensor.batteryPercent}%</div>
            </div>`,
            { sticky: true }
          );

          group.addLayer(marker);
        });
      }

      // Center on selected zone if specified
      if (selectedZoneId) {
        const selected = zones.find((z) => z.id === selectedZoneId);
        if (selected) {
          map.panTo(selected.coordinates, { animate: true });
        }
      }
    });
  }, [zones, sensors, historicalEvents, roads, layers, selectedZoneId, onSelectZone, onSelectSensor]);

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const resetView = () => {
    if (leafletMapRef.current) {
      leafletMapRef.current.setView([26.0, 92.8], isMini ? 6 : 7);
    }
  };

  return (
    <div className="relative w-full h-full min-h-[350px] bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col">
      {/* Map Header / Layer Toggles Toolbar (full mode) */}
      {!isMini && (
        <div className="bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-2 z-10">
          <div className="flex items-center space-x-2 text-xs font-mono text-slate-300">
            <Compass className="w-4 h-4 text-teal-400" />
            <span className="font-semibold text-white">GIS SPATIAL TELEMETRY OVERLAY</span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-400">ISRO Bhuvan / GSI Susceptibility Grid</span>
          </div>

          {/* Layer toggles */}
          <div className="flex items-center flex-wrap gap-1.5 text-xs font-mono">
            <button
              id="layer-toggle-risk"
              onClick={() => toggleLayer('riskHeatmap')}
              className={`px-2.5 py-1 rounded flex items-center space-x-1.5 transition-all ${
                layers.riskHeatmap
                  ? 'bg-rose-950/80 text-rose-300 border border-rose-700/80'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Risk Heatmap</span>
            </button>

            <button
              id="layer-toggle-rainfall"
              onClick={() => toggleLayer('rainfall')}
              className={`px-2.5 py-1 rounded flex items-center space-x-1.5 transition-all ${
                layers.rainfall
                  ? 'bg-sky-950/80 text-sky-300 border border-sky-700/80'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <CloudRain className="w-3.5 h-3.5" />
              <span>Rainfall Isohyets</span>
            </button>

            <button
              id="layer-toggle-sensors"
              onClick={() => toggleLayer('sensors')}
              className={`px-2.5 py-1 rounded flex items-center space-x-1.5 transition-all ${
                layers.sensors
                  ? 'bg-teal-950/80 text-teal-300 border border-teal-700/80'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>IoT Nodes</span>
            </button>

            <button
              id="layer-toggle-roads"
              onClick={() => toggleLayer('roads')}
              className={`px-2.5 py-1 rounded flex items-center space-x-1.5 transition-all ${
                layers.roads
                  ? 'bg-amber-950/80 text-amber-300 border border-amber-700/80'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Highways & Blocks</span>
            </button>

            <button
              id="layer-toggle-history"
              onClick={() => toggleLayer('history')}
              className={`px-2.5 py-1 rounded flex items-center space-x-1.5 transition-all ${
                layers.history
                  ? 'bg-purple-950/80 text-purple-300 border border-purple-700/80'
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Historical Events</span>
            </button>

            <button
              id="map-reset-view-btn"
              onClick={resetView}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 ml-1"
              title="Reset View to NER"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Map Container */}
      <div className="relative flex-1 w-full h-full min-h-[300px]">
        <div ref={mapContainerRef} className="absolute inset-0 w-full h-full z-0" />

        {/* Legend Overlay */}
        <div className="absolute bottom-3 left-3 z-10 bg-slate-900/90 backdrop-blur border border-slate-800 p-2.5 rounded-lg shadow-xl text-xs space-y-1.5 pointer-events-auto max-w-[210px]">
          <div className="text-[10px] font-mono uppercase text-slate-400 font-semibold tracking-wider">
            Risk Severity Index
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm shadow-rose-500" />
              <span className="text-slate-200">High Risk (&gt;75)</span>
            </span>
            <span className="text-rose-400 font-semibold">{zones.filter((z) => z.riskLevel === 'High').length}</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-sm shadow-amber-400" />
              <span className="text-slate-200">Medium (50–75)</span>
            </span>
            <span className="text-amber-400 font-semibold">{zones.filter((z) => z.riskLevel === 'Medium').length}</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400" />
              <span className="text-slate-200">Low (&lt;50)</span>
            </span>
            <span className="text-emerald-400 font-semibold">{zones.filter((z) => z.riskLevel === 'Low').length}</span>
          </div>

          <div className="pt-1 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span>• IoT Node</span>
            <span className="text-rose-400">--- Blocked Rd</span>
          </div>
        </div>

        {/* Selected Zone Quick Float (when mini or quick inspecting) */}
        {selectedZoneId && (
          <div className="absolute top-3 right-3 z-10 bg-slate-900/95 backdrop-blur border border-teal-700/70 p-3 rounded-lg shadow-2xl max-w-xs text-xs">
            {(() => {
              const zone = zones.find((z) => z.id === selectedZoneId);
              if (!zone) return null;
              return (
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-white font-display text-sm">{zone.name}</h4>
                      <p className="text-[11px] text-slate-400 font-mono">
                        {zone.district}, {zone.region}
                      </p>
                    </div>
                    <RiskBadge level={zone.riskLevel} score={zone.riskScore} size="sm" />
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono bg-slate-950 p-2 rounded border border-slate-800">
                    <div>
                      <span className="text-slate-400">Slope:</span>{' '}
                      <span className="text-slate-200">{zone.slopeAngleDeg}°</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Moisture:</span>{' '}
                      <span className="text-slate-200">{zone.soilMoisturePercent}%</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Rain 24h:</span>{' '}
                      <span className="text-cyan-300">{zone.rainfall24hMm} mm</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Sensors:</span>{' '}
                      <span className="text-emerald-300">{zone.activeSensorsCount} online</span>
                    </div>
                  </div>

                  {onSelectZone && (
                    <button
                      onClick={() => onSelectZone(zone.id)}
                      className="w-full py-1 text-center bg-teal-700 hover:bg-teal-600 text-slate-950 font-bold rounded text-xs transition-colors"
                    >
                      Open Full Zone Drill-Down →
                    </button>
                  )}
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};
