import {
  MODULE17_META,
  WC_BARRIER_ELEMENTS,
  WC_BOP_COMPONENTS,
  WC_EQUIPMENT_SPECS,
  WC_KICK_SCENARIOS,
  WC_KICK_TOLERANCE_ROWS,
  WC_PRINCIPLES,
  WC_SOURCE_REQUIREMENTS,
  WC_TRAINING_SCENARIOS,
} from './bucs151hModule17Data';
import type { WcValidationCheck } from '../types/module17';

export function computeHydrostaticMpa(mwGcm3: number, tvdM: number): number {
  return Number((MODULE17_META.gravityConstMpaPerMGcm3 * mwGcm3 * tvdM).toFixed(3));
}

export function runModule17DataValidation(): WcValidationCheck[] {
  const allText = JSON.stringify({
    MODULE17_META,
    WC_KICK_TOLERANCE_ROWS,
    WC_EQUIPMENT_SPECS,
    WC_BOP_COMPONENTS,
    WC_PRINCIPLES,
    WC_KICK_SCENARIOS,
    WC_BARRIER_ELEMENTS,
    WC_TRAINING_SCENARIOS,
    WC_SOURCE_REQUIREMENTS,
  });

  const has162d = /BUCS-162D/i.test(allText);
  const hasArabic = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(allText);
  const hasPhone = /\+?\d{9,}/.test(allText);
  const hasEmail = /[\w.+-]+@[\w-]+\.[\w.-]+/.test(allText);
  const hasPageRef = /\b[pP]\.\s*\d+|\b[Pp]age\s+\d+\b/.test(allText);
  const eqCountOk = WC_EQUIPMENT_SPECS.length === 13;
  const uniqueEqTags = new Set(WC_EQUIPMENT_SPECS.map((e) => e.tagId)).size === WC_EQUIPMENT_SPECS.length;
  const hasNoFakeBarrierCert = WC_BARRIER_ELEMENTS.every((b) => b.defaultStatus === 'Pending Verification');
  const kickRowCountOk = WC_KICK_TOLERANCE_ROWS.length === 3 && !WC_KICK_TOLERANCE_ROWS.some((r) => r.subsectionRef.includes('13.5.2'));
  const hydroTestOk = Math.abs(computeHydrostaticMpa(1.2, 3850.7) - 45.33) < 0.05;
  const bothBarriersOk =
    WC_BARRIER_ELEMENTS.some((b) => b.group === 'Primary Barrier') &&
    WC_BARRIER_ELEMENTS.some((b) => b.group === 'Secondary Barrier');

  return [
    {
      name: 'Well Identity Isolation',
      passed: MODULE17_META.well === 'BUCS-151H' && !has162d,
      detail: 'Strictly bound to BUCS-151H (bs217h, Buzurgan Oilfield, Rig 70DB) with zero BUCS-162D leakage.',
    },
    {
      name: 'All 13 Equipment Units & Unique Tags',
      passed: eqCountOk && uniqueEqTags,
      detail: 'BOP, annular, ram, choke manifold, kill/choke lines, standpipe, drill string, pumps, tanks, pipe, casing & wellhead.',
    },
    {
      name: 'Section 13.5 Missing 13.5.2 Preserved',
      passed: kickRowCountOk,
      detail: 'Only verified subsections 13.5.1, 13.5.3, and 13.5.4 are loaded — 13.5.2 is not fabricated.',
    },
    {
      name: 'All 11 Well Control Principles',
      passed: WC_PRINCIPLES.length === 11,
      detail: 'Covers primary/secondary control, barrier philosophy, pressures, kick, loss of control, and integrity.',
    },
    {
      name: 'Interactive BOP Cutaway Nodes',
      passed: WC_BOP_COMPONENTS.length >= 9,
      detail: '9 clickable BOP, spool, flange, wellhead, kill, and choke components mapped to source ratings.',
    },
    {
      name: 'No Fake Barrier Certificates',
      passed: hasNoFakeBarrierCert && bothBarriersOk,
      detail: 'All Primary & Secondary barrier elements default strictly to Pending Verification.',
    },
    {
      name: 'Hydrostatic Pressure Formula Verified',
      passed: hydroTestOk,
      detail: 'P_h = 0.00981 × MW × TVD verified (1.20 g/cm³ × 3,850.7 m TVD ≈ 45.33 MPa).',
    },
    {
      name: 'Kick Detection Demo Scenarios',
      passed: WC_KICK_SCENARIOS.length >= 5,
      detail: '5 clearly labeled educational demonstration scenarios (no live BUCS-151H readings fabricated).',
    },
    {
      name: '7 Training Scenarios Complete',
      passed: WC_TRAINING_SCENARIOS.length === 7,
      detail: 'Interactive knowledge checks covering all 7 required well-control learning themes.',
    },
    {
      name: 'Source Section 17 Requirements',
      passed: WC_SOURCE_REQUIREMENTS.length >= 6,
      detail: 'Preserves 17.1.1, 17.1.2–17.1.3, 17.1.5, 17.2 summary, 17.3–17.4, and 17.5 requirements.',
    },
    {
      name: 'No Personal Contacts / Page Numbers',
      passed: !hasPhone && !hasEmail && !hasPageRef,
      detail: 'Zero phone numbers, emails, or printed PDF page references exposed.',
    },
    {
      name: 'English-Only UI Content',
      passed: !hasArabic,
      detail: 'Zero Arabic characters inside Part 17 data or educational content.',
    },
  ];
}
