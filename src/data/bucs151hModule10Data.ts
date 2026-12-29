import type {
  M10CellStatus,
  M10EquipmentItem,
  M10FluidSystemProfile,
  M10HoleSizeGroup,
  M10IntervalRecord,
  M10PropertyCard,
} from '../types/module10';

export const MODULE10_META = {
  moduleNumber: '10',
  title: 'Drilling Fluid',
  subtitle:
    'BUCS-151H Section 10 / Table 10-1 — Educational Fluid Systems, Properties & Circulation Concepts',
  wellName: 'BUCS-151H',
  field: 'Buzurgan Oilfield',
  pad: 'bs217h',
  rig: '70DB (BHDC-36)',
  sourceDocumentName: '(BHDC-36)BUCS-151H（bs217h）Well Drilling Program-FINAL.pdf',
  sourceSectionLabel: 'Section 10 — Drilling Fluid (Table 10-1 Drilling Fluid Properties)',
  mandatoryNotice:
    'Source-derived drilling-fluid data is presented for educational interpretation. This module does not provide field operating limits, chemical handling instructions, or treatment recipes.',
  officialSourceNote:
    'Mud properties will adjust as per down hole situation; MW upper limit of 12-1/4" & 8-1/2" hole will adjust as actual drilling situation.',
  rheologyLabel: 'Educational Concept — Not a Laboratory Measurement',
  manualVerificationItems: [
    {
      item: 'Kf (Source Table Abbreviation)',
      status: 'REQUIRES VERIFICATION' as const,
      detail:
        'The symbol "Kf" appears in Table 10-1 for the 8-1/2" and 6" intervals without an expanded definition or footnote in Section 10. This module preserves the abbreviation strictly without guessing its definition.',
    },
    {
      item: 'ALAP (Plastic Viscosity Cell Entry)',
      status: 'REQUIRES VERIFICATION' as const,
      detail:
        'In the Plastic Viscosity (PV) row of Table 10-1, the entries for 16" (1250–2178.7 m), 12-1/4", and 8-1/2" read "ALAP" without an inline glossary definition in Section 10. Confirm the intended project meaning (commonly "As Low As Possible") against the drilling-fluid specialist program.',
    },
    {
      item: 'Blank Cells in K⁺ Row',
      status: 'REQUIRES VERIFICATION' as const,
      detail:
        'Table 10-1 leaves the K⁺ cells blank for 26" (0–121 m) and 16" upper (121–1250 m), whereas other unlisted cells display a forward slash ("/"). Both states are preserved separately here.',
    },
    {
      item: 'BH-KSM System Composition',
      status: 'REQUIRES VERIFICATION' as const,
      detail:
        'Section 10 names "BH-KSM Drilling Fluid" for intervals below 121 m without disclosing proprietary additive formulations, ratios, or mixing recipes. Only high-level educational concepts are shown.',
    },
    {
      item: 'MW Upper-Limit Adjustment Note',
      status: 'SOURCE STRUCTURE' as const,
      detail:
        'The official footnote states that mud-weight upper limits in the 12-1/4" and 8-1/2" intervals will adjust to actual drilling conditions. Exact numerical ranges are intentionally omitted for educational safety.',
    },
  ],
};

export const M10_CELL_STATUS_LABELS: Record<
  M10CellStatus,
  { short: string; tooltip: string; className: string }
> = {
  'specified-omitted': {
    short: 'Omitted (Edu)',
    tooltip: 'Source Table 10-1 specifies a planned range/limit; numeric value intentionally omitted for educational safety.',
    className: 'text-amber-300 bg-amber-500/10 border-amber-500/30',
  },
  'alap-source': {
    short: 'ALAP (Source)',
    tooltip: 'Source Table 10-1 prints "ALAP" without an expanded definition in Section 10.',
    className: 'text-cyan-300 bg-cyan-500/10 border-cyan-500/30',
  },
  'slash-not-listed': {
    short: 'Not Listed (/)',
    tooltip: 'Source Table 10-1 prints a forward slash (/) indicating no target value listed.',
    className: 'text-slate-400 bg-slate-800/50 border-slate-700',
  },
  'blank-in-source': {
    short: 'Blank in Source',
    tooltip: 'Cell is left blank (no slash or text) in source Table 10-1.',
    className: 'text-slate-500 bg-slate-950 border-slate-800',
  },
};

export const M10_INTERVALS: M10IntervalRecord[] = [
  {
    id: '26-0-121',
    order: 1,
    holeSizeGroup: '26',
    holeSizeDisplay: '26"',
    intervalLabel: '26" Hole (0–121 m)',
    depthRangeM: '0–121 m',
    fluidSystemId: 'hydrated-bentonite',
    fluidSystemName: 'Hydrated Bentonite Drilling Fluid',
    distinctNote: 'Surface conductor interval — only interval using Hydrated Bentonite.',
    educationalRole:
      'Focuses on simple water-based clay suspension for shallow, large-diameter hole cleaning and basic borehole wall support.',
    accentHex: '#22c55e',
    accentTextClass: 'text-emerald-300',
    accentBorderClass: 'border-emerald-500/45',
    accentBgClass: 'bg-emerald-500/15',
  },
  {
    id: '16-121-1250',
    order: 2,
    holeSizeGroup: '16',
    holeSizeDisplay: '16" (Upper)',
    intervalLabel: '16" Hole — Upper (121–1250 m)',
    depthRangeM: '121–1250 m',
    fluidSystemId: 'bh-ksm',
    fluidSystemName: 'BH-KSM Drilling Fluid',
    distinctNote: 'Upper 16" interval — kept strictly separate from 1250–2178.7 m.',
    educationalRole:
      'Transitions into the BH-KSM drilling fluid category with basic viscosity, pH, solids, sand, and MBT monitoring categories listed in Table 10-1.',
    accentHex: '#06b6d4',
    accentTextClass: 'text-cyan-300',
    accentBorderClass: 'border-cyan-500/45',
    accentBgClass: 'bg-cyan-500/15',
  },
  {
    id: '16-1250-2178.7',
    order: 3,
    holeSizeGroup: '16',
    holeSizeDisplay: '16" (Lower)',
    intervalLabel: '16" Hole — Lower (1250–2178.7 m)',
    depthRangeM: '1250–2178.7 m',
    fluidSystemId: 'bh-ksm',
    fluidSystemName: 'BH-KSM Drilling Fluid',
    distinctNote: 'Lower 16" interval — adds PV, YP, Gel, API W.L., Ca²⁺, K⁺, and Cl⁻ categories.',
    educationalRole:
      'Expands monitoring coverage to include rheology, filtration, and ionic chemistry categories as depth increases within the 16" section.',
    accentHex: '#0ea5e9',
    accentTextClass: 'text-sky-300',
    accentBorderClass: 'border-sky-500/45',
    accentBgClass: 'bg-sky-500/15',
  },
  {
    id: '12.25-2178.7-2826.5',
    order: 4,
    holeSizeGroup: '12-1/4',
    holeSizeDisplay: '12-1/4"',
    intervalLabel: '12-1/4" Hole (2178.7–2826.5 m)',
    depthRangeM: '2178.7–2826.5 m',
    fluidSystemId: 'bh-ksm',
    fluidSystemName: 'BH-KSM Drilling Fluid',
    distinctNote: 'Official footnote notes MW upper limit adjusts per actual drilling situation.',
    educationalRole:
      'Represents a deeper intermediate section where pressure-balance, solids management, filtration, and inhibition monitoring categories all remain active.',
    accentHex: '#f59e0b',
    accentTextClass: 'text-amber-300',
    accentBorderClass: 'border-amber-500/45',
    accentBgClass: 'bg-amber-500/15',
  },
  {
    id: '8.5-2826.5-4203.59',
    order: 5,
    holeSizeGroup: '8-1/2',
    holeSizeDisplay: '8-1/2"',
    intervalLabel: '8-1/2" Hole (2826.5–4203.59 m)',
    depthRangeM: '2826.5–4203.59 m',
    fluidSystemId: 'bh-ksm',
    fluidSystemName: 'BH-KSM Drilling Fluid',
    distinctNote: 'First interval listing HTHP and Kf categories; MW footnote also applies here.',
    educationalRole:
      'Covers the build/curve into the deeper formation, adding high-temperature filtration (HTHP) and the unexpanded Kf category in Table 10-1.',
    accentHex: '#3b82f6',
    accentTextClass: 'text-blue-300',
    accentBorderClass: 'border-blue-500/45',
    accentBgClass: 'bg-blue-500/15',
  },
  {
    id: '6-4203.59-4563.87',
    order: 6,
    holeSizeGroup: '6',
    holeSizeDisplay: '6"',
    intervalLabel: '6" Hole (4203.59–4563.87 m)',
    depthRangeM: '4203.59–4563.87 m',
    fluidSystemId: 'bh-ksm',
    fluidSystemName: 'BH-KSM Drilling Fluid',
    distinctNote: 'Only interval with a specified PV range (omitted) and "/" for MBT.',
    educationalRole:
      'Represents the final slim-hole section to TD where rheology control, HTHP filtration, Kf, and low abrasive solids support hole cleaning and wellbore stability.',
    accentHex: '#8b5cf6',
    accentTextClass: 'text-violet-300',
    accentBorderClass: 'border-violet-500/45',
    accentBgClass: 'bg-violet-500/15',
  },
];

export const M10_HOLE_SIZE_GROUPS: Array<{
  id: M10HoleSizeGroup;
  label: string;
  intervalIds: M10IntervalRecord['id'][];
}> = [
  { id: '26', label: '26"', intervalIds: ['26-0-121'] },
  { id: '16', label: '16" (2 Separate)', intervalIds: ['16-121-1250', '16-1250-2178.7'] },
  { id: '12-1/4', label: '12-1/4"', intervalIds: ['12.25-2178.7-2826.5'] },
  { id: '8-1/2', label: '8-1/2"', intervalIds: ['8.5-2826.5-4203.59'] },
  { id: '6', label: '6"', intervalIds: ['6-4203.59-4563.87'] },
];

export const M10_FLUID_SYSTEMS: M10FluidSystemProfile[] = [
  {
    id: 'hydrated-bentonite',
    name: 'Hydrated Bentonite Drilling Fluid',
    usedInLabel: '26" Hole (0–121 m)',
    baseConcept:
      'A classic water-based drilling fluid built conceptually around fresh water and hydrated clay platelets that disperse to create a simple carrier fluid.',
    suspensionOrSalinityConcept:
      'Clay platelets form weak edge-to-face associations at rest, producing basic gel-like suspension capable of holding coarse shallow cuttings when circulation pauses.',
    rheologyConcept:
      'Provides straightforward shear-thinning behavior suitable for lifting large cuttings from a shallow, wide-diameter wellbore section.',
    filtrationConcept:
      'Suspended clay platelets deposit a simple conceptual filter cake along permeable near-surface walls to reduce excessive liquid seepage.',
    stabilityConcept:
      'Well suited for shallow surface intervals before encountering deeper reactive shale, salt, or elevated temperature formations.',
    keyDisclaimer:
      'Conceptual educational diagram only — no mixing proportions or chemical dosages are implied.',
    accentHex: '#22c55e',
    accentTextClass: 'text-emerald-300',
    accentBorderClass: 'border-emerald-500/45',
    accentBgClass: 'bg-emerald-500/15',
  },
  {
    id: 'bh-ksm',
    name: 'BH-KSM Drilling Fluid',
    usedInLabel: '16" (Upper & Lower), 12-1/4", 8-1/2", and 6" Holes (121–4563.87 m)',
    baseConcept:
      'An inhibitive drilling-fluid system named in the BUCS-151H program for all intermediate and deeper hole sections below the 26" surface interval.',
    suspensionOrSalinityConcept:
      'Table 10-1 tracks ionic chemistry categories (such as K⁺ and Cl⁻ in lower sections) reflecting a salinity-aware, inhibitive fluid design concept.',
    rheologyConcept:
      'Balances flow resistance, plastic viscosity, yield point, and gel strength conceptually to sweep cuttings efficiently while managing circulating pressure.',
    filtrationConcept:
      'Tracks API water loss, and in the deeper 8-1/2" and 6" sections also tracks HTHP filtration to represent tighter fluid-loss control under elevated temperature and pressure.',
    stabilityConcept:
      'Conceptually reduces water-sensitive clay swelling and dispersion along the borehole wall to support long-term wellbore stability.',
    keyDisclaimer:
      'Conceptual representation only — does NOT depict proprietary chemical compositions, molecular structures, or undisclosed formulation details.',
    accentHex: '#06b6d4',
    accentTextClass: 'text-cyan-300',
    accentBorderClass: 'border-cyan-500/45',
    accentBgClass: 'bg-cyan-500/15',
  },
];

export const M10_PROPERTIES: M10PropertyCard[] = [
  {
    id: 'mud-weight',
    name: 'Mud Weight',
    sourceLabel: 'Mud weight, g/cm³',
    category: 'Density & Pressure',
    generalMeaning:
      'Mass per unit volume of drilling fluid. It is the primary control parameter governing hydrostatic pressure inside the wellbore.',
    keyRelationship:
      'Greater fluid density produces higher hydrostatic pressure at any given true vertical depth (TVD).',
    educationalFocus:
      'Conceptual pressure balance: hydrostatic pressure must help keep formation fluids contained while avoiding excessive pressure that could damage the rock formation.',
    cellStatuses: {
      '26-0-121': 'specified-omitted',
      '16-121-1250': 'specified-omitted',
      '16-1250-2178.7': 'specified-omitted',
      '12.25-2178.7-2826.5': 'specified-omitted',
      '8.5-2826.5-4203.59': 'specified-omitted',
      '6-4203.59-4563.87': 'specified-omitted',
    },
  },
  {
    id: 'viscosity',
    name: 'Viscosity',
    sourceLabel: 'Viscosity, s',
    category: 'Rheology',
    generalMeaning:
      'A general indicator of a fluid’s internal resistance to flow (commonly observed in funnel-time units as a quick field consistency indicator).',
    keyRelationship:
      'Influences how smoothly the fluid moves through surface equipment, down the drill pipe, and upward through the annulus.',
    educationalFocus:
      'Supports qualitative comparison of relative thickness and cuttings-carrying tendency without representing complete shear-rate behavior on its own.',
    cellStatuses: {
      '26-0-121': 'specified-omitted',
      '16-121-1250': 'specified-omitted',
      '16-1250-2178.7': 'specified-omitted',
      '12.25-2178.7-2826.5': 'specified-omitted',
      '8.5-2826.5-4203.59': 'specified-omitted',
      '6-4203.59-4563.87': 'specified-omitted',
    },
  },
  {
    id: 'pv',
    name: 'Plastic Viscosity (PV)',
    sourceLabel: 'PV, mPa.S',
    category: 'Rheology',
    generalMeaning:
      'The portion of flow resistance caused mainly by mechanical friction among suspended solid particles and the viscosity of the liquid phase itself.',
    keyRelationship:
      'Accumulation of fine drilled solids typically raises plastic viscosity and can increase circulating pressure losses.',
    educationalFocus:
      'Encourages conceptual awareness of solids control and maintaining a clean liquid phase for efficient hydraulics.',
    requiresVerificationNote:
      'Source Table 10-1 prints "ALAP" for 16" (Lower), 12-1/4", and 8-1/2" without defining the abbreviation in Section 10.',
    cellStatuses: {
      '26-0-121': 'slash-not-listed',
      '16-121-1250': 'slash-not-listed',
      '16-1250-2178.7': 'alap-source',
      '12.25-2178.7-2826.5': 'alap-source',
      '8.5-2826.5-4203.59': 'alap-source',
      '6-4203.59-4563.87': 'specified-omitted',
    },
  },
  {
    id: 'yp',
    name: 'Yield Point (YP)',
    sourceLabel: 'Yield Point, Pa',
    category: 'Rheology',
    generalMeaning:
      'A conceptual measure of the attractive forces between suspended particles while the fluid is moving.',
    keyRelationship:
      'Closely linked to a drilling fluid’s ability to lift rock cuttings cleanly out of the wellbore during circulation.',
    educationalFocus:
      'Higher inter-particle attraction improves cuttings transport in inclined intervals, though excessive resistance adds circulating pressure.',
    cellStatuses: {
      '26-0-121': 'slash-not-listed',
      '16-121-1250': 'slash-not-listed',
      '16-1250-2178.7': 'specified-omitted',
      '12.25-2178.7-2826.5': 'specified-omitted',
      '8.5-2826.5-4203.59': 'specified-omitted',
      '6-4203.59-4563.87': 'specified-omitted',
    },
  },
  {
    id: 'gel-strength',
    name: 'Gel Strength',
    sourceLabel: 'Gel 10"/10\', Pa',
    category: 'Rheology',
    generalMeaning:
      'Measures the weak internal structure that forms when circulation stops and the fluid sits static over short and longer rest intervals.',
    keyRelationship:
      'Static structure helps keep cuttings and weighting particles suspended so they do not quickly settle toward the bottom when pumps turn off.',
    educationalFocus:
      'Balances reliable static suspension against the extra effort needed to restart circulation smoothly.',
    cellStatuses: {
      '26-0-121': 'slash-not-listed',
      '16-121-1250': 'slash-not-listed',
      '16-1250-2178.7': 'specified-omitted',
      '12.25-2178.7-2826.5': 'specified-omitted',
      '8.5-2826.5-4203.59': 'specified-omitted',
      '6-4203.59-4563.87': 'specified-omitted',
    },
  },
  {
    id: 'ph',
    name: 'pH',
    sourceLabel: 'pH',
    category: 'Chemistry',
    generalMeaning:
      'General indicator describing whether a water-based drilling fluid is acidic, neutral, or alkaline.',
    keyRelationship:
      'Alkalinity affects how clay minerals, polymers, and dissolved salts behave conceptually inside the mud system.',
    educationalFocus:
      'Monitored alongside other fluid-chemistry indicators as part of overall system stability and corrosion awareness.',
    cellStatuses: {
      '26-0-121': 'slash-not-listed',
      '16-121-1250': 'specified-omitted',
      '16-1250-2178.7': 'specified-omitted',
      '12.25-2178.7-2826.5': 'specified-omitted',
      '8.5-2826.5-4203.59': 'specified-omitted',
      '6-4203.59-4563.87': 'specified-omitted',
    },
  },
  {
    id: 'api-wl',
    name: 'API Water Loss',
    sourceLabel: 'API W.L, ml',
    category: 'Filtration',
    generalMeaning:
      'Standard ambient-condition indicator of how much liquid filtrate separates from a drilling fluid through a filter medium.',
    keyRelationship:
      'Relates conceptually to mud-cake quality and how strongly fluid filtrate may invade porous rock or hydrate sensitive shales.',
    educationalFocus:
      'Helps explain why thin, low-permeability filter cakes are conceptually preferred over thick, permeable cakes.',
    cellStatuses: {
      '26-0-121': 'slash-not-listed',
      '16-121-1250': 'slash-not-listed',
      '16-1250-2178.7': 'specified-omitted',
      '12.25-2178.7-2826.5': 'specified-omitted',
      '8.5-2826.5-4203.59': 'specified-omitted',
      '6-4203.59-4563.87': 'specified-omitted',
    },
  },
  {
    id: 'hthp',
    name: 'HTHP Filtration',
    sourceLabel: 'HTHP, ml',
    category: 'Filtration',
    generalMeaning:
      'High-Temperature, High-Pressure filtration indicator reflecting how well a drilling fluid resists liquid loss under elevated downhole conditions.',
    keyRelationship:
      'As depth increases in the 8-1/2" and 6" sections, ambient filtration tests alone do not reflect elevated wellbore temperature and differential pressure.',
    educationalFocus:
      'Demonstrates conceptually why deeper intervals include HTHP monitoring alongside standard API filtration.',
    cellStatuses: {
      '26-0-121': 'slash-not-listed',
      '16-121-1250': 'slash-not-listed',
      '16-1250-2178.7': 'slash-not-listed',
      '12.25-2178.7-2826.5': 'slash-not-listed',
      '8.5-2826.5-4203.59': 'specified-omitted',
      '6-4203.59-4563.87': 'specified-omitted',
    },
  },
  {
    id: 'kf',
    name: 'Kf',
    sourceLabel: 'Kf',
    category: 'Filtration',
    generalMeaning:
      'Source abbreviation listed in Table 10-1 directly below HTHP for the 8-1/2" and 6" intervals.',
    keyRelationship:
      'Definition is NOT provided inside Section 10 of the uploaded BUCS-151H drilling program.',
    educationalFocus:
      'Preserved exactly as printed without fabricating a full name, physical formula, or engineering interpretation.',
    requiresVerificationNote:
      'Not defined in source — requires manual verification against the project drilling-fluid specification.',
    cellStatuses: {
      '26-0-121': 'slash-not-listed',
      '16-121-1250': 'slash-not-listed',
      '16-1250-2178.7': 'slash-not-listed',
      '12.25-2178.7-2826.5': 'slash-not-listed',
      '8.5-2826.5-4203.59': 'specified-omitted',
      '6-4203.59-4563.87': 'specified-omitted',
    },
  },
  {
    id: 'solids',
    name: 'Solids Content',
    sourceLabel: 'Solid %',
    category: 'Solids',
    generalMeaning:
      'Proportion of solid material suspended in the liquid phase of the drilling fluid.',
    keyRelationship:
      'Distinguishes conceptually between useful solids (added intentionally for weight or fluid properties) and undesirable drilled solids generated at the bit.',
    educationalFocus:
      'Excessive low-gravity drilled solids can thicken the fluid, slow drilling performance, and accelerate equipment wear.',
    cellStatuses: {
      '26-0-121': 'slash-not-listed',
      '16-121-1250': 'specified-omitted',
      '16-1250-2178.7': 'specified-omitted',
      '12.25-2178.7-2826.5': 'specified-omitted',
      '8.5-2826.5-4203.59': 'specified-omitted',
      '6-4203.59-4563.87': 'specified-omitted',
    },
  },
  {
    id: 'sand',
    name: 'Sand Content',
    sourceLabel: 'Sand Content %',
    category: 'Solids',
    generalMeaning:
      'Tracks the presence of coarser abrasive solid particles carried in the circulating fluid.',
    keyRelationship:
      'Abrasive sand-sized particles accelerate wear on mud pumps, downhole tools, drill-string internals, and surface piping.',
    educationalFocus:
      'Highlights why timely mechanical removal via shakers and hydrocyclones supports equipment longevity.',
    cellStatuses: {
      '26-0-121': 'slash-not-listed',
      '16-121-1250': 'specified-omitted',
      '16-1250-2178.7': 'specified-omitted',
      '12.25-2178.7-2826.5': 'specified-omitted',
      '8.5-2826.5-4203.59': 'specified-omitted',
      '6-4203.59-4563.87': 'specified-omitted',
    },
  },
  {
    id: 'ca2',
    name: 'Calcium Content (Ca²⁺)',
    sourceLabel: 'Ca²⁺, ppm',
    category: 'Inhibition & Ions',
    generalMeaning:
      'Indicator of dissolved calcium ions present in the drilling-fluid filtrate.',
    keyRelationship:
      'Calcium ions interact conceptually with clay platelets and fluid additives, influencing rheology stability and flocculation behavior.',
    educationalFocus:
      'Tracked as a general fluid-chemistry check without prescribing chemical treatments or dosages.',
    cellStatuses: {
      '26-0-121': 'slash-not-listed',
      '16-121-1250': 'slash-not-listed',
      '16-1250-2178.7': 'specified-omitted',
      '12.25-2178.7-2826.5': 'specified-omitted',
      '8.5-2826.5-4203.59': 'specified-omitted',
      '6-4203.59-4563.87': 'specified-omitted',
    },
  },
  {
    id: 'mbt',
    name: 'Methylene Blue Test (MBT)',
    sourceLabel: 'MBT, g/L',
    category: 'Solids',
    generalMeaning:
      'General indicator of reactive clay content (bentonite-equivalent cation exchange capacity) present in the fluid.',
    keyRelationship:
      'Helps distinguish reactive clay fines originating from drilled shale formations versus inert rock particles.',
    educationalFocus:
      'Rising reactive-clay indicators suggest shale dispersion or insufficient fine-solids removal conceptually.',
    cellStatuses: {
      '26-0-121': 'slash-not-listed',
      '16-121-1250': 'specified-omitted',
      '16-1250-2178.7': 'specified-omitted',
      '12.25-2178.7-2826.5': 'specified-omitted',
      '8.5-2826.5-4203.59': 'specified-omitted',
      '6-4203.59-4563.87': 'slash-not-listed',
    },
  },
  {
    id: 'k',
    name: 'Potassium Content (K⁺)',
    sourceLabel: 'K⁺ (mg/l)',
    category: 'Inhibition & Ions',
    generalMeaning:
      'Indicator of dissolved potassium ions associated conceptually with shale-inhibitive water-based drilling fluids.',
    keyRelationship:
      'Potassium ions are commonly discussed in petroleum engineering as inhibiting water uptake and swelling in reactive clay-rich formations.',
    educationalFocus:
      'Included as a conceptual chemistry category in the deeper four BUCS-151H intervals without exposing operating concentrations or mixing instructions.',
    cellStatuses: {
      '26-0-121': 'blank-in-source',
      '16-121-1250': 'blank-in-source',
      '16-1250-2178.7': 'specified-omitted',
      '12.25-2178.7-2826.5': 'specified-omitted',
      '8.5-2826.5-4203.59': 'specified-omitted',
      '6-4203.59-4563.87': 'specified-omitted',
    },
  },
  {
    id: 'cl',
    name: 'Chloride Content (Cl⁻)',
    sourceLabel: 'Cl (mg/l)',
    category: 'Inhibition & Ions',
    generalMeaning:
      'Indicator of dissolved chloride ions reflecting overall salinity of the water-based fluid phase.',
    keyRelationship:
      'Relates conceptually to osmotic balance, shale-hydration awareness, and recognition of salt-bearing formations during drilling.',
    educationalFocus:
      'Explained qualitatively as a key fluid-chemistry context metric rather than a mixing or treatment specification.',
    cellStatuses: {
      '26-0-121': 'slash-not-listed',
      '16-121-1250': 'slash-not-listed',
      '16-1250-2178.7': 'specified-omitted',
      '12.25-2178.7-2826.5': 'specified-omitted',
      '8.5-2826.5-4203.59': 'specified-omitted',
      '6-4203.59-4563.87': 'specified-omitted',
    },
  },
];

export const M10_EQUIPMENT_ITEMS: M10EquipmentItem[] = [
  {
    id: 'shale-shaker',
    name: 'Shale Shaker',
    order: 1,
    stageLabel: 'Primary Solids Removal',
    generalPurpose:
      'First line of mechanical defense separating coarse rock cuttings from the returning drilling fluid before the fluid enters active mud tanks.',
    positionDescription:
      'Positioned directly downstream of the flow line returning from the wellbore annulus.',
    workingConcept:
      'Vibrating screen deck allows liquid drilling fluid to pass downward into the tank while coarse solid cuttings travel off the end into the waste chute.',
    particleTarget: 'Coarse drilled cuttings (relative largest stage)',
  },
  {
    id: 'desander',
    name: 'Desander',
    order: 2,
    stageLabel: 'Secondary Hydrocyclone Stage',
    generalPurpose:
      'Removes medium abrasive sand-sized particles that pass through the shale shaker screens.',
    positionDescription:
      'Mounted above the intermediate settling/processing tank downstream of the shale shaker.',
    workingConcept:
      'Pressurized swirling flow inside tapered hydrocyclone cones forces heavier solid particles outward to the underflow while cleaner liquid exits upward.',
    particleTarget: 'Medium abrasive sand-sized solids',
  },
  {
    id: 'desilter',
    name: 'Desilter',
    order: 3,
    stageLabel: 'Fine Hydrocyclone Stage',
    generalPurpose:
      'Targets finer silt-sized low-gravity solids that remain after the desander stage.',
    positionDescription:
      'Located downstream of the desander within the surface solids-control processing train.',
    workingConcept:
      'Uses smaller-diameter hydrocyclone cones generating stronger centrifugal separation conceptually to eject fine silt particles.',
    particleTarget: 'Fine silt-sized drilled solids',
  },
  {
    id: 'centrifuge',
    name: 'Centrifuge',
    order: 4,
    stageLabel: 'Ultra-Fine Separation Stage',
    generalPurpose:
      'Provides high-speed mechanical separation of very fine suspended solids to help maintain manageable viscosity and solids content.',
    positionDescription:
      'Connected to the active processing tank loop downstream of the hydrocyclone stages.',
    workingConcept:
      'A rotating horizontal bowl and internal conveyor scroll separate denser fine solids from the clarified liquid phase conceptually.',
    particleTarget: 'Very fine / colloidal-range solids',
  },
  {
    id: 'mud-tanks',
    name: 'Mud Tanks',
    order: 5,
    stageLabel: 'Active Storage & Conditioning',
    generalPurpose:
      'Holds, mixes, settles, and supplies conditioned drilling fluid to the mud pumps for continuous circulation.',
    positionDescription:
      'Central surface hub receiving processed fluid from solids-control equipment and feeding the rig pump suction line.',
    workingConcept:
      'Internal agitators keep suspended particles uniform while compartments separate returning, conditioning, and suction fluid volumes conceptually.',
    particleTarget: 'Conditioned active drilling-fluid volume',
  },
  {
    id: 'mixing-hopper',
    name: 'Mixing Hopper',
    order: 6,
    stageLabel: 'Conditioning & Addition Point',
    generalPurpose:
      'Conceptual surface unit allowing controlled introduction of dry or liquid mud components into a high-velocity circulating stream.',
    positionDescription:
      'Mounted alongside the mixing tank compartment before fluid enters the active pump suction line.',
    workingConcept:
      'Flow through a constricted nozzle draws powdered material smoothly into the circulating stream for uniform dispersion (no recipes or dosages provided).',
    particleTarget: 'Conceptual fluid-conditioning input',
  },
];
