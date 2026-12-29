export type M9TagCategory =
  | 'SOURCE DATA'
  | 'PLANNED CALCULATION'
  | 'CONCEPTUAL VISUALIZATION'
  | 'SOURCE NOTE';

export type M9HydraulicColId =
  | '16'
  | '12-1/4'
  | '8-1/2-upper'
  | '8-1/2-lower'
  | '6';

export type M9DrillSizeId = '16' | '12-1/4' | '8-1/2' | '6';

export type M9OperationName =
  | 'Ream'
  | 'POOH'
  | 'Rotary Drilling'
  | 'RIH'
  | 'Rotary off bottom'
  | 'Slide Drilling';

export type M9CasingId = '13-3/8' | '9-5/8' | '7' | '7-rotary';

export type M9SimMode = 'hydraulic' | 'drilling' | 'casing';

export type Module09NavId =
  | 'overview'
  | 'hydraulics'
  | 'drilling-torque'
  | 'casing-running'
  | 'simulator'
  | 'source-notes';

export interface M9AnimState {
  running: boolean;
  speed: number;
  timeSec: number;
}

export interface M9HydraulicRecord {
  id: M9HydraulicColId;
  holeSizeLabel: string;
  shortLabel: string;
  intervalM: string;
  mwGcm3: number;
  flowRateLmin: number;
  rpmDisplay: string;
  nozzleDisplay: string;
  sppPsi: number;
  nozzleLossPsi: number;
  bitHydraulicPowerHhp: number;
  jettingVelocityMs: number;
  jetImpactForceLb: number;
  ecdOnBottomGcm3: number;
  minAnnulusVelocityMs: number;
  accentHex: string;
  accentTextClass: string;
  accentBorderClass: string;
  accentBgClass: string;
}

export interface M9DrillingTorqueValue {
  wohKn: number;
  torqueNm: number | null; // null means source printed dash ("---" / "----")
  rawTorqueDisplay: string;
}

export interface M9DrillingTorqueRow {
  operation: M9OperationName;
  values: Record<M9DrillSizeId, M9DrillingTorqueValue>;
}

export interface M9CasingRecord {
  id: M9CasingId;
  casingOdInch: string;
  shortLabel: string;
  unitWeightPpf: string;
  runningDepthM: string;
  trippingOutWeightKn: number;
  runningInWeightKn: number;
  torqueNm: number | null;
  rawTorqueDisplay: string;
  accentHex: string;
  accentTextClass: string;
  accentBorderClass: string;
  accentBgClass: string;
}

export interface M9ValidationCheck {
  name: string;
  passed: boolean;
  detail: string;
}
