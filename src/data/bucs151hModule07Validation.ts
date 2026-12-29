import type { Module07ValidationCheck } from '../types/module07';
import {
  BHA_CONFIGURATIONS,
  BHA_ENCYCLOPEDIA,
  BHA_HOLE_SIZE_LIST,
  BHA_SOURCE_NOTES,
  BHA_VERIFICATION_ITEMS,
  MODULE07_META,
} from './bucs151hModule07Data';

const EXPECTED_IDS = [
  '26-A',
  '16-A',
  '16-B',
  '16-C',
  '12-A',
  '12-B',
  '12-C',
  '8.5-A',
  '8.5-B',
  '8.5-C',
  '8.5-D',
  '8.5-E',
  '8.5-F',
  '8.5-G',
  '6-A',
  '6-B',
  '6-C',
  '6-D',
  '6-E',
];

const EXPECTED_COUNTS_BY_HOLE: Record<string, number> = {
  '26': 1,
  '16': 3,
  '12-1/4': 3,
  '8-1/2': 7,
  '6': 5,
};

const EXPECTED_ENCYCLOPEDIA_KINDS = [
  'pdc_bit',
  'tricone_bit',
  'bit_sub',
  'dc',
  'nmdc',
  'stab',
  'motor',
  'rss',
  'fv',
  'float_sub',
  'mwd_sub',
  'mwd',
  'lwd',
  'nmdp',
  'hwdp',
  'dp',
  'jar',
  'fj',
  'agitator',
  'pcl',
  'xo',
];

const ARABIC_CHAR_REGEX = /[\u0600-\u06FF]/;
const PRINTED_PAGE_REGEX = /\b(page\s*\d+|pp\.\s*\d+|printed\s+pages?|source\s+page|pdf\s+page)\b/i;
const UNRELATED_WELL_REGEX = /\b(BUCS-162D|BU-162D|2687|norne_case2|SB-1|SB-2)\b/i;

export function runModule07DataValidation(): Module07ValidationCheck[] {
  const idsOk =
    BHA_CONFIGURATIONS.length === 19 &&
    BHA_CONFIGURATIONS.map((c) => c.id).join(',') === EXPECTED_IDS.join(',');

  const holeCountsOk = BHA_HOLE_SIZE_LIST.every(
    (h) =>
      BHA_CONFIGURATIONS.filter((c) => c.holeSizeId === h.id).length ===
      EXPECTED_COUNTS_BY_HOLE[h.id]
  );

  // Verify key repeated quantities from Table 7-1
  const qtyChecks = [
    BHA_CONFIGURATIONS.find((c) => c.id === '16-A')?.sequence.some(
      (s) => s.kind === 'dc' && s.sizeDisplay === '8"' && s.quantity === 9
    ),
    BHA_CONFIGURATIONS.find((c) => c.id === '16-C')?.sequence.some(
      (s) => s.kind === 'hwdp' && s.quantity === 14
    ),
    BHA_CONFIGURATIONS.find((c) => c.id === '8.5-A')?.sequence.some(
      (s) => s.kind === 'dc' && s.quantity === 12
    ),
    BHA_CONFIGURATIONS.find((c) => c.id === '8.5-D')?.sequence.some(
      (s) => s.kind === 'dp' && s.quantity === 105
    ),
    BHA_CONFIGURATIONS.find((c) => c.id === '8.5-D')?.sequence.some(
      (s) => s.kind === 'agitator'
    ),
    BHA_CONFIGURATIONS.find((c) => c.id === '6-B')?.sequence.some(
      (s) => s.kind === 'dp' && s.quantity === 111
    ),
    BHA_CONFIGURATIONS.find((c) => c.id === '6-B')?.sequence.some(
      (s) => s.kind === 'hwdp' && s.quantity === 41
    ),
    BHA_CONFIGURATIONS.find((c) => c.id === '6-D')?.sequence.some(
      (s) => s.kind === 'dp' && s.quantity === 240
    ),
    BHA_CONFIGURATIONS.find((c) => c.id === '6-E')?.sequence.some(
      (s) => s.kind === 'dp' && s.quantity === 129
    ),
  ];
  const repeatedQtyOk = qtyChecks.every(Boolean);

  // Verify bits are always index 0 for non-PCL configs
  const bitBottomOk = BHA_CONFIGURATIONS.every((c) =>
    c.isPcl
      ? c.sequence[0].kind === 'pcl'
      : c.sequence[0].kind === 'pdc_bit' || c.sequence[0].kind === 'tricone_bit'
  );

  // Encyclopedia completeness
  const encOk =
    BHA_ENCYCLOPEDIA.length === 21 &&
    EXPECTED_ENCYCLOPEDIA_KINDS.every((k) =>
      BHA_ENCYCLOPEDIA.some((e) => e.kind === k)
    );

  // All 3 source notes present
  const notesOk =
    BHA_SOURCE_NOTES.length === 3 &&
    BHA_SOURCE_NOTES.some((n) => n.includes('adjusted according to actual drilling situation')) &&
    BHA_SOURCE_NOTES.some((n) => n.includes('Trip Logging shall be displaced by PCL')) &&
    BHA_SOURCE_NOTES.some((n) => n.includes('Agitator (Hydraulic Vibration Tool)'));

  const blob = JSON.stringify({
    meta: MODULE07_META,
    holes: BHA_HOLE_SIZE_LIST,
    configs: BHA_CONFIGURATIONS,
    encyclopedia: BHA_ENCYCLOPEDIA,
    notes: BHA_SOURCE_NOTES,
    verifications: BHA_VERIFICATION_ITEMS,
  });

  const englishOnlyOk = !ARABIC_CHAR_REGEX.test(blob);
  const noPageRefsOk = !PRINTED_PAGE_REGEX.test(blob);
  const noUnrelatedWellsOk = !UNRELATED_WELL_REGEX.test(blob);

  return [
    {
      name: 'All 19 Source BHA Configurations Present',
      passed: idsOk,
      detail: idsOk
        ? 'Verified exact IDs: 26-A, 16-A..C, 12-A..C, 8.5-A..G, 6-A..E.'
        : 'Configuration list mismatch.',
    },
    {
      name: 'Hole-Size Configuration Distribution',
      passed: holeCountsOk,
      detail: '26": 1 · 16": 3 · 12-1/4": 3 · 8-1/2": 7 · 6": 5.',
    },
    {
      name: 'Key Repeated Quantities & Special Tools',
      passed: repeatedQtyOk,
      detail: repeatedQtyOk
        ? 'Verified ×9, ×12, ×14, ×41, ×105, ×111, ×129, ×240, and Agitator.'
        : 'Quantity or special tool check failed.',
    },
    {
      name: 'Bottom-to-Top Sequence Ordering',
      passed: bitBottomOk,
      detail: bitBottomOk
        ? 'All drilling/wiper configs place the bit at position 1; PCL configs place PCL tools at position 1.'
        : 'Sequence ordering error detected.',
    },
    {
      name: '21-Item Component Encyclopedia',
      passed: encOk,
      detail: `Entries present: ${BHA_ENCYCLOPEDIA.length}/21 (unverified abbreviations explicitly flagged).`,
    },
    {
      name: 'All 3 Source Document Notes Included',
      passed: notesOk,
      detail: notesOk
        ? 'BHA adjustment, PCL replacement, and optional Agitator notes verified.'
        : 'Missing one or more source notes.',
    },
    {
      name: 'Strict English-Only Text Check',
      passed: englishOnlyOk,
      detail: englishOnlyOk
        ? 'Zero Arabic characters found in Module 07 data.'
        : 'Unexpected non-English characters detected.',
    },
    {
      name: 'Zero Page References or Unrelated Wells',
      passed: noPageRefsOk && noUnrelatedWellsOk,
      detail:
        noPageRefsOk && noUnrelatedWellsOk
          ? 'Zero printed/PDF page references and zero unrelated well IDs.'
          : 'Found prohibited page reference or unrelated well ID.',
    },
  ];
}
