export type Att4TabId =
  | 'unit'
  | 'engineering'
  | 'gas'
  | 'cuttings'
  | 'pressure'
  | 'operations';

export type Att4ScenarioId =
  | 'normal'
  | 'drill-break'
  | 'bit-balling'
  | 'blank-nozzle'
  | 'lost-nozzle'
  | 'pump-leak'
  | 'stuck-pipe'
  | 'gas-kick'
  | 'lost-circ'
  | 'connection-gas'
  | 'trip-gas';

export type Att4SensorId =
  | 'hookload'
  | 'rop-depth'
  | 'torque'
  | 'rpm'
  | 'spp'
  | 'casing-p'
  | 'spm-flow'
  | 'flow-out'
  | 'pvt-pit'
  | 'mw-temp-cond'
  | 'gas-trap'
  | 'chromatograph'
  | 'h2s-sensors'
  | 'daq-cabin';

export interface Att4ManualInputs {
  depthMdM: number;
  hookLoadKn: number;
  wobKn: number;
  ropMhr: number;
  torqueKnm: number;
  rpm: number;
  sppMpa: number;
  casingPressMpa: number;
  spm: number;
  flowRateLpm: number;
  flowOutPct: number;
  pitVolM3: number;
  pvtDeltaM3: number;
  mwInGcm3: number;
  mwOutGcm3: number;
  tempInC: number;
  tempOutC: number;
  condInMsCm: number;
  condOutMsCm: number;
  backgroundGasPct: number;
  totalGasPct: number;
  co2Pct: number;
  h2sPpm: number;
  normalTrendDc: number;
  /** Chrom components (%) */
  c1Pct: number;
  c2Pct: number;
  c3Pct: number;
  ic4Pct: number;
  nc4Pct: number;
  ic5Pct: number;
  nc5Pct: number;
}

export interface Att4DaqSnapshot extends Att4ManualInputs {
  tickSec: number;
  /** Calculated drilling/pressure indices */
  dExponent: number;
  dcExponent: number;
  sigmaExponent: number;
  eqMudDensityGcm3: number;
  /** Source-specific H2S alarm tier per BUCS-151H Att. IV p. 159 */
  h2sAlarmTier: 'NORMAL (<10 ppm)' | 'REMINDER (<10 ppm active)' | 'TLV ALARM (≥15 ppm)' | 'DANGEROUS (>25 ppm)';
  gasThresholdPct: number;
  gasThresholdExceeded: boolean;
  /** Educational gas ratios (clearly separated from raw source) */
  wetnessRatioPct: number;
  balanceRatio: number;
  characterRatio: number;
  scenarioDiagnosis: string;
  abnormalFlag: boolean;
}

export interface Att4SensorSpec {
  id: Att4SensorId;
  name: string;
  location: string;
  measuredVar: string;
  sourceRef: string;
  purpose: string;
  maintenanceNote: string;
}

export interface Att4DiagnosticRule {
  scenarioId: Att4ScenarioId;
  title: string;
  signature: string;
  suggestedAction: string;
  sourcePageRef: string;
}

export interface Att4CuttingsSample {
  sampleDepthM: number;
  lithology: string;
  percentagePct: number;
  color: string;
  hardness: string;
  grainSize: string;
  shape: string;
  mineralComp: string;
  porosity: string;
  wetFluorescence: string;
  dryFluorescence: string;
  oilinessGrade: string;
  isHydrocarbonZone: boolean;
  ovenTempC: number;
  notes: string;
}

export interface Att4OpsChecklistItem {
  id: string;
  module: string;
  sourcePageRef: string;
  requirement: string;
  category: 'Preparation' | 'Calibration' | 'Tripping' | 'Casing & Cement' | 'Wireline' | 'Well Test' | 'Well Control';
}

export interface Att4ValidationCheck {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}
