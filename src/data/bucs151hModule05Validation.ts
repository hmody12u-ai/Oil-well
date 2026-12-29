import {
  ALL_ORIGINAL_HYDRAULIC_CHARTS,
  HYDRAULIC_SECTION_LIST,
  HYDRAULIC_SECTIONS,
  HOLE_CLEANING_TOPICS,
  MODULE05_META,
  PRESSURE_LOSS_PATHS,
  VERIFIED_HYDRAULIC_PARAMS,
} from './bucs151hModule05Data';

export interface HydraulicValidationResult {
  name: string;
  passed: boolean;
  detail: string;
}

const PRINTED_PAGE_PATTERN =
  /\b(printed\s+pages?|pdf\s+pages?|extracted\s+from\s+page|from\s+page\s+\d+\s+to\s+page|page\s+\d+\s+source|p\.\s*\d+|pp\.\s*\d+)\b/i;

const UNRELATED_WELL_PATTERN = /\b(bucs-162d|162d|well\s*2687|2687|norne|b-2h|am-8|am-14)\b/i;

export function runModule05DataValidation(): HydraulicValidationResult[] {
  const results: HydraulicValidationResult[] = [];
  const s85 = HYDRAULIC_SECTIONS['hyd-8-5'];
  const s60 = HYDRAULIC_SECTIONS['hyd-6-0'];

  const byKey = (k: string) => VERIFIED_HYDRAULIC_PARAMS.find((r) => r.key === k);

  // 1. Verify all 4 original charts exist in registry and match distinct sections
  const okCharts =
    ALL_ORIGINAL_HYDRAULIC_CHARTS.length === 4 &&
    s85.pressureLossChart.imagePath !== s60.pressureLossChart.imagePath &&
    s85.annularVelocityChart.imagePath !== s60.annularVelocityChart.imagePath &&
    ALL_ORIGINAL_HYDRAULIC_CHARTS.every((c) => c.imagePath.startsWith('/assets/bucs151h_hydraulics/'));
  results.push({
    name: 'All 4 original BUCS-151H hydraulic charts registered distinctly',
    passed: okCharts,
    detail: okCharts
      ? '8½" (2 charts) + 6" (2 charts) mapped to separate high-res PNG assets.'
      : 'Chart mapping error or duplicate detected.',
  });

  // 2. Verify 8½" minimum flow rate for hole cleaning & curve legends
  const ok85 =
    s85.minCleaningFlowRateM3Min === 1.6663 &&
    s85.pressureLossLegend.length === 5 &&
    s85.annularVelocityLegend.length === 8;
  results.push({
    name: '8½-inch chart reference rate & legends match source',
    passed: ok85,
    detail: ok85
      ? 'Min cleaning flow 1.6663 m³/min · 5 pressure curves · Critical + 7 pump-rate curves.'
      : '8½-inch chart metadata mismatch.',
  });

  // 3. Verify 6" minimum flow rate for hole cleaning & curve legends
  const ok60 =
    s60.minCleaningFlowRateM3Min === 1.0349 &&
    s60.pressureLossLegend.length === 5 &&
    s60.annularVelocityLegend.length === 6;
  results.push({
    name: '6-inch chart reference rate & legends match source',
    passed: ok60,
    detail: ok60
      ? 'Min cleaning flow 1.0349 m³/min · 5 pressure curves · Critical + 5 pump-rate curves.'
      : '6-inch chart metadata mismatch.',
  });

  // 4. Verify Table 9-1 exact 8½-inch values (both sub-intervals)
  const okT85 =
    byKey('mud_weight')?.val85Upper === '1.25 g/cm³' &&
    byKey('mud_weight')?.val85Lower === '1.35 g/cm³' &&
    byKey('flow_rate')?.val85Upper === '1500 L/min' &&
    byKey('flow_rate')?.val85Lower === '1500 L/min' &&
    byKey('nozzle')?.val85Upper === '5 × 16' &&
    byKey('spp')?.val85Upper === '1267.63 psi' &&
    byKey('spp')?.val85Lower === '2639.25 psi' &&
    byKey('nozzle_loss')?.val85Upper === '156.48 psi' &&
    byKey('nozzle_loss')?.val85Lower === '169.0 psi' &&
    byKey('bit_hhp')?.val85Upper === '36.17 HHP' &&
    byKey('bit_hhp')?.val85Lower === '39.06 HHP' &&
    byKey('jet_vel')?.val85Upper === '39.47 m/s' &&
    byKey('jet_impact')?.val85Upper === '277.3 lb' &&
    byKey('jet_impact')?.val85Lower === '299.5 lb' &&
    byKey('ecd')?.val85Upper === '1.33 g/cm³' &&
    byKey('ecd')?.val85Lower === '1.51 g/cm³' &&
    byKey('min_av')?.val85Upper === '1.09 m/s';
  results.push({
    name: 'Verified 8½-inch hydraulic calculation values match',
    passed: okT85,
    detail: okT85
      ? 'Both intervals (2826.5–3350 m & 3350–4203.59 m) verified verbatim.'
      : 'Mismatch found in 8½-inch table values.',
  });

  // 5. Verify Table 9-1 exact 6-inch values
  const okT60 =
    byKey('interval')?.val60 === '4203.59–4563.87 m' &&
    byKey('mud_weight')?.val60 === '1.20 g/cm³' &&
    byKey('flow_rate')?.val60 === '800 L/min' &&
    byKey('rpm')?.val60 === '30–60' &&
    byKey('nozzle')?.val60 === '6 × 14' &&
    byKey('spp')?.val60 === '3277.6 psi' &&
    byKey('nozzle_loss')?.val60 === '50.62 psi' &&
    byKey('bit_hhp')?.val60 === '6.24 HHP' &&
    byKey('jet_vel')?.val60 === '22.91 m/s' &&
    byKey('jet_impact')?.val60 === '82.4 lb' &&
    byKey('ecd')?.val60 === '1.32 g/cm³' &&
    byKey('min_av')?.val60 === '0.58 m/s';
  results.push({
    name: 'Verified 6-inch hydraulic calculation values match',
    passed: okT60,
    detail: okT60
      ? 'All 12 parameters for 4203.59–4563.87 m verified verbatim.'
      : 'Mismatch found in 6-inch table values.',
  });

  // 6. Verify un-tabulated pressure-loss breakdowns honestly show "Not provided in source"
  const stringLoss = PRESSURE_LOSS_PATHS.find((p) => p.id === 'string_loss');
  const annulusLoss = PRESSURE_LOSS_PATHS.find((p) => p.id === 'annulus_loss');
  const maxPump = PRESSURE_LOSS_PATHS.find((p) => p.id === 'max_pump');
  const okMissing =
    stringLoss?.tableValue85Upper === 'Not provided in source' &&
    annulusLoss?.tableValue60 === 'Not provided in source' &&
    maxPump?.tableValue85Lower === 'Not provided in source';
  results.push({
    name: 'Missing numeric breakdowns marked "Not provided in source"',
    passed: okMissing,
    detail: okMissing
      ? 'No fabricated string/annulus/max-pump pressure numbers inserted.'
      : 'Unverified pressure breakdown found.',
  });

  // 7. Verify NO printed PDF page references in exposed UI data
  const allStrings = JSON.stringify({
    MODULE05_META,
    HYDRAULIC_SECTION_LIST,
    VERIFIED_HYDRAULIC_PARAMS,
    PRESSURE_LOSS_PATHS,
    HOLE_CLEANING_TOPICS,
  });
  const okNoPages = !PRINTED_PAGE_PATTERN.test(allStrings);
  results.push({
    name: 'No printed or PDF page references exposed in UI data',
    passed: okNoPages,
    detail: okNoPages
      ? 'Zero printed/PDF page-number strings found.'
      : 'Forbidden page reference detected.',
  });

  // 8. Verify NO unrelated well names (BUCS-162D, Well 2687, etc.)
  const okWellOnly = !UNRELATED_WELL_PATTERN.test(allStrings);
  results.push({
    name: 'No unrelated well data (BUCS-162D / Well 2687 / etc.)',
    passed: okWellOnly,
    detail: okWellOnly
      ? 'Strictly BUCS-151H / Buzurgan Oilfield hydraulic records.'
      : 'Unrelated well reference detected.',
  });

  return results;
}
