import type {
  M9CasingRecord,
  M9DrillSizeId,
  M9DrillingTorqueRow,
  M9HydraulicRecord,
} from '../types/module09';

export const MODULE09_META = {
  moduleNumber: '09',
  title: 'Hydraulic, Friction and Torque Calculation',
  subtitle:
    'BUCS-151H Tables 9-1, 9-2 & 9-3 — Verified Planned Engineering Calculations',
  wellName: 'BUCS-151H',
  field: 'Buzurgan Oilfield',
  pad: 'bs217h',
  rig: '70DB (BHDC-36)',
  sourceDocumentName: '(BHDC-36)BUCS-151H（bs217h）Well Drilling Program-FINAL.pdf',
  sourceSectionLabel: 'Section 9 — Hydraulic, Friction and Torque Calculation',
  table91Note:
    'Mud properties & parameters will adjust as per down hole situation.',
  table92Note:
    'Agitator (Hydraulic Vibration Tool) is recommended in 6" hole to reduce friction, improve the transmission efficiency of WOB and improve directional drilling efficiency.',
  table93Note:
    "The above weight excludes the TDS's in the table 9-2 and 9-3.",
  educationalNotice:
    'All numerical values below reproduce the planned calculations from the BUCS-151H Well Drilling Program. Animated 2D schematics are conceptual visualizations driven by those planned table entries — not live rig telemetry or operational commands.',
};

/**
 * Table 9-1 Hydraulic Calculation — Exact verified source values (5 columns).
 */
export const M9_HYDRAULIC_RECORDS: M9HydraulicRecord[] = [
  {
    id: '16',
    holeSizeLabel: '16"',
    shortLabel: '16" (121–2178.7 m)',
    intervalM: '121~2178.7',
    mwGcm3: 1.3,
    flowRateLmin: 4200,
    rpmDisplay: '100~120',
    nozzleDisplay: '8×22',
    sppPsi: 3334.7,
    nozzleLossPsi: 139.4,
    bitHydraulicPowerHhp: 90.2,
    jettingVelocityMs: 36.53,
    jetImpactForceLb: 747.4,
    ecdOnBottomGcm3: 1.33,
    minAnnulusVelocityMs: 0.41,
    accentHex: '#06b6d4',
    accentTextClass: 'text-cyan-300',
    accentBorderClass: 'border-cyan-500/45',
    accentBgClass: 'bg-cyan-500/15',
  },
  {
    id: '12-1/4',
    holeSizeLabel: '12-1/4"',
    shortLabel: '12-1/4" (2178.7–2826.5 m)',
    intervalM: '2178.7~2826.5',
    mwGcm3: 2.3,
    flowRateLmin: 2200,
    rpmDisplay: '30~60',
    nozzleDisplay: '7×16',
    sppPsi: 3192.9,
    nozzleLossPsi: 316.1,
    bitHydraulicPowerHhp: 107.13,
    jettingVelocityMs: 41.35,
    jetImpactForceLb: 784.0,
    ecdOnBottomGcm3: 2.33,
    minAnnulusVelocityMs: 0.58,
    accentHex: '#10b981',
    accentTextClass: 'text-emerald-300',
    accentBorderClass: 'border-emerald-500/45',
    accentBgClass: 'bg-emerald-500/15',
  },
  {
    id: '8-1/2-upper',
    holeSizeLabel: '8-1/2" (Upper)',
    shortLabel: '8-1/2" (2826.5–3350 m)',
    intervalM: '2826.5~3350',
    mwGcm3: 1.25,
    flowRateLmin: 1500,
    rpmDisplay: '35~40',
    nozzleDisplay: '5×16',
    sppPsi: 1267.63,
    nozzleLossPsi: 156.48,
    bitHydraulicPowerHhp: 36.17,
    jettingVelocityMs: 39.47,
    jetImpactForceLb: 277.3,
    ecdOnBottomGcm3: 1.33,
    minAnnulusVelocityMs: 1.09,
    accentHex: '#0ea5e9',
    accentTextClass: 'text-sky-300',
    accentBorderClass: 'border-sky-500/45',
    accentBgClass: 'bg-sky-500/15',
  },
  {
    id: '8-1/2-lower',
    holeSizeLabel: '8-1/2" (Lower)',
    shortLabel: '8-1/2" (3350–4203.59 m)',
    intervalM: '3350~4203.59',
    mwGcm3: 1.35,
    flowRateLmin: 1500,
    rpmDisplay: '35~40',
    nozzleDisplay: '5×16',
    sppPsi: 2639.25,
    nozzleLossPsi: 169.0,
    bitHydraulicPowerHhp: 39.06,
    jettingVelocityMs: 39.47,
    jetImpactForceLb: 299.5,
    ecdOnBottomGcm3: 1.51,
    minAnnulusVelocityMs: 1.09,
    accentHex: '#3b82f6',
    accentTextClass: 'text-blue-300',
    accentBorderClass: 'border-blue-500/45',
    accentBgClass: 'bg-blue-500/15',
  },
  {
    id: '6',
    holeSizeLabel: '6"',
    shortLabel: '6" (4203.59–4563.87 m)',
    intervalM: '4203.59~4563.87',
    mwGcm3: 1.2,
    flowRateLmin: 800,
    rpmDisplay: '30~60',
    nozzleDisplay: '6×14',
    sppPsi: 3277.6,
    nozzleLossPsi: 50.62,
    bitHydraulicPowerHhp: 6.24,
    jettingVelocityMs: 22.91,
    jetImpactForceLb: 82.4,
    ecdOnBottomGcm3: 1.32,
    minAnnulusVelocityMs: 0.58,
    accentHex: '#8b5cf6',
    accentTextClass: 'text-violet-300',
    accentBorderClass: 'border-violet-500/45',
    accentBgClass: 'bg-violet-500/15',
  },
];

export const M9_DRILL_SIZES: Array<{
  id: M9DrillSizeId;
  label: string;
  depthM: string;
  accentHex: string;
  accentTextClass: string;
  accentBorderClass: string;
  accentBgClass: string;
}> = [
  {
    id: '16',
    label: '16"',
    depthM: '2178.7',
    accentHex: '#06b6d4',
    accentTextClass: 'text-cyan-300',
    accentBorderClass: 'border-cyan-500/45',
    accentBgClass: 'bg-cyan-500/15',
  },
  {
    id: '12-1/4',
    label: '12-1/4"',
    depthM: '2826.5',
    accentHex: '#10b981',
    accentTextClass: 'text-emerald-300',
    accentBorderClass: 'border-emerald-500/45',
    accentBgClass: 'bg-emerald-500/15',
  },
  {
    id: '8-1/2',
    label: '8-1/2"',
    depthM: '4203.59',
    accentHex: '#0ea5e9',
    accentTextClass: 'text-sky-300',
    accentBorderClass: 'border-sky-500/45',
    accentBgClass: 'bg-sky-500/15',
  },
  {
    id: '6',
    label: '6"',
    depthM: '4563.87',
    accentHex: '#8b5cf6',
    accentTextClass: 'text-violet-300',
    accentBorderClass: 'border-violet-500/45',
    accentBgClass: 'bg-violet-500/15',
  },
];

/**
 * Table 9-2 Friction and Torque Calculation While Drilling — Exact verified source values.
 */
export const M9_DRILLING_TORQUE_ROWS: M9DrillingTorqueRow[] = [
  {
    operation: 'Ream',
    values: {
      '16': { wohKn: 1123.9, torqueNm: 2545.2, rawTorqueDisplay: '2545.2' },
      '12-1/4': { wohKn: 1123.8, torqueNm: 2658.1, rawTorqueDisplay: '2658.1' },
      '8-1/2': { wohKn: 1442.0, torqueNm: 9131.4, rawTorqueDisplay: '9131.4' },
      '6': { wohKn: 1348.5, torqueNm: 5778.5, rawTorqueDisplay: '5778.5' },
    },
  },
  {
    operation: 'POOH',
    values: {
      '16': { wohKn: 1114.5, torqueNm: 0.0, rawTorqueDisplay: '0.0' },
      '12-1/4': { wohKn: 1115.5, torqueNm: 0.0, rawTorqueDisplay: '0.0' },
      '8-1/2': { wohKn: 1536.3, torqueNm: 0.0, rawTorqueDisplay: '0.0' },
      '6': { wohKn: 1405.5, torqueNm: 0.0, rawTorqueDisplay: '0.0' },
    },
  },
  {
    operation: 'Rotary Drilling',
    values: {
      '16': { wohKn: 983.9, torqueNm: 6545.5, rawTorqueDisplay: '6545.5' },
      '12-1/4': { wohKn: 1013.8, torqueNm: 6187.9, rawTorqueDisplay: '6187.9' },
      '8-1/2': { wohKn: 1342.0, torqueNm: 12049.5, rawTorqueDisplay: '12049.5' },
      '6': { wohKn: 1278.5, torqueNm: 7556.8, rawTorqueDisplay: '7556.8' },
    },
  },
  {
    operation: 'RIH',
    values: {
      '16': { wohKn: 1093.3, torqueNm: 0.0, rawTorqueDisplay: '0.0' },
      '12-1/4': { wohKn: 1092.4, torqueNm: 0.0, rawTorqueDisplay: '0.0' },
      '8-1/2': { wohKn: 1295.2, torqueNm: 0.0, rawTorqueDisplay: '0.0' },
      '6': { wohKn: 1235.6, torqueNm: 0.0, rawTorqueDisplay: '0.0' },
    },
  },
  {
    operation: 'Rotary off bottom',
    values: {
      '16': { wohKn: 1103.9, torqueNm: 545.8, rawTorqueDisplay: '545.8' },
      '12-1/4': { wohKn: 1103.8, torqueNm: 730.9, rawTorqueDisplay: '730.9' },
      '8-1/2': { wohKn: 1422.0, torqueNm: 7749.6, rawTorqueDisplay: '7749.6' },
      '6': { wohKn: 1328.5, torqueNm: 4172.7, rawTorqueDisplay: '4172.7' },
    },
  },
  {
    operation: 'Slide Drilling',
    values: {
      '16': { wohKn: 1043.9, torqueNm: null, rawTorqueDisplay: '—' },
      '12-1/4': { wohKn: 1043.2, torqueNm: null, rawTorqueDisplay: '—' },
      '8-1/2': { wohKn: 1298.3, torqueNm: 0.0, rawTorqueDisplay: '0.0' },
      '6': { wohKn: 1237.6, torqueNm: null, rawTorqueDisplay: '—' },
    },
  },
];

/**
 * Table 9-3 Friction and Torque Calculation for Running Casings — Exact verified source values.
 */
export const M9_CASING_RECORDS: M9CasingRecord[] = [
  {
    id: '13-3/8',
    casingOdInch: '13-3/8"',
    shortLabel: '13-3/8" Casing',
    unitWeightPpf: '68',
    runningDepthM: '2177.7',
    trippingOutWeightKn: 2045.8,
    runningInWeightKn: 2008.6,
    torqueNm: null,
    rawTorqueDisplay: '—',
    accentHex: '#06b6d4',
    accentTextClass: 'text-cyan-300',
    accentBorderClass: 'border-cyan-500/45',
    accentBgClass: 'bg-cyan-500/15',
  },
  {
    id: '9-5/8',
    casingOdInch: '9-5/8"',
    shortLabel: '9-5/8" Casing',
    unitWeightPpf: '47+53.5',
    runningDepthM: '1900/2826.3',
    trippingOutWeightKn: 1696.7,
    runningInWeightKn: 1626.4,
    torqueNm: null,
    rawTorqueDisplay: '—',
    accentHex: '#10b981',
    accentTextClass: 'text-emerald-300',
    accentBorderClass: 'border-emerald-500/45',
    accentBgClass: 'bg-emerald-500/15',
  },
  {
    id: '7',
    casingOdInch: '7"',
    shortLabel: '7" Liner',
    unitWeightPpf: '29',
    runningDepthM: '2676-4201',
    trippingOutWeightKn: 1606.9,
    runningInWeightKn: 1446.2,
    torqueNm: null,
    rawTorqueDisplay: '—',
    accentHex: '#0ea5e9',
    accentTextClass: 'text-sky-300',
    accentBorderClass: 'border-sky-500/45',
    accentBgClass: 'bg-sky-500/15',
  },
  {
    id: '7-rotary',
    casingOdInch: '7" (rotary hanger)',
    shortLabel: '7" Rotary Hanger',
    unitWeightPpf: '29',
    runningDepthM: '2676-4201',
    trippingOutWeightKn: 1599.6,
    runningInWeightKn: 1453.5,
    torqueNm: 6141.3,
    rawTorqueDisplay: '6141.3',
    accentHex: '#f59e0b',
    accentTextClass: 'text-amber-300',
    accentBorderClass: 'border-amber-500/45',
    accentBgClass: 'bg-amber-500/15',
  },
];
