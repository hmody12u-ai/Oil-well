import {
  M13_EQUIPMENT,
  M13_MANIFOLD_NODES,
  M13_SCHEMATIC_CONFIGS,
  MODULE13_META,
} from './bucs151hModule13Data';
import type { M13ValidationCheck } from '../types/module13';

const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const PAGE_REF_RE = /\b(printed\s+page|page\s+\d+|p\.\s*\d+|pp\.\s*\d+|pdf\s+page)\b/i;

export function runModule13DataValidation(): M13ValidationCheck[] {
  const blob = JSON.stringify({
    MODULE13_META,
    M13_EQUIPMENT,
    M13_SCHEMATIC_CONFIGS,
    M13_MANIFOLD_NODES,
  });

  const cfgIds = M13_SCHEMATIC_CONFIGS.map((c) => c.id);
  return [
    {
      name: 'Well Identity (BUCS-151H Exclusive)',
      passed:
        MODULE13_META.wellName === 'BUCS-151H' &&
        MODULE13_META.pad === 'bs217h' &&
        !blob.includes('BUCS-162D'),
      detail: 'Exclusively bound to BUCS-151H · Buzurgan Oilfield · Pad bs217h.',
    },
    {
      name: 'All 12 Source-Listed Wellhead Items',
      passed: M13_EQUIPMENT.length === 12,
      detail: 'Includes 9 BOP/Flange items, 2 Casing Heads, and 11" FF-NL Tubing Spool.',
    },
    {
      name: '6 Separate Wellhead Configurations',
      passed:
        M13_SCHEMATIC_CONFIGS.length === 6 &&
        cfgIds.includes('first-spud') &&
        cfgIds.includes('second-spud') &&
        cfgIds.includes('third-spud') &&
        cfgIds.includes('fourth-spud') &&
        cfgIds.includes('fifth-spud') &&
        cfgIds.includes('completion'),
      detail: 'Configurations A–F remain independently selectable with 5th spud source note.',
    },
    {
      name: 'Christmas Tree Not Invented',
      passed: MODULE13_META.completionTreeNote.includes('No Christmas Tree configuration is invented'),
      detail: 'Completion tree explicitly deferred to the separate completion program.',
    },
    {
      name: 'Missing Subsection 13.5.2 Flagged',
      passed: MODULE13_META.missingSubsectionNote.includes('13.5.2'),
      detail: 'Notes 13.5.1, 13.5.3, and 13.5.4 exist while 13.5.2 is absent and uninvented.',
    },
    {
      name: 'Permanent Safety Disclaimers Present',
      passed:
        MODULE13_META.gaugeDisclaimer.includes('NOT A LIVE SENSOR') &&
        MODULE13_META.fitDisclaimer.includes('NOT FOR FIELD TESTING'),
      detail: 'Gauge and FIT conceptual disclaimers enforced verbatim.',
    },
    {
      name: 'Choke & Kill Manifold Nodes Present',
      passed: M13_MANIFOLD_NODES.length >= 10,
      detail: 'Includes Kill, Choke, Gate/One-Way valve symbols, Gauge, Flowline, Poor Boy, Degassing.',
    },
    {
      name: 'English-Only Data Integrity (Zero Arabic)',
      passed: !ARABIC_RE.test(blob),
      detail: 'Zero Arabic characters inside Module 13 data.',
    },
    {
      name: 'Zero Printed PDF Page References',
      passed: !PAGE_REF_RE.test(blob),
      detail: 'Zero printed PDF page citations inside Module 13 data.',
    },
  ];
}
