export type Module11NavId =
  | 'overview'
  | 'casing-overview'
  | 'slurry-concepts'
  | 'lead-tail'
  | 'equipment'
  | 'float-equipment'
  | 'stage-collar'
  | 'liner-cementing'
  | 'annular-placement'
  | 'animation-studio'
  | 'quality-concepts'
  | 'source-notes';

export type CasingProgramId = '20-in' | '13-3-8-in' | '9-5-8-in' | '7-in-liner';

export type CementEquipmentId =
  | 'cementing-head'
  | 'cementing-lines'
  | 'float-shoe'
  | 'float-collar'
  | 'stage-collar'
  | 'liner-hanger'
  | 'centralizer'
  | 'casing'
  | 'cement-plug'
  | 'accessories';

export type M11TagCategory =
  | 'SOURCE'
  | 'SOURCE REFERENCE'
  | 'EDUCATIONAL CONCEPT'
  | 'ANIMATED SCHEMATIC'
  | 'REQUIRES VERIFICATION';

export type CementQualityCaseId =
  | 'good-coverage'
  | 'incomplete-coverage'
  | 'channeling'
  | 'migration-paths'
  | 'zonal-isolation';

export interface M11AnimState {
  running: boolean;
  speed: number;
  timeSec: number;
  /** Progress 0..1 for scrubbing/step exploration */
  progress: number;
}

export interface M11ViewportState {
  zoom: number;
  panX: number;
  panY: number;
}

export interface M11CasingProgramRow {
  id: CasingProgramId;
  casingSizeLabel: string;
  shortLabel: string;
  topOfCement: string;
  cementClass: string;
  slurryDensityRaw: string;
  excessRaw: string;
  cementingMethod: string;
  methodCategory: 'inner-cementing' | 'single-stage' | 'two-stage' | 'liner';
  hasLeadTailDistinction: boolean;
  specialFeatureTag: string;
  educationalSummary: string;
  keyDistinctions: string[];
  verificationNote?: string;
  accentTextClass: string;
  accentBorderClass: string;
  accentBgClass: string;
  barColor: string;
}

export interface M11EquipmentItem {
  id: CementEquipmentId;
  order: number;
  name: string;
  systemZone: string;
  generalPurpose: string;
  positionInSystem: string;
  educationalExplanation: string;
  relatedCasings: string;
}

export interface M11QualityCase {
  id: CementQualityCaseId;
  title: string;
  shortTitle: string;
  isolationLevel: 'Effective' | 'Reduced' | 'Compromised';
  summary: string;
  engineeringImportance: string;
  visualCue: string;
}

export interface M11ValidationCheck {
  name: string;
  passed: boolean;
  detail: string;
}

export interface M11ReferencePlate {
  id: string;
  title: string;
  src: string;
  category: string;
  description: string;
  attribution: string;
}
