import {
  M12_LOGGING_TOOLS,
  M12_MONITORING_CHANNELS,
  M12_SAMPLING_INTERVALS,
  M12_WIRELINE_ROWS,
  MODULE12_META,
} from './bucs151hModule12Data';
import type { M12ValidationCheck } from '../types/module12';

const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;
const PAGE_REF_RE = /\b(printed\s+page|page\s+\d+|p\.\s*\d+|pp\.\s*\d+|pdf\s+page)\b/i;

export function runModule12DataValidation(): M12ValidationCheck[] {
  const row958 = M12_WIRELINE_ROWS.find((r) => r.id === 'item2-9-ch');
  const row85 = M12_WIRELINE_ROWS.find((r) => r.id === 'item3-8-oh');
  const row7 = M12_WIRELINE_ROWS.find((r) => r.id === 'item3-7-ch');
  const row6 = M12_WIRELINE_ROWS.find((r) => r.id === 'item4-6-oh');
  const ohCount = M12_WIRELINE_ROWS.filter((r) => r.holeCategory === 'OH').length;
  const chCount = M12_WIRELINE_ROWS.filter((r) => r.holeCategory === 'CH').length;

  const blob = JSON.stringify({
    MODULE12_META,
    M12_SAMPLING_INTERVALS,
    M12_MONITORING_CHANNELS,
    M12_WIRELINE_ROWS,
    M12_LOGGING_TOOLS,
  });

  return [
    {
      name: 'Well Identity (BUCS-151H Exclusive)',
      passed:
        MODULE12_META.wellName === 'BUCS-151H' &&
        MODULE12_META.pad === 'bs217h' &&
        !blob.includes('BUCS-162D'),
      detail: 'Strictly bound to BUCS-151H · Buzurgan Oilfield · Pad bs217h · Rig 70DB (BHDC-36).',
    },
    {
      name: 'Table 12-1 Separate Sampling Intervals',
      passed:
        M12_SAMPLING_INTERVALS.length === 5 &&
        M12_SAMPLING_INTERVALS.some((s) => s.id === 'upper-fars' && s.samplingFrequency.includes('5 m')) &&
        M12_SAMPLING_INTERVALS.some((s) => s.id === 'lower-fars-mb5-mb2' && s.samplingFrequency.includes('2 m')) &&
        M12_SAMPLING_INTERVALS.some((s) => s.id === 'lower-fars-mb1' && s.samplingFrequency.includes('0.5 m')) &&
        M12_SAMPLING_INTERVALS.some((s) => s.id === 'reservoir' && s.samplingFrequency.includes('1 m')),
      detail: 'Upper Fars (5 m), MB5–MB2 (2 m), MB1 (0.5 m), 8-1/2"&6" OH (2 m), and Reservoir (1 m) remain distinct.',
    },
    {
      name: 'Sample Weight & Missan FOD Requirements',
      passed:
        MODULE12_META.sampleWeights.unwashed.includes('500') &&
        MODULE12_META.sampleWeights.washed.includes('200') &&
        MODULE12_META.missanFodRequirement.sets.length === 2,
      detail: '≥500 g unwashed, 200 g washed, cloth bag & envelope sets preserved for Missan FOD.',
    },
    {
      name: 'Table 12-2 OH vs. CH Separation (7 Rows)',
      passed: M12_WIRELINE_ROWS.length === 7 && ohCount === 4 && chCount === 3,
      detail: '4 open-hole rows and 3 cased-hole rows remain cleanly separated.',
    },
    {
      name: 'Ambiguous 9-5/8" Depth Flagged Verbatim',
      passed: row958?.sourceDepthNotation === '-2826.3' && Boolean(row958.depthFlagNote),
      detail: '"-2826.3" is preserved verbatim without inventing a start depth and flagged for verification.',
    },
    {
      name: '8-1/2", 7" & 6" PCL Source Note Preserved',
      passed:
        Boolean(row85?.pclOptionNote) &&
        Boolean(row7?.pclOptionNote) &&
        Boolean(row6?.pclOptionNote) &&
        MODULE12_META.table12_2Note.includes('PCL tool'),
      detail: 'PCL replacement/option note preserved strictly as a source-specific program note.',
    },
    {
      name: 'All 16 Source-Listed Logging Tools Present',
      passed: M12_LOGGING_TOOLS.length === 16,
      detail: 'GR, Spectral GR, SP, CAL, DLL, MSFL, Cross Dipole Sonic, DEN, CNC, DT, CBL, VDL, CCL, PCL, MWD, LWD.',
    },
    {
      name: '12 Mud Logging Channels (Zero Live Claims)',
      passed:
        M12_MONITORING_CHANNELS.length === 12 &&
        M12_MONITORING_CHANNELS.every(
          (c) =>
            c.stateLabel === 'Source Requirement' ||
            c.stateLabel === 'Educational Illustration' ||
            c.stateLabel === 'No Live Data Connected'
        ),
      detail: 'Every monitoring channel carries an honest non-live state label.',
    },
    {
      name: 'English-Only Data Integrity (Zero Arabic)',
      passed: !ARABIC_RE.test(blob),
      detail: 'Verified zero Arabic characters inside Module 12 dataset.',
    },
    {
      name: 'Zero Printed PDF Page References',
      passed: !PAGE_REF_RE.test(blob),
      detail: 'Verified zero printed PDF page citations inside Module 12 dataset.',
    },
  ];
}
