export type BitDataClass =
  | 'SOURCE DATA'
  | 'VERIFIED EXTERNAL REFERENCE'
  | 'CONCEPTUAL VISUALIZATION';

export type BitSizeId = '26' | '16' | '12-1/4' | '8-1/2' | '6';

export type BitType = 'PDC' | 'Tricone';

export type Module06NavId =
  | 'overview'
  | 'sec-26'
  | 'sec-16'
  | 'sec-12-25'
  | 'sec-8-5'
  | 'sec-6'
  | 'comparison'
  | 'wellbore'
  | 'inventory'
  | 'animations'
  | 'education';

export interface Module06AnimState {
  running: boolean;
  speed: number;
  timeSec: number;
}

export interface BitPlanRecord {
  id: string;
  rowOrder: number;
  sizeId: BitSizeId;
  sizeDisplay: string;
  sizeInchesNumeric: number;
  type: BitType;
  sourceTypeLabel: string;
  model: string;
  iadcCode: string;
  iadcMeaningGeneral: string;
  manufacturer: string;
  sourceManufacturerSpelling: string;
  manufacturerSpellingDiscrepancy: boolean;
  plannedQuantity: number;
  sourceNote: string;
  intendedUseCategory: 'Primary Drill Ahead' | 'Drill Ahead & Backup' | 'Wiper Trip / Backup' | 'Backup / Wiper Trip / Drill Out Cement';
  photoPath: string;
  photoAlt: string;
  photoNote: string;
  photoReusedInSource: boolean;
  sourcePhotoBg: 'light' | 'dark';
  dataClass: BitDataClass;
  unavailableSpecs: string[];
}

export interface BitSectionSummary {
  sizeId: BitSizeId;
  navId: Module06NavId;
  sizeDisplay: string;
  shortLabel: string;
  title: string;
  diameterInches: number;
  depthIntervalDisplay: string;
  startDepthM: number;
  endDepthM: number;
  casingSummary: string;
  drillingContext: string;
  formationContext: string;
  accentHex: string;
  accentTextClass: string;
  accentBgClass: string;
  accentBorderClass: string;
  hasPdc: boolean;
  hasTricone: boolean;
}

export interface BitComponentGuide {
  id: string;
  name: string;
  role: string;
  detail: string;
  accentHex: string;
}

export interface BitEducationTopic {
  id: string;
  title: string;
  tag: BitDataClass;
  summary: string;
  points: string[];
}

export interface Module06ValidationCheck {
  name: string;
  passed: boolean;
  detail: string;
}
