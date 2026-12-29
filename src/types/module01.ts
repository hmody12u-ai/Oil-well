export type DataStatus = 'SOURCE INFORMATION' | 'PLANNED' | 'SIMULATED';

export interface TraceableField {
  id: string;
  category: 'Identity' | 'Location' | 'Elevation' | 'Target 1' | 'Target 2' | 'Total Depth';
  name: string;
  value: string;
  unit: string;
  pdfPageRef: string;
  status: 'SOURCE INFORMATION' | 'PLANNED';
  explanation: string;
}

export interface TargetRecord {
  id: string;
  label: string;
  formation: string;
  plannedTvd: number;
  plannedMd: number;
  plannedX: number;
  plannedY: number;
  fields: TraceableField[];
}

export interface GlossaryEntry {
  acronym: string;
  fullName: string;
  valueText: string;
  definition: string;
  engineeringRole: string;
}

export type NavSectionId =
  | 'overview'
  | 'identity'
  | 'location'
  | 'elevation'
  | 'targets'
  | 'telemetry'
  | 'traceability'
  | 'source';

export type SimulationStatus = 'idle' | 'running' | 'paused';

export type ScenarioId = 'baseline' | 'circulation' | 'high_rate' | 'cooling';

export interface SimulationScenario {
  id: ScenarioId;
  label: string;
  shortLabel: string;
  description: string;
  eventReason: string;
  targetTempC: number;
  targetPressurePsi: number;
  targetFlowGpm: number;
  targetPitLevelPct: number;
  pumpSpeedFactor: number;
  shakerIntensity: number;
  travelingBlockAmplitude: number;
  tempResponseRate: number;
}

export interface TelemetrySample {
  timeSec: number;
  temperatureC: number;
  pressurePsi: number;
  flowGpm: number;
  pitLevelPct: number;
  eventTag?: string;
}

export type TrendDirection = 'rising' | 'falling' | 'stable';

export interface SimulationSnapshot {
  status: SimulationStatus;
  elapsedSec: number;
  speed: number;
  scenarioId: ScenarioId;
  temperatureC: number;
  tempTrend: TrendDirection;
  pressurePsi: number;
  pressureTrend: TrendDirection;
  flowGpm: number;
  pitLevelPct: number;
  trajectoryProgress: number; // 0..1 illustrative progress along planned well profile
  lastEventMessage: string;
  systemStatusLabel: 'Nominal' | 'Elevated' | 'Cooling' | 'Idle';
  history: TelemetrySample[];
}

export interface ReviewRecord {
  reviewed: boolean;
  reviewedAtIso: string | null;
}
