import type { Module06ValidationCheck } from '../types/module06';
import {
  BIT_EDUCATION_TOPICS,
  BIT_PLAN_RECORDS,
  BIT_SECTION_LIST,
  COMPARISON_ROWS,
  MODULE06_META,
  PDC_COMPONENT_GUIDES,
  TRICONE_COMPONENT_GUIDES,
  getBitTotals,
} from './bucs151hModule06Data';

// Expected exact source records from the BUCS-151H Bit Plan table
const EXPECTED_MODELS = [
  'SKG115GC',
  'TFS519S',
  'GJT515GC',
  'DXS1954A',
  'HJ517G',
  'TM1654SS / TM1665SS',
  'HJ517G',
  'T1365D',
  'HJ517G',
];

const EXPECTED_IADC = ['115', 'S123', '515', 'S323', '517', 'M323', '517', 'M323', '517'];
const EXPECTED_QTYS = [1, 2, 1, 1, 1, 2, 1, 1, 1];
const EXPECTED_MFRS = [
  'Kingdream',
  'NOV',
  'Kingdream',
  'DINGXIN',
  'Kingdream',
  'BEST',
  'Kingdream',
  'BEST',
  'Kingdream',
];

const ARABIC_CHAR_REGEX = /[\u0600-\u06FF]/;
const PRINTED_PAGE_REGEX = /\b(page\s*\d+|pp\.\s*\d+|printed\s+page|pdf\s+page)\b/i;
const UNRELATED_WELL_REGEX = /\b(BUCS-162D|BU-162D|2687|norne_case2|SB-1|SB-2)\b/i;

export function runModule06DataValidation(): Module06ValidationCheck[] {
  const totals = getBitTotals();

  const sizesOk =
    BIT_SECTION_LIST.map((s) => s.sizeId).join(',') === '26,16,12-1/4,8-1/2,6';

  const rowCountsOk =
    totals.totalRows === 9 && totals.pdcRows === 4 && totals.triconeRows === 5;

  const qtyOk =
    totals.totalPlannedQty === 11 &&
    totals.pdcPlannedQty === 6 &&
    totals.triconePlannedQty === 5 &&
    BIT_PLAN_RECORDS.every((r, i) => r.plannedQuantity === EXPECTED_QTYS[i]);

  const modelsOk = BIT_PLAN_RECORDS.every(
    (r, i) => r.model === EXPECTED_MODELS[i]
  );

  const iadcOk = BIT_PLAN_RECORDS.every(
    (r, i) => r.iadcCode === EXPECTED_IADC[i]
  );

  const mfrsOk = BIT_PLAN_RECORDS.every(
    (r, i) => r.manufacturer === EXPECTED_MFRS[i]
  );

  const photosOk = BIT_PLAN_RECORDS.every(
    (r) =>
      r.photoPath.startsWith('/assets/bucs151h_bits/') &&
      r.photoPath.endsWith('.png') &&
      r.photoAlt.length > 10
  );

  const allTextBlob = JSON.stringify({
    meta: MODULE06_META,
    sections: BIT_SECTION_LIST,
    records: BIT_PLAN_RECORDS,
    pdcGuides: PDC_COMPONENT_GUIDES,
    triconeGuides: TRICONE_COMPONENT_GUIDES,
    comparison: COMPARISON_ROWS,
    education: BIT_EDUCATION_TOPICS,
  });

  const englishOnlyOk = !ARABIC_CHAR_REGEX.test(allTextBlob);
  const noPageNumbersOk = !PRINTED_PAGE_REGEX.test(allTextBlob);
  const noUnrelatedWellsOk = !UNRELATED_WELL_REGEX.test(allTextBlob);

  // Verify no fabricated numeric spec keys exist on bit plan records
  const forbiddenKeys = ['cutterCount', 'bladeCount', 'maxRpm', 'maxWob', 'rop', 'bitLife', 'cost', 'stockLevel'];
  const noFabricatedKeysOk = BIT_PLAN_RECORDS.every((r) =>
    forbiddenKeys.every((k) => !(k in r))
  );

  return [
    {
      name: 'Five Hole-Size Categories',
      passed: sizesOk,
      detail: sizesOk
        ? 'Verified sequence: 26", 16", 12-1/4", 8-1/2", 6".'
        : 'Hole-size sequence mismatch.',
    },
    {
      name: 'Source Record Breakdown (4 PDC + 5 Tricone)',
      passed: rowCountsOk,
      detail: `Rows: ${totals.totalRows} total (${totals.pdcRows} PDC, ${totals.triconeRows} Tricone).`,
    },
    {
      name: 'Planned Quantities Sum to 11 Bits',
      passed: qtyOk,
      detail: `Total planned quantity: ${totals.totalPlannedQty} (PDC: ${totals.pdcPlannedQty}, Tricone: ${totals.triconePlannedQty}).`,
    },
    {
      name: 'Exact Bit Model Strings',
      passed: modelsOk,
      detail: modelsOk
        ? 'All 9 model strings match the BUCS-151H Bit Plan table.'
        : 'One or more bit model strings differ from source.',
    },
    {
      name: 'Exact IADC Codes & Manufacturers',
      passed: iadcOk && mfrsOk,
      detail:
        iadcOk && mfrsOk
          ? 'All IADC codes and manufacturers match source records (spelling variant flagged).'
          : 'Mismatch detected in IADC code or manufacturer.',
    },
    {
      name: 'Original Photograph Asset Paths',
      passed: photosOk,
      detail: photosOk
        ? 'All 9 records link to cropped PNG assets in /assets/bucs151h_bits/.'
        : 'Missing or invalid bit photograph path.',
    },
    {
      name: 'Strict English-Only Text Check',
      passed: englishOnlyOk,
      detail: englishOnlyOk
        ? 'Zero Arabic characters detected in Module 06 data.'
        : 'Unexpected non-English characters detected!',
    },
    {
      name: 'No Printed Page Numbers or Unrelated Wells',
      passed: noPageNumbersOk && noUnrelatedWellsOk,
      detail:
        noPageNumbersOk && noUnrelatedWellsOk
          ? 'Zero page references and zero unrelated well identifiers.'
          : 'Found prohibited page reference or unrelated well ID.',
    },
    {
      name: 'Zero Fabricated Manufacturer Spec Fields',
      passed: noFabricatedKeysOk,
      detail: noFabricatedKeysOk
        ? 'No invented cutter counts, ROP, max RPM/WOB, cost, or stock fields present.'
        : 'Prohibited fabricated specification field detected.',
    },
  ];
}
