export type RiskLevel = 'Low' | 'Medium' | 'High';

export type SensorType = 'tilt' | 'pore-pressure' | 'rain-gauge';

export type SensorStatus = 'online' | 'offline' | 'low-battery';

export type AlertStatus = 'new' | 'acknowledged' | 'resolved';

export type RegionNER = 
  | 'Sikkim'
  | 'Arunachal Pradesh'
  | 'Assam'
  | 'Meghalaya'
  | 'Nagaland'
  | 'Manipur'
  | 'Mizoram'
  | 'Tripura';

export interface LandslideZone {
  id: string;
  name: string;
  district: string;
  region: RegionNER;
  coordinates: [number, number]; // [lat, lng]
  polygon: [number, number][];
  riskLevel: RiskLevel;
  riskScore: number; // 0 to 100
  confidenceScore: number; // 0 to 100
  slopeAngleDeg: number;
  soilMoisturePercent: number;
  porePressureKPa: number;
  rainfall24hMm: number;
  rainfall7dMm: number;
  activeSensorsCount: number;
  primaryRiskFactor: string;
  vulnerablePopulation: number;
  criticalInfrastructure: string[];
  historicalEventsCount: number;
  lastUpdated: string;
  historicalTrend: { time: string; score: number }[];
}

export interface SensorNode {
  id: string;
  code: string;
  name: string;
  type: SensorType;
  zoneId: string;
  zoneName: string;
  region: RegionNER;
  coordinates: [number, number];
  elevationM: number;
  status: SensorStatus;
  batteryPercent: number;
  lastReadingTime: string;
  currentValue: number;
  unit: string;
  normalRange: [number, number];
  transmissionProtocol: 'LoRaWAN' | 'GSM/4G' | 'Edge-Satellite Fallback';
  firmwareVersion: string;
  lastCalibrated: string;
  readingsHistory: {
    timestamp: string;
    value: number;
    ambientTempC: number;
  }[];
}

export interface AlertItem {
  id: string;
  code: string;
  zoneId: string;
  zoneName: string;
  region: RegionNER;
  riskLevel: RiskLevel;
  timestamp: string;
  status: AlertStatus;
  title: string;
  description: string;
  triggerCause: string;
  recommendedAction: string;
  affectedVillages: string[];
  smsDispatchedCount: number;
  voiceCallsTriggered: number;
}

export interface HistoricalLandslideEvent {
  id: string;
  name: string;
  location: string;
  region: RegionNER;
  date: string;
  coordinates: [number, number];
  debrisVolumeM3: string;
  triggerFactor: string;
  fatalities: number;
  economicImpactCr: number;
  lessonsLearned: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: 'NDRF Commander' | 'MDoNER Senior Director' | 'District Collector' | 'GSI Geologist' | 'Field Engineer';
  regionAccess: RegionNER | 'All NER Regions';
  status: 'Active' | 'On Field' | 'Suspended';
  phone: string;
  lastLogin: string;
}

export interface EvacuationBroadcast {
  id: string;
  zoneId: string;
  zoneName: string;
  region: RegionNER;
  initiatedBy: string;
  timestamp: string;
  targetRadiusKm: number;
  urgency: 'Immediate' | 'Precautionary (within 4 hrs)' | 'Evacuation Standby';
  channels: ('Cell Broadcast' | 'IVR Multilingual Voice Drop' | 'SMS Blast' | 'SDRF Siren Stations')[];
  designatedShelters: string[];
  status: 'Dispatched' | 'Acknowledged by District EOC' | 'Completed';
}

export interface VoiceAlertRecord {
  id: string;
  villageName: string;
  district: string;
  region: RegionNER;
  detectedLanguage: string;
  populationReach: number;
  callStatus: 'Completed (Delivered)' | 'In Progress' | 'Retrying' | 'Fallback to SMS';
  evacuationRouteGiven: string;
  timestamp: string;
  audioSampleSnippet: string;
  durationSec: number;
  nativeScriptText?: string;
  phoneticGuide?: string;
  englishTranslation?: string;
  recipientContact?: string;
  recipientRole?: string;
  nlpConfidence?: number;
  nlpEntities?: {
    hazard: string;
    location: string;
    safeRoute: string;
    urgencyLevel: string;
  };
}

export interface RoadObstructionRoute {
  id: string;
  highwayCode: string;
  name: string;
  region: RegionNER;
  status: 'Blocked' | 'High Risk (Single Lane)' | 'Clear / Recommended Detour';
  coordinates: [number, number][];
  blockageCause: string;
  estimatedClearanceHours: number;
  alternateRouteName: string;
  distanceKm: number;
  transitDelayMins: number;
}

export interface GANVisibilityTile {
  id: string;
  zoneName: string;
  region: RegionNER;
  acquisitionTime: string;
  opticalCloudCoveragePercent: number;
  sarFrequency: 'C-band (RISAT-1A / EOS-04)' | 'L-band (NISAR)';
  ganReconstructionConfidence: number;
  detectedSlopeAnomalies: string[];
  displacementRateMmDay?: number;
  soilMoistureSaturation?: number;
  coordinates?: [number, number];
}
