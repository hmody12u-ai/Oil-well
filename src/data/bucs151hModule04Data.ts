import type {
  EducationTopic04,
  FrictionSectionData,
  FrictionSectionId,
} from '../types/module04';

// Internal provenance retained strictly in code comments (NOT exposed in UI):
// Source: (BHDC-36) BUCS-151H (bs217h) Well Drilling Program-FINAL.pdf
// Section 4 — Friction Analysis (4.1 8-1/2" hole, 4.2 7" casing, 4.3 6" hole)

export const MODULE04_META = {
  title: 'FRICTION ANALYSIS',
  subtitle: 'BUCS-151H — Drill String Mechanics & Mechanical Loading Analysis',
  wellName: 'BUCS-151H',
  field: 'Buzurgan Oilfield',
  dome: 'South Dome',
  rig: 'BHDC-36 / Rig 70DB',
  wellType: 'Horizontal Producer',
  totalDepthM: 4563.87,
  totalDepthDisplay: '4,563.87 m',
  closureDistanceM: 932.56,
  closureDistanceDisplay: '932.56 m',
  software: 'Landmark software',
  frictionBasis:
    'Friction factors used in the engineering analysis are based on operating experience from drilled horizontal wells in the Missan oilfield and modeled in Landmark software.',
  qualitativeConclusion:
    'For BUCS-151H: during sliding drilling, no sinusoidal, spiral/helical buckling, bending, or lock-up (“lock card”) phenomenon is indicated; during rotary drilling, the top drive can withstand the analyzed torque; when lifting drilling tools, the rig lifting capacity supports the analyzed loading conditions.',
  nonLiveNotice:
    'Documentary engineering analysis values only — no live connection to the rig, downhole tools, sensors, or Landmark software is simulated or claimed.',
};

export const FRICTION_SECTIONS: Record<FrictionSectionId, FrictionSectionData> = {
  'sec-8-5': {
    id: 'sec-8-5',
    shortLabel: '8½" Hole',
    title: '8½-Inch Hole Section',
    subtitle: 'Intermediate Build & Horizontal Landing Interval · MD 4,203.59 m',
    accentHex: '#38bdf8',
    accentTextClass: 'text-sky-300',
    accentBgClass: 'bg-sky-500/15',
    accentBorderClass: 'border-sky-500/45',
    depthLabel: 'MD',
    depthValueM: 4203.59,
    holeOrCasingSize: '8½ inches',
    isCasingRun: false,
    operations: [
      { key: 'back_reaming', item: 'Back reaming', wohKn: 1442.0, torqueNm: 9131.4, dataClass: 'SOURCE DATA' },
      { key: 'pooh', item: 'POOH', wohKn: 1536.3, torqueNm: 0.0, dataClass: 'SOURCE DATA' },
      { key: 'rotating', item: 'Rotating', wohKn: 1342.0, torqueNm: 12049.5, dataClass: 'SOURCE DATA' },
      { key: 'rih', item: 'RIH', wohKn: 1295.2, torqueNm: 0.0, dataClass: 'SOURCE DATA' },
      { key: 'rotating_off_bottom', item: 'Rotating off bottom', wohKn: 1422.0, torqueNm: 7749.6, dataClass: 'SOURCE DATA' },
      { key: 'sliding', item: 'Sliding', wohKn: 1298.3, torqueNm: 0.0, dataClass: 'SOURCE DATA' },
    ],
    conditions: [
      { key: 'ff_casing', label: 'Casing-hole friction factor', valueDisplay: '0.25', numericValue: 0.25, unit: 'dimensionless', dataClass: 'SOURCE DATA' },
      { key: 'ff_open', label: 'Open-hole friction factor', valueDisplay: '0.30', numericValue: 0.30, unit: 'dimensionless', dataClass: 'SOURCE DATA' },
      { key: 'bit_torque', label: 'Bit torque', valueDisplay: '3000 N.m', numericValue: 3000, unit: 'N.m', dataClass: 'SOURCE DATA' },
      { key: 'string_speed', label: 'Working-string speed', valueDisplay: '30 m/min', numericValue: 30, unit: 'm/min', dataClass: 'SOURCE DATA' },
      { key: 'rpm', label: 'Rotary-table RPM', valueDisplay: '40 rpm', numericValue: 40, unit: 'rpm', dataClass: 'SOURCE DATA' },
      { key: 'wob_sliding', label: 'WOB while sliding', valueDisplay: '4 T', numericValue: 4, unit: 'T', dataClass: 'SOURCE DATA' },
      { key: 'wob_rotating', label: 'WOB while rotating', valueDisplay: '8 T', numericValue: 8, unit: 'T', dataClass: 'SOURCE DATA' },
      { key: 'hook_weight', label: 'Weight of hook and top drive', valueDisplay: '25 T', numericValue: 25, unit: 'T', dataClass: 'SOURCE DATA' },
      { key: 'rig_capacity', label: 'Rig lifting capacity', valueDisplay: '450 T', numericValue: 450, unit: 'T', dataClass: 'SOURCE DATA' },
    ],
    originalCharts: [
      {
        id: 'orig-85-torque',
        title: '8½-Inch Hole — Torque Analysis',
        caption: 'Original BUCS-151H Torque and Tension Analysis — 8½-inch Torque vs. Distance along String',
        chartType: 'torque',
        imagePath: '/assets/bucs151h_friction/chart_8_5_torque.png',
        alt: 'Original BUCS-151H 8-1/2 inch hole torque versus distance along string engineering chart',
        axisSummary: 'Horizontal: Torque (N-m, 0–70,000+) · Vertical: Distance along String (m, 0–4,200+)',
      },
      {
        id: 'orig-85-tension',
        title: '8½-Inch Hole — Tension & Buckling Analysis',
        caption: 'Original BUCS-151H Torque and Tension Analysis — 8½-inch Tension vs. Distance along String',
        chartType: 'tension',
        imagePath: '/assets/bucs151h_friction/chart_8_5_tension.png',
        alt: 'Original BUCS-151H 8-1/2 inch hole tension versus distance along string engineering chart',
        axisSummary: 'Horizontal: Tension (kN, -8,000 to 13,000) · Vertical: Distance along String (m, 0–4,200+)',
      },
    ],
    engineeringSummary:
      'Highest peak hook load among the drill-string intervals occurs during POOH (1,536.3 kN), while peak surface torque occurs during rotating on bottom (12,049.5 N.m with 3,000 N.m bit torque at 40 rpm).',
  },

  'sec-7-0': {
    id: 'sec-7-0',
    shortLabel: '7" Casing',
    title: '7-Inch Casing Section',
    subtitle: 'Casing Running & Rotary-Hanger Loading · Casing Seat 4,201 m',
    accentHex: '#f59e0b',
    accentTextClass: 'text-amber-300',
    accentBgClass: 'bg-amber-500/15',
    accentBorderClass: 'border-amber-500/45',
    depthLabel: 'Casing Seat Depth',
    depthValueM: 4201,
    holeOrCasingSize: '7 inches',
    isCasingRun: true,
    operations: [
      {
        key: 'pooh',
        item: 'POOH',
        wohKn: 1606.9,
        torqueNm: 6141.3,
        torqueNote: 'rotary hanger',
        dataClass: 'SOURCE DATA',
      },
      {
        key: 'rih',
        item: 'RIH',
        wohKn: 1446.2,
        torqueNm: 5890.0,
        torqueNote: 'rotary hanger',
        dataClass: 'SOURCE DATA',
      },
    ],
    conditions: [
      { key: 'ff_casing', label: 'Casing-hole friction factor', valueDisplay: '0.25', numericValue: 0.25, unit: 'dimensionless', dataClass: 'SOURCE DATA' },
      { key: 'ff_open', label: 'Open-hole friction factor', valueDisplay: '0.30', numericValue: 0.30, unit: 'dimensionless', dataClass: 'SOURCE DATA' },
      { key: 'bit_torque', label: 'Bit torque', valueDisplay: 'Not provided in source', numericValue: null, unit: 'N.m', isMissing: true, dataClass: 'SOURCE DATA' },
      { key: 'string_speed', label: 'Working-string speed', valueDisplay: '12 m/min', numericValue: 12, unit: 'm/min', dataClass: 'SOURCE DATA' },
      { key: 'rpm', label: 'Rotary-table RPM', valueDisplay: 'Not provided in source', numericValue: null, unit: 'rpm', isMissing: true, dataClass: 'SOURCE DATA' },
      { key: 'wob_sliding', label: 'WOB while sliding', valueDisplay: 'Not provided in source', numericValue: null, unit: 'T', isMissing: true, dataClass: 'SOURCE DATA' },
      { key: 'wob_rotating', label: 'WOB while rotating', valueDisplay: 'Not provided in source', numericValue: null, unit: 'T', isMissing: true, dataClass: 'SOURCE DATA' },
      { key: 'hook_weight', label: 'Weight of hook and top drive', valueDisplay: '25 T', numericValue: 25, unit: 'T', dataClass: 'SOURCE DATA' },
      { key: 'rig_capacity', label: 'Rig lifting capacity', valueDisplay: '450 T', numericValue: 450, unit: 'T', dataClass: 'SOURCE DATA' },
    ],
    originalCharts: [],
    missingChartNote:
      'No separate original torque-versus-distance or tension-versus-distance diagram for the 7-inch casing section is included in the source document. In accordance with strict engineering integrity, no substitute or fabricated chart is shown.',
    engineeringSummary:
      'Carries the highest overall analyzed WOH across all three sections during POOH (1,606.9 kN) due to casing string loading, with lower running speed (12 m/min) and rotary-hanger torque recorded for both POOH (6,141.3 N.m) and RIH (5,890.0 N.m).',
  },

  'sec-6-0': {
    id: 'sec-6-0',
    shortLabel: '6" Hole',
    title: '6-Inch Hole Section',
    subtitle: 'Final Horizontal Reservoir Interval · MD 4,563.87 m',
    accentHex: '#10b981',
    accentTextClass: 'text-emerald-300',
    accentBgClass: 'bg-emerald-500/15',
    accentBorderClass: 'border-emerald-500/45',
    depthLabel: 'MD',
    depthValueM: 4563.87,
    holeOrCasingSize: '6 inches',
    isCasingRun: false,
    operations: [
      { key: 'back_reaming', item: 'Back reaming', wohKn: 1348.5, torqueNm: 5778.5, dataClass: 'SOURCE DATA' },
      { key: 'pooh', item: 'POOH', wohKn: 1405.5, torqueNm: 0.0, dataClass: 'SOURCE DATA' },
      { key: 'rotating', item: 'Rotating', wohKn: 1278.5, torqueNm: 7556.8, dataClass: 'SOURCE DATA' },
      { key: 'rih', item: 'RIH', wohKn: 1235.6, torqueNm: 0.0, dataClass: 'SOURCE DATA' },
      { key: 'rotating_off_bottom', item: 'Rotating off bottom', wohKn: 1328.5, torqueNm: 4172.7, dataClass: 'SOURCE DATA' },
      { key: 'sliding', item: 'Sliding', wohKn: 1237.6, torqueNm: 0.0, dataClass: 'SOURCE DATA' },
    ],
    conditions: [
      { key: 'ff_casing', label: 'Casing-hole friction factor', valueDisplay: '0.25', numericValue: 0.25, unit: 'dimensionless', dataClass: 'SOURCE DATA' },
      { key: 'ff_open', label: 'Open-hole friction factor', valueDisplay: '0.30', numericValue: 0.30, unit: 'dimensionless', dataClass: 'SOURCE DATA' },
      { key: 'bit_torque', label: 'Bit torque', valueDisplay: '2500 N.m', numericValue: 2500, unit: 'N.m', dataClass: 'SOURCE DATA' },
      { key: 'string_speed', label: 'Working-string speed', valueDisplay: '30 m/min', numericValue: 30, unit: 'm/min', dataClass: 'SOURCE DATA' },
      { key: 'rpm', label: 'Rotary-table RPM', valueDisplay: '60 rpm', numericValue: 60, unit: 'rpm', dataClass: 'SOURCE DATA' },
      { key: 'wob_sliding', label: 'WOB while sliding', valueDisplay: '2 T', numericValue: 2, unit: 'T', dataClass: 'SOURCE DATA' },
      { key: 'wob_rotating', label: 'WOB while rotating', valueDisplay: '5 T', numericValue: 5, unit: 'T', dataClass: 'SOURCE DATA' },
      { key: 'hook_weight', label: 'Weight of hook and top drive', valueDisplay: '25 T', numericValue: 25, unit: 'T', dataClass: 'SOURCE DATA' },
      { key: 'rig_capacity', label: 'Rig lifting capacity', valueDisplay: '450 T', numericValue: 450, unit: 'T', dataClass: 'SOURCE DATA' },
    ],
    originalCharts: [
      {
        id: 'orig-60-tension',
        title: '6-Inch Hole — Tension & Buckling Analysis',
        caption: 'Original BUCS-151H Torque and Tension Analysis — 6-inch Tension vs. Distance along String',
        chartType: 'tension',
        imagePath: '/assets/bucs151h_friction/chart_6_tension.png',
        alt: 'Original BUCS-151H 6 inch hole tension versus distance along string engineering chart',
        axisSummary: 'Horizontal: Tension (kN, -3,000 to 7,500) · Vertical: Distance along String (m, 0–4,560+)',
      },
      {
        id: 'orig-60-torque',
        title: '6-Inch Hole — Torque Analysis',
        caption: 'Original BUCS-151H Torque and Tension Analysis — 6-inch Torque vs. Distance along String',
        chartType: 'torque',
        imagePath: '/assets/bucs151h_friction/chart_6_torque.png',
        alt: 'Original BUCS-151H 6 inch hole torque versus distance along string engineering chart',
        axisSummary: 'Horizontal: Torque (N-m, 0–70,000+) · Vertical: Distance along String (m, 0–4,560+)',
      },
    ],
    engineeringSummary:
      'Lower WOH (1,235.6–1,405.5 kN) and lower rotating torque (7,556.8 N.m) than the 8½-inch section, reflecting the lighter 6-inch bottom-hole string, lower applied WOB (2 T sliding / 5 T rotating), and 2,500 N.m bit torque at 60 rpm.',
  },
};

export const FRICTION_SECTION_LIST: FrictionSectionData[] = [
  FRICTION_SECTIONS['sec-8-5'],
  FRICTION_SECTIONS['sec-7-0'],
  FRICTION_SECTIONS['sec-6-0'],
];

export const ALL_ORIGINAL_FRICTION_CHARTS = FRICTION_SECTION_LIST.flatMap((s) =>
  s.originalCharts.map((c) => ({ ...c, sectionId: s.id, sectionLabel: s.shortLabel, accentHex: s.accentHex }))
);

// Helper: mathematically derived drag spread strictly from verified SOURCE DATA (POOH - RIH)
export function getDerivedDragSpread(section: FrictionSectionData): {
  poohKn: number;
  rihKn: number;
  deltaKn: number;
  formula: string;
} | null {
  const pooh = section.operations.find((o) => o.key === 'pooh');
  const rih = section.operations.find((o) => o.key === 'rih');
  if (!pooh || !rih) return null;
  return {
    poohKn: pooh.wohKn,
    rihKn: rih.wohKn,
    deltaKn: +(pooh.wohKn - rih.wohKn).toFixed(1),
    formula: `WOH(POOH) − WOH(RIH) = ${pooh.wohKn.toFixed(1)} − ${rih.wohKn.toFixed(1)} = ${(pooh.wohKn - rih.wohKn).toFixed(1)} kN`,
  };
}

export const MODULE04_EDUCATION_TOPICS: EducationTopic04[] = [
  {
    id: 'ed-what',
    question: 'What does friction analysis mean in drilling engineering?',
    answer:
      'Friction analysis (often called Torque & Drag modeling) quantifies the axial drag forces and rotational resistance generated where the drill string or casing contacts the wellbore wall under a given well trajectory, string weight, mud buoyancy, and friction factors.',
  },
  {
    id: 'ed-why',
    question: 'Why does drill-string friction matter?',
    answer:
      'Excessive axial drag can prevent weight transfer to the bit during sliding, cause sinusoidal or helical buckling, or challenge rig lifting capacity. Excessive torque can challenge top-drive or drill-pipe torsional limits — especially across curved and horizontal intervals.',
  },
  {
    id: 'ed-woh-vs-torque',
    question: 'What is the difference between WOH and Torque?',
    answer:
      'Weight on Hook (WOH, reported here in kN) is the axial tensile load suspended by the rig hook/top drive along the wellbore axis. Torque (reported here in N.m) is the rotational twisting moment required at surface to overcome downhole rotational friction and bit torque.',
  },
  {
    id: 'ed-pooh-vs-rih',
    question: 'What is the difference between POOH and RIH?',
    answer:
      'POOH (Pulling Out Of Hole) moves the string upward, so axial friction adds to string weight and increases WOH (e.g., 1,536.3 kN in 8½"). RIH (Running In Hole) moves the string downward, so friction opposes gravity and lowers WOH (e.g., 1,295.2 kN in 8½").',
  },
  {
    id: 'ed-rot-vs-slide',
    question: 'What is the difference between rotating and sliding?',
    answer:
      'In rotating drilling, the entire string spins at surface RPM (40 rpm in 8½", 60 rpm in 6"), consuming torque (12,049.5 N.m and 7,556.8 N.m respectively) while largely relieving axial sliding drag. In sliding, the pipe does not rotate from surface (torque = 0.0 N.m in the source table).',
  },
  {
    id: 'ed-ff',
    question: 'What is the difference between casing-hole and open-hole friction factors?',
    answer:
      'The casing-hole friction factor (0.25) models steel-on-steel contact inside cased intervals, which is smoother and produces lower resistance. The open-hole friction factor (0.30) models contact against exposed rock walls, cuttings beds, and roughness, yielding higher resistance.',
  },
  {
    id: 'ed-three-sections',
    question: 'Why are the 8½-inch, 7-inch casing, and 6-inch sections analyzed separately?',
    answer:
      'Each phase uses a different tubular string, stiffness, total depth, running speed, and mechanical loading condition. Separating them clarifies peak hoisting loads (7-inch casing POOH: 1,606.9 kN), peak torsional load (8½-inch rotating: 12,049.5 N.m), and final lateral reach (6-inch MD: 4,563.87 m).',
  },
  {
    id: 'ed-horizontal',
    question: 'Why does the horizontal section require careful mechanical analysis?',
    answer:
      'In deviated and horizontal intervals, gravity pushes the tubular string directly onto the low side of the borehole wall, increasing normal contact force and therefore cumulative axial drag and rotational torque as measured depth grows from T1 to TD.',
  },
];
