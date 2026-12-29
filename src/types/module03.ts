import type { Module02DataCategory } from './module02';

export type Module03DataClass = Module02DataCategory;

export type Module03NavSectionId =
  | 'overview'
  | 'targets-31'
  | 'stratigraphy-32'
  | 'pressure-33'
  | 'stability-34'
  | 'source-viewer'
  | 'glossary-review';

export type LithologyKey32 =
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

export interface TargetPoint31 {
  id: 'wh' | 't1' | 't2';
  label: string;
  role: string;
  x: number;
  y: number;
  zDisplay: string;
  zValue: number;
  zRef: string;
  mdDisplay: string;
  classification: Module03DataClass;
  note: string;
}

export interface FormationTopRow {
  id: string;
  order: number;
  era: 'Tertiary' | 'Cretaceous';
  sourceName: string;
  normalizedName: string;
  group?: string;
  tvdRtkb: number | null;
  tvdRtkbDisplay: string;
  mdRtkb: number | null;
  mdRtkbDisplay: string;
  lithology: string;
  isBlankInSource?: boolean;
  sourceTypoNote?: string;
  pattern: LithologyKey32;
  color: string;
  isPayZone?: boolean;
  isMainTarget?: boolean;
  isTd?: boolean;
  printedPage: string;
  pdfPage: string;
  classification: Module03DataClass;
}

export interface PressureRow33 {
  id: string;
  order: number;
  eraSource: string;
  sourceName: string;
  normalizedName: string;
  topTvd: number | null;
  topTvdDisplay: string;
  coeffDisplay: string;
  coeffMin: number | null;
  coeffMax: number | null;
  isTransitionZone: boolean;
  risk: string;
  isRiskBlankInSource?: boolean;
  sourceTypoNote?: string;
  printedPage: string;
  pdfPage: string;
  classification: Module03DataClass;
}

export interface Module03TraceRecord {
  id: string;
  name: string;
  value: string;
  unit: string;
  formation: string;
  sourceSection: string;
  printedPage: string;
  pdfPage: string;
  tableOrFigure: string;
  classification: Module03DataClass;
  explanation: string;
  verificationFlag?: string;
}

export interface GlossaryItem03 {
  term: string;
  fullName: string;
  definition: string;
  contextInModule03: string;
}

export interface PrintedPageInfo {
  printedPage: string;
  pdfPageNumber: number;
  pdfPageLabel: string;
  title: string;
  contents: string[];
  pdfStatus: string;
  sourceImagePath: string;
  sourceImageAlt: string;
  sourcePdfUrl: string;
  sourceNote?: string;
}

export interface Module03AnimState {
  running: boolean;
  speed: number;
  timeSec: number;
}
