export type LifecycleProvenance =
  | 'BUCS-151H SOURCE DATA'
  | 'USER-ENTERED DATA'
  | 'CALCULATED VALUE'
  | 'ILLUSTRATIVE ASSUMPTION'
  | 'FIELD VERIFIED (ACTUAL)';

export type Module18TabId =
  | 'lifecycle'
  | 'completion'
  | 'production'
  | 'evaluation'
  | 'report';

export type CompletionType = 'open-hole' | 'slotted-liner' | 'sand-screen';
export type ArtificialLiftType = 'natural' | 'gas-lift' | 'esp';

export interface CalcIntegrityCard {
  id: string;
  title: string;
  equation: string;
  inputsSummary: string;
  outputValue: string;
  unit: string;
  assumptions: string;
  sourceTag: string;
  provenance: LifecycleProvenance;
  validationStatus: 'VALID' | 'WARNING' | 'NEEDS INPUT';
  validationNote?: string;
}

export interface SharedWellParameters {
  // Coupled geometry / drilling parameters (seeded verbatim from BUCS-151H source!)
  mb21TopTvdM: number; // source: 3844.7
  tdTvdM: number; // source: 3850.7
  tdMdM: number; // source: 4563.87
  lateralLengthM: number; // source: 360.27
  finalHoleDiameterIn: number; // source: 6.0
  liner7IdIn: number; // source: 6.184
  liner7OdIn: number; // source: 7.0
  linerShoeMdM: number; // source: 4201.0
  cementExcessPct: number; // illustrative editable excess for 6" / 7" check
  activeMudWeightGcm3: number; // source Sec. 13.5.4: 1.20 g/cm³ (6" hole)
  owcSouthDomeTvdssM: number; // source Sec. 2.2: -3885 m TVDSS

  // Coupled reservoir / PVT parameters (PVT from Table 2-1 BU-1; petrophysics illustrative/user-entered!)
  initialPressurePsig: number; // source BU-1: 6350
  currentPressurePsig: number; // source BU-1: 5240
  bubblePointPsig: number; // source BU-1: 2660
  apiGravityDeg: number; // source BU-1: 22.5
  oilViscosityCp: number; // source BU-1: 0.96
  initialGorScfBbl: number; // source BU-1: 645
  oilFvfRbStb: number; // source BU-1: 1.41
  tempGradientCPer100m: number; // source range 1.6–2.9 (default midpoint 2.25)

  // Missing from drilling PDF — explicitly marked ILLUSTRATIVE / USER-ENTERED
  permeabilityMd: number;
  kvKhRatio: number;
  netPayThicknessM: number;
  porosityFrac: number;
  waterSaturationFrac: number;
  drainageRadiusM: number;
  skinFactor: number;

  // Completion configuration (explicitly deferred in drilling program!)
  completionType: CompletionType;
  tubingOdIn: number;
  tubingIdIn: number;
  packerDepthMdM: number;
  wellheadPressurePsig: number;
  chokeSize64th: number;
  artificialLift: ArtificialLiftType;
  gasLiftDepthMdM: number;
  espBoostPsi: number;

  // Production forecast controls (illustrative model parameters)
  initialWaterCutPct: number;
  maxWaterCutPct: number;
  waterBreakthroughMonths: number;
  pressureDeclinePctPerYear: number;
  forecastMonths: number;
}

export interface OperationalDecisionRecord {
  id: string;
  stageCode: string;
  dateLabel: string;
  category: 'Geology / Loss' | 'Well Control' | 'Schedule Audit' | 'HSE / H₂S' | 'Completion' | 'Production';
  issue: string;
  decision: string;
  sourceRef: string;
  provenance: LifecycleProvenance;
}

export interface NodalPoint {
  qLiquidStbd: number;
  pwfIprPsig: number;
  pwfVlpPsig: number;
}

export interface OperatingPoint {
  flows: boolean;
  qLiquidStbd: number;
  qOilStbd: number;
  qWaterStbd: number;
  qGasMmscfd: number;
  pwfPsig: number;
  drawdownPsig: number;
  productivityIndexStbdPsi: number;
  belowBubblePoint: boolean;
  note: string;
}

export interface MonthlyForecastPoint {
  month: number;
  year: number;
  resPressurePsig: number;
  waterCutPct: number;
  qLiquidStbd: number;
  qOilStbd: number;
  qWaterStbd: number;
  qGasMmscfd: number;
  gorScfBbl: number;
  cumOilMMstb: number;
  cumWaterMMstb: number;
  cumGasBscf: number;
}

export interface CoupledEngineeringResults {
  // Construction & Well Integrity
  tdTvdssM: number;
  owcStandoffM: number;
  reservoirTempC: number;
  mudHydrostaticMpa: number;
  mudHydrostaticPsig: number;
  overbalancePsig: number;
  openHoleVolM3: number;
  annularCementCheckM3: number;
  radialClearanceMm: number;
  lateralDrainageAreaKm2: number;
  estimatedOoipMMstb: number;
  // Production Nodal & Forecast
  nodalCurve: NodalPoint[];
  operatingPoint: OperatingPoint;
  forecast: MonthlyForecastPoint[];
  integrityCards: CalcIntegrityCard[];
  warnings: string[];
}
