import {
  M8_HOLE_SIZE_LIST,
  M8_RELATIONSHIPS,
  M8_TABLE_STRUCTURE_ROWS,
  MODULE08_META,
} from './bucs151hModule08Data';
import type { M8ValidationCheck } from '../types/module08';

const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const PAGE_REF_RE = /\b(printed page|printed pages|pdf p\.|page \d+)\b/i;

export function runModule08DataValidation(): M8ValidationCheck[] {
  const checks: M8ValidationCheck[] = [];

  // 1. Correct well identity
  checks.push({
    name: 'Well Identity (BUCS-151H)',
    passed:
      MODULE08_META.wellName === 'BUCS-151H' &&
      MODULE08_META.field === 'Buzurgan Oilfield' &&
      MODULE08_META.pad === 'bs217h' &&
      MODULE08_META.rig === '70DB (BHDC-36)',
    detail: `${MODULE08_META.wellName} · ${MODULE08_META.field} · Pad ${MODULE08_META.pad} · Rig ${MODULE08_META.rig}`,
  });

  // 2. All five hole-size categories represented
  const expectedSizes = ['26', '16', '12-1/4', '8-1/2', '6'];
  const actualSizes = M8_HOLE_SIZE_LIST.map((h) => h.id);
  checks.push({
    name: 'Five Hole-Size Categories',
    passed:
      actualSizes.length === 5 &&
      expectedSizes.every((s) => actualSizes.includes(s as typeof actualSizes[number])),
    detail: M8_HOLE_SIZE_LIST.map((h) => h.display).join(', '),
  });

  // 3. Exact 14-row structural count matching source table
  const hasCounts = {
    '26': M8_TABLE_STRUCTURE_ROWS.filter((r) => r.holeSizeId === '26').length,
    '16': M8_TABLE_STRUCTURE_ROWS.filter((r) => r.holeSizeId === '16').length,
    '12-1/4': M8_TABLE_STRUCTURE_ROWS.filter((r) => r.holeSizeId === '12-1/4').length,
    '8-1/2': M8_TABLE_STRUCTURE_ROWS.filter((r) => r.holeSizeId === '8-1/2').length,
    '6': M8_TABLE_STRUCTURE_ROWS.filter((r) => r.holeSizeId === '6').length,
  };
  checks.push({
    name: 'Source Table Structure (14 Rows)',
    passed:
      M8_TABLE_STRUCTURE_ROWS.length === 14 &&
      hasCounts['26'] === 2 &&
      hasCounts['16'] === 3 &&
      hasCounts['12-1/4'] === 3 &&
      hasCounts['8-1/2'] === 4 &&
      hasCounts['6'] === 2,
    detail: `26":${hasCounts['26']} · 16":${hasCounts['16']} · 12-1/4":${hasCounts['12-1/4']} · 8-1/2":${hasCounts['8-1/2']} · 6":${hasCounts['6']}`,
  });

  // 4. PDC and Tri-cone both represented
  const pdcCount = M8_TABLE_STRUCTURE_ROWS.filter((r) => r.bitType === 'PDC').length;
  const triCount = M8_TABLE_STRUCTURE_ROWS.filter((r) => r.bitType === 'Tri-cone').length;
  checks.push({
    name: 'PDC & Tri-cone Bit Types Present',
    passed: pdcCount === 7 && triCount === 7,
    detail: `${pdcCount} PDC rows · ${triCount} Tri-cone rows`,
  });

  // 5. Both source remarks preserved
  const cementCount = M8_TABLE_STRUCTURE_ROWS.filter(
    (r) => r.remark === 'Drill Cement & Accessories'
  ).length;
  const aheadCount = M8_TABLE_STRUCTURE_ROWS.filter((r) => r.remark === 'Drill Ahead').length;
  checks.push({
    name: 'Source Remarks Preserved',
    passed: cementCount === 5 && aheadCount === 9,
    detail: `${cementCount} Drill Cement & Accessories · ${aheadCount} Drill Ahead`,
  });

  // 6. Mandatory omission notice & no numeric operating setpoints in rows
  const noNumericOperatingRanges = M8_TABLE_STRUCTURE_ROWS.every(
    (r) => !/\d/.test(r.omittedLabel)
  );
  checks.push({
    name: 'Operating Ranges Intentionally Omitted',
    passed:
      noNumericOperatingRanges &&
      MODULE08_META.mandatoryOmissionNotice.includes('intentionally not presented'),
    detail: 'Zero numeric WOB/RPM/Flow operating ranges exposed in dataset',
  });

  // 7. Educational relationship explorer complete
  checks.push({
    name: 'WOB, RPM & Flow Relationships Present',
    passed:
      M8_RELATIONSHIPS.length === 4 &&
      M8_RELATIONSHIPS.some((r) => r.id === 'rel-wob-rpm') &&
      M8_RELATIONSHIPS.some((r) => r.id === 'rel-wob-flow') &&
      M8_RELATIONSHIPS.some((r) => r.id === 'rel-rpm-flow'),
    detail: `${M8_RELATIONSHIPS.length} qualitative conceptual relationships`,
  });

  // 8. English-only & no printed page references in Module 08 data
  const serialized = JSON.stringify({
    MODULE08_META,
    M8_HOLE_SIZE_LIST,
    M8_TABLE_STRUCTURE_ROWS,
    M8_RELATIONSHIPS,
  });
  checks.push({
    name: 'English-Only & No Page References',
    passed: !ARABIC_RE.test(serialized) && !PAGE_REF_RE.test(serialized),
    detail: '0 Arabic characters · 0 printed page references',
  });

  return checks;
}
