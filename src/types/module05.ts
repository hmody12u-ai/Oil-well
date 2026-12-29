export type HydraulicDataClass =
  | 'SOURCE DATA'
  | 'DERIVED DATA'
  | 'CONCEPTUAL VISUALIZATION';

export type HydraulicSectionId = 'hyd-8-5' | 'hyd-6-0';

export type Module05NavId =
  | 'overview'
  | 'hyd-8-5'
  | 'hyd-6-0'
  | 'circulation'
  | 'pressure-loss'
  | 'annular-velocity'
  | 'verified-params'
  | 'original-charts'
  | 'hole-cleaning';

export type PressureLossCategoryId =
  | 'max_pump'
  | 'system_loss'
  | 'string_loss'
  | 'annulus_loss'
  | 'bit_loss';

export type HydraulicPartId =
  | 'mud_pump'
  | 'standpipe'
  | 'drill_string_flow'
  | 'bit_nozzles'
  | 'annulus_return'
  | 'cuttings_bed'
  | 'horizontal_interval'
  | 'surface_return';

export interface HydraulicCurveLegendItem {
  id: string;
  label: string;
  colorHex: string;
  lineStyle: 'solid' | 'dashed' | 'dotted' | 'dashdot';
  descriptionEn: string;
  descriptionAr: string;
  isCritical?: boolean;
  pumpRateM3Min?: number;
  categoryId?: PressureLossCategoryId;
}

export interface OriginalHydraulicChartAsset {
  id: string;
  sectionId: HydraulicSectionId;
  chartKind: 'pressure_loss' | 'annular_velocity';
  title: string;
  caption: string;
  imagePath: string;
  alt: string;
  xAxisLabel: string;
  yAxisLabel: string;
  axisRangeNote: string;
  sourceNote?: string;
}

export interface HydraulicSectionData {
  id: HydraulicSectionId;
  shortLabel: string;
  title: string;
  subtitle: string;
  holeSizeLabel: string;
  accentHex: string;
  accentTextClass: string;
  accentBgClass: string;
  accentBorderClass: string;
  depthIntervalDisplay: string;
  minCleaningFlowRateM3Min: number;
  minCleaningFlowRateLabel: string;
  pressureLossChart: OriginalHydraulicChartAsset;
  annularVelocityChart: OriginalHydraulicChartAsset;
  pressureLossLegend: HydraulicCurveLegendItem[];
  annularVelocityLegend: HydraulicCurveLegendItem[];
  pumpRateMaxLabel: string;
  pressureAxisMaxLabel: string;
  annularAxisRangeLabel: string;
  depthAxisRangeLabel: string;
  sectionSummaryEn: string;
  sectionSummaryAr: string;
}

export interface VerifiedHydraulicParamRow {
  key: string;
  parameter: string;
  unit: string;
  val85Upper: string; // 2826.5 - 3350 m
  val85Lower: string; // 3350 - 4203.59 m
  val60: string;      // 4203.59 - 4563.87 m
  conversionNote?: {
    formula: string;
    val85UpperConv: string;
    val85LowerConv: string;
    val60Conv: string;
    convUnit: string;
  };
}

export interface HydraulicPartGuide {
  id: HydraulicPartId;
  titleEn: string;
  titleAr: string;
  accentHex: string;
  roleAr: string;
  physicsAr: string;
  stepsAr: string[];
  bucsValueAr: string;
}

export interface Module05AnimState {
  running: boolean;
  speed: number;
  timeSec: number;
}
