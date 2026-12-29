import {
  M11_CASING_PROGRAMS,
  M11_EQUIPMENT_ITEMS,
  M11_FLOW_STEPS,
  M11_QUALITY_CASES,
  MODULE11_META,
} from './bucs151hModule11Data';
import type { M11ValidationCheck } from '../types/module11';

const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const PAGE_REF_RE = /\b(printed\s+page|page\s+\d+|p\.\s*\d+|pp\.\s*\d+|pdf\s+page)\b/i;

export function runModule11DataValidation(): M11ValidationCheck[] {
  const casingIds = M11_CASING_PROGRAMS.map((c) => c.id);
  const allApiG = M11_CASING_PROGRAMS.every((c) => c.cementClass === 'API "G"');
  const c20 = M11_CASING_PROGRAMS.find((c) => c.id === '20-in');
  const c13 = M11_CASING_PROGRAMS.find((c) => c.id === '13-3-8-in');
  const c9 = M11_CASING_PROGRAMS.find((c) => c.id === '9-5-8-in');
  const c7 = M11_CASING_PROGRAMS.find((c) => c.id === '7-in-liner');

  const blob = JSON.stringify({
    MODULE11_META,
    M11_CASING_PROGRAMS,
    M11_EQUIPMENT_ITEMS,
    M11_QUALITY_CASES,
    M11_FLOW_STEPS,
  });

  return [
    {
      name: 'Well Identity (BUCS-151H Exclusive)',
      passed:
        MODULE11_META.wellName === 'BUCS-151H' &&
        MODULE11_META.pad === 'bs217h' &&
        !blob.includes('BUCS-162D'),
      detail: 'Strictly bound to BUCS-151H · Buzurgan Oilfield · Pad bs217h · Rig 70DB (BHDC-36).',
    },
    {
      name: 'Four Separate Casing Categories',
      passed:
        M11_CASING_PROGRAMS.length === 4 &&
        casingIds.includes('20-in') &&
        casingIds.includes('13-3-8-in') &&
        casingIds.includes('9-5-8-in') &&
        casingIds.includes('7-in-liner'),
      detail: '20", 13-3/8", 9-5/8", and 7" Liner remain strictly separate Table 11-1 entries.',
    },
    {
      name: 'API Class "G" Across All 4 Strings',
      passed: allApiG,
      detail: 'Every casing category matches Table 11-1 cement class specification.',
    },
    {
      name: '20" Inner Cementing & Surface Return',
      passed:
        c20?.methodCategory === 'inner-cementing' &&
        c20.topOfCement === 'Surface' &&
        c20.hasLeadTailDistinction === false,
      detail: 'Inner cementing method, surface return, single slurry density entry preserved.',
    },
    {
      name: '13-3/8" Single-Stage & Lead/Tail Split',
      passed:
        c13?.methodCategory === 'single-stage' &&
        c13.hasLeadTailDistinction === true &&
        c13.topOfCement === 'Surface',
      detail: 'Single-stage cementing with distinct Lead and Tail slurry labels preserved.',
    },
    {
      name: '9-5/8" Two-Stage & DV Collar (~1900 m)',
      passed:
        c9?.methodCategory === 'two-stage' &&
        c9.cementingMethod.includes('1900m') &&
        Boolean(c9.verificationNote),
      detail: 'Two-stage cementing with DV collar and identical density verification flag preserved.',
    },
    {
      name: '7" Liner Hanger (~2676 m) & Lead/Tail',
      passed:
        c7?.methodCategory === 'liner' &&
        c7.cementingMethod.includes('2676m') &&
        c7.topOfCement === 'Liner hanger' &&
        c7.hasLeadTailDistinction === true,
      detail: 'Liner hanger top-of-cement and separate Lead/Tail entries preserved.',
    },
    {
      name: '10 Equipment Cards & 5 Quality Concepts',
      passed: M11_EQUIPMENT_ITEMS.length === 10 && M11_QUALITY_CASES.length === 5,
      detail: 'All required encyclopedia items and conceptual quality diagrams present.',
    },
    {
      name: 'English-Only Data Integrity (Zero Arabic)',
      passed: !ARABIC_RE.test(blob),
      detail: 'Verified zero Arabic characters inside Module 11 data and metadata.',
    },
    {
      name: 'Zero PDF Printed Page References',
      passed: !PAGE_REF_RE.test(blob),
      detail: 'No printed PDF page numbers or page citations inside Module 11 data.',
    },
  ];
}
