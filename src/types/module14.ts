export type M14SectionId =
  | 'pre-spud'
  | 'sec-26'
  | 'sec-16'
  | 'sec-12-14'
  | 'sec-8-12'
  | 'sec-6';

export type M14ChecklistStatus = 'Pending' | 'In Progress' | 'Completed' | 'Not Verified';

export type M14ViewMode = 'cross-section' | 'equipment';

export type M14DepthReference = 'TVD' | 'MD';

export type M14DataStatus =
  | 'Planned'
  | 'Predicted'
  | 'Calculated'
  | 'Actual Field Measurement'
  | 'Illustrative Only'
  | 'Source Information';

export type M14LithologyPatternId =
  | 'clay_sand'
  | 'anhydrite_shale'
  | 'anhydrite_shale_salt'
  | 'anhydrite_thick'
  | 'salt_massive'
  | 'anhydrite_dolomite'
  | 'dolomite_mix'
  | 'dolomite_sand_ls'
  | 'shale_ls'
  | 'arg_ls_marl_chert'
  | 'limestone'
  | 'arg_ls'
  | 'chalky_arg_ls'
  | 'arg_ls_marl_shale'
  | 'shale_ls_marl'
  | 'compact_ls'
  | 'ls_packstone'
  | 'grainstone';

export interface M14FormationLayer {
  id: string;
  order: number;
  name: string;
  shortName: string;
  era: 'Tertiary' | 'Cretaceous';
  group?: string;
  topTvdRtkb: number | null;
  topMdRtkb: number | null;
  baseTvdRtkb: number | null;
  baseMdRtkb: number | null;
  lithology: string;
  patternId: M14LithologyPatternId;
  color: string;
  accentBorder: string;
  isReservoir: boolean;
  isMainTarget?: boolean;
  isTdMarker?: boolean;
  status: M14DataStatus;
  notes?: string;
}

export interface M14CasingSectionSpec {
  id: string;
  parentCasingId: '20-in' | '13-3-8-in' | '9-5-8-in' | '7-in-liner';
  sectionLabel: string;
  holeSizeIn: string;
  holeSizeMm: number;
  odIn: string;
  odMm: number;
  topMdM: number;
  bottomMdM: number;
  lengthM: number;
  weightPpf: string;
  weightKgM: string;
  grade: string;
  connection: string;
  idMm: number;
  idIn: string;
  driftMm: number | null;
  driftIn: string;
  tocLabel: string;
  cementMethod: string;
  collapseMpa: number;
  burstMpa: number;
  yieldKn: number;
  torqueMinNm: number | null;
  torqueOptNm: number | null;
  torqueMaxNm: number | null;
  radialClearanceMm: number;
  radialClearanceIn: number;
  color: string;
  phaseId: M14SectionId;
  status: M14DataStatus;
  notes?: string;
}

export interface M14HoleSectionArchitecture {
  id: string;
  phaseId: M14SectionId;
  label: string;
  holeDiameterIn: string;
  holeDiameterMm: number;
  casingOrLiner: string;
  plannedStartMdM: number;
  plannedEndMdM: number;
  plannedEndTvdM: number;
  shoeDepthMdM: number | null;
  linerHangerMdM?: number;
  radialClearanceText: string;
  cementedIntervalText: string;
  openHoleIntervalText: string;
  accentColor: string;
  status: M14DataStatus;
  notes?: string;
}

export interface M14TrajectoryStation {
  md: number;
  inc: number;
  azi: number;
  tvd: number;
  ns: number;
  ew: number;
  vsect: number;
  closureAzi: number;
  dls: number;
  remark: string;
  phase: 'Vertical' | 'Build-up' | 'Tangent' | 'Turn / Build' | 'Horizontal';
}

export interface M14LayerVisibility {
  formations: boolean;
  lithology: boolean;
  casings: boolean;
  cement: boolean;
  openHole: boolean;
  drillString: boolean;
  bha: boolean;
  trajectory: boolean;
  reservoir: boolean;
  depthMeasurements: boolean;
  formationLabels: boolean;
}

export interface M14SelectedEntity {
  id: string;
  kind:
    | 'Formation'
    | 'Casing Section'
    | 'Casing Shoe'
    | 'Liner Hanger'
    | 'DV Collar'
    | 'Open Hole'
    | 'Wellhead'
    | 'Target'
    | 'Drill String / BHA';
  title: string;
  subtitle: string;
  status: M14DataStatus;
  fields: Array<{ label: string; value: string; dataStatus?: M14DataStatus }>;
  description: string;
  sourceRef: string;
}

export interface M14AnimState {
  running: boolean;
  speed: number;
  stepIndex: number;
  timeSec: number;
}

export interface M14DataField {
  label: string;
  plannedValue: string;
  actualValue: 'Not Available';
  tag: 'PLANNED' | 'SOURCE' | 'PREDICTED' | 'CALCULATED' | 'EDUCATIONAL CONCEPT' | 'REQUIRES VERIFICATION';
  note?: string;
}

export interface M14ProcedureStep {
  title: string;
  category: 'Preparation' | 'Drilling' | 'Casing / Liner' | 'Cementing' | 'Logging' | 'Wellhead' | 'Safety';
  description: string;
}

export interface M14SubsectionData {
  id: M14SectionId;
  code: string;
  shortLabel: string;
  title: string;
  holeSize: string;
  casingOrLiner: string;
  plannedTdLabel: string;
  plannedTvdLabel?: string;
  fluidConcept: string;
  accentColor: string;
  summary: string;
  sourceFlag?: string;
  riskHighlights: string[];
  dataFields: M14DataField[];
  steps: M14ProcedureStep[];
  equipmentHighlights: Array<{ name: string; role: string }>;
}

export interface M14PreSpudItem {
  id: string;
  category: 'Rig Move & Rig Up' | 'Pre-acceptance Operations' | 'Pre-spud Operations';
  item: string;
  detail: string;
  defaultStatus: M14ChecklistStatus;
}

export interface M14GlossaryTerm {
  term: string;
  definition: string;
}

export interface M14ValidationCheck {
  name: string;
  passed: boolean;
  detail: string;
}
