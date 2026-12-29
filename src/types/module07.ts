export type BhaDataClass =
  | 'SOURCE DATA'
  | 'VERIFIED EXTERNAL REFERENCE'
  | 'CONCEPTUAL VISUALIZATION'
  | 'NEEDS VERIFICATION';

export type BhaHoleSizeId = '26' | '16' | '12-1/4' | '8-1/2' | '6';

export type BhaFilterCategory =
  | 'All'
  | 'Drill Ahead'
  | 'Cement / Drill Cement'
  | 'Vertical Drill'
  | 'Wiper Trip'
  | 'PCL Logging'
  | 'If Applicable';

export type BhaComponentKind =
  | 'pdc_bit'
  | 'tricone_bit'
  | 'bit_sub'
  | 'dc'
  | 'nmdc'
  | 'stab'
  | 'motor'
  | 'rss'
  | 'fv'
  | 'float_sub'
  | 'mwd_sub'
  | 'mwd'
  | 'lwd'
  | 'nmdp'
  | 'hwdp'
  | 'dp'
  | 'jar'
  | 'fj'
  | 'agitator'
  | 'pcl'
  | 'xo';

export type Module07NavId =
  | 'overview'
  | 'encyclopedia'
  | 'by-hole-size'
  | 'motor-rss'
  | 'mwd-lwd'
  | 'pcl'
  | 'wiper-trips'
  | 'schematic'
  | 'source-notes';

export interface BhaAnimState {
  running: boolean;
  speed: number;
  timeSec: number;
}

export interface BhaSequenceItem {
  id: string;
  kind: BhaComponentKind;
  rawLabel: string;
  sizeDisplay: string;
  quantity: number | null;
  quantityLabel?: string;
  detailNote?: string;
  needsVerification?: boolean;
  verificationNote?: string;
}

export interface BhaConfiguration {
  id: string;
  code: string;
  title: string;
  holeSizeId: BhaHoleSizeId;
  holeSizeDisplay: string;
  bitType: 'PDC' | 'Tri-cone' | 'Logging (No Bit)';
  mainToolsSummary: string;
  sourceNote: string;
  filterCategories: Exclude<BhaFilterCategory, 'All'>[];
  rawSourceString: string;
  sequence: BhaSequenceItem[]; // ordered bottom-to-top exactly as listed in source
  hasMotor: boolean;
  hasRss: boolean;
  hasMwd: boolean;
  hasLwd: boolean;
  hasAgitator: boolean;
  isPcl: boolean;
  isWiperTrip: boolean;
  needsVerificationNote?: string;
}

export interface BhaEncyclopediaEntry {
  kind: BhaComponentKind;
  abbreviation: string;
  fullName: string;
  expansionVerified: boolean;
  expansionStatusNote: string;
  sourceSizes: string[];
  category: 'Bit' | 'Tubular' | 'Steering & Stabilization' | 'Downhole Measurement' | 'Valve / Sub' | 'Jar & Friction' | 'Logging';
  accentHex: string;
  purpose: string;
  dataClass: BhaDataClass;
}

export interface BhaHoleSizeInfo {
  id: BhaHoleSizeId;
  display: string;
  shortLabel: string;
  depthInterval: string;
  casingContext: string;
  accentHex: string;
  accentTextClass: string;
  accentBgClass: string;
  accentBorderClass: string;
}

export interface BhaVerificationItem {
  id: string;
  configs: string;
  rawText: string;
  issue: string;
  status: string;
}

export interface Module07ValidationCheck {
  name: string;
  passed: boolean;
  detail: string;
}
