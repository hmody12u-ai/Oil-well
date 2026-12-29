export type WcProvenance =
  | 'SOURCE DOCUMENT DATA'
  | 'VERIFIED TECHNICAL DATA'
  | 'USER-ENTERED DATA'
  | 'DEMONSTRATION DATA'
  | 'PENDING VERIFICATION';

export type WcTabId =
  | 'dashboard'
  | 'bop'
  | 'equipment'
  | 'principles'
  | 'kick'
  | 'calc'
  | 'barriers'
  | 'training';

export type WcEquipmentArtwork =
  | 'bop-stack'
  | 'annular'
  | 'ram'
  | 'choke-manifold'
  | 'kill-line'
  | 'choke-line'
  | 'standpipe'
  | 'drill-string'
  | 'mud-pumps'
  | 'mud-tanks'
  | 'drill-pipe'
  | 'casing'
  | 'wellhead';

export interface WcEquipmentSpec {
  id: string;
  tagId: string;
  name: string;
  category: 'Surface Containment' | 'Manifolds & Lines' | 'Circulating System' | 'Tubulars & Wellhead';
  artwork: WcEquipmentArtwork;
  pressureRating: string;
  pressureProvenance: WcProvenance;
  functionSummary: string;
  mainComponents: string[];
  inspectionAwareness: string[];
  educationalNote: string;
  sourceRef: string;
  provenance: WcProvenance;
}

export interface WcBopComponentInfo {
  id: string;
  label: string;
  shortLabel: string;
  stackScope: 'both' | '2nd' | 'deep';
  pressure2nd: string;
  pressureDeep: string;
  mechanicalFunction: string;
  connectionArrangement: string;
  inspectionFocus: string;
  maintenanceNote: string;
  sourceRef: string;
  provenance: WcProvenance;
}

export interface WcPrincipleConcept {
  id: string;
  title: string;
  group: 'Barriers' | 'Pressures' | 'Well Events';
  summary: string;
  keyRelation: string;
  bucsContext: string;
  visualState: 'overbalanced' | 'balanced' | 'underbalanced' | 'fracture';
  provenance: WcProvenance;
}

export interface WcKickToleranceRow {
  id: string;
  sectionLabel: string;
  subsectionRef: string;
  mudWeightGcm3: number;
  formationFluid: string;
  formationStrengthLabel: string;
  formationStrengthGcm3: number;
  shoeDepthMdM: number | null;
  shoeDepthNote: string;
  kickDensityMarginGcm3: number;
  influxVolumeM3: number;
  safetyMarginGcm3: number;
  killingFlowrateM3Min: number;
  maxAllowableInfluxText: string;
  conclusion: string;
  provenance: WcProvenance;
}

export type WcKickScenarioId =
  | 'normal'
  | 'pit-gain'
  | 'flow-increase'
  | 'drilling-break-gas'
  | 'return-loss';

export interface WcKickScenarioDef {
  id: WcKickScenarioId;
  title: string;
  severity: 'Nominal' | 'Caution' | 'Warning' | 'Alert';
  indicatorSummary: string;
  whyItMatters: string;
  educationalAwareness: string;
  sourceRuleLink: string;
  pitTrend: number[];
  flowOutTrend: number[];
  gasTrend: number[];
  ropTrend: number[];
  bopSuggestedState: 'open' | 'monitor' | 'shut-in-edu';
}

export type WcBarrierGroup = 'Primary Barrier' | 'Secondary Barrier';

export type WcBarrierDemoStatus =
  | 'Pending Verification'
  | 'Intact (Demo)'
  | 'Degraded (Demo)';

export interface WcBarrierElement {
  id: string;
  name: string;
  group: WcBarrierGroup;
  purpose: string;
  failureImpact: string;
  verificationBasis: string;
  defaultStatus: WcBarrierDemoStatus;
  sourceRef: string;
  provenance: WcProvenance;
}

export interface WcBarrierNoteRecord {
  elementId: string;
  status: WcBarrierDemoStatus;
  note: string;
  updatedAt: string;
  provenance: WcProvenance;
}

export interface WcTrainingScenario {
  id: string;
  title: string;
  focusArea: string;
  difficulty: 'Foundational' | 'Intermediate' | 'Engineering';
  situation: string;
  visualMode: 'normal' | 'flow' | 'pit' | 'gas' | 'barrier-loss' | 'bop' | 'assessment';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceRef: string;
}

export interface WcSourceRequirementGroup {
  id: string;
  code: string;
  title: string;
  items: string[];
  provenance: WcProvenance;
}

export interface WcValidationCheck {
  name: string;
  passed: boolean;
  detail: string;
}
