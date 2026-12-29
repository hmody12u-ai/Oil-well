import type {
  M11CasingProgramRow,
  M11EquipmentItem,
  M11QualityCase,
  M11ReferencePlate,
} from '../types/module11';

export const MODULE11_META = {
  moduleNumber: '11',
  title: 'Cementing Program',
  subtitle: 'BUCS-151H · Buzurgan Oilfield · Pad bs217h · Rig 70DB (BHDC-36)',
  wellName: 'BUCS-151H',
  field: 'Buzurgan Oilfield (South Dome, Iraq)',
  pad: 'bs217h',
  rig: '70DB (BHDC-36)',
  sourceDocumentName: '(BHDC-36)BUCS-151H（bs217h）Well Drilling Program-FINAL.pdf',
  sourceSectionLabel: 'Section 11 — CEMENTING PROGRAM · Table 11-1 — General Information of Cementing Program',
  schematicDisclaimer: 'Educational schematic — not to scale.',
  educationalNotice:
    'Table 11-1 parameters are reproduced strictly as an educational reference for BUCS-151H. This module does not provide chemical mixing recipes, additive concentrations, pumping schedules, field pressures, or executable cementing procedures. Attachment III (Cementing Operation Program) is intentionally separated for a future module.',
  qualityDisclaimer:
    'Conceptual illustration only — not a Cement Bond Log (CBL/VDL), Cement Bond Tool reading, or actual BUCS-151H well-quality evaluation result.',
  manualVerificationItems: [
    {
      item: '9-5/8" Casing — Identical Lead & Tail Slurry Densities',
      status: 'REQUIRES VERIFICATION' as const,
      detail:
        'Table 11-1 prints 2.35 g/cm³ for both Lead and Tail slurries in both the 1st and 2nd stages of the 9-5/8" casing. Preserved verbatim without modification; verify against the original cementing engineer program prior to any field reference.',
    },
    {
      item: 'Section 11 vs. Attachment III Separation',
      status: 'SOURCE' as const,
      detail:
        'Section 11 contains only Table 11-1 (General Information of Cementing Program). Detailed execution notes in Attachment III — Cementing Operation Program are intentionally kept out of Module 11 for separate treatment later.',
    },
    {
      item: 'Section 11 Source Diagrams Audit',
      status: 'SOURCE' as const,
      detail:
        'The original Section 11 source sheet contains Table 11-1 only and includes no embedded cementing diagrams. All animated 2D engineering diagrams in this module are original interactive SVG schematics. Four user-provided technical reference plates are archived separately in Section 11.12 for educational visual context.',
    },
    {
      item: 'API Class G & Equipment Specifications',
      status: 'EDUCATIONAL CONCEPT' as const,
      detail:
        'No proprietary chemical formulations, additive concentrations, equipment thread dimensions, or pressure-test limits are invented. Mechanical illustrations show conceptual engineering geometry only.',
    },
  ],
};

export const M11_CASING_PROGRAMS: M11CasingProgramRow[] = [
  {
    id: '20-in',
    casingSizeLabel: '20" Casing',
    shortLabel: '20" Surface',
    topOfCement: 'Surface',
    cementClass: 'API "G"',
    slurryDensityRaw: '1.90 g/cm³',
    excessRaw: '100% excess over theoretical annular volume',
    cementingMethod: 'Inner cementing',
    methodCategory: 'inner-cementing',
    hasLeadTailDistinction: false,
    specialFeatureTag: 'Inner String · Surface Return',
    educationalSummary:
      'Shallow conductor/surface casing cemented through an inner cementing string concept with slurry planned to return all the way to surface.',
    keyDistinctions: [
      'Uses the inner cementing concept (stinger inside large-diameter casing).',
      'Cement planned to return to surface for shallow formation support.',
      'Single slurry density entry listed in Table 11-1 (no Lead/Tail split).',
      'High excess allowance over theoretical annular volume reflects shallow hole washout uncertainty.',
    ],
    accentTextClass: 'text-emerald-300',
    accentBorderClass: 'border-emerald-500/45',
    accentBgClass: 'bg-emerald-950/30',
    barColor: '#10b981',
  },
  {
    id: '13-3-8-in',
    casingSizeLabel: '13-3/8" Casing',
    shortLabel: '13-3/8" Interm.',
    topOfCement: 'Surface',
    cementClass: 'API "G"',
    slurryDensityRaw: 'Lead slurry 1.75 g/cm³, Tail slurry 1.90 g/cm³',
    excessRaw: '50% excess open hole volume',
    cementingMethod: 'Single Stage Cementing',
    methodCategory: 'single-stage',
    hasLeadTailDistinction: true,
    specialFeatureTag: 'Single-Stage · Lead & Tail',
    educationalSummary:
      'Intermediate casing using single-stage primary cementing with a distinct lighter Lead slurry and denser Tail slurry, designed for return to surface.',
    keyDistinctions: [
      'Single-stage cementing placement down the casing bore and up the annulus.',
      'Clear distinction between Lead slurry (upper coverage) and Tail slurry (shoe zone).',
      'Top of cement planned at surface.',
      'Open-hole excess terminology specified in Table 11-1.',
    ],
    accentTextClass: 'text-cyan-300',
    accentBorderClass: 'border-cyan-500/45',
    accentBgClass: 'bg-cyan-950/30',
    barColor: '#06b6d4',
  },
  {
    id: '9-5-8-in',
    casingSizeLabel: '9-5/8" Casing',
    shortLabel: '9-5/8" Two-Stage',
    topOfCement: '1st stage slurry return to stage collar; 2nd stage slurry return to surface',
    cementClass: 'API "G"',
    slurryDensityRaw:
      '2nd: Lead slurry 2.35 g/cm³, Tail slurry 2.35 g/cm³ · 1st: Lead slurry 2.35 g/cm³, Tail slurry 2.35 g/cm³',
    excessRaw: '1st: excess 2 m³ · 2nd: 10% excess',
    cementingMethod: 'Two Stages Cementing (With DV@1900m)',
    methodCategory: 'two-stage',
    hasLeadTailDistinction: true,
    specialFeatureTag: 'Two-Stage · DV Collar @ ~1900 m',
    educationalSummary:
      'Long intermediate/production casing cemented in two separate stages using a DV stage collar referenced around 1900 m to split the annular cement column.',
    keyDistinctions: [
      'Two-stage cementing method incorporating a DV stage collar (source reference ~1900 m).',
      'First-stage slurry returns up to the stage collar zone.',
      'Second-stage slurry exits via the stage collar ports and returns to surface.',
      'Table 11-1 lists separate Lead and Tail labels for both Stage 1 and Stage 2.',
    ],
    verificationNote:
      'Table 11-1 prints 2.35 g/cm³ identically for Lead and Tail slurries in both Stage 1 and Stage 2. Preserved verbatim for manual verification.',
    accentTextClass: 'text-amber-300',
    accentBorderClass: 'border-amber-500/45',
    accentBgClass: 'bg-amber-950/30',
    barColor: '#f59e0b',
  },
  {
    id: '7-in-liner',
    casingSizeLabel: '7" Casing / Liner',
    shortLabel: '7" Liner',
    topOfCement: 'Liner hanger',
    cementClass: 'API "G"',
    slurryDensityRaw: 'Lead slurry: 1.85 g/cm³, Tail slurry: 1.90 g/cm³',
    excessRaw: 'Lead excess 50% · Tail excess 10%',
    cementingMethod: 'Liner cementing, Liner hanger location is about 2676m',
    methodCategory: 'liner',
    hasLeadTailDistinction: true,
    specialFeatureTag: 'Liner · Hanger @ ~2676 m',
    educationalSummary:
      'Suspended liner string hung inside the previous casing rather than running all the way back to surface, cemented from the liner shoe up to the liner hanger.',
    keyDistinctions: [
      'Liner cementing suspended from a Liner Hanger (source reference ~2676 m).',
      'Top of cement planned at the liner hanger lap rather than surface.',
      'Distinct Lead slurry and Tail slurry entries with separate excess percentages.',
      'Lower steel mass and hydraulic path compared with a full-length casing string.',
    ],
    accentTextClass: 'text-sky-300',
    accentBorderClass: 'border-sky-500/45',
    accentBgClass: 'bg-sky-950/30',
    barColor: '#38bdf8',
  },
];

export const M11_EQUIPMENT_ITEMS: M11EquipmentItem[] = [
  {
    id: 'cementing-head',
    order: 1,
    name: 'Cementing Head',
    systemZone: 'Surface · Wellhead Top',
    generalPurpose: 'Connects surface cementing lines to the top of the casing string and houses release plugs.',
    positionInSystem: 'Mounted directly above the casing string at the rig floor during cementing.',
    educationalExplanation:
      'Contains manifold valves and internal plug-release bars that allow wiper plugs to be held and conceptually released between fluid stages without breaking down the surface line.',
    relatedCasings: 'All primary casing jobs',
  },
  {
    id: 'cementing-lines',
    order: 2,
    name: 'Cementing Lines',
    systemZone: 'Surface · Manifold Flow Path',
    generalPurpose: 'High-integrity steel piping linking the surface cementing unit to the cementing head.',
    positionInSystem: 'Runs horizontally from surface pumps across the rig floor up to the head inlet valves.',
    educationalExplanation:
      'Uses articulated swivel elbows and isolation valves to deliver wash, spacer, cement slurries, and displacement fluid cleanly into the casing bore.',
    relatedCasings: 'All four BUCS-151H strings',
  },
  {
    id: 'float-shoe',
    order: 3,
    name: 'Float Shoe',
    systemZone: 'Downhole · Casing Bottom',
    generalPurpose: 'Rounded bottom guide that helps steer casing past ledges and houses a one-way check valve.',
    positionInSystem: 'Threaded onto the very bottom joint of the casing or liner string.',
    educationalExplanation:
      'Its internal spring-loaded ball valve permits downward flow into the annulus while seating shut to help prevent higher-density annular cement from U-tubing back inside the casing.',
    relatedCasings: '20", 13-3/8", 9-5/8", 7" Liner',
  },
  {
    id: 'float-collar',
    order: 4,
    name: 'Float Collar',
    systemZone: 'Downhole · Above Shoe',
    generalPurpose: 'Provides a secondary one-way check valve and acts as the mechanical landing seat for wiper plugs.',
    positionInSystem: 'Placed one or two joints above the float shoe to preserve a clean shoe-track pocket.',
    educationalExplanation:
      'Houses a basket, ball bar, spring, sealed ball, spoiler, and anti-blocking plate. Stopping the top plug here helps keep contaminated tail fluid inside the lower shoe track.',
    relatedCasings: '13-3/8", 9-5/8", 7" Liner',
  },
  {
    id: 'stage-collar',
    order: 5,
    name: 'Stage Collar (DV Tool)',
    systemZone: 'Downhole · Mid-String (9-5/8")',
    generalPurpose: 'Enables two-stage cementing by opening radial ports directly into the upper annulus after Stage 1.',
    positionInSystem: 'Positioned inside the 9-5/8" casing string (source reference ~1900 m).',
    educationalExplanation:
      'Contains internal sliding opening and closing sleeves. First-stage cement passes through the tool down to the shoe; later, radial ports conceptually open for Stage 2 placement before closing.',
    relatedCasings: '9-5/8" Casing (Two-Stage)',
  },
  {
    id: 'liner-hanger',
    order: 6,
    name: 'Liner Hanger',
    systemZone: 'Downhole · Previous Casing Lap',
    generalPurpose: 'Mechanically anchors and suspends the top of the 7" liner inside the lower 9-5/8" casing.',
    positionInSystem: 'Located near the top of the 7" liner overlap (source reference ~2676 m).',
    educationalExplanation:
      'Combines gripping slips that anchor onto the host casing wall with sealing lap components to isolate the overlap once cement sets around the liner.',
    relatedCasings: '7" Casing / Liner',
  },
  {
    id: 'centralizer',
    order: 7,
    name: 'Bow-Spring Centralizer',
    systemZone: 'Downhole · Annular Exterior',
    generalPurpose: 'Keeps the casing centered inside the open hole for uniform annular clearance.',
    positionInSystem: 'Fitted externally along critical casing intervals between stop collars.',
    educationalExplanation:
      'Flexible steel bow springs center the pipe away from the rock wall, reducing narrow mud pockets and lowering the conceptual risk of cement channeling.',
    relatedCasings: '20", 13-3/8", 9-5/8", 7" Liner',
  },
  {
    id: 'casing',
    order: 8,
    name: 'Casing String',
    systemZone: 'Full Wellbore Structural Conduit',
    generalPurpose: 'Threaded steel tubulars that stabilize drilled hole walls and isolate subsurface zones.',
    positionInSystem: 'Runs from surface (or liner hanger) down to the section setting depth.',
    educationalExplanation:
      'API-threaded couplings join thick-walled steel joints into a continuous pressure-rated conduit surrounded externally by the annular cement sheath.',
    relatedCasings: '20", 13-3/8", 9-5/8", 7" Liner',
  },
  {
    id: 'cement-plug',
    order: 9,
    name: 'Cement Wiper Plugs',
    systemZone: 'Internal Bore · Fluid Barriers',
    generalPurpose: 'Separate cement slurry from drilling mud and displacement fluid while wiping the casing interior.',
    positionInSystem: 'Travel downward inside the casing ahead of (bottom plug) and behind (top plug) the cement.',
    educationalExplanation:
      'Rubber wiper fins sweep residual mud film off the casing wall. The hollow bottom plug allows slurry to pass once seated; the solid top plug signals displacement completion conceptually.',
    relatedCasings: '13-3/8", 9-5/8", 7" Liner',
  },
  {
    id: 'accessories',
    order: 10,
    name: 'Cementing Accessories',
    systemZone: 'Supporting Hardware',
    generalPurpose: 'Auxiliary items such as cement baskets, stop collars, and darts/bombs supporting placement.',
    positionInSystem: 'Distributed along the casing string, beneath stage collars, or inside the bore.',
    educationalExplanation:
      'Cement baskets act like inverted umbrellas to help support an upper cement column above weak formations; stop collars hold centralizers in position during running.',
    relatedCasings: '9-5/8" Stage Collar & General Strings',
  },
];

export const M11_QUALITY_CASES: M11QualityCase[] = [
  {
    id: 'good-coverage',
    title: 'Good Annular Cement Coverage',
    shortTitle: 'Good Coverage',
    isolationLevel: 'Effective',
    summary:
      'Centered casing surrounded by a continuous, uniform annular cement sheath filling the radial gap around the entire circumference.',
    engineeringImportance:
      'Provides reliable structural support to the casing and establishes a continuous hydraulic seal across permeable formations and shale barriers.',
    visualCue: 'Even gray-cyan sheath around centered steel pipe with zero open mud pockets.',
  },
  {
    id: 'incomplete-coverage',
    title: 'Incomplete Cement Coverage',
    shortTitle: 'Incomplete',
    isolationLevel: 'Reduced',
    summary:
      'Partial annular void or missing top-of-cement interval leaves an exposed section of open-hole wall or casing unsupported.',
    engineeringImportance:
      'Exposes steel casing to corrosive fluids and leaves adjacent formations partially unsealed above the actual cement top.',
    visualCue: 'Visible un-cemented annular fluid gap above an uneven cement top.',
  },
  {
    id: 'channeling',
    title: 'Cement Channeling',
    shortTitle: 'Channeling',
    isolationLevel: 'Compromised',
    summary:
      'Eccentric (off-center) casing creates a narrow side where drilling fluid resists displacement, leaving a vertical mud channel inside the sheath.',
    engineeringImportance:
      'Even when the total annular height reaches target, a continuous mud pocket can undermine hydraulic sealing along the wellbore length.',
    visualCue: 'Off-center casing with a dark vertical bypassed-mud streak on the narrow side.',
  },
  {
    id: 'migration-paths',
    title: 'Potential Fluid Migration Paths',
    shortTitle: 'Migration Paths',
    isolationLevel: 'Compromised',
    summary:
      'Micro-annuli or interconnected fractures between casing, cement sheath, and rock allow conceptual upward movement of formation fluids.',
    engineeringImportance:
      'Highlights why bond integrity at both the casing-cement and cement-formation interfaces matters alongside simple annular fill.',
    visualCue: 'Amber dashed vertical leakage arrows tracing debonded micro-gap pathways.',
  },
  {
    id: 'zonal-isolation',
    title: 'Conceptual Zonal Isolation',
    shortTitle: 'Zonal Isolation',
    isolationLevel: 'Effective',
    summary:
      'Intact cement sheath spans impermeable caprock separating two distinct porous zones so fluids remain confined to their native intervals.',
    engineeringImportance:
      'Prevents cross-flow between pressured zones, protects shallow aquifers, and underpins safe future completion operations.',
    visualCue: 'Distinct colored rock zones cleanly separated by a dense unbroken cement barrier.',
  },
];

export const M11_FLOW_STEPS = [
  { id: 0, label: 'Initial Mud State', progress: 0.04, desc: 'Wellbore and casing bore are filled with conditioned drilling fluid prior to cementing.' },
  { id: 1, label: 'Wash & Spacer Entry', progress: 0.18, desc: 'Conceptual fluid cushion separates drilling mud ahead from approaching cement slurry.' },
  { id: 2, label: 'Lead Slurry Downward', progress: 0.36, desc: 'Lead slurry travels down inside the steel casing behind the bottom wiper plug concept.' },
  { id: 3, label: 'Tail Slurry Following', progress: 0.54, desc: 'Distinct Tail slurry enters the casing interior behind Lead slurry with the top plug concept.' },
  { id: 4, label: 'Rounding Float Shoe', progress: 0.72, desc: 'Fluid turns upward around the float shoe nose, displacing annular mud toward surface.' },
  { id: 5, label: 'Annular Column Rising', progress: 0.88, desc: 'Lead slurry rises higher along the annulus while Tail slurry fills around the shoe track.' },
  { id: 6, label: 'Final Sheath Concept', progress: 1.0, desc: 'Conceptual placement complete: top plug lands near float collar and sheath surrounds casing.' },
];

export const M11_REFERENCE_PLATES: M11ReferencePlate[] = [
  {
    id: 'ref-two-stage',
    title: 'Two-Stage Cementing Reference Diagram',
    src: '/assets/aistudio/Screenshot_________________87df0e3b.jpg',
    category: 'Stage Collar & Plugs',
    description:
      'Illustrates regular two-stage cementing components including centralizers, DV stage collar, cementing basket, float collar, float shoe, opening bomb, first-stage plug, and closing plug.',
    attribution: 'User-provided educational reference plate (not extracted from BUCS-151H PDF Section 11).',
  },
  {
    id: 'ref-single-stage',
    title: 'Primary Single-Stage Cementing Loop Reference',
    src: '/assets/aistudio/Screenshot_________________b9e8a2c6.jpg',
    category: 'Placement Sequence',
    description:
      'Illustrates conceptual surface cementing unit, chemical wash, spacer fluid, bottom plug, cement slurry, top plug, displacement fluid, and completed annular sheath.',
    attribution: 'User-provided educational reference plate (not extracted from BUCS-151H PDF Section 11).',
  },
  {
    id: 'ref-liner-hanger',
    title: 'Liner & Liner Hanger Conceptual Reference',
    src: '/assets/aistudio/Screenshot_________________36b01812.jpg',
    category: 'Liner Overlap',
    description:
      'Illustrates a lower liner hung beneath the production casing with a liner hanger seal, cement sheath, and perforated reservoir interface.',
    attribution: 'User-provided educational reference plate (not extracted from BUCS-151H PDF Section 11).',
  },
  {
    id: 'ref-float-equip',
    title: 'Float Collar & Float Shoe Internal Cutaway',
    src: '/assets/aistudio/Screenshot_________________8a2882ba.jpg',
    category: 'One-Way Check Valve',
    description:
      'Detailed cutaway showing basket, ball bar, coil spring, sealed ball, spoiler, anti-blocking plate, threaded casing connection, and guide nose.',
    attribution: 'User-provided educational reference plate (not extracted from BUCS-151H PDF Section 11).',
  },
];
