import {
  M9_CASING_RECORDS,
  M9_DRILL_SIZES,
  M9_DRILLING_TORQUE_ROWS,
  M9_HYDRAULIC_RECORDS,
  MODULE09_META,
} from './bucs151hModule09Data';
import type { M9ValidationCheck } from '../types/module09';

const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const PAGE_REF_RE = /\b(printed page|printed pages|pdf p\.|page \d+)\b/i;

export function runModule09DataValidation(): M9ValidationCheck[] {
  const checks: M9ValidationCheck[] = [];

  // 1. Well Identity
  checks.push({
    name: 'Well Identity (BUCS-151H)',
    passed:
      MODULE09_META.wellName === 'BUCS-151H' &&
      MODULE09_META.field === 'Buzurgan Oilfield' &&
      MODULE09_META.pad === 'bs217h' &&
      MODULE09_META.rig === '70DB (BHDC-36)',
    detail: `${MODULE09_META.wellName} · ${MODULE09_META.field} · Pad ${MODULE09_META.pad}`,
  });

  // 2. Table 9-1 has 5 interval columns & exact anchor values
  const t91Ok =
    M9_HYDRAULIC_RECORDS.length === 5 &&
    M9_HYDRAULIC_RECORDS[0].sppPsi === 3334.7 &&
    M9_HYDRAULIC_RECORDS[1].mwGcm3 === 2.3 &&
    M9_HYDRAULIC_RECORDS[2].sppPsi === 1267.63 &&
    M9_HYDRAULIC_RECORDS[3].ecdOnBottomGcm3 === 1.51 &&
    M9_HYDRAULIC_RECORDS[4].flowRateLmin === 800;
  checks.push({
    name: 'Table 9-1 Hydraulics (5 Columns)',
    passed: t91Ok,
    detail: M9_HYDRAULIC_RECORDS.map((r) => r.holeSizeLabel).join(' · '),
  });

  // 3. ECD >= MW across every planned hydraulic interval
  const ecdGeMw = M9_HYDRAULIC_RECORDS.every((r) => r.ecdOnBottomGcm3 >= r.mwGcm3);
  checks.push({
    name: 'Hydraulic ECD ≥ MW Consistency',
    passed: ecdGeMw,
    detail: 'All 5 intervals satisfy ECD on bottom ≥ static MW',
  });

  // 4. Table 9-2 has 6 operations × 4 depths with peak torque check
  const rotaryRow = M9_DRILLING_TORQUE_ROWS.find((r) => r.operation === 'Rotary Drilling');
  const slideRow = M9_DRILLING_TORQUE_ROWS.find((r) => r.operation === 'Slide Drilling');
  checks.push({
    name: 'Table 9-2 Friction & Torque (6×4)',
    passed:
      M9_DRILLING_TORQUE_ROWS.length === 6 &&
      M9_DRILL_SIZES.length === 4 &&
      rotaryRow?.values['8-1/2'].torqueNm === 12049.5 &&
      slideRow?.values['8-1/2'].torqueNm === 0.0 &&
      slideRow?.values['6'].torqueNm === null,
    detail: '6 operations across 16", 12-1/4", 8-1/2", 6"',
  });

  // 5. Table 9-3 has 4 casing columns including rotary hanger torque
  checks.push({
    name: 'Table 9-3 Running Casings (4 Runs)',
    passed:
      M9_CASING_RECORDS.length === 4 &&
      M9_CASING_RECORDS[0].trippingOutWeightKn === 2045.8 &&
      M9_CASING_RECORDS[3].torqueNm === 6141.3,
    detail: M9_CASING_RECORDS.map((c) => c.casingOdInch).join(' · '),
  });

  // 6. All three official footnotes preserved
  checks.push({
    name: 'Official Source Footnotes Present',
    passed:
      MODULE09_META.table91Note.includes('down hole situation') &&
      MODULE09_META.table92Note.includes('Agitator') &&
      MODULE09_META.table93Note.includes("TDS's"),
    detail: 'Table 9-1, 9-2 (Agitator), and 9-3 (TDS exclusion) notes',
  });

  // 7. English-only & no printed page references
  const serialized = JSON.stringify({
    MODULE09_META,
    M9_HYDRAULIC_RECORDS,
    M9_DRILL_SIZES,
    M9_DRILLING_TORQUE_ROWS,
    M9_CASING_RECORDS,
  });
  checks.push({
    name: 'English-Only & No Page References',
    passed: !ARABIC_RE.test(serialized) && !PAGE_REF_RE.test(serialized),
    detail: '0 Arabic characters · 0 printed page references',
  });

  return checks;
}
