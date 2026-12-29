export type M10TagCategory =
  | 'SOURCE STRUCTURE'
  | 'OMITTED FOR SAFETY'
  | 'EDUCATIONAL CONCEPT'
  | 'CONCEPTUAL VISUALIZATION'
  | 'REQUIRES VERIFICATION';

export type M10IntervalId =
  | '26-0-121'
  | '16-121-1250'
  | '16-1250-2178.7'
  | '12.25-2178.7-2826.5'
  | '8.5-2826.5-4203.59'
  | '6-4203.59-4563.87';

export type M10HoleSizeGroup = '26' | '16' | '12-1/4' | '8-1/2' | '6';

export type M10FluidSystemId = 'hydrated-bentonite' | 'bh-ksm';

export type M10PropertyId =
  | 'mud-weight'
  | 'viscosity'
  | 'pv'
  | 'yp'
  | 'gel-strength'
  | 'ph'
  | 'api-wl'
  | 'hthp'
  | 'kf'
  | 'solids'
  | 'sand'
  | 'ca2'
  | 'mbt'
  | 'k'
  | 'cl';

export type M10CellStatus =
  | 'specified-omitted'
  | 'alap-source'
  | 'slash-not-listed'
  | 'blank-in-source';

export type M10EquipmentId =
  | 'shale-shaker'
  | 'desander'
  | 'desilter'
  | 'centrifuge'
  | 'mud-tanks'
  | 'mixing-hopper';

export type M10SimMode =
  | 'circulation'
  | 'rheology'
  | 'solids-control'
  | 'wellbore-stability';

export type M10RheologyConceptId =
  | 'viscosity'
  | 'pv'
  | 'yp'
  | 'gel'
  | 'suspension';

export type M10StabilityScenarioId =
  | 'stable'
  | 'hydration'
  | 'dispersion'
  | 'caving'
  | 'mud-cake';

export type Module10NavId =
  | 'overview'
  | 'systems'
  | 'properties'
  | 'mud-weight'
  | 'rheology'
  | 'filtration'
  | 'stability'
  | 'solids-control'
  | 'simulation'
  | 'hole-comparison'
  | 'source-notes';

export interface M10AnimState {
  running: boolean;
  speed: number;
  timeSec: number;
}

export interface M10IntervalRecord {
  id: M10IntervalId;
  order: number;
  holeSizeGroup: M10HoleSizeGroup;
  holeSizeDisplay: string;
  intervalLabel: string;
  depthRangeM: string;
  fluidSystemId: M10FluidSystemId;
  fluidSystemName: string;
  distinctNote: string;
  educationalRole: string;
  accentHex: string;
  accentTextClass: string;
  accentBorderClass: string;
  accentBgClass: string;
}

export interface M10PropertyCard {
  id: M10PropertyId;
  name: string;
  sourceLabel: string;
  category:
    | 'Density & Pressure'
    | 'Rheology'
    | 'Chemistry'
    | 'Filtration'
    | 'Solids'
    | 'Inhibition & Ions';
  generalMeaning: string;
  keyRelationship: string;
  educationalFocus: string;
  requiresVerificationNote?: string;
  cellStatuses: Record<M10IntervalId, M10CellStatus>;
}

export interface M10FluidSystemProfile {
  id: M10FluidSystemId;
  name: string;
  usedInLabel: string;
  baseConcept: string;
  suspensionOrSalinityConcept: string;
  rheologyConcept: string;
  filtrationConcept: string;
  stabilityConcept: string;
  keyDisclaimer: string;
  accentHex: string;
  accentTextClass: string;
  accentBorderClass: string;
  accentBgClass: string;
}

export interface M10EquipmentItem {
  id: M10EquipmentId;
  name: string;
  order: number;
  stageLabel: string;
  generalPurpose: string;
  positionDescription: string;
  workingConcept: string;
  particleTarget: string;
}

export interface M10ValidationCheck {
  name: string;
  passed: boolean;
  detail: string;
}
