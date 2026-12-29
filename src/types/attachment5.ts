export type Att5TabId =
  | 'simulator'
  | 'prep'
  | 'calibration'
  | 'assembly'
  | 'logs'
  | 'interpretation'
  | 'rigdown'
  | 'report';

export type Att5PhaseId =
  | 'standby'
  | 'rih'
  | 'repeat-log'
  | 'main-log'
  | 'pooh';

/** Strict provenance classification required by Attachment V acceptance criteria. */
export type Att5DataOrigin = 'SOURCE' | 'USER' | 'CALCULATED' | 'DEMO';

export type Att5ToolStatus =
  | 'OK'
  | 'CALIBRATION_DUE'
  | 'ABNORMAL'
  | 'OFFLINE';

export interface Att5RunInterval {
  id: string;
  label: string;
  holeType: 'CH' | 'OH' | 'MIXED';
  startMdM: number;
  endMdM: number;
  casingRefLabel: string;
  sourceLoggingSuite: string;
  sourceNote?: string;
  depthFlag?: string;
}

export interface Att5ToolInventoryItem {
  id: string;
  name: string;
  abbreviation: string;
  assetNumber: string;
  category: 'Correlation' | 'Acoustic & Cement' | 'Nuclear & Lithology' | 'Borehole & Electrical';
  sourceRunRef: string;
  status: Att5ToolStatus;
  lastCalDate: string;
  validUntil: string;
  abnormalNote: string;
  markedReady: boolean;
}

export interface Att5UnitSubsystemStatus {
  dcBatteryOn: boolean;
  engineRunning: boolean;
  ptoConnected: boolean;
  hydraulicGenOn: boolean;
  surfacePanelOn: boolean;
  acquisitionOsOn: boolean;
  slipRingConnected: boolean;
  cableheadInsulationMohm: string;
  cableContinuityOk: boolean;
  lastCheckNotes: string;
}

export interface Att5CalibrationRecord {
  id: string;
  toolId: string;
  toolName: string;
  assetNumber: string;
  calibrationRef: string;
  calDate: string;
  validUntil: string;
  parameterLabel: string;
  unit: string;
  beforeValue: number;
  afterValue: number;
  condition: 'PASS' | 'RECHECK' | 'FAIL';
  backedUp: boolean;
  origin: Att5DataOrigin;
  notes: string;
}

export type Att5LogQualityFlag =
  | 'OK'
  | 'WASH_OUT'
  | 'SPEED_EXCEED'
  | 'HIGH_TENSION'
  | 'USER_FLAG';

export interface Att5LogPoint {
  id: string;
  mdM: number;
  tvdM: number;
  caliperIn: number | null;
  sonicDtUsFt: number | null;
  densityGcm3: number | null;
  neutronPu: number | null;
  grApi: number | null;
  pass: 'main' | 'repeat';
  qualityFlag: Att5LogQualityFlag;
  origin: Att5DataOrigin;
  note?: string;
}

export interface Att5EventLogEntry {
  id: string;
  timestampIso: string;
  depthMdM: number;
  phase: Att5PhaseId;
  severity: 'INFO' | 'WARN' | 'ALERT';
  message: string;
  origin: Att5DataOrigin;
}

export interface Att5SimInputs {
  runIntervalId: string;
  depthMdM: number;
  speedMMin: number;
  tensionKn: number;
  totalTensionLimitKn: number;
  diffTensionLimitKn: number;
  simSpeedMult: number;
  instrumentResponseOk: boolean;
  armOpen: boolean;
  sourceLoaded: boolean;
  repeatStartMdM: number;
  dataSelfCheckDone: boolean;
  interpreterConfirmed: boolean;
  interpreterName: string;
}

export interface Att5ChecklistItem {
  id: string;
  section: 'prep' | 'prejob' | 'rigup' | 'rigdown' | 'postproc';
  stepRef: string;
  sourcePageRef: string;
  text: string;
}

export interface Att5WellboreContext {
  mdM: number;
  tvdM: number;
  incDeg: number;
  aziDeg: number;
  vsectM: number;
  nsM: number;
  ewM: number;
  trajectoryPhase: string;
  formationName: string;
  lithology: string;
  isReservoir: boolean;
  holeSectionLabel: string;
  holeDiameterIn: number;
  casingInsideLabel: string;
  casingIdIn: number | null;
  isCased: boolean;
  casingShoeDepthM: number | null;
  nearCasingShoe: boolean;
  withinWellhead100m: boolean;
  activeSpeedLimitMMin: number;
  activeSpeedLimitReason: string;
}

export interface Att5ConstraintAlert {
  id: string;
  severity: 'WARN' | 'ALERT';
  code: string;
  message: string;
  sourceRef: string;
}

export interface Att5RepeatMetric {
  channel: 'CAL' | 'DT' | 'DEN' | 'CNC/NPHI' | 'GR';
  unit: string;
  pairsCount: number;
  rmsDelta: number | null;
  maxAbsDelta: number | null;
}

export interface Att5ValidationCheck {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface Att5PersistedSession {
  version: 1;
  savedAtIso: string;
  inputs: Att5SimInputs;
  unitStatus: Att5UnitSubsystemStatus;
  tools: Att5ToolInventoryItem[];
  calibrations: Att5CalibrationRecord[];
  logDataset: Att5LogPoint[];
  checkedIds: string[];
  events: Att5EventLogEntry[];
}
