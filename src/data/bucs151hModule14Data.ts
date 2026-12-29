import type {
  M14GlossaryTerm,
  M14PreSpudItem,
  M14SubsectionData,
} from '../types/module14';

export const MODULE14_META = {
  moduleNumber: '14',
  title: 'Drilling Procedure Simulator',
  subtitle: 'BUCS-151H · Buzurgan Oilfield · Pad bs217h · Rig 70DB (BHDC-36)',
  wellName: 'BUCS-151H',
  field: 'Buzurgan Oilfield (South Dome, Iraq)',
  pad: 'bs217h',
  rig: '70DB (BHDC-36)',
  wellProfile: 'Horizontal Producer',
  sourceDocumentName: '(BHDC-36)BUCS-151H（bs217h）Well Drilling Program-FINAL.pdf',
  educationalDisclaimer:
    'Educational drilling procedure simulator only — not a live rig-control system. Actual field execution measurements are marked Not Available. Executable control commands and hazardous field chemical recipes are intentionally omitted.',
  section14_2DiscrepancyNote:
    'Source audit note: Section 14.2.2 prose references setting the 20" casing at 120 m, whereas the casing design summary and drilling program schedule reference 121 m. Both planned figures are preserved transparently for engineering review.',
  completionDeferralNote:
    'Perforated liner, completion string, and final X-mas tree installation details are deferred to the separate Completion Program and are not invented in this drilling procedure module.',
};

export const M14_SUBSECTIONS: M14SubsectionData[] = [
  {
    id: 'pre-spud',
    code: '14.1',
    shortLabel: 'Pre-spud',
    title: 'Pre-spud Preparation & Rig Readiness',
    holeSize: 'Surface Site',
    casingOrLiner: 'Wellhead & BHA Staging',
    plannedTdLabel: '0.0 m (Surface)',
    fluidConcept: 'Pre-hydrated Bentonite Mud Preparation',
    accentColor: '#38bdf8',
    summary:
      'Covers the three source-documented readiness phases prior to spudding BUCS-151H: rig move and rig up, pre-acceptance verification, and pre-spud operational readiness including safety briefing.',
    riskHighlights: [
      'Confirm rig structural alignment and derrick verticality over pad cellar before hoisting.',
      'Verify solids-control screens, mud pump liners, and tank readiness before circulating fluid.',
      'Complete BHA caliper/tally documentation and crew pre-spud safety meeting.',
    ],
    dataFields: [
      { label: 'Well Identity', plannedValue: 'BUCS-151H (Horizontal Producer)', actualValue: 'Not Available', tag: 'SOURCE' },
      { label: 'Pad & Rig', plannedValue: 'Pad bs217h · Rig 70DB (BHDC-36)', actualValue: 'Not Available', tag: 'SOURCE' },
      { label: 'Readiness Phases', plannedValue: '14.1.1 · 14.1.2 · 14.1.3', actualValue: 'Not Available', tag: 'SOURCE' },
      { label: 'Initial Mud System', plannedValue: 'Pre-hydrated Bentonite Mud', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Execution Status', plannedValue: 'Programmed Readiness Gate', actualValue: 'Not Available', tag: 'EDUCATIONAL CONCEPT' },
    ],
    steps: [
      {
        title: 'Rig Move & Rig Up',
        category: 'Preparation',
        description: 'Position derrick, substructure, rig floor, rotary table, and surface mud system over the bs217h cellar datum.',
      },
      {
        title: 'Circulation & Solids Control Prep',
        category: 'Preparation',
        description: 'Inspect mud pumps, verify installed liner concept, prepare mud tanks, and fit shale shaker screens.',
      },
      {
        title: 'Wellhead & Casing Staging',
        category: 'Wellhead',
        description: 'Stage casing joints, surface tools, and wellhead assemblies for visual verification before spudding.',
      },
      {
        title: 'BHA Inspection & Tally Concept',
        category: 'Preparation',
        description: 'Measure, caliper, and record bottom-hole assembly components prior to picking up the surface drilling string.',
      },
      {
        title: 'Cementing Readiness & Safety Briefing',
        category: 'Safety',
        description: 'Verify cementing equipment availability and hold the pre-spud crew safety and responsibility meeting.',
      },
    ],
    equipmentHighlights: [
      { name: 'Derrick & Substructure', role: 'Supports hoisting loads and positions rotary table above the well centerline.' },
      { name: 'Mud Tanks & Pumps', role: 'Stores and circulates drilling fluid from surface tanks down the drillstring.' },
      { name: 'Shale Shakers', role: 'Primary solids-control screen bank removing drilled cuttings from returning mud.' },
      { name: 'BHA Inspection Rack', role: 'Staging area for verifying diameters, threads, and tally records.' },
      { name: 'Wellhead Staging Pad', role: 'Inspection location for casing heads, flanges, and surface barriers.' },
    ],
  },
  {
    id: 'sec-26',
    code: '14.2',
    shortLabel: '26" / 20"',
    title: '26-inch Surface Hole & 20-inch Casing',
    holeSize: '26-inch',
    casingOrLiner: '20-inch Surface Casing',
    plannedTdLabel: '~121 m MD',
    plannedTvdLabel: '~121 m TVD (Vertical)',
    fluidConcept: 'Hydrated Bentonite Mud',
    accentColor: '#f59e0b',
    summary:
      'Shallow vertical surface interval establishing initial wellbore stability through unconsolidated Upper Fars strata, running and cementing 20" surface casing via inner-string concept, and installing the 21-1/4" surface casing head and BOP.',
    sourceFlag: MODULE14_META.section14_2DiscrepancyNote,
    riskHighlights: [
      'Upper Fars shallow hole collapse and washout awareness.',
      'Maintaining return flow monitoring and steady hole cleaning across large 26" annular volume.',
      'Reconcile 120 m (prose reference) vs 121 m (design summary) planned casing depth during engineering review.',
    ],
    dataFields: [
      { label: 'Hole Size', plannedValue: '26 in', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Planned Section TD', plannedValue: '121 m (prose also notes 120 m)', actualValue: 'Not Available', tag: 'REQUIRES VERIFICATION', note: MODULE14_META.section14_2DiscrepancyNote },
      { label: 'Surface Casing', plannedValue: '20 in', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Drilling Fluid Concept', plannedValue: 'Hydrated Bentonite', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Cementing Method', plannedValue: 'Inner-String Cementing Concept', actualValue: 'Not Available', tag: 'EDUCATIONAL CONCEPT' },
      { label: 'Surface Wellhead', plannedValue: '21-1/4" 14 MPa Casing Head & BOP', actualValue: 'Not Available', tag: 'SOURCE' },
    ],
    steps: [
      {
        title: 'Spud & Drill 26" Surface Hole',
        category: 'Drilling',
        description: 'Drill vertical surface interval through Upper Fars using hydrated bentonite mud for viscosity and hole support.',
      },
      {
        title: 'Hole Conditioning & Trip Readiness',
        category: 'Drilling',
        description: 'Circulate clean to carry heavy shallow cuttings out of the wide 26" borehole before running casing.',
      },
      {
        title: 'Run 20" Surface Casing',
        category: 'Casing / Liner',
        description: 'Run 20" casing joints with centralizers to planned setting depth (~120–121 m reference).',
      },
      {
        title: 'Inner-String Cementing Concept',
        category: 'Cementing',
        description: 'Deliver cement slurry conceptually through inner drillpipe stabbed into the float shoe to reduce displaced volume.',
      },
      {
        title: 'Install 21-1/4" Casing Head & BOP',
        category: 'Wellhead',
        description: 'Mount the 21-1/4" 14 MPa casing head and surface BOP stack configuration shown in Module 13.',
      },
    ],
    equipmentHighlights: [
      { name: '26" Drilling Bit & Stabilized BHA', role: 'Opens initial large-diameter vertical wellbore.' },
      { name: '20" Surface Casing', role: 'Protects shallow unconsolidated formations and supports wellhead.' },
      { name: 'Inner-String Stinger Concept', role: 'Focuses slurry placement at the shoe of large-diameter surface casing.' },
      { name: '21-1/4" Casing Head & BOP', role: 'Establishes the initial surface pressure-containment interface.' },
    ],
  },
  {
    id: 'sec-16',
    code: '14.3',
    shortLabel: '16" / 13-3/8"',
    title: '16-inch Intermediate Hole & 13-3/8-inch Casing',
    holeSize: '16-inch',
    casingOrLiner: '13-3/8-inch Intermediate Casing',
    plannedTdLabel: '2178.7 m MD',
    plannedTvdLabel: 'Vertical Reference',
    fluidConcept: 'BH-KSM Drilling Fluid',
    accentColor: '#10b981',
    summary:
      'Long intermediate section protecting reactive shales and overlying formations down to 2178.7 m planned TD, followed by running 13-3/8" intermediate casing (shoe reference 2177.7 m), cementing, and upgrading to the 13-5/8" wellhead and BOP stack.',
    riskHighlights: [
      'Hole cleaning discipline across a long 16" intermediate interval.',
      'Shale hydration and wellbore stability management using inhibited BH-KSM fluid concept.',
      'Smooth transition from 21-1/4" surface BOP stack to upgraded 13-5/8" stack.',
    ],
    dataFields: [
      { label: 'Hole Size', plannedValue: '16 in', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Planned Section TD', plannedValue: '2178.7 m MD', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: '13-3/8" Shoe Reference', plannedValue: '2177.7 m MD', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Drilling Fluid Concept', plannedValue: 'BH-KSM Inhibited System', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Wellhead Upgrade', plannedValue: '13-5/8" 35 MPa Head + 35/70 MPa BOP', actualValue: 'Not Available', tag: 'SOURCE' },
    ],
    steps: [
      {
        title: 'Drill Out 20" Shoe & Execute 16" Interval',
        category: 'Drilling',
        description: 'Drill intermediate hole toward planned TD of 2178.7 m while monitoring cuttings transport and returns.',
      },
      {
        title: 'Maintain Hole Cleaning & Mud Stability',
        category: 'Drilling',
        description: 'Condition BH-KSM fluid properties conceptually to inhibit clay swelling and suspend cuttings.',
      },
      {
        title: 'Acquire Programmed Interval Logs',
        category: 'Logging',
        description: 'Perform planned intermediate logging evaluation (see Module 12 Table 12-2) prior to casing run.',
      },
      {
        title: 'Run & Cement 13-3/8" Casing',
        category: 'Cementing',
        description: 'Land 13-3/8" casing near 2177.7 m planned shoe reference and place annular cement sheath.',
      },
      {
        title: 'Install 13-5/8" Wellhead & BOP Stack',
        category: 'Wellhead',
        description: 'Transition surface equipment to the 13-5/8" casing head, adapter flange, and 70 MPa ram preventers.',
      },
    ],
    equipmentHighlights: [
      { name: '16" Intermediate Bit', role: 'Drills extended vertical intermediate section.' },
      { name: '13-3/8" Casing & Centralizers', role: 'Provides intermediate isolation and structural support.' },
      { name: 'Float Collar & Shoe', role: 'Prevents cement U-tubing back into casing conceptually.' },
      { name: '13-5/8" Wellhead & Stack', role: 'Upgraded containment interface for deeper pressure environments.' },
    ],
  },
  {
    id: 'sec-12-14',
    code: '14.4',
    shortLabel: '12-1/4" / 9-5/8"',
    title: '12-1/4-inch Intermediate Hole & 9-5/8-inch Casing',
    holeSize: '12-1/4-inch',
    casingOrLiner: '9-5/8-inch Casing',
    plannedTdLabel: '2826.5 m MD',
    plannedTvdLabel: 'Enters MB1 (0.6–0.8 m)',
    fluidConcept: 'Inhibited / Salt-Aware Intermediate Fluid Concept',
    accentColor: '#f97316',
    summary:
      'Isolates challenging evaporite, salt, and anhydrite sequences down to 2826.5 m planned TD, entering MB1 by 0.6–0.8 m. Employs a conceptual two-stage cementing (DV collar) program behind 9-5/8" casing and installs the 11" tubing head.',
    riskHighlights: [
      'Salt and anhydrite differential sticking and borehole creep awareness.',
      'Narrow mud-weight window requiring careful hole-condition monitoring.',
      'Two-stage cementing isolation planning around weak or permeable intervals.',
    ],
    dataFields: [
      { label: 'Hole Size', plannedValue: '12-1/4 in', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Planned Section TD', plannedValue: '2826.5 m MD', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: '9-5/8" Shoe Reference', plannedValue: '2826.3 m MD', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Marker Penetration', plannedValue: 'Enters MB1 by 0.6–0.8 m', actualValue: 'Not Available', tag: 'SOURCE' },
      { label: 'Cementing Concept', plannedValue: 'Two-Stage Cementing (DV Collar)', actualValue: 'Not Available', tag: 'EDUCATIONAL CONCEPT' },
      { label: 'Wellhead Transition', plannedValue: '11" 35 MPa Tubing Head + Variable Flange', actualValue: 'Not Available', tag: 'SOURCE' },
    ],
    steps: [
      {
        title: 'Drill Out 13-3/8" Shoe & Drill 12-1/4"',
        category: 'Drilling',
        description: 'Advance through salt/anhydrite-bearing strata with continuous awareness of sticking and tight-hole trends.',
      },
      {
        title: 'Tag MB1 Formation Entry',
        category: 'Logging',
        description: 'Confirm planned TD (2826.5 m MD) upon entering MB1 by 0.6–0.8 m using cuttings and geological correlation.',
      },
      {
        title: 'Run 9-5/8" Casing with Stage Collar',
        category: 'Casing / Liner',
        description: 'Position 9-5/8" casing near 2826.3 m shoe reference including a conceptual DV stage collar.',
      },
      {
        title: 'Two-Stage Cementing Concept',
        category: 'Cementing',
        description: 'Illustrates first-stage shoe placement followed by upper annular coverage through the opened stage collar.',
      },
      {
        title: 'Install 11" Tubing Head & Variable Flange',
        category: 'Wellhead',
        description: 'Mount the 11" × 35 MPa FF-NL tubing spool beneath the variable flange per Module 13 Configuration D.',
      },
    ],
    equipmentHighlights: [
      { name: '12-1/4" Drilling Assembly', role: 'Drills evaporite-prone interval to MB1 entry.' },
      { name: '9-5/8" Casing String', role: 'Isolates salt/anhydrite zones and forms structural anchor for liner.' },
      { name: 'DV Stage Collar Concept', role: 'Splits cement placement into two conceptual stages to manage hydrostatic load.' },
      { name: '11" FF-NL Tubing Head', role: 'Prepares wellhead for future production tubing hanger.' },
    ],
  },
  {
    id: 'sec-8-12',
    code: '14.5',
    shortLabel: '8-1/2" / 7" Liner',
    title: '8-1/2-inch Directional Hole & 7-inch Liner',
    holeSize: '8-1/2-inch',
    casingOrLiner: '7-inch Liner',
    plannedTdLabel: '4203.59 m MD',
    plannedTvdLabel: '3844.7 m TVD at Shoe Ref',
    fluidConcept: 'Directional / Loss-Aware Drilling Fluid Concept',
    accentColor: '#a78bfa',
    summary:
      'Transitions from vertical drilling past KOP (3350 m MD/TVD) through the 3.50°/30m build section (to 87.30° at 4098.32 m) and 3.00°/30m turn/build into T1 landing at 4203.59 m MD (89.05° Inc, 81.22° Azi). Addresses Jeribe–Jaddala lost-circulation awareness, MWD/motor and LWD GR/Res acquisition, and installs the 7" liner hung near 2676 m.',
    riskHighlights: [
      'Jeribe–Jaddala lost-circulation awareness across fractured or permeable carbonates.',
      'Hole cleaning and torque/drag trends along build and high-angle landing path.',
      'Accurate liner hanger setting inside 9-5/8" casing (~2676 m) and packer isolation concept.',
    ],
    dataFields: [
      { label: 'Hole Size', plannedValue: '8-1/2 in', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Planned KOP Reference', plannedValue: '3350.00 m MD / TVD', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Build & Landing Angle', plannedValue: '0° → 87.30° (3.5°/30m) → 89.05° at T1', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Planned Section TD', plannedValue: '4203.59 m MD', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: '7" Liner Hanger Ref', plannedValue: '~2676 m MD (inside 9-5/8")', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: '7" Liner Shoe Ref', plannedValue: '~4201 m MD / 3844.7 m TVD', actualValue: 'Not Available', tag: 'PLANNED' },
    ],
    steps: [
      {
        title: 'Drill Vertical & Kick Off (3350 m)',
        category: 'Drilling',
        description: 'Drill vertical section beneath 9-5/8" shoe and initiate controlled deviation using MWD + downhole motor concept.',
      },
      {
        title: 'Build Angle (3.50°/30m) & Turn to T1',
        category: 'Drilling',
        description: 'Monitor Jeribe–Jaddala loss indicators while building to 87.30° and turning (76.14° → 81.22° Azi) to land at 89.05°.',
      },
      {
        title: 'LWD GR / Resistivity Geosteering',
        category: 'Logging',
        description: 'Use real-time LWD gamma ray and resistivity concepts to confirm entry into the target landing horizon.',
      },
      {
        title: 'Run 7" Liner & Hanger (~2676 m)',
        category: 'Casing / Liner',
        description: 'Suspend 7" liner inside the 9-5/8" casing overlap rather than running full pipe back to surface.',
      },
      {
        title: 'Cement Liner & Set Packer Concept',
        category: 'Cementing',
        description: 'Place cement around the liner annulus and engage the liner-top packer concept to seal the overlap.',
      },
    ],
    equipmentHighlights: [
      { name: 'MWD & Steerable Motor', role: 'Provides directional inclination/azimuth telemetry and build control.' },
      { name: 'LWD GR / Resistivity Tool', role: 'Logs formation boundaries in real time near the landing point.' },
      { name: '7" Liner Hanger & Packer', role: 'Mechanically anchors and seals the liner inside the 9-5/8" casing.' },
      { name: '7" Liner Shoe (~4201 m MD)', role: 'Isolates upper zones ahead of the horizontal reservoir section.' },
    ],
  },
  {
    id: 'sec-6',
    code: '14.6',
    shortLabel: '6" Horizontal',
    title: '6-inch Horizontal Reservoir Hole',
    holeSize: '6-inch',
    casingOrLiner: 'Perforated Liner Concept (TBD)',
    plannedTdLabel: '4563.87 m MD',
    plannedTvdLabel: '3850.7 m TVD (Final Planned)',
    fluidConcept: 'Solid-Free Reservoir Drill-In Fluid Concept',
    accentColor: '#22d3ee',
    summary:
      'Final horizontal reservoir production interval extending from the 7" liner shoe (~4203.59 m MD) to 4563.87 m MD (3850.7 m TVD). Uses a solid-free reservoir drill-in fluid concept to protect pay-zone permeability alongside LWD GR/Res and trip-log / PCL options.',
    sourceFlag: MODULE14_META.completionDeferralNote,
    riskHighlights: [
      'Reservoir formation damage avoidance through solid-free drill-in fluid concepts.',
      'Maintaining wellbore trajectory strictly within the horizontal pay-zone envelope.',
      'H₂S safety awareness in reservoir horizons (educational note only — no chemical recipes provided).',
    ],
    dataFields: [
      { label: 'Hole Size', plannedValue: '6 in', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Planned Final TD (MD)', plannedValue: '4563.87 m MD', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Planned Final TD (TVD)', plannedValue: '3850.7 m TVD', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Drill-In Fluid Concept', plannedValue: 'Solid-Free Reservoir Fluid', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Evaluation Program', plannedValue: 'LWD GR/Res + Trip Log / PCL Option', actualValue: 'Not Available', tag: 'PLANNED' },
      { label: 'Completion Hardware', plannedValue: 'Deferred to Completion Program', actualValue: 'Not Available', tag: 'SOURCE' },
    ],
    steps: [
      {
        title: 'Drill Out 7" Liner Shoe',
        category: 'Drilling',
        description: 'Enter the horizontal reservoir target using a slim 6" drilling assembly and protective drill-in fluid.',
      },
      {
        title: 'Steer Horizontal Pay Zone',
        category: 'Drilling',
        description: 'Track small TVD changes relative to large MD advance (360+ m horizontal reach to 4563.87 m MD).',
      },
      {
        title: 'LWD GR / Res Evaluation',
        category: 'Logging',
        description: 'Continuously evaluate reservoir quality along the lateral; trip log or PCL option if conditions require.',
      },
      {
        title: 'Wellbore Conditioning & Cleanout',
        category: 'Drilling',
        description: 'Condition horizontal section conceptually to minimize cuttings beds ahead of completion handover.',
      },
      {
        title: 'Perforated Liner Concept Handover',
        category: 'Casing / Liner',
        description: 'Hand well over to the separate Completion Program for final perforated-liner and tree decisions.',
      },
    ],
    equipmentHighlights: [
      { name: '6" Horizontal BHA', role: 'Compact assembly suited for steering long lateral reservoir intervals.' },
      { name: 'LWD GR / Resistivity Suite', role: 'Confirms pay-zone stay and fluid saturation indications.' },
      { name: 'Solid-Free Fluid System', role: 'Minimizes pore-throat plugging across productive carbonate rock.' },
      { name: 'Perforated Liner Concept', role: 'Allows reservoir inflow while supporting horizontal borehole walls (final specs deferred).' },
    ],
  },
];

export const M14_PRESPUD_CHECKLIST: M14PreSpudItem[] = [
  { id: 'ps-1', category: 'Rig Move & Rig Up', item: 'Rig Centering & Derrick Alignment', detail: 'Verify rig substructure and rotary table are centered over the bs217h cellar datum.', defaultStatus: 'Not Verified' },
  { id: 'ps-2', category: 'Rig Move & Rig Up', item: 'Surface Mud System Placement', detail: 'Connect mud tanks, circulation lines, shale shakers, and degassing discharge routing.', defaultStatus: 'Not Verified' },
  { id: 'ps-3', category: 'Pre-acceptance Operations', item: 'Mud Pump & Liner Readiness', detail: 'Inspect pump mechanical condition and confirm planned liner concept documentation.', defaultStatus: 'Pending' },
  { id: 'ps-4', category: 'Pre-acceptance Operations', item: 'Solids-Control Equipment Check', detail: 'Confirm shaker decks, screens, and desander/desilter readiness prior to circulation.', defaultStatus: 'Pending' },
  { id: 'ps-5', category: 'Pre-acceptance Operations', item: 'Safety Systems Inspection', detail: 'Verify emergency egress paths, alarms, and rig-floor guardrails before operations.', defaultStatus: 'Not Verified' },
  { id: 'ps-6', category: 'Pre-spud Operations', item: 'Pre-Hydrated Bentonite Mud', detail: 'Prepare initial surface drilling fluid batch in active pits for spudding.', defaultStatus: 'Pending' },
  { id: 'ps-7', category: 'Pre-spud Operations', item: 'Wellhead & Casing Verification', detail: 'Confirm staging of 20" casing, 21-1/4" casing head, and flange accessories.', defaultStatus: 'Pending' },
  { id: 'ps-8', category: 'Pre-spud Operations', item: 'BHA Caliper & Tally Record', detail: 'Record outside diameters, fishnecks, and serial numbers for the initial surface BHA.', defaultStatus: 'Pending' },
  { id: 'ps-9', category: 'Pre-spud Operations', item: 'Cementing Prep & Safety Meeting', detail: 'Verify cementing unit staging and conduct pre-spud crew safety briefing.', defaultStatus: 'Pending' },
];

export const M14_GLOSSARY: M14GlossaryTerm[] = [
  { term: 'Spudding', definition: 'The initial commencement of drilling a new well or starting a subsequent hole section below a newly cemented casing string.' },
  { term: 'BHA (Bottom-Hole Assembly)', definition: 'The lower portion of the drillstring comprising the bit, collars, stabilizers, motors, and measurement tools.' },
  { term: 'KOP (Kickoff Point)', definition: 'The measured depth where a vertical wellbore intentionally begins deviating toward a planned directional or horizontal trajectory.' },
  { term: 'MD vs. TVD', definition: 'Measured Depth (MD) follows the total curved length of the borehole; True Vertical Depth (TVD) measures strict vertical distance below the reference datum.' },
  { term: 'Casing Shoe', definition: 'The heavy steel guide attached to the bottom of a casing or liner string that protects pipe edges during running.' },
  { term: 'DV Stage Collar', definition: 'A specialized coupling placed in a casing string allowing cement to be pumped in two separate stages to manage hydrostatic pressure.' },
  { term: 'Liner Hanger', definition: 'A mechanical or hydraulic anchor suspending a shorter liner string inside the bottom portion of the previous casing string.' },
  { term: 'Inner-String Cementing', definition: 'A surface-casing cementing concept where slurry is pumped down drillpipe connected to a shoe stinger to reduce displacement volume.' },
  { term: 'MWD / LWD', definition: 'Measurement While Drilling (directional inclination/azimuth) and Logging While Drilling (formation gamma ray, resistivity, etc.).' },
  { term: 'PCL (Pipe-Conveyed Logging)', definition: 'A logging method pushing instruments along high-angle or horizontal intervals where gravity alone cannot convey wireline tools.' },
];
