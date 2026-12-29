import type {
  Att5ChecklistItem,
  Att5RunInterval,
  Att5SimInputs,
  Att5ToolInventoryItem,
  Att5UnitSubsystemStatus,
} from '../types/attachment5';

export const ATTACHMENT5_META = {
  id: 'attachment5' as const,
  title: 'Attachment V — Wireline Logging Operation Program',
  subtitle:
    'Interactive 2D Wireline Rig-Up, Dynamic BUCS-151H Wellbore Descent/Logging Simulator, Tool Calibration & Data Processing Workspace',
  wellName: 'BUCS-151H',
  field: 'Buzurgan Oilfield (South Dome, Iraq)',
  pad: 'bs217h',
  rig: '70DB (BHDC-36)',
  sourceDocument:
    '(BHDC-36)BUCS-151H（bs217h）Well Drilling Program-FINAL.pdf — Attachment V (printed pp. 168–174)',
  crossRefDocument:
    'Well geometry, casing sections, formations & planned trajectory linked directly to the unified BUCS-151H model (Sections 1, 3, 4, 5 & Table 12-2).',
  safetyDisclaimer:
    'Engineering visualization ONLY — NOT an operational installation or lifting instruction. Safety-critical lifting, well-control barriers, and radioactive-source handling must strictly follow approved company procedures and qualified personnel.',
  dataNotice:
    'Source-document rules and planned well geometry are separated from user-entered measurements, calculated values, and optional demonstration curves. Zero fabricated values are presented as actual BUCS-151H field results.',
};

/** Exact source-specific operating parameters from Attachment V (printed pp. 170–173). */
export const ATT5_SOURCE_CONSTRAINTS = {
  maxCasingSpeedMMin: 80, // p. 172 (CNLC QHSE management plan request)
  maxOpenHoleSpeedMMin: 50, // p. 172 (CNLC QHSE management plan request)
  initialPullSpeedMinMMin: 2, // p. 172 (described initial pull-up logging speed, NOT universal limit)
  initialPullSpeedMaxMMin: 3, // p. 172
  repeatSectionLengthM: 50, // p. 172 (normal repeat section from bottom upward)
  wellheadApproachDistM: 100, // p. 173 (slow down within 100 m of wellhead)
  wellheadApproachMaxSpeedMMin: 10, // p. 173 (< 10 m/min within 100 m)
  sonicCasingDtRefUsFt: 57, // p. 172 (source reference observation inside casing, NOT universal constant)
  radioactiveClearanceFt: 65, // p. 170 (irrelevant personnel distance when loading source)
  rigUpOperatorsCount: 4, // p. 170 (2 at wellhead, 2 at catwalk)
};

/** Mapped straight onto actual BUCS-151H well geometry & Table 12-2 logging intervals. */
export const ATT5_RUN_INTERVALS: Att5RunInterval[] = [
  {
    id: 'run-13-38-ch',
    label: '13-3/8" Cased Hole (Cement Eval)',
    holeType: 'CH',
    startMdM: 0,
    endMdM: 2177.7,
    casingRefLabel: '13-3/8" 68 ppf N-80 (ID 12.42 in)',
    sourceLoggingSuite: 'CBL / VDL / CCL / GR',
    sourceNote: 'Table 12-2 Item 1: Cased-hole cement bond & correlation across 13-3/8" casing.',
  },
  {
    id: 'run-12-14-oh',
    label: '12-1/4" Open Hole (Intermediate)',
    holeType: 'OH',
    startMdM: 2178.7,
    endMdM: 2826.5,
    casingRefLabel: '12-1/4" OH below 13-3/8" shoe (2177.7 m)',
    sourceLoggingSuite: 'DT / GR / SP / CAL',
    sourceNote: 'Table 12-2 Item 2: Open-hole acoustic transit time, GR, SP & caliper.',
  },
  {
    id: 'run-9-58-ch',
    label: '9-5/8" Cased Hole (Cement Eval)',
    holeType: 'CH',
    startMdM: 0,
    endMdM: 2826.3,
    casingRefLabel: '9-5/8" L-80 / VM95HC / CRSS (DV @ 1900 m)',
    sourceLoggingSuite: 'CBMT / VDL / CCL / GR',
    depthFlag: 'Table 12-2 omits start depth ("-2826.3"); verify exact top depth with wireline order.',
  },
  {
    id: 'run-8-12-oh',
    label: '8-1/2" Open Hole (Vertical & Build)',
    holeType: 'OH',
    startMdM: 2826.5,
    endMdM: 4203.59,
    casingRefLabel: '8-1/2" OH below 9-5/8" shoe (2826.3 m) to T1',
    sourceLoggingSuite: '≤45° Wireline (Spec GR/SP/CAL/DLL/MSFL/Sonic/DEN/CNC) · Dev: LWD + Trip Log (≥50 m overlap)',
    sourceNote: 'Table 12-2 Item 3: LWD trip log CNC or DT may be replaced by PCL tool.',
  },
  {
    id: 'run-7-ch',
    label: '7" Production Liner (Cased Hole)',
    holeType: 'CH',
    startMdM: 2676.0,
    endMdM: 4201.0,
    casingRefLabel: '7" 29 ppf VM95 13CRSS (ID 6.184 in, Hanger 2676 m)',
    sourceLoggingSuite: 'CBMT / VDL / CCL / GR (PCL option)',
    sourceNote: 'Table 12-2 Item 3 note: 7" cement quality logging may require PCL conveyance.',
  },
  {
    id: 'run-6-oh',
    label: '6" Horizontal Lateral (T1 → T2 TD)',
    holeType: 'OH',
    startMdM: 4203.59,
    endMdM: 4563.87,
    casingRefLabel: '6" OH in Mishrif MB21 (below 7" shoe 4201 m)',
    sourceLoggingSuite: 'LWD GR/Resistivity + Trip Log CNC or DT (PCL option)',
    sourceNote: 'Table 12-2 Item 4: Normally 1 trip log; 2–3 if horizontal path unconfirmed.',
  },
];

export const ATT5_DEFAULT_UNIT_STATUS: Att5UnitSubsystemStatus = {
  dcBatteryOn: false,
  engineRunning: false,
  ptoConnected: false,
  hydraulicGenOn: false,
  surfacePanelOn: false,
  acquisitionOsOn: false,
  slipRingConnected: false,
  cableheadInsulationMohm: '',
  cableContinuityOk: false,
  lastCheckNotes: '',
};

export const ATT5_DEFAULT_INPUTS: Att5SimInputs = {
  runIntervalId: 'run-8-12-oh',
  depthMdM: 0,
  speedMMin: 25,
  tensionKn: 6.2,
  totalTensionLimitKn: 35.0,
  diffTensionLimitKn: 10.0,
  simSpeedMult: 8,
  instrumentResponseOk: true,
  armOpen: false,
  sourceLoaded: false,
  repeatStartMdM: 4153.59,
  dataSelfCheckDone: false,
  interpreterConfirmed: false,
  interpreterName: '',
};

/** Tool string inventory tied directly to BUCS-151H Table 12-2 & Attachment V. Asset numbers editable by user. */
export const ATT5_DEFAULT_TOOLS: Att5ToolInventoryItem[] = [
  {
    id: 'tool-gr',
    name: 'Gamma Ray / Spectral GR',
    abbreviation: 'GR / SGR',
    assetNumber: '',
    category: 'Correlation',
    sourceRunRef: 'Table 12-2: 13-3/8" CH, 12-1/4" OH, 9-5/8" CH, 8-1/2" OH, 7" CH, 6" OH',
    status: 'OK',
    lastCalDate: '',
    validUntil: '',
    abnormalNote: '',
    markedReady: false,
  },
  {
    id: 'tool-ccl',
    name: 'Casing Collar Locator',
    abbreviation: 'CCL',
    assetNumber: '',
    category: 'Correlation',
    sourceRunRef: 'Table 12-2: 13-3/8" CH, 9-5/8" CH, 7" CH',
    status: 'OK',
    lastCalDate: '',
    validUntil: '',
    abnormalNote: '',
    markedReady: false,
  },
  {
    id: 'tool-cal',
    name: 'Borehole Caliper Tool',
    abbreviation: 'CAL',
    assetNumber: '',
    category: 'Borehole & Electrical',
    sourceRunRef: 'Table 12-2: 12-1/4" OH & 8-1/2" OH · Att. V p. 172 casing ID check',
    status: 'OK',
    lastCalDate: '',
    validUntil: '',
    abnormalNote: '',
    markedReady: false,
  },
  {
    id: 'tool-sonic',
    name: 'Acoustic Sonic / Cross Dipole Sonic',
    abbreviation: 'DT / XDS',
    assetNumber: '',
    category: 'Acoustic & Cement',
    sourceRunRef: 'Table 12-2: 12-1/4" OH, 8-1/2" OH · Att. V p. 172 DT ~57 μs/ft casing ref',
    status: 'OK',
    lastCalDate: '',
    validUntil: '',
    abnormalNote: '',
    markedReady: false,
  },
  {
    id: 'tool-den',
    name: 'Bulk Density Tool (Radioactive Source)',
    abbreviation: 'DEN',
    assetNumber: '',
    category: 'Nuclear & Lithology',
    sourceRunRef: 'Table 12-2: 8-1/2" OH vertical · Att. V p. 171 source catcher note',
    status: 'OK',
    lastCalDate: '',
    validUntil: '',
    abnormalNote: '',
    markedReady: false,
  },
  {
    id: 'tool-cnc',
    name: 'Compensated Neutron Tool (Source Label: CNC)',
    abbreviation: 'CNC',
    assetNumber: '',
    category: 'Nuclear & Lithology',
    sourceRunRef: 'Table 12-2: 8-1/2" OH & 6" OH trip log (PCL option)',
    status: 'OK',
    lastCalDate: '',
    validUntil: '',
    abnormalNote: '',
    markedReady: false,
  },
  {
    id: 'tool-cbl',
    name: 'Cement Bond / CBMT & Variable Density Log',
    abbreviation: 'CBL / CBMT / VDL',
    assetNumber: '',
    category: 'Acoustic & Cement',
    sourceRunRef: 'Table 12-2: 13-3/8" CH, 9-5/8" CH, 7" CH',
    status: 'OK',
    lastCalDate: '',
    validUntil: '',
    abnormalNote: '',
    markedReady: false,
  },
  {
    id: 'tool-res',
    name: 'Dual Laterolog / MSFL / SP Suite',
    abbreviation: 'DLL / MSFL / SP',
    assetNumber: '',
    category: 'Borehole & Electrical',
    sourceRunRef: 'Table 12-2: 12-1/4" OH (SP), 8-1/2" OH vertical (DLL/MSFL/SP)',
    status: 'OK',
    lastCalDate: '',
    validUntil: '',
    abnormalNote: '',
    markedReady: false,
  },
];

export const ATT5_CHECKLIST_ITEMS: Att5ChecklistItem[] = [
  // Module 1: Job Preparation (pp. 168–169)
  { id: 'prep-1', section: 'prep', stepRef: 'Steps 1–3', sourcePageRef: 'p. 168', text: 'Crew PPE ready; downhole instrument string and umbilical cords staged for surface checking.' },
  { id: 'prep-2', section: 'prep', stepRef: 'Steps 4–8', sourcePageRef: 'pp. 168–169', text: 'Check logging unit oil, power DC battery, start engine, connect PTO, start hydraulic generator, power external panels first (oscillography, display, AC/DC, line control, hoist processor), then main computer & OS.' },
  { id: 'prep-3', section: 'prep', stepRef: 'Steps 9–12', sourcePageRef: 'p. 169', text: 'Check cablehead insulation, assemble cablehead to cable, connect slip ring, verify cablehead and cable continuity.' },
  { id: 'prep-4', section: 'prep', stepRef: 'Steps 13–15', sourcePageRef: 'p. 169', text: 'Attach cablehead to instrument string, start acquisition system, complete surface checking per online technical manuals.' },
  { id: 'prep-5', section: 'prep', stepRef: 'Steps 16–18', sourcePageRef: 'p. 169', text: 'Record & print any abnormal responses for maintenance engineer lab check; mark passed tools and record asset numbers.' },
  { id: 'prep-6', section: 'prep', stepRef: 'Steps 19–22', sourcePageRef: 'p. 169', text: 'Return checked tools to stand; shut down acquisition, computer, external panels, cabin power, hydraulic gen, PTO, and engine.' },

  // Pre-Job Meeting (p. 170)
  { id: 'pj-1', section: 'prejob', stepRef: 'Items 1–4', sourcePageRef: 'p. 170', text: 'Confirm PPE, establish forbidden area, follow safe tool-carrying posture and buddy awareness.' },
  { id: 'pj-2', section: 'prejob', stepRef: 'Item 5', sourcePageRef: 'p. 170', text: 'Source-specific rule: While loading radioactive source, all irrelevant personnel stay at least 65 ft away from derrick floor.' },
  { id: 'pj-3', section: 'prejob', stepRef: 'Items 6–10', sourcePageRef: 'p. 170', text: 'Identify hazards & controls; never touch sheave/cable while running (inform winchman to stop); cover well while connecting tools/loading source; check O-ring & conductor.' },

  // Rig Up (pp. 170–172)
  { id: 'ru-1', section: 'rigup', stepRef: 'Steps 1–3', sourcePageRef: 'p. 170', text: 'Record Rig Up time; stage rig-floor/derrick gear (typically 4 operators: 2 wellhead, 2 catwalk).' },
  { id: 'ru-2', section: 'rigup', stepRef: 'Steps 4–6', sourcePageRef: 'pp. 170–171', text: 'Hang upper sheave with rig sling via approved T-Bar, Elevator Cross Bar & Load Cell (cable disconnected); secure floor sheave with certified floor chain/stand/crossbeam short chain.' },
  { id: 'ru-3', section: 'rigup', stepRef: 'Steps 7–9', sourcePageRef: 'p. 171', text: 'Thread cablehead through floor & upper sheave, connect load cell cable, raise upper sheave to/just above monkey board holding back tension and watching weight indicator.' },
  { id: 'ru-4', section: 'rigup', stepRef: 'Steps 10–16', sourcePageRef: 'p. 171', text: 'Assemble string bottom-first at wellhead with lifting cap/hex tools, stage head protector, clean work area, power on & pre-check full string.' },
  { id: 'ru-5', section: 'rigup', stepRef: 'Steps 17–21', sourcePageRef: 'pp. 171–172', text: 'Power off to load density/neutron source with source catcher covering wellhead per approved manual; power on, record RIH time on <Time breakdown sheet>, deliver <Winchman\'s Data Sheet>.' },

  // Rig Down (p. 173)
  { id: 'rd-1', section: 'rigdown', stepRef: 'POOH End', sourcePageRef: 'p. 173', text: 'Confirm speed reduced below 10 m/min within 100 m of wellhead; power off instrument string at surface.' },
  { id: 'rd-2', section: 'rigdown', stepRef: 'Rig Down', sourcePageRef: 'p. 173', text: 'Reverse Rig Up sequence per approved equipment manual; recover tool string, inspect status, and secure radioactive sources.' },
  { id: 'rd-3', section: 'rigdown', stepRef: 'Shutdown', sourcePageRef: 'p. 173', text: 'Verify equipment inventory, document any abnormalities for maintenance, and confirm readiness for next logging run.' },

  // Data Processing & Final Report (pp. 173–174)
  { id: 'dp-1', section: 'postproc', stepRef: 'Steps 1–3', sourcePageRef: 'p. 173', text: 'Collect all logging datasets, perform standard depth correlation, and complete logging engineer self-check.' },
  { id: 'dp-2', section: 'postproc', stepRef: 'Steps 4–6', sourcePageRef: 'p. 173', text: 'Archive data backup/CD; after data interpreter confirmation, issue print copy and soft copy including ASCII files to geologist & Company Representative.' },
  { id: 'dp-3', section: 'postproc', stepRef: 'Steps 7–8', sourcePageRef: 'p. 174', text: 'Complete after-verification for downhole tools and transmit final dataset to data interpreter.' },
];

export const ATT5_QC_MEASURES: string[] = [
  'Perfect the logging design and program.',
  'Make sure calibrations of all tools are effective and within the time limit.',
  'Downhole tools are checked completely well.',
  'All measuring instruments are effective and in good condition.',
  'Gather all logging data at proper logging speed.',
  'All logging data checked carefully by logging engineer.',
  'Logging data confirmed by data interpreter.',
  'Choose proper interval to execute the 50 m repeat section.',
  'Apply standoff and centralizer correctly.',
];

export const ATT5_RIGUP_COMPONENT_INFO: Record<
  string,
  { title: string; role: string; sourceRef: string; safetyNote: string }
> = {
  'logging-unit': {
    title: 'Wireline Logging Unit & Winch',
    role: 'Houses DC battery, PTO hydraulic generator, winch drum, surface acquisition panels (oscillography, display, AC/DC, line control, hoist processor), and main computer.',
    sourceRef: 'Att. V, pp. 168–169',
    safetyNote: 'Follow external-equipment-first power sequence per online technical manuals.',
  },
  'floor-sheave': {
    title: 'Floor Sheave & Anchor Chain',
    role: 'Redirects armored wireline cable horizontally from logging unit drum vertically upward to the upper derrick sheave.',
    sourceRef: 'Att. V, pp. 170–171',
    safetyNote: 'Never touch sheave or cable while running; stop pulley via winchman first.',
  },
  'upper-sheave': {
    title: 'Upper Sheave & Rig Sling',
    role: 'Suspended in derrick at or just above monkey board to align cable vertically over the wellhead center.',
    sourceRef: 'Att. V, pp. 170–171',
    safetyNote: 'Engineering visualization only — lifting operations require approved rigging plans & T-Bar/cross bar.',
  },
  'load-cell': {
    title: 'Tension Load Cell',
    role: 'Measures live line tension during RIH, logging, and POOH, feeding total and differential tension monitoring on the hoist processor.',
    sourceRef: 'Att. V, pp. 170–172',
    safetyNote: 'Connect load cell cable after hanging upper sheave and verify tension limits prior to RIH.',
  },
  'wellhead': {
    title: 'Wellhead / Source-Catcher Zone',
    role: 'Surface entry point into BUCS-151H (RTKB 32.7 m, GL 22.0 m). Covered during tool makeup and source loading.',
    sourceRef: 'Att. V, pp. 170–171 · BUCS-151H Sec. 1',
    safetyNote: 'Source p. 170: keep irrelevant personnel ≥ 65 ft from derrick floor during radioactive source loading.',
  },
  'tool-string': {
    title: 'Cablehead & Downhole Instrument String',
    role: 'Downhole sensor suite (GR, CCL, CAL, Sonic DT, DEN, CNC, CBL/VDL, DLL/MSFL) conveyed on armored wireline cable.',
    sourceRef: 'Att. V, pp. 169–173 · Table 12-2',
    safetyNote: 'Confirm O-ring, conductor, insulation, continuity, and active calibration before RIH.',
  },
};

export interface Att5ModuleMapItem {
  num: number;
  title: string;
  pages: string;
  tab: 'simulator' | 'prep' | 'calibration' | 'assembly' | 'logs' | 'rigdown' | 'report';
  summary: string;
}

export const ATT5_12_MODULES: Att5ModuleMapItem[] = [
  { num: 1, title: 'Wireline Equipment Preparation', pages: 'pp. 168–169', tab: 'prep', summary: 'Unit power-up sequence, PPE, umbilical staging, external panels before main computer.' },
  { num: 2, title: 'Equipment Inspection & Calibration', pages: 'pp. 169–170', tab: 'calibration', summary: 'Insulation, continuity, asset numbers, calibrator raw readings, validity & backup.' },
  { num: 3, title: 'Wireline Unit Rig-Up', pages: 'pp. 170–172', tab: 'assembly', summary: 'Logging unit cutaway, derrick staging, 4-operator crew, T-Bar & load cell.' },
  { num: 4, title: 'Cable & Sheave Arrangement', pages: 'pp. 170–171', tab: 'assembly', summary: 'Upper/floor sheaves, certified anchor chains, cablehead, O-ring & conductor detail.' },
  { num: 5, title: 'Logging Tool Assembly', pages: 'p. 171', tab: 'assembly', summary: 'Bottom-first tool stack, centralizers/standoffs, caliper arms & source catcher.' },
  { num: 6, title: 'Running in Hole (RIH)', pages: 'p. 172', tab: 'simulator', summary: '80 m/min casing / 50 m/min OH limits, tension limits, casing DT ~57 μs/ft check.' },
  { num: 7, title: 'Downhole Logging Operations', pages: 'pp. 172–173', tab: 'simulator', summary: 'Pull-up logging (~2–3 m/min ref), 50 m repeat section, main pass contrast.' },
  { num: 8, title: 'Data Acquisition & Monitoring', pages: 'pp. 168–173', tab: 'simulator', summary: 'Live surface dials, depth/tension/speed monitoring, real-time BUCS-151H curves.' },
  { num: 9, title: 'Logging Data Verification', pages: 'pp. 168, 172–173', tab: 'logs', summary: 'Curve QC flags, repeat-vs-main RMS Δ, CSV import, clearly labeled DEMO vs USER.' },
  { num: 10, title: 'Pulling Out of Hole (POOH)', pages: 'p. 173', tab: 'simulator', summary: 'Casing re-entry caution, <10 m/min within 100 m of wellhead, power-off at surface.' },
  { num: 11, title: 'Equipment Rig-Down', pages: 'p. 173', tab: 'rigdown', summary: 'Reverse rig-up sequence, source recovery, tool stand return & maintenance handover.' },
  { num: 12, title: 'Final Documentation & Reporting', pages: 'pp. 173–174', tab: 'report', summary: 'Depth correlation, self-check, interpreter confirm, ASCII/JSON/MD/HTML & CD archive.' },
];

export interface Att5AbnormalScenario {
  id: 'normal' | 'high-tension' | 'speed-exceed' | 'tool-abnormal' | 'dt-deviation' | 'shoe-approach' | 'wh-approach';
  label: string;
  sourceRef: string;
  cause: string;
  indicator: string;
  correctivePrinciple: string;
}

export const ATT5_ABNORMAL_SCENARIOS: Att5AbnormalScenario[] = [
  {
    id: 'normal',
    label: 'Normal Baseline',
    sourceRef: 'Att. V, pp. 172–173',
    cause: 'Nominal wireline tension, valid speed limits, stable instrument telemetry.',
    indicator: 'Green gauges, active tool response OK, smooth cable motion.',
    correctivePrinciple: 'Continue routine tension, depth, and tool-response monitoring throughout pass.',
  },
  {
    id: 'high-tension',
    label: 'High Tension / Bridged Tool',
    sourceRef: 'Att. V, pp. 172–173',
    cause: 'Hole ledge, tight spot, cuttings bridge, differential sticking, or tool pad hang-up.',
    indicator: 'Total & differential line tension spike approaching or exceeding hoist limit.',
    correctivePrinciple: 'Reduce/stop hoist speed per emergency response plan; monitor differential tension; have fishing tools on standby for open-hole logging (p. 172).',
  },
  {
    id: 'speed-exceed',
    label: 'Hoist Speed Exceedance',
    sourceRef: 'Att. V, p. 172',
    cause: 'Running faster than CNLC QHSE limits (80 m/min casing, 50 m/min open hole) or logging too fast (>2–3 m/min ref).',
    indicator: 'Hoist speed radial dial enters red zone; SPEED_EXCEED alert active.',
    correctivePrinciple: 'Immediately slow winch speed within the lowest speed limit in the string; repeat affected logging interval if data quality is degraded.',
  },
  {
    id: 'tool-abnormal',
    label: 'Abnormal Tool Response',
    sourceRef: 'Att. V, pp. 169 & 172',
    cause: 'Faulty electronics, damaged O-ring/conductor seal, or unstable surface/downhole signal.',
    indicator: 'Tool Response FAULT flag; erratic or flatlined sensor telemetry.',
    correctivePrinciple: 'Slow hoist immediately; record & print hard plot of abnormal reading; send instrument + record to maintenance engineer for lab check and recheck at unit (p. 169).',
  },
  {
    id: 'dt-deviation',
    label: 'Casing Sonic DT Deviation',
    sourceRef: 'Att. V, p. 172',
    cause: 'Unbonded casing/air gap, off-center sonic mandrel, or tool malfunction during cased-hole check.',
    indicator: 'Sonic DT inside casing departs noticeably from source reference (~57 μs/ft observation).',
    correctivePrinciple: 'Verify centralizer/standoff setup and tool calibration validity before leaving casing into open hole.',
  },
  {
    id: 'shoe-approach',
    label: 'Casing Shoe Transition',
    sourceRef: 'Att. V, pp. 172–173',
    cause: 'Tool string exiting or re-entering steel casing shoe into larger/irregular open hole.',
    indicator: 'SHOE-ZONE warning within ±30 m of 20", 13-3/8", 9-5/8", or 7" liner shoe.',
    correctivePrinciple: 'Slow hoist speed carefully while crossing casing shoe to prevent mechanical hang-up or cable damage.',
  },
  {
    id: 'wh-approach',
    label: 'Wellhead <100 m POOH',
    sourceRef: 'Att. V, p. 173',
    cause: 'Ascending tool string approaching surface wellhead / source-catcher assembly.',
    indicator: 'WH-100M-SPD alert if POOH speed ≥ 10 m/min inside 100 m depth.',
    correctivePrinciple: 'Reduce speed strictly below 10 m/min within 100 m of wellhead; power off tools at surface prior to Rig Down.',
  },
];

