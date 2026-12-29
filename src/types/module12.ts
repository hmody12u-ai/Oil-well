export type M12SectionId =
  | 'overview'
  | 'mud-logging'
  | 'cuttings'
  | 'fluorescence'
  | 'monitoring'
  | 'wireline-program'
  | 'open-hole'
  | 'cased-hole'
  | 'mwd-lwd'
  | 'tools'
  | 'simulator'
  | 'data-quality'
  | 'source-notes';

export type M12TagCategory =
  | 'SOURCE'
  | 'SOURCE REQUIREMENT'
  | 'EDUCATIONAL ILLUSTRATION'
  | 'NO LIVE DATA CONNECTED'
  | 'PLANNED LOGGING REQUIREMENT'
  | 'ACTUAL MEASUREMENT'
  | 'INTERPRETED RESULT'
  | 'REQUIRES VERIFICATION';

export type M12GeoIntervalId =
  | 'upper-fars'
  | 'lower-fars-mb5-mb2'
  | 'lower-fars-mb1'
  | 'open-hole-8.5-6'
  | 'reservoir';

export type M12HoleFilterId = 'all' | '16-in' | '12-1-4-in' | '8-1-2-in' | '6-in';
export type M12HoleType = 'open-hole' | 'cased-hole';
export type M12LoggingMethod = 'wireline' | 'lwd-mwd' | 'pcl' | 'cuttings';

export type M12ToolId =
  | 'gr'
  | 'spectral-gr'
  | 'sp'
  | 'cal'
  | 'dll'
  | 'msfl'
  | 'cross-dipole-sonic'
  | 'den'
  | 'cnc'
  | 'dt'
  | 'cbl'
  | 'vdl'
  | 'ccl'
  | 'pcl'
  | 'mwd'
  | 'lwd';

export interface M12AnimState {
  running: boolean;
  speed: number;
  progress: number;
  timeSec: number;
}

export interface M12ViewportState {
  zoom: number;
  panX: number;
  panY: number;
}

export interface M12SamplingInterval {
  id: M12GeoIntervalId;
  name: string;
  shortName: string;
  holeContext: string;
  samplingFrequency: string;
  preservationStatus: 'Not preserved' | 'Preserved';
  sourceWording: string;
  educationalNote: string;
  accentColor: string;
  rockFill: string;
  rockStripe: string;
  depthZoneLabel: string;
  bandStartFrac: number;
  bandEndFrac: number;
}

export interface M12MonitoringChannel {
  id: string;
  name: string;
  group: 'Mud Properties' | 'Flow & Volume' | 'Gas Monitoring' | 'Drilling & Formation';
  stateLabel: 'Source Requirement' | 'Educational Illustration' | 'No Live Data Connected';
  meaning: string;
  whyMonitored: string;
  qualitativeTrendConcept: string;
  waveformKind: 'dual-line' | 'bar' | 'spike' | 'step' | 'osc';
}

export interface M12WirelineRow {
  id: string;
  itemNo: number;
  holeSizeLabel: string;
  holeSizeFilter: Exclude<M12HoleFilterId, 'all'>;
  holeCategory: 'OH' | 'CH';
  casingOrOpenLabel: string;
  sourceDepthNotation: string;
  depthFlagNote?: string;
  loggingItemsSummary: string;
  methodTag: 'No Logging' | 'Wireline' | 'LWD + Trip Log' | 'Wireline + LWD' | 'Cased-Hole Cement Eval';
  details: string[];
  specialConditionNote?: string;
  pclOptionNote?: string;
  accentColor: string;
}

export interface M12LoggingTool {
  id: M12ToolId;
  name: string;
  abbreviation: string;
  expansionVerified: boolean;
  expansionNote?: string;
  context: 'Open-Hole' | 'Cased-Hole' | 'Open-Hole & Cased-Hole' | 'Drilling (While Drilling)';
  sourceUsage: string;
  measurementConcept: string;
  typicalInformation: string;
  stringPosition: string;
  group: 'Nuclear & Lithology' | 'Electrical & Borehole' | 'Acoustic & Cement' | 'Drilling & Conveyance';
  accentColor: string;
}

export interface M12QualityPillar {
  id: string;
  title: string;
  description: string;
  keyCheck: string;
}

export interface M12ReferencePlate {
  id: string;
  title: string;
  src: string;
  category: string;
  description: string;
  attribution: string;
}

export interface M12ValidationCheck {
  name: string;
  passed: boolean;
  detail: string;
}
