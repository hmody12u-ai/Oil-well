export type M13SectionId =
  | 'overview'
  | 'equipment'
  | 'schematics'
  | 'manifold'
  | 'pressure-integrity'
  | 'fit-model'
  | 'kick-tolerance';

export type M13TagCategory =
  | 'SOURCE'
  | 'EDUCATIONAL CONCEPT'
  | 'ILLUSTRATIVE'
  | 'REQUIRES VERIFICATION'
  | 'UNSPECIFIED';

export type M13EquipmentId =
  | 'annular-21'
  | 'double-ram-21'
  | 'spool-21'
  | 'annular-13'
  | 'double-ram-13'
  | 'spool-13'
  | 'single-ram-13'
  | 'adapter-flange'
  | 'variable-flange'
  | 'casing-head-21'
  | 'casing-head-13'
  | 'tubing-spool-11';

export type M13SchematicConfigId =
  | 'first-spud'
  | 'second-spud'
  | 'third-spud'
  | 'fourth-spud'
  | 'fifth-spud'
  | 'completion';

export interface M13AnimState {
  running: boolean;
  speed: number;
  timeSec: number;
  progress: number;
}

export interface M13ViewportState {
  zoom: number;
  panX: number;
  panY: number;
}

export interface M13EquipmentItem {
  id: M13EquipmentId;
  category: 'BOP Stack' | 'Casing Head' | 'Tubing Spool';
  name: string;
  pressureDesignation: string;
  sizeLabel: string;
  sourceDescription: string;
  assemblyPosition: string;
  explanation: string;
  artworkKind:
    | 'annular'
    | 'pipe-ram'
    | 'blind-ram'
    | 'shear-ram'
    | 'double-ram'
    | 'spool'
    | 'adapter-flange'
    | 'variable-flange'
    | 'casing-head'
    | 'tubing-spool';
  accentColor: string;
  notes?: string;
}

export interface M13SchematicConfig {
  id: M13SchematicConfigId;
  label: string;
  shortLabel: string;
  title: string;
  summary: string;
  casings: string[];
  rkbToGroundNote: string;
  cellarNote: string;
  components: string[];
  sourceNote?: string;
}

export interface M13ManifoldNode {
  id: string;
  label: string;
  kind: 'Gate Valve' | 'One-Way Valve' | 'Choke / Control' | 'Gauge' | 'Separator' | 'Flowline' | 'BOP Interface';
  pathGroup: 'Kill Line' | 'Choke Line' | 'Return / Degassing' | 'Wellhead';
  description: string;
  x: number;
  y: number;
}

export interface M13ValidationCheck {
  name: string;
  passed: boolean;
  detail: string;
}
