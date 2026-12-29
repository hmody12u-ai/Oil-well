import {
  M10_EQUIPMENT_ITEMS,
  M10_FLUID_SYSTEMS,
  M10_INTERVALS,
  M10_PROPERTIES,
  MODULE10_META,
} from './bucs151hModule10Data';
import type { M10ValidationCheck } from '../types/module10';

const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const PAGE_REF_RE = /\b(printed page|printed pages|pdf p\.|page \d+)\b/i;

// Guard against accidentally leaking Table 10-1 numerical operating limits/ranges
const LEAKED_VALUE_RE =
  /(1\.03[-–]1\.10|1\.01[-–]1\.25|1\.25[-–]1\.35|2\.20[-–]2\.30|1\.22[-–]1\.35|1\.08[-–]1\.20|30[-–]40|28[-–]40|35[-–]60|55[-–]90|45[-–]70|40[-–]70|18[-–]24|10000[-–]20000|20000[-–]35000|10000[-–]35000|30000[-–]70000|90000[-–]140000|30000[-–]120000|180000|0\.08|≤\s*48|≤\s*50|≤\s*15|≤\s*12|≤\s*10|≤\s*6|≤\s*4|<\s*600)/;

export function runModule10DataValidation(): M10ValidationCheck[] {
  const checks: M10ValidationCheck[] = [];

  // 1. Well identity
  checks.push({
    name: 'Well Identity (BUCS-151H)',
    passed:
      MODULE10_META.wellName === 'BUCS-151H' &&
      MODULE10_META.field === 'Buzurgan Oilfield' &&
      MODULE10_META.pad === 'bs217h' &&
      MODULE10_META.rig === '70DB (BHDC-36)',
    detail: `${MODULE10_META.wellName} · ${MODULE10_META.field} · Pad ${MODULE10_META.pad}`,
  });

  // 2. Six distinct source intervals including two separate 16" intervals
  const sixteenIntervals = M10_INTERVALS.filter((i) => i.holeSizeGroup === '16');
  checks.push({
    name: 'Six Intervals (Two Separate 16")',
    passed:
      M10_INTERVALS.length === 6 &&
      sixteenIntervals.length === 2 &&
      sixteenIntervals[0].depthRangeM === '121–1250 m' &&
      sixteenIntervals[1].depthRangeM === '1250–2178.7 m',
    detail: '26", 16" Upper, 16" Lower, 12-1/4", 8-1/2", 6"',
  });

  // 3. Both source fluid systems preserved
  const bentCount = M10_INTERVALS.filter((i) => i.fluidSystemId === 'hydrated-bentonite').length;
  const ksmCount = M10_INTERVALS.filter((i) => i.fluidSystemId === 'bh-ksm').length;
  checks.push({
    name: 'Two Source Fluid Systems',
    passed:
      M10_FLUID_SYSTEMS.length === 2 &&
      bentCount === 1 &&
      ksmCount === 5 &&
      M10_INTERVALS[0].fluidSystemId === 'hydrated-bentonite',
    detail: 'Hydrated Bentonite (26") · BH-KSM (remaining 5 intervals)',
  });

  // 4. All 15 Table 10-1 property cards present including unverified Kf & ALAP
  const kfProp = M10_PROPERTIES.find((p) => p.id === 'kf');
  const pvProp = M10_PROPERTIES.find((p) => p.id === 'pv');
  const kProp = M10_PROPERTIES.find((p) => p.id === 'k');
  checks.push({
    name: 'All 15 Table 10-1 Properties',
    passed:
      M10_PROPERTIES.length === 15 &&
      Boolean(kfProp?.requiresVerificationNote) &&
      pvProp?.cellStatuses['16-1250-2178.7'] === 'alap-source' &&
      kProp?.cellStatuses['26-0-121'] === 'blank-in-source',
    detail: '15 categories · Kf unexpanded · ALAP flagged · K⁺ blank preserved',
  });

  // 5. Six solids-control equipment entries
  checks.push({
    name: 'Solids Control Equipment (6 Items)',
    passed: M10_EQUIPMENT_ITEMS.length === 6,
    detail: M10_EQUIPMENT_ITEMS.map((e) => e.name).join(' · '),
  });

  // 6. No leaked Table 10-1 operational numeric ranges or limits
  const serialized = JSON.stringify({
    MODULE10_META,
    M10_INTERVALS,
    M10_FLUID_SYSTEMS,
    M10_PROPERTIES,
    M10_EQUIPMENT_ITEMS,
  });
  checks.push({
    name: 'No Operational Ranges Exposed',
    passed: !LEAKED_VALUE_RE.test(serialized),
    detail: '0 Table 10-1 numeric limits, dosages, or lab readings present',
  });

  // 7. English-only & no printed page references
  checks.push({
    name: 'English-Only & No Page References',
    passed: !ARABIC_RE.test(serialized) && !PAGE_REF_RE.test(serialized),
    detail: '0 Arabic characters · 0 printed PDF page references',
  });

  // 8. Official mandatory notice & footnote present
  checks.push({
    name: 'Mandatory Notice & Source Footnote',
    passed:
      MODULE10_META.mandatoryNotice.includes('does not provide field operating limits') &&
      MODULE10_META.officialSourceNote.includes('MW upper limit'),
    detail: 'Educational disclaimer & Table 10-1 adjustment footnote verified',
  });

  return checks;
}
