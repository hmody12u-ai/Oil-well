export type Att2Mode = 'original' | 'simulation' | 'comparison';

export type Att2TabId =
  | 'overview'
  | 'circulation'
  | 'properties'
  | 'solids'
  | 'calculations'
  | 'report';

export type Att2SectionGroupId = 'sec-26' | 'sec-16' | 'sec-1225' | 'sec-850' | 'sec-6';

export type Att2ProfileId =
  | '26-0-121'
  | '16-121-1250'
  | '16-1250-2178'
  | '1225-2178-2826'
  | '850-2826-4203'
  | '6-4203-4563';

export type Att2PropKey =
  | 'mw'
  | 'marshVisc'
  | 'pv'
  | 'yp'
  | 'gel10s'
  | 'gel10m'
  | 'apiWl'
  | 'hthp'
  | 'ph'
  | 'sand'
  | 'solids'
  | 'ca'
  | 'k'
  | 'cl'
  | 'mbt';

export type Att2ComparisonStatus =
  | 'Within specified range'
  | 'Below specified range'
  | 'Above specified range'
  | 'Not available in the original source';

export interface Att2PropSpec {
  key: Att2PropKey;
  label: string;
  unit: string;
  /** Numeric bounds when the original Attachment II source provides comparable numeric limits */
  min: number | null;
  max: number | null;
  /** True when the source explicitly provides a numeric range/bound */
  available: boolean;
  /** Exact label reflecting the printed Attachment II source */
  rawSourceLabel: string;
  /** Educational note or source-anomaly explanation */
  sourceNote?: string;
}

export interface Att2VolumeEstimate {
  bitSizeMm: number;
  intervalTdM: number;
  surfaceVolumeM3: number;
  casingSizeMm: number | null;
  lastCasingVolumeM3: number;
  openHoleVolumeM3: number;
  estimatedConsumeM3: number;
  finalVolumeM3: number;
  anomalyNote?: string;
}

export interface Att2SolidsEquipmentSpec {
  id: 'shaker' | 'desander' | 'desilter' | 'centrifuge';
  name: string;
  statusText: string;
  meshOrCut: string;
  role: string;
  /** Illustrative educational separation efficiency range (NOT field telemetry) */
  simulatedTargetParticle: string;
  simulatedRemovalPctDefault: number;
}

export interface Att2SectionProfile {
  profileId: Att2ProfileId;
  groupId: Att2SectionGroupId;
  shortLabel: string;
  title: string;
  holeSizeIn: number;
  holeSizeLabel: string;
  depthTopM: number;
  depthBaseM: number;
  depthRangeLabel: string;
  casingOrLinerNote: string;
  fluidSystem: string;
  sourcePageRef: string;
  challenges: string[];
  educationalTopics: string[];
  /** Product names only for educational recognition — NO dosing, recipes, or handling instructions */
  recognizedProductNames: string[];
  solidsControlNotes: Att2SolidsEquipmentSpec[];
  volumeEstimate: Att2VolumeEstimate;
  sourceFlags: string[];
  specs: Record<Att2PropKey, Att2PropSpec>;
  /** Safe default midpoint values strictly for starting the hypothetical Learning Simulation Mode */
  defaultSimulatedInputs: Record<Att2PropKey, string>;
}

export type Att2CirculationUnitId =
  | 'active-tanks'
  | 'mixing-tank'
  | 'mud-pumps'
  | 'standpipe'
  | 'drill-string'
  | 'drill-bit'
  | 'annulus'
  | 'flowline'
  | 'shale-shaker'
  | 'desander'
  | 'desilter'
  | 'centrifuge'
  | 'cuttings-pit';

export interface Att2CirculationUnit {
  id: Att2CirculationUnitId;
  name: string;
  category: 'Storage & Prep' | 'Pressurized Path' | 'Wellbore' | 'Return & Solids Control';
  purpose: string;
  operatingPrinciple: string;
  educationalCheck: string;
  visualOnlyNote?: string;
}

export interface Att2FormationScenario {
  id: string;
  name: string;
  intervalHint: string;
  sectionGroupId: Att2SectionGroupId;
  riskCategory: string;
  fluidInteraction: string;
  educationalMechanism: string;
  simulatedVisualCue: string;
  /** Gas awareness flag strictly educational (no actual H2S/CO2 readings!) */
  gasAwarenessNote?: string;
  sourceRef: string;
}

export interface Att2SourceAuditFlag {
  id: string;
  location: string;
  issue: string;
  sourceDetail: string;
  handling: string;
}

export interface Att2CalcCard {
  id: string;
  title: string;
  equation: string;
  units: string;
  inputsSummary: string;
  outputLabel: string;
  outputValue: string;
  assumptions: string;
  status: 'VALID' | 'WARNING';
  note?: string;
}

export interface Att2ValidationCheck {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}
