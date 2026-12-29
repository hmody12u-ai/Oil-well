import {
  ATT2_CIRCULATION_UNITS,
  ATT2_FORMATION_SCENARIOS,
  ATT2_PROFILES,
  ATT2_PROP_ORDER,
  ATT2_SECTION_GROUPS,
  ATT2_SOURCE_AUDIT_FLAGS,
} from './bucs151hAttachment2Data';
import type {
  Att2ComparisonStatus,
  Att2PropSpec,
  Att2ValidationCheck,
} from '../types/attachment2';

/**
 * Evaluates a single hypothetical user-entered value against the original Attachment II spec.
 * Returns one of the four mandatory status labels verbatim.
 */
export function evaluatePropStatus(
  rawInput: string,
  spec: Att2PropSpec
): Att2ComparisonStatus {
  if (!spec.available || (spec.min === null && spec.max === null)) {
    return 'Not available in the original source';
  }
  const trimmed = rawInput.trim();
  if (trimmed === '') {
    return 'Not available in the original source';
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return 'Not available in the original source';
  }
  if (spec.min !== null && num < spec.min) {
    return 'Below specified range';
  }
  if (spec.max !== null && num > spec.max) {
    return 'Above specified range';
  }
  return 'Within specified range';
}

export function runAttachment2Validation(): Att2ValidationCheck[] {
  const profiles = Object.values(ATT2_PROFILES);
  const serialized = JSON.stringify({
    ATT2_SECTION_GROUPS,
    ATT2_PROFILES,
    ATT2_CIRCULATION_UNITS,
    ATT2_FORMATION_SCENARIOS,
    ATT2_SOURCE_AUDIT_FLAGS,
  });

  const hasArabic = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(serialized);
  const hasDosing = /\b(kg\/m3|kg\/m³|lb\/bbl|ppb|dosage|mixing recipe)\b/i.test(serialized);
  const hasWrongWell = /BUCS-162D/i.test(serialized);
  const hasAllSections = ATT2_SECTION_GROUPS.length === 5 && profiles.length === 6;
  const has16Split =
    ATT2_PROFILES['16-121-1250'].depthBaseM === 1250 &&
    ATT2_PROFILES['16-1250-2178'].depthTopM === 1250;
  const hasAll13Units = ATT2_CIRCULATION_UNITS.length === 13;
  const hasAll6Formations = ATT2_FORMATION_SCENARIOS.length === 6;
  const hasRequiredPropKeys = ATT2_PROP_ORDER.length === 15;
  const exactMwChecks =
    ATT2_PROFILES['26-0-121'].specs.mw.min === 1.03 &&
    ATT2_PROFILES['26-0-121'].specs.mw.max === 1.1 &&
    ATT2_PROFILES['16-121-1250'].specs.mw.min === 1.01 &&
    ATT2_PROFILES['16-121-1250'].specs.mw.max === 1.25 &&
    ATT2_PROFILES['16-1250-2178'].specs.mw.min === 1.25 &&
    ATT2_PROFILES['16-1250-2178'].specs.mw.max === 1.35 &&
    ATT2_PROFILES['1225-2178-2826'].specs.mw.min === 2.2 &&
    ATT2_PROFILES['1225-2178-2826'].specs.mw.max === 2.3 &&
    ATT2_PROFILES['850-2826-4203'].specs.mw.min === 1.22 &&
    ATT2_PROFILES['850-2826-4203'].specs.mw.max === 1.35 &&
    ATT2_PROFILES['6-4203-4563'].specs.mw.min === 1.08 &&
    ATT2_PROFILES['6-4203-4563'].specs.mw.max === 1.2;

  return [
    {
      id: 'att2-sections',
      label: 'All 5 well sections & split 16" depth profiles',
      passed: hasAllSections && has16Split,
      detail: `${ATT2_SECTION_GROUPS.length} sections / ${profiles.length} spec profiles (16" split at 1250 m).`,
    },
    {
      id: 'att2-mw-bounds',
      label: 'Source mud-weight ranges match Attachment II PDF',
      passed: exactMwChecks,
      detail: '26" 1.03–1.10, 16" 1.01–1.25 / 1.25–1.35, 12-1/4" 2.20–2.30, 8-1/2" 1.22–1.35, 6" 1.08–1.20 g/cm³.',
    },
    {
      id: 'att2-circ-units',
      label: 'All 13 animated 2D circulation units defined',
      passed: hasAll13Units,
      detail: `${ATT2_CIRCULATION_UNITS.length} interactive units including visual-only Mixing Tank.`,
    },
    {
      id: 'att2-formations',
      label: 'All 6 formation-interaction scenarios included',
      passed: hasAll6Formations,
      detail: 'Upper Fars, Anhydrite & Salt, Lower Fars, Kirkuk, Sadi & Tanuma, Mishrif.',
    },
    {
      id: 'att2-props',
      label: 'All 15 mud property lab slots configured',
      passed: hasRequiredPropKeys,
      detail: 'MW, FV, PV, YP, Gel 10"/10\', API WL, HTHP, pH, Sand, Solids, Ca²⁺, K⁺, Cl⁻, MBT.',
    },
    {
      id: 'att2-no-dosing',
      label: 'Zero chemical dosing rates or mixing recipes',
      passed: !hasDosing,
      detail: 'No kg/m³, lb/bbl, ppb, or mixing recipe instructions in data files.',
    },
    {
      id: 'att2-no-arabic',
      label: 'English-only UI/data strings',
      passed: !hasArabic,
      detail: 'Zero Arabic script characters detected in Attachment II data.',
    },
    {
      id: 'att2-well-isolation',
      label: 'Strict BUCS-151H isolation (no BUCS-162D leakage)',
      passed: !hasWrongWell,
      detail: 'Zero references to BUCS-162D.',
    },
  ];
}
