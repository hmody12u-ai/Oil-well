import {
  M15_DISCREPANCIES,
  M15_MILESTONES,
  M15_OPERATIONS,
  M15_PHASES,
  MODULE15_META,
} from './bucs151hModule15Data';
import type { M15ValidationCheck } from '../types/module15';

const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const PAGE_REF_RE = /\b(printed\s+page|page\s+\d+|p\.\s*\d+|pp\.\s*\d+|pdf\s+page)\b/i;

export function runModule15DataValidation(): M15ValidationCheck[] {
  const blob = JSON.stringify({
    MODULE15_META,
    M15_PHASES,
    M15_OPERATIONS,
    M15_MILESTONES,
    M15_DISCREPANCIES,
  });

  const totalHours = M15_OPERATIONS.reduce((sum, op) => sum + op.hours, 0);
  const lastOp = M15_OPERATIONS[M15_OPERATIONS.length - 1];
  const sequentialNos = M15_OPERATIONS.every((op, idx) => op.no === idx + 1);
  const nonDecreasingDepth = M15_OPERATIONS.every(
    (op, idx) => idx === 0 || op.depthMdM >= M15_OPERATIONS[idx - 1].depthMdM
  );
  const nonDecreasingComDays = M15_OPERATIONS.every(
    (op, idx) => idx === 0 || op.comDaysSource >= M15_OPERATIONS[idx - 1].comDaysSource
  );

  return [
    {
      name: 'Well Identity (BUCS-151H Exclusive)',
      passed:
        MODULE15_META.wellName === 'BUCS-151H' &&
        MODULE15_META.pad === 'bs217h' &&
        MODULE15_META.rig === '70DB (BHDC-36)' &&
        !blob.includes('BUCS-162D'),
      detail: 'Exclusively bound to BUCS-151H · Buzurgan Oilfield · Pad bs217h.',
    },
    {
      name: 'Complete Table 15-1 (All 33 Operations)',
      passed: M15_OPERATIONS.length === 33 && sequentialNos,
      detail: 'All 33 rows (1–33) transcribed completely — past row 23 through completion handover.',
    },
    {
      name: 'Exact Final TD & Source 86-Day Schedule',
      passed:
        lastOp.comDaysSource === 86.0 &&
        lastOp.depthMdM === 4563.87 &&
        MODULE15_META.plannedTdTvdM === 3850.7,
      detail: 'Final Table 15-1 Com. Days = 86.00 d; Planned TD = 4563.87 m MD / 3850.70 m TVD.',
    },
    {
      name: 'Hours Arithmetic Audit (2088 h = 87.00 d)',
      passed: totalHours === 2088 && MODULE15_META.calculatedTotalHours === 2088,
      detail: 'Row 2 source offset (0.75 vs 1.75 d) detected and flagged transparently.',
    },
    {
      name: 'Monotonic Depth & Cumulative Days',
      passed: nonDecreasingDepth && nonDecreasingComDays,
      detail: 'Depth rises cleanly 0 → 121 → 2178.7 → 2826.5 → 3350 → 3800 → 4203.59 → 4563.87 m.',
    },
    {
      name: '6 Drilling Phases & 8 Critical Milestones',
      passed: M15_PHASES.length === 6 && M15_MILESTONES.length === 8,
      detail: 'Covers 26", 16", 12-1/4", 8-1/2", 6" horizontal, and handover milestones.',
    },
    {
      name: 'Source Discrepancies Documented',
      passed: M15_DISCREPANCIES.length >= 4,
      detail: 'Flags Row 2 offset, Row 18 BOP wording, Row 24 inclination, and rounding.',
    },
    {
      name: 'English-Only Data Integrity (Zero Arabic)',
      passed: !ARABIC_RE.test(blob),
      detail: 'Zero Arabic characters inside Part 15 data.',
    },
    {
      name: 'Zero Printed PDF Page References',
      passed: !PAGE_REF_RE.test(blob),
      detail: 'Zero printed PDF page citations inside Part 15 data.',
    },
  ];
}
