export type Att3Provenance =
  | 'BUCS-151H SOURCE'
  | 'ENGINEERING ASSUMPTION'
  | 'TRAINING SCENARIO';

export type Att3JobId =
  | '20-in'
  | '13-3-8-in'
  | '9-5-8-s1'
  | '9-5-8-s2'
  | '7-in-liner';

export type Att3TabId =
  | 'simulator'
  | 'calculations'
  | 'trends'
  | 'diagnostics'
  | 'bondeval'
  | 'report';

export type Att3PhaseLabel =
  | 'Pre-Job Ready'
  | 'Pumping Preflush / Spacer'
  | 'Pumping Lead Slurry'
  | 'Pumping Tail Slurry'
  | 'Releasing Top Plug'
  | 'Displacing Cement'
  | 'Plug Bumped — Job Complete';

export type Att3EquipmentId =
  | 'bulk-silo'
  | 'jet-mixer'
  | 'cement-unit'
  | 'manifold'
  | 'treat-lines'
  | 'cement-head'
  | 'top-plug'
  | 'bottom-plug'
  | 'casing-centralizers'
  | 'float-collar'
  | 'float-shoe'
  | 'stage-hanger';

export interface Att3JobParams {
  holeIdIn: number;
  prevCasingIdIn: number;
  casingOdIn: number;
  casingIdIn: number;
  shoeDepthM: number;
  prevShoeDepthM: number;
  tocTargetM: number;
  shoeTrackLenM: number;
  leadLengthM: number;
  mudDensityGcm3: number;
  spacerDensityGcm3: number;
  spacerVolM3: number;
  leadDensityGcm3: number;
  tailDensityGcm3: number;
  leadExcessPct: number;
  tailExcessPct: number;
  pumpRateM3Min: number;
  slurryYieldLPerSack: number;
  sackWeightKg: number;
  frictionCoeff: number;
}

export interface Att3JobProfile {
  id: Att3JobId;
  shortLabel: string;
  title: string;
  casingLabel: string;
  cementingType: string;
  methodCategory: 'inner-string' | 'single-stage' | 'two-stage-s1' | 'two-stage-s2' | 'liner';
  sourcePageRef: string;
  cementClass: string;
  sourceLeadDensNote: string;
  sourceTailDensNote: string;
  sourceExcessNote: string;
  sourceThickeningMin: string;
  sourceFluidLossMl: string;
  sourceDisplacementM3: number | null;
  sourceCentralizers: string;
  accessoriesSummary: string;
  specialFeatureNote: string;
  pressureTestNote: string;
  defaultParams: Att3JobParams;
  sourceAuditFlags: string[];
  /** For training scenario fault injections */
  hasDvCollar?: boolean;
  dvDepthM?: number;
  isLiner?: boolean;
  linerTopM?: number;
}

export interface Att3VolumeBreakdown {
  casingCapM3PerM: number;
  openHoleAnnCapM3PerM: number;
  casedAnnCapM3PerM: number;
  totalCasingInternalM3: number;
  shoeTrackVolM3: number;
  displacementVolM3: number;
  leadBaseVolM3: number;
  leadVolWithExcessM3: number;
  tailBaseVolM3: number;
  tailVolWithExcessM3: number;
  totalSlurryBaseM3: number;
  totalSlurryWithExcessM3: number;
  estimatedLeadSacks: number;
  estimatedTailSacks: number;
  estimatedTotalSacks: number;
  estimatedCementTonnes: number;
  totalJobPumpVolM3: number;
  estPumpDurationMin: number;
}

export interface Att3SimStepState {
  cumVolM3: number;
  progressPct: number;
  elapsedMin: number;
  phase: Att3PhaseLabel;
  pumpRateM3Min: number;
  surfacePressureMpa: number;
  surfacePressurePsi: number;
  hydrostaticDeltaMpa: number;
  frictionPressureMpa: number;
  shoeEcdGcm3: number;
  bhpAtShoeMpa: number;
  returnFlowM3Min: number;
  /** Normalized 0..1 depth markers inside casing/workstring (0=surface, 1=shoe) */
  bottomPlugFrac: number | null;
  topPlugFrac: number | null;
  plugBumped: boolean;
  /** Fractions of annulus height (0=shoe, 1=surface) occupied by pumped fluids */
  spacerAnnTopFrac: number;
  spacerAnnBotFrac: number;
  leadAnnTopFrac: number;
  leadAnnBotFrac: number;
  tailAnnTopFrac: number;
  tailAnnBotFrac: number;
  /** Casing segments for live animated drawing (0=surface, 1=shoe) */
  casingSegments: { topFrac: number; botFrac: number; color: string; label: string }[];
  annulusSegments: { topFrac: number; botFrac: number; color: string; label: string }[];
  statusWarning: string | null;
}

export interface Att3EquipmentItem {
  id: Att3EquipmentId;
  name: string;
  category: 'Surface Equipment' | 'Wellhead & Release' | 'Downhole Hardware';
  purpose: string;
  operatingPrinciple: string;
  simConnection: string;
}

export interface Att3DiagnosticProblem {
  id: string;
  title: string;
  severity: 'High' | 'Medium' | 'Critical';
  symptoms: string[];
  causes: string[];
  correctiveApproaches: string[];
  faultModeKey: 'none' | 'loss' | 'channeling' | 'flash-set' | 'high-friction';
}

export interface Att3BondArchetype {
  id: 'excellent' | 'free-pipe' | 'micro-annulus' | 'channeling';
  title: string;
  bondIndexPct: number;
  cblAmplitudeMv: number;
  casingArrivals: string;
  formationArrivals: string;
  interpretation: string;
  correctiveNote: string;
}

export interface Att3ScenarioExercise {
  id: string;
  title: string;
  jobId: Att3JobId;
  provenance: Att3Provenance;
  situation: string;
  question: string;
  options: { id: string; text: string; correct: boolean; explanation: string }[];
}

export interface Att3ValidationCheck {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}
