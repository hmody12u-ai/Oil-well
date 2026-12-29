export type FrictionDataClass =
  | 'SOURCE DATA'
  | 'DERIVED DATA'
  | 'SIMULATED ESTIMATE'
  | 'CONCEPTUAL VISUALIZATION';

export type FrictionSectionId = 'sec-8-5' | 'sec-7-0' | 'sec-6-0';

export type Module04NavId =
  | 'overview'
  | 'sec-8-5'
  | 'sec-7-0'
  | 'sec-6-0'
  | 'whatif-lab'
  | 'comparison'
  | 'original-charts'
  | 'schematic'
  | 'education';

export type OperationKey =
  | 'back_reaming'
  | 'pooh'
  | 'rotating'
  | 'rih'
  | 'rotating_off_bottom'
  | 'sliding';

export type WellborePartId =
  | 'derrick_crown'
  | 'top_drive_hook'
  | 'vertical_section'
  | 'build_curve'
  | 'hole_8_5'
  | 'casing_7_0'
  | 'casing_shoe'
  | 'hole_6_0'
  | 'drill_string'
  | 'drill_bit'
  | 'contact_wall';

export interface WellborePartGuide {
  id: WellborePartId;
  titleEn: string;
  titleAr: string;
  badge: string;
  accentHex: string;
  realWorldRoleAr: string;
  physicsHappeningAr: string;
  stepByStepAr: string[];
  operationBehaviorAr: Record<OperationKey, string>;
  ifParamsIncreaseAr: string;
  bucsContextAr: string;
  riskWatchAr: string;
}

export interface ManualWhatIfInputs {
  sectionId: FrictionSectionId;
  casingFf: number;
  openHoleFf: number;
  bitTorqueNm: number;
  rpm: number;
  stringSpeedMpm: number;
  wobSlidingT: number;
  wobRotatingT: number;
  hookWeightT: number;
  rigCapacityT: number;
  buoyancyFactor: number;
}

export interface WhatIfStepTrace {
  stepNumber: number;
  titleAr: string;
  formula: string;
  substituted: string;
  resultText: string;
  explanationAr: string;
}

export interface WhatIfOpComparison {
  key: OperationKey;
  item: string;
  baseWohKn: number;
  simWohKn: number;
  deltaWohKn: number;
  pctWoh: number;
  baseTorqueNm: number;
  simTorqueNm: number;
  deltaTorqueNm: number;
  pctTorque: number;
  torqueNote?: string;
}

export interface WhatIfPreset {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  apply: (base: ManualWhatIfInputs) => ManualWhatIfInputs;
}

export interface WhatIfSummary {
  sectionId: FrictionSectionId;
  effectiveFfBase: number;
  effectiveFfSim: number;
  ffRatio: number;
  neutralWohKn: number;
  baseDragSpreadKn: number;
  simDragSpreadKn: number;
  deltaDragSpreadKn: number;
  basePeakWohKn: number;
  simPeakWohKn: number;
  basePeakTorqueNm: number;
  simPeakTorqueNm: number;
  baseRigUtilPct: number;
  simRigUtilPct: number;
  rigCapacityKn: number;
  estimatedWeightTransferLossPct: number;
  statusLevel: 'safe' | 'watch' | 'critical';
  statusTitleAr: string;
  statusSummaryAr: string;
  keyDiffsAr: string[];
  operations: WhatIfOpComparison[];
  steps: WhatIfStepTrace[];
}

export interface FrictionOperationRow {
  key: OperationKey;
  item: string;
  wohKn: number;
  torqueNm: number;
  torqueNote?: string;
  dataClass: 'SOURCE DATA';
}

export interface CalculatingCondition {
  key: string;
  label: string;
  valueDisplay: string;
  numericValue: number | null;
  unit: string;
  isMissing?: boolean;
  dataClass: 'SOURCE DATA';
}

export interface OriginalChartAsset {
  id: string;
  title: string;
  caption: string;
  chartType: 'torque' | 'tension';
  imagePath: string;
  alt: string;
  axisSummary: string;
}

export interface FrictionSectionData {
  id: FrictionSectionId;
  shortLabel: string;
  title: string;
  subtitle: string;
  accentHex: string;
  accentTextClass: string;
  accentBgClass: string;
  accentBorderClass: string;
  depthLabel: string;
  depthValueM: number;
  holeOrCasingSize: string;
  isCasingRun: boolean;
  operations: FrictionOperationRow[];
  conditions: CalculatingCondition[];
  originalCharts: OriginalChartAsset[];
  missingChartNote?: string;
  engineeringSummary: string;
}

export interface EducationTopic04 {
  id: string;
  question: string;
  answer: string;
}

export interface Module04AnimState {
  running: boolean;
  speed: number;
  timeSec: number;
}
