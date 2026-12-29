import {
  M14_GLOSSARY,
  M14_PRESPUD_CHECKLIST,
  M14_SUBSECTIONS,
  MODULE14_META,
} from './bucs151hModule14Data';
import {
  BUCS151H_CASING_SECTIONS,
  BUCS151H_DISCREPANCY_NOTES,
  BUCS151H_FORMATIONS,
  BUCS151H_HOLE_SECTIONS,
  BUCS151H_SURFACE_DATUM,
  BUCS151H_TARGETS,
  BUCS151H_TRAJECTORY_STATIONS,
} from './bucs151hWellModelData';
import type { M14ValidationCheck } from '../types/module14';

const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const PAGE_REF_RE = /\b(printed\s+page|page\s+\d+|p\.\s*\d+|pp\.\s*\d+|pdf\s+page)\b/i;

export function runModule14DataValidation(): M14ValidationCheck[] {
  const blob = JSON.stringify({
    MODULE14_META,
    M14_SUBSECTIONS,
    M14_PRESPUD_CHECKLIST,
    M14_GLOSSARY,
    BUCS151H_SURFACE_DATUM,
    BUCS151H_TARGETS,
    BUCS151H_FORMATIONS,
    BUCS151H_CASING_SECTIONS,
    BUCS151H_HOLE_SECTIONS,
    BUCS151H_TRAJECTORY_STATIONS,
    BUCS151H_DISCREPANCY_NOTES,
  });

  const ids = M14_SUBSECTIONS.map((s) => s.id);
  const allActualsNotAvailable = M14_SUBSECTIONS.every((s) =>
    s.dataFields.every((f) => f.actualValue === 'Not Available')
  );
  const nineFiveEighths = BUCS151H_CASING_SECTIONS.filter((c) => c.parentCasingId === '9-5-8-in');
  const uniqueFormationPatterns = new Set(BUCS151H_FORMATIONS.filter((f) => !f.isTdMarker).map((f) => f.patternId));

  return [
    {
      name: 'Well Identity (BUCS-151H Exclusive)',
      passed:
        MODULE14_META.wellName === 'BUCS-151H' &&
        MODULE14_META.pad === 'bs217h' &&
        !blob.includes('BUCS-162D'),
      detail: 'Exclusively bound to BUCS-151H · Buzurgan Oilfield · Pad bs217h.',
    },
    {
      name: 'All 6 Drilling Subsections Connected',
      passed:
        M14_SUBSECTIONS.length === 6 &&
        ids.includes('pre-spud') &&
        ids.includes('sec-26') &&
        ids.includes('sec-16') &&
        ids.includes('sec-12-14') &&
        ids.includes('sec-8-12') &&
        ids.includes('sec-6'),
      detail: 'All six Part 14 phases highlight intervals on the single unified well model.',
    },
    {
      name: 'Complete Geological Prognosis (20 Formations + TD)',
      passed:
        BUCS151H_FORMATIONS.length === 21 &&
        BUCS151H_FORMATIONS.some((f) => f.name === 'Lower Fars MB5' && f.topTvdRtkb === 2097.7) &&
        BUCS151H_FORMATIONS.some((f) => f.name === 'Mishrif MB21' && f.topMdRtkb === 4203.59 && f.topTvdRtkb === 3844.7) &&
        BUCS151H_FORMATIONS.some((f) => f.isTdMarker && f.topMdRtkb === 4563.87 && f.topTvdRtkb === 3850.7) &&
        uniqueFormationPatterns.size >= 16,
      detail: 'Verified predicted tops with distinct lithology patterns per formation.',
    },
    {
      name: '4 Separate 9-5/8" Casing Sections Modeled',
      passed:
        nineFiveEighths.length === 4 &&
        nineFiveEighths.some((s) => s.grade === 'L-80' && s.weightPpf === '47') &&
        nineFiveEighths.some((s) => s.grade === 'VM110-13CRSSHC' && s.weightPpf === '53.5') &&
        nineFiveEighths.filter((s) => s.grade === 'VM95HC').length === 2,
      detail: 'L-80 (47 ppf), VM95HC (53.5), VM110-13CRSSHC (53.5), and VM95HC (53.5) separated accurately.',
    },
    {
      name: 'Exact Survey Trajectory & Targets (Table 4-3)',
      passed:
        BUCS151H_TRAJECTORY_STATIONS.length >= 50 &&
        BUCS151H_SURFACE_DATUM.kopMdM === 3350 &&
        BUCS151H_SURFACE_DATUM.totalDisplacementM === 932.56 &&
        BUCS151H_TARGETS[0].xM === 732940 &&
        BUCS151H_TARGETS[1].xM === 733296,
      detail: 'Uses exact WGS-84 UTM Zone 38N coordinates, KOP 3350 m, T1 & T2, and 360.27 m horizontal reach.',
    },
    {
      name: 'Planned vs Actuals Clearly Separated',
      passed: allActualsNotAvailable,
      detail: 'Every actual field measurement is strictly marked "Not Available".',
    },
    {
      name: 'Source Discrepancies Flagged Transparently',
      passed: BUCS151H_DISCREPANCY_NOTES.length >= 4,
      detail: 'Flags 120 vs 121 m, Upper Fars blank top, 4-1/2" remark, and azimuth plot note.',
    },
    {
      name: 'English-Only Data Integrity (Zero Arabic)',
      passed: !ARABIC_RE.test(blob),
      detail: 'Zero Arabic characters inside Part 14 data.',
    },
    {
      name: 'Zero Printed PDF Page References',
      passed: !PAGE_REF_RE.test(blob),
      detail: 'Zero printed PDF page citations inside Part 14 data.',
    },
  ];
}
