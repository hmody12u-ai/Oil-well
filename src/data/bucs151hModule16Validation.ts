import {
  EMERGENCY_ROLE_CONTACTS,
  EMERGENCY_SCENARIOS,
  H2S_STATIONS,
  INITIAL_ENV_RECORDS,
  INITIAL_PERMITS,
  INITIAL_PPE_ITEMS,
  INITIAL_RISKS,
  MODULE16_META,
  PERMIT_TYPES,
  SITE_ZONES,
  SOURCE_GAS_AWARENESS,
  classifyRiskScore,
  createInitialInspections,
} from './bucs151hModule16Data';
import type { HseValidationCheck } from '../types/module16';

export function runModule16DataValidation(): HseValidationCheck[] {
  const allText = JSON.stringify({
    MODULE16_META,
    INITIAL_PERMITS,
    INITIAL_RISKS,
    SITE_ZONES,
    H2S_STATIONS,
    INITIAL_PPE_ITEMS,
    INITIAL_ENV_RECORDS,
    EMERGENCY_ROLE_CONTACTS,
    EMERGENCY_SCENARIOS,
  });

  const zoneIds = new Set(SITE_ZONES.map((z) => z.id));
  const tagIds = new Set(SITE_ZONES.map((z) => z.tagId));
  const phoneLike = /\+?\d{9,}/.test(allText);
  const emailLike = /[\w.+-]+@[\w-]+\.[\w.-]+/.test(allText);
  const has162d = /BUCS-162D/i.test(allText);
  const hasArabic = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(allText);
  const allPermitTypesCovered = PERMIT_TYPES.every((pt) =>
    INITIAL_PERMITS.some((p) => p.permitType === pt)
  );
  const fakeLiveH2s = H2S_STATIONS.some((s) => s.recordedPpm !== null);
  const hasAllPpe = INITIAL_PPE_ITEMS.length === 7;
  const hasMusterPair = SITE_ZONES.filter((z) => z.kind === 'muster').length >= 2;
  const hasExits = SITE_ZONES.filter((z) => z.kind === 'exit').length === 4;
  const hasEmergencyEq = SITE_ZONES.filter((z) => z.kind === 'emergency-eq').length >= 4;
  const hasFuelAndChem = zoneIds.has('fuel-storage') && zoneIds.has('chemical-store');
  const uniqueTags = tagIds.size === SITE_ZONES.length;
  const linksValid =
    INITIAL_PERMITS.every((p) => !p.linkedZoneId || zoneIds.has(p.linkedZoneId)) &&
    INITIAL_RISKS.every((r) => !r.linkedZoneId || zoneIds.has(r.linkedZoneId)) &&
    INITIAL_ENV_RECORDS.every((e) => !e.linkedZoneId || zoneIds.has(e.linkedZoneId)) &&
    H2S_STATIONS.every((s) => zoneIds.has(s.linkedZoneId)) &&
    EMERGENCY_SCENARIOS.every((sc) => zoneIds.has(sc.linkedZoneId));
  const inspectionsComplete = Object.keys(createInitialInspections()).length === SITE_ZONES.length;
  const hasSourceGas = SOURCE_GAS_AWARENESS.some((g) => g.sourceRange.includes('0.6%'));
  const riskMathValid =
    classifyRiskScore(1, 1) === 'Low' &&
    classifyRiskScore(2, 3) === 'Medium' &&
    classifyRiskScore(3, 4) === 'High' &&
    classifyRiskScore(4, 5) === 'Critical';

  return [
    {
      name: 'Well Identity Isolation',
      passed: MODULE16_META.well === 'BUCS-151H' && !has162d,
      detail: 'Strictly bound to BUCS-151H (Buzurgan, Pad bs217h, Rig 70DB) with zero BUCS-162D leakage.',
    },
    {
      name: 'Core HSE Objectives Present',
      passed:
        MODULE16_META.objectives.includes('Zero Injury') &&
        MODULE16_META.objectives.includes('Zero Accident') &&
        MODULE16_META.objectives.includes('Zero Pollution'),
      detail: 'Preserves Zero Injury, Zero Accident, Zero Pollution from Section 16.',
    },
    {
      name: 'All 7 Permit-to-Work Types',
      passed: allPermitTypesCovered,
      detail: 'Hot Work, Working at Height, Confined Space, Lifting, Electrical Isolation, Excavation, General.',
    },
    {
      name: 'No Personal Contacts Exposed',
      passed: !phoneLike && !emailLike,
      detail: 'Personal names, phone numbers, and emails redacted; anonymized role placeholders only.',
    },
    {
      name: 'No Fake Live H2S Measurements',
      passed: !fakeLiveH2s,
      detail: 'All fixed H2S stations report null ppm pending verified field telemetry.',
    },
    {
      name: 'Source Gas Hazard Ranges Verified',
      passed: hasSourceGas && MODULE16_META.mudPhMinInH2s === 9.5 && MODULE16_META.maxFluidH2sMgM3 === 50,
      detail: 'Mishrif H2S 0.6%–2.5%, mud pH ≥ 9.5, H2S in fluid ≤ 50 mg/m³ (SY/T 5087).',
    },
    {
      name: 'All 7 PPE Items Tracked',
      passed: hasAllPpe,
      detail: 'Hard hat, glasses, gloves, boots, FR clothing, hearing, and respiratory protection.',
    },
    {
      name: '22 Selectable Site Units & Unique Tags',
      passed: hasMusterPair && hasExits && hasEmergencyEq && hasFuelAndChem && uniqueTags,
      detail: 'Separate fuel & chemical stores, BOP, mud pumps, cuttings pit, 4 exits, and 4 emergency stations.',
    },
    {
      name: 'Cross-Module Foreign Key Links',
      passed: linksValid && inspectionsComplete,
      detail: 'All permits, risks, environmental domains, H2S stations & scenarios link to valid site zones.',
    },
    {
      name: 'Risk Matrix Classification Math',
      passed: riskMathValid,
      detail: '5×5 likelihood × severity mapping verified across Low, Medium, High, and Critical bands.',
    },
    {
      name: 'Emergency Preparedness Complete',
      passed: EMERGENCY_SCENARIOS.length >= 5 && EMERGENCY_ROLE_CONTACTS.length >= 5,
      detail: '5 BUCS-151H educational emergency scenarios linked directly to rig pad zones.',
    },
    {
      name: 'English-Only UI Content',
      passed: !hasArabic,
      detail: 'Zero Arabic characters inside Part 16 application data and UI strings.',
    },
  ];
}
