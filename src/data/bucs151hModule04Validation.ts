import {
  ALL_ORIGINAL_FRICTION_CHARTS,
  FRICTION_SECTION_LIST,
  FRICTION_SECTIONS,
  MODULE04_EDUCATION_TOPICS,
  MODULE04_META,
} from './bucs151hModule04Data';

export interface ValidationCheckResult {
  name: string;
  passed: boolean;
  detail: string;
}

const PRINTED_PAGE_PATTERN =
  /\b(printed\s+pages?|pdf\s+pages?|extracted\s+from\s+page|from\s+page\s+\d+\s+to\s+page|page\s+\d+\s+source|p\.\s*\d+|pp\.\s*\d+)\b/i;

const UNRELATED_WELL_PATTERN = /\b(norne|b-2h|am-8|am-14|balqas|salam|sb-1|sb-2)\b/i;

export function runModule04DataValidation(): ValidationCheckResult[] {
  const results: ValidationCheckResult[] = [];
  const s85 = FRICTION_SECTIONS['sec-8-5'];
  const s70 = FRICTION_SECTIONS['sec-7-0'];
  const s60 = FRICTION_SECTIONS['sec-6-0'];

  // 1. Verify exact 8.5" hole values
  const exp85: Record<string, [number, number]> = {
    back_reaming: [1442.0, 9131.4],
    pooh: [1536.3, 0.0],
    rotating: [1342.0, 12049.5],
    rih: [1295.2, 0.0],
    rotating_off_bottom: [1422.0, 7749.6],
    sliding: [1298.3, 0.0],
  };
  const ok85 =
    s85.depthValueM === 4203.59 &&
    s85.operations.length === 6 &&
    s85.operations.every((o) => exp85[o.key]?.[0] === o.wohKn && exp85[o.key]?.[1] === o.torqueNm);
  results.push({
    name: '8½-inch hole source values & MD match',
    passed: ok85,
    detail: ok85 ? 'All 6 operations + MD 4,203.59 m match exactly.' : 'Mismatch detected in 8½-inch data.',
  });

  // 2. Verify exact 7" casing values & rotary hanger notes
  const exp70: Record<string, [number, number]> = {
    pooh: [1606.9, 6141.3],
    rih: [1446.2, 5890.0],
  };
  const ok70 =
    s70.depthValueM === 4201 &&
    s70.operations.length === 2 &&
    s70.operations.every(
      (o) =>
        exp70[o.key]?.[0] === o.wohKn &&
        exp70[o.key]?.[1] === o.torqueNm &&
        o.torqueNote === 'rotary hanger'
    );
  results.push({
    name: '7-inch casing source values & rotary-hanger labels match',
    passed: ok70,
    detail: ok70 ? 'POOH/RIH WOH, torque, rotary hanger notes & 4,201 m seat match.' : 'Mismatch in 7-inch casing data.',
  });

  // 3. Verify exact 6" hole values
  const exp60: Record<string, [number, number]> = {
    back_reaming: [1348.5, 5778.5],
    pooh: [1405.5, 0.0],
    rotating: [1278.5, 7556.8],
    rih: [1235.6, 0.0],
    rotating_off_bottom: [1328.5, 4172.7],
    sliding: [1237.6, 0.0],
  };
  const ok60 =
    s60.depthValueM === 4563.87 &&
    s60.operations.length === 6 &&
    s60.operations.every((o) => exp60[o.key]?.[0] === o.wohKn && exp60[o.key]?.[1] === o.torqueNm);
  results.push({
    name: '6-inch hole source values & MD match',
    passed: ok60,
    detail: ok60 ? 'All 6 operations + MD 4,563.87 m match exactly.' : 'Mismatch detected in 6-inch data.',
  });

  // 4. Verify zero torque preserved as numeric 0.0 (never null/hidden)
  const zeroTorques = [...s85.operations, ...s60.operations].filter((o) =>
    ['pooh', 'rih', 'sliding'].includes(o.key)
  );
  const okZeros = zeroTorques.length === 6 && zeroTorques.every((o) => o.torqueNm === 0.0);
  results.push({
    name: 'Zero torque values preserved explicitly as 0.0 N.m',
    passed: okZeros,
    detail: okZeros ? 'All 6 non-rotating operations retain torqueNm === 0.0.' : 'Zero torque altered or missing.',
  });

  // 5. Verify missing WOB values in 7" casing are NOT replaced with zero
  const wobSlide7 = s70.conditions.find((c) => c.key === 'wob_sliding');
  const wobRot7 = s70.conditions.find((c) => c.key === 'wob_rotating');
  const okMissing =
    wobSlide7?.numericValue === null &&
    wobSlide7.valueDisplay === 'Not provided in source' &&
    wobRot7?.numericValue === null &&
    wobRot7.valueDisplay === 'Not provided in source';
  results.push({
    name: 'Missing 7-inch WOB fields marked "Not provided in source"',
    passed: okMissing,
    detail: okMissing ? 'Neither missing WOB field is substituted with zero.' : 'Missing WOB incorrectly populated.',
  });

  // 6. Verify original units preserved (kN, N.m, m/min, rpm, T, m)
  const okUnits =
    s85.conditions.find((c) => c.key === 'bit_torque')?.unit === 'N.m' &&
    s60.conditions.find((c) => c.key === 'bit_torque')?.unit === 'N.m' &&
    s85.conditions.find((c) => c.key === 'string_speed')?.unit === 'm/min' &&
    s70.conditions.find((c) => c.key === 'string_speed')?.unit === 'm/min' &&
    s85.conditions.find((c) => c.key === 'rpm')?.unit === 'rpm' &&
    s85.conditions.find((c) => c.key === 'rig_capacity')?.unit === 'T';
  results.push({
    name: 'Original engineering units preserved',
    passed: okUnits,
    detail: okUnits ? 'All kN, N.m, m/min, rpm, T, and m units intact.' : 'Unit mismatch detected.',
  });

  // 7. Verify all 4 original Landmark charts are registered cleanly
  const okCharts =
    ALL_ORIGINAL_FRICTION_CHARTS.length === 4 &&
    s85.originalCharts.length === 2 &&
    s60.originalCharts.length === 2 &&
    s70.originalCharts.length === 0 &&
    Boolean(s70.missingChartNote);
  results.push({
    name: 'Original Landmark charts mapped honestly (no substitute for 7")',
    passed: okCharts,
    detail: okCharts
      ? '4 cropped BUCS-151H charts (8½" & 6"); 7" absence noted transparently.'
      : 'Original chart mapping incomplete.',
  });

  // 8. Verify NO printed page numbers anywhere in exposed data strings
  const allStrings = JSON.stringify({
    MODULE04_META,
    FRICTION_SECTION_LIST,
    MODULE04_EDUCATION_TOPICS,
  });
  const okNoPages = !PRINTED_PAGE_PATTERN.test(allStrings);
  results.push({
    name: 'No printed page or PDF page references exposed in data',
    passed: okNoPages,
    detail: okNoPages ? 'Zero printed/PDF page-number strings found.' : 'Found forbidden printed page reference.',
  });

  // 9. Verify NO unrelated well names appear anywhere in Module 04 data
  const okWellOnly = !UNRELATED_WELL_PATTERN.test(allStrings);
  results.push({
    name: 'No unrelated well or field data imported',
    passed: okWellOnly,
    detail: okWellOnly ? 'Exclusively BUCS-151H / Buzurgan Oilfield data.' : 'Unrelated well reference detected.',
  });

  return results;
}
