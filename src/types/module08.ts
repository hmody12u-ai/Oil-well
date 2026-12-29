export type M8TagCategory =
  | 'SOURCE STRUCTURE'
  | 'EDUCATIONAL CONCEPT'
  | 'CONCEPTUAL VISUALIZATION'
  | 'OMITTED FOR SAFETY';

export type M8HoleSizeId = '26' | '16' | '12-1/4' | '8-1/2' | '6';

export type M8BitType = 'PDC' | 'Tri-cone';

export type M8RemarkType = 'Drill Cement & Accessories' | 'Drill Ahead';

export type M8ConceptFocus = 'all' | 'wob' | 'rpm' | 'flow';

export type Module08NavId =
  | 'overview'
  | 'hole-sizes'
  | 'bit-comparison'
  | 'wob'
  | 'rpm'
  | 'flow-rate'
  | 'relationships'
  | 'simulation'
  | 'source-notes';

export interface M8AnimState {
  running: boolean;
  speed: number;
  timeSec: number;
}

export interface M8HoleSizeMeta {
  id: M8HoleSizeId;
  display: string;
  label: string;
  depthInterval: string;
  casingSummary: string;
  boreScale: number; // purely visual schematic relative wall spacing (not engineering ratio)
  bitTypesInTable: M8BitType[];
  rowCount: number;
  accentTextClass: string;
  accentBorderClass: string;
  accentBgClass: string;
  accentHex: string;
  educationalRole: string;
}

export interface M8TableRow {
  id: string;
  rowNumber: number;
  holeSizeId: M8HoleSizeId;
  holeSizeDisplay: string;
  bitType: M8BitType;
  remark: M8RemarkType;
  sourceNoteDetail?: string;
  hasUnitWob: string;
  hasUnitRpm: string;
  hasUnitFlow: string;
  omittedLabel: string;
}

export interface M8RelationshipItem {
  id: string;
  pair: string;
  concepts: Array<'wob' | 'rpm' | 'flow'>;
  headline: string;
  qualitativeExplanation: string;
  keyTakeaways: string[];
  tag: M8TagCategory;
}

export interface M8ValidationCheck {
  name: string;
  passed: boolean;
  detail: string;
}
