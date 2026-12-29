export type Module02DataCategory =
  | 'SOURCE INFORMATION'
  | 'PLANNED'
  | 'SIMULATED'
  | 'CONCEPTUAL';

export type Module02NavSectionId =
  | 'overview'
  | 'maps'
  | 'stratigraphy'
  | 'reservoir'
  | 'pressure-temp'
  | 'fluids'
  | 'risks'
  | 'injector'
  | 'source-review';

export interface Module02Record {
  id: string;
  section: string;
  name: string;
  value: string;
  unit: string;
  printedPage: string;
  pdfPage: string;
  status: Module02DataCategory;
  explanation: string;
  verificationFlag?: string;
}

export type LithologyPatternType =
  | 'sandstone_evaporite'
  | 'evaporite_shale'
  | 'limestone'
  | 'mudstone'
  | 'packstone'
  | 'grainstone'
  | 'wackestone'
  | 'mixed_packstone_mudstone'
  | 'shale_sand';

export interface FormationItem {
  id: string;
  name: string;
  orderIndex: number;
  summary: string;
  pattern: LithologyPatternType;
  color: string;
  accent: string;
  highlightNote?: string;
  sourceTerminology: string;
  printedPage: string;
  pdfPage: string;
  verificationFlag?: string;
}

export interface MishrifZoneItem {
  id: string;
  code: string;
  formation: string;
  isMainPayZone: boolean;
  lithologyDescription: string;
  sourceTerminology: string;
  pattern: LithologyPatternType;
  secondaryPattern?: LithologyPatternType;
  fill: string;
  stroke: string;
  relativeThickness: number; // Illustrative schematic thickness only (not scaled metres)
  printedPage: string;
  pdfPage: string;
  notes: string;
}

export interface OwcRecord {
  id: string;
  zone: string;
  sector: string;
  depthValue: number; // Negative value preserved verbatim from source
  depthDisplay: string;
  datumLabel: string;
  reservoirType: string;
  driveNote: string;
  printedPage: string;
  pdfPage: string;
  verificationFlag?: string;
}

export interface Table21Row {
  id: string;
  parameter: string;
  unit: string;
  value: number;
  valueDisplay: string;
  explanation: string;
  sourceTag: string;
  printedPage: string;
  pdfPage: string;
}

export type RiskCategory =
  | 'Formation-related concerns'
  | 'Fluid-related concerns'
  | 'Structural concerns'
  | 'Gas composition awareness'
  | 'Data uncertainty';

export interface RiskHintItem {
  id: string;
  order: number;
  title: string;
  category: RiskCategory;
  targetInterval: string;
  sourceStatement: string;
  educationalNote: string;
  severityVisual: 'advisory' | 'caution' | 'hazard';
  printedPage: string;
  pdfPage: string;
  verificationFlag?: string;
}

export interface GasComponentRecord {
  id: string;
  formation: string;
  component: 'CO₂' | 'H₂S';
  minPct: number;
  maxPct: number;
  rangeDisplay: string;
  note: string;
  printedPage: string;
  pdfPage: string;
}

export interface FigureReference {
  id: string;
  figureNumber: string;
  title: string;
  section: string;
  printedPage: string;
  pdfPage: string;
  discrepancyNote?: string;
  statusNote: string;
}

export interface GlossaryItem02 {
  acronym: string;
  fullName: string;
  definition: string;
  distinction: string;
  exampleInSource: string;
}

export interface GeoAnimState {
  running: boolean;
  speed: number;
  timeSec: number;
}
