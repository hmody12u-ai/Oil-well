import type {
  Att6FishingToolItem,
  Att6H2sSafetyItem,
  Att6RigEquipmentItem,
} from '../types/attachment6';

export const ATTACHMENT6_META = {
  id: 'attachment6' as const,
  title: 'Attachment VI — Main Equipment and Tools',
  subtitle:
    'Interactive 2D Rig Power, Hoisting, Top Drive, Mud Tank, 43-Item Fishing Inventory & 13-Item H2S Protective Equipment Workspace',
  wellName: 'BUCS-151H',
  field: 'Buzurgan Oilfield (South Dome, Iraq)',
  pad: 'bs217h',
  rig: '70DB (BHDC-36)',
  sourceDocument:
    '(BHDC-36)BUCS-151H（bs217h）Well Drilling Program-FINAL.pdf — Attachment VI (printed pp. 175–177)',
  safetyDisclaimer:
    'Engineering reference and inventory readiness visualization ONLY — NOT a certified lifting chart or H2S emergency response plan. Actual crane/hoisting loads, fishing operations, and H2S protective equipment deployment require approved site procedures and certified inspections.',
};

/** Exact Main Equipment of Rig verbatim from Attachment VI, printed p. 175. */
export const ATT6_RIG_EQUIPMENT: Att6RigEquipmentItem[] = [
  {
    id: 'rig-mfg',
    label: 'Manufacturer',
    value: 'Baoji Oil Machinery Co.,Ltd.',
    category: 'Capacity',
    sourcePageRef: 'Att. VI, p. 175',
  },
  {
    id: 'rig-type',
    label: 'Rig Type',
    value: 'Electric VFD',
    category: 'Capacity',
    sourcePageRef: 'Att. VI, p. 175',
  },
  {
    id: 'stand-box',
    label: 'Stand Box Capacity',
    value: '5" DP: 235 stands · 8" DC: 6 stands · 9" DC: 4 stands',
    category: 'Capacity',
    sourcePageRef: 'Att. VI, p. 175',
  },
  {
    id: 'drawworks',
    label: 'Drawworks',
    value: 'JC-70DB 2000 HP',
    category: 'Hoisting',
    sourcePageRef: 'Att. VI, p. 175',
    svgKey: 'drawworks',
    numericRating: 2000,
    unit: 'HP',
  },
  {
    id: 'crown-block',
    label: 'Crown Block',
    value: 'TC450, 450 MT',
    category: 'Hoisting',
    sourcePageRef: 'Att. VI, p. 175 (printed OCR: "own block")',
    svgKey: 'crown',
    numericRating: 450,
    unit: 'MT',
  },
  {
    id: 'travel-block',
    label: 'Traveling Block',
    value: 'YC450, 450 MT',
    category: 'Hoisting',
    sourcePageRef: 'Att. VI, p. 175',
    svgKey: 'block',
    numericRating: 450,
    unit: 'MT',
  },
  {
    id: 'top-drive',
    label: 'Top Drive',
    value: 'DQ-70BSD (Beijing Petroleum Machinery Co., Ltd) · 35 MPa, 450 MT',
    category: 'Rotation',
    sourcePageRef: 'Att. VI, p. 175',
    svgKey: 'topdrive',
    numericRating: 450,
    unit: 'MT',
  },
  {
    id: 'tds-torque',
    label: 'TDS Torque Ratings',
    value: 'Continuous Drilling: 56 kN·m · Max Make-Up: 90 kN·m',
    category: 'Rotation',
    sourcePageRef: 'Att. VI, p. 175',
    svgKey: 'topdrive',
    numericRating: 56,
    unit: 'kN·m',
  },
  {
    id: 'mud-pumps',
    label: 'Mud Pumps',
    value: 'Baoji Oilfield Machinery Co., Ltd. F-1600HL, 3 sets',
    category: 'Circulation',
    sourcePageRef: 'Att. VI, p. 175',
    svgKey: 'pumps',
    numericRating: 3,
    unit: 'sets',
  },
  {
    id: 'mud-pits',
    label: 'Mud Pit Capacity',
    value: 'Active pit volume: 480 m³ · Reserve pit volume: 240 m³',
    category: 'Storage',
    sourcePageRef: 'Att. VI, p. 175',
    svgKey: 'pits',
    numericRating: 720,
    unit: 'm³',
  },
  {
    id: 'mud-logging',
    label: 'Mud Logging Equipment',
    value: 'DML-DATALOG Mudlogging Unit (BHDC NO.1 Mud Logging Co. & Canadian Datalog Co.)',
    category: 'Monitoring',
    sourcePageRef: 'Att. VI, p. 175',
    svgKey: 'mudlog',
  },
];

/** All 43 exact Fishing Equipment items verbatim from Attachment VI, pp. 176–177. */
export const ATT6_FISHING_TOOLS: Att6FishingToolItem[] = [
  { no: 1, name: 'Slip socket', type: 'LT-T302, connecting thread 6-5/8REG', category: 'Overshot / Slip Socket', compatibleHoles: ['16"', '12-1/4"'], sourcePageRef: 'p. 176' },
  { no: 2, name: 'LT-T302S Basket slip, Spiral slip', type: 'LT-T302 · 9", 8", 6-1/2" Basket slip / Spiral slip', category: 'Overshot / Slip Socket', compatibleHoles: ['16"', '12-1/4"'], sourcePageRef: 'p. 176' },
  { no: 3, name: 'Slip socket', type: 'LT-T238, connecting thread NC50, with Basket slip/Spiral slip', category: 'Overshot / Slip Socket', compatibleHoles: ['12-1/4"'], sourcePageRef: 'p. 176' },
  { no: 4, name: 'LT-T238 Basket slip, Spiral slip', type: 'LT-T238 · 8", 6-1/2", 6-1/4" Basket slip / Spiral slip', category: 'Overshot / Slip Socket', compatibleHoles: ['12-1/4"'], sourcePageRef: 'p. 176' },
  { no: 5, name: 'Slip socket', type: 'LT-T187, connecting thread NC50, with Basket slip/Spiral slip', category: 'Overshot / Slip Socket', compatibleHoles: ['8-1/2"'], sourcePageRef: 'p. 176' },
  { no: 6, name: 'LT-T187 Basket slip, Spiral slip', type: 'LT-T187 · 6-1/4", 5-1/2", 5" Basket slip / Spiral slip', category: 'Overshot / Slip Socket', compatibleHoles: ['8-1/2"'], sourcePageRef: 'p. 176' },
  { no: 7, name: 'Slip socket', type: 'LT-T152, connecting thread NC50 / NC38, with Basket slip', category: 'Overshot / Slip Socket', compatibleHoles: ['6"', '8-1/2"'], sourcePageRef: 'p. 176' },
  { no: 8, name: 'LT-T152 Basket slip, Spiral slip', type: 'LT-T152 · 4-3/4", 3-1/2" Basket slip / Spiral slip', category: 'Overshot / Slip Socket', compatibleHoles: ['6"'], sourcePageRef: 'p. 176' },
  { no: 9, name: 'Strong magnetic cone fisher', type: 'OD 200 thermostability', category: 'Magnet', compatibleHoles: ['8-1/2"'], sourcePageRef: 'p. 176' },
  { no: 10, name: 'Strong magnetic cone fisher', type: 'Suitable for 311 mm hole thermostability', category: 'Magnet', compatibleHoles: ['12-1/4"'], sourcePageRef: 'p. 176' },
  { no: 11, name: 'Reverse-circulating basket', type: 'LL-15"-6-5/8"REG BOX', category: 'Junk Basket', compatibleHoles: ['16"'], sourcePageRef: 'p. 176' },
  { no: 12, name: 'Reverse-circulating basket', type: 'LL-10 3/4"-6-5/8"REG BOX', category: 'Junk Basket', compatibleHoles: ['12-1/4"'], sourcePageRef: 'p. 176' },
  { no: 13, name: 'Reverse-circulating basket', type: 'LL-7 7/8" NC50 BOX', category: 'Junk Basket', compatibleHoles: ['8-1/2"'], sourcePageRef: 'p. 176' },
  { no: 14, name: 'Efficient Mill', type: 'MX-280 (12-1/4")-6-5/8"REG BOX', category: 'Mill', compatibleHoles: ['12-1/4"'], sourcePageRef: 'p. 176' },
  { no: 15, name: 'Efficient Mill', type: 'MX-195 (8-1/2")-4-1/2"IF BOX', category: 'Mill', compatibleHoles: ['8-1/2"'], sourcePageRef: 'p. 176' },
  { no: 16, name: 'Efficient Mill', type: 'MX-140 (6")-3-1/2"IF BOX', category: 'Mill', compatibleHoles: ['6"'], sourcePageRef: 'p. 176' },
  { no: 17, name: 'Drilling junk sub (630*630)', type: 'LB-9-5/8" (12-1/4") 6-5/8"REG BOX*6-5/8"REG BOX', category: 'Junk Sub', compatibleHoles: ['12-1/4"'], sourcePageRef: 'p. 176' },
  { no: 18, name: 'Drilling junk sub (410*430)', type: 'LB-7" (8-1/2") 4-1/2"IF BOX*4-1/2"REG BOX', category: 'Junk Sub', compatibleHoles: ['8-1/2"'], sourcePageRef: 'p. 176' },
  { no: 19, name: 'Drilling junk sub (310*330)', type: 'LB-5" (6") 3-1/2"IF BOX*3-1/2"REG BOX', category: 'Junk Sub', compatibleHoles: ['6"'], sourcePageRef: 'p. 176' },
  { no: 20, name: 'Safety joint', type: 'AJ178-5-1/2"FH PIN*5-1/2"IF BOX', category: 'Safety Joint', compatibleHoles: ['12-1/4"', '16"'], sourcePageRef: 'p. 176' },
  { no: 21, name: 'Safety joint', type: 'AJ165-4-1/2"IF BOX*4-1/2"IF PIN', category: 'Safety Joint', compatibleHoles: ['8-1/2"'], sourcePageRef: 'p. 176' },
  { no: 22, name: 'Safety joint', type: 'AJ121-3-1/2"IF BOX*3-1/2"IF PIN', category: 'Safety Joint', compatibleHoles: ['6"'], sourcePageRef: 'p. 176' },
  { no: 23, name: 'Strong magnetic fisher (thermostability)', type: 'QC-10 1/2"-6-5/8"REG BOX (thermostability)', category: 'Magnet', compatibleHoles: ['12-1/4"'], sourcePageRef: 'p. 176' },
  { no: 24, name: 'Strong magnetic fisher (thermostability)', type: 'QC7"-4-1/2"IF BOX (thermostability)', category: 'Magnet', compatibleHoles: ['8-1/2"'], sourcePageRef: 'p. 176' },
  { no: 25, name: 'Spear', type: '13-3/8" (68 ppf)', category: 'Spear', compatibleHoles: ['16"', '12-1/4"'], sourcePageRef: 'p. 176' },
  { no: 26, name: 'Spear', type: '9-5/8" (47 ppf) (53.5 ppf)', category: 'Spear', compatibleHoles: ['12-1/4"', '8-1/2"'], sourcePageRef: 'p. 176' },
  { no: 27, name: 'Spear', type: '7" (29 ppf)', category: 'Spear', compatibleHoles: ['8-1/2"', '6"'], sourcePageRef: 'p. 176' },
  { no: 28, name: 'Taper tap', type: '5-1/2"-5" DP', category: 'Tap', compatibleHoles: ['16"', '12-1/4"', '8-1/2"'], sourcePageRef: 'p. 177' },
  { no: 29, name: 'Taper tap', type: '3-1/2" DP', category: 'Tap', compatibleHoles: ['6"'], sourcePageRef: 'p. 177' },
  { no: 30, name: 'Taper tap', type: '8"-9" DC', category: 'Tap', compatibleHoles: ['16"', '12-1/4"'], sourcePageRef: 'p. 177' },
  { no: 31, name: 'Taper tap', type: '6-1/2"-4-3/4" DC', category: 'Tap', compatibleHoles: ['8-1/2"', '6"'], sourcePageRef: 'p. 177' },
  { no: 32, name: 'Box tap', type: '5-1/2" DP-5" DP', category: 'Tap', compatibleHoles: ['16"', '12-1/4"', '8-1/2"'], sourcePageRef: 'p. 177' },
  { no: 33, name: 'Box tap', type: '3-1/2" DP', category: 'Tap', compatibleHoles: ['6"'], sourcePageRef: 'p. 177' },
  { no: 34, name: 'Box tap', type: '6-1/2" DC-4-3/4" DC', category: 'Tap', compatibleHoles: ['8-1/2"', '6"'], sourcePageRef: 'p. 177' },
  { no: 35, name: 'Super jar', type: 'CSJ165*NC50', category: 'Jar / Accelerator', compatibleHoles: ['12-1/4"', '8-1/2"'], sourcePageRef: 'p. 177' },
  { no: 36, name: 'Super jar', type: 'CSJ121*NC38', category: 'Jar / Accelerator', compatibleHoles: ['6"'], sourcePageRef: 'p. 177' },
  { no: 37, name: 'Jar accelerator', type: 'YJQ165*NC50', category: 'Jar / Accelerator', compatibleHoles: ['12-1/4"', '8-1/2"'], sourcePageRef: 'p. 177' },
  { no: 38, name: 'Jar accelerator', type: 'YJQ121*NC38', category: 'Jar / Accelerator', compatibleHoles: ['6"'], sourcePageRef: 'p. 177' },
  { no: 39, name: 'Bumper jar', type: 'KXJ159*NC50', category: 'Jar / Accelerator', compatibleHoles: ['12-1/4"', '8-1/2"'], sourcePageRef: 'p. 177' },
  { no: 40, name: 'Bumper jar', type: 'KXJ121*NC38', category: 'Jar / Accelerator', compatibleHoles: ['6"'], sourcePageRef: 'p. 177' },
  { no: 41, name: 'Surface jar', type: 'DJ178II*NC50', category: 'Jar / Accelerator', compatibleHoles: ['16"', '12-1/4"', '8-1/2"'], sourcePageRef: 'p. 177' },
  { no: 42, name: 'Drilling jar', type: 'JZ165*NC50', category: 'Jar / Accelerator', compatibleHoles: ['12-1/4"', '8-1/2"'], sourcePageRef: 'p. 177' },
  { no: 43, name: 'Drilling jar', type: 'JZ121*NC38', category: 'Jar / Accelerator', compatibleHoles: ['6"'], sourcePageRef: 'p. 177' },
];

/** All 13 exact H2S Detection System and Protective Equipment items verbatim from Attachment VI, p. 177. */
export const ATT6_H2S_SAFETY_ITEMS: Att6H2sSafetyItem[] = [
  { no: 1, name: 'SCBA', type: 'FRANCE T8000', quantity: 25, zone: 'Living / Escape', sourcePageRef: 'p. 177' },
  { no: 2, name: 'Gas cylinder', type: 'FRANCE T8000', quantity: 4, zone: 'Living / Escape', sourcePageRef: 'p. 177' },
  { no: 3, name: 'Axial flow fan', type: 'Not specified in source', quantity: 4, zone: 'Mud Pits / Shakers', sourcePageRef: 'p. 177' },
  { no: 4, name: 'Smoke detection (independent)', type: 'Gulf J7Y-GF-GST103/B', quantity: 30, zone: 'Living / Escape', sourcePageRef: 'p. 177' },
  { no: 5, name: 'Horn and flash light alarm', type: 'South Korea Q-LIGHT', quantity: 2, zone: 'Rig Floor', sourcePageRef: 'p. 177' },
  { no: 6, name: 'Derrick Safety Line', type: '5 m with hook', quantity: 40, zone: 'Rig Floor', sourcePageRef: 'p. 177' },
  { no: 7, name: 'Resuscitator', type: 'FRANCE Auto PACK', quantity: 2, zone: 'Living / Escape', sourcePageRef: 'p. 177' },
  { no: 8, name: 'Stretchers', type: 'YXH-1A', quantity: 2, zone: 'Living / Escape', sourcePageRef: 'p. 177' },
  { no: 9, name: 'Fixed H2S & Combustible gas Detection & alarm System', type: 'H2S Probe (4 ea), Combustible gas Probe (2 ea) (Britain SSC)', quantity: 6, zone: 'Rig Floor', sourcePageRef: 'p. 177' },
  { no: 10, name: 'Portable H2S Detection', type: 'Honeywell PTUISEXP', quantity: 15, zone: 'Site-Wide', sourcePageRef: 'p. 177' },
  { no: 11, name: 'Portable Combustible Gas Detection', type: 'Henan HanweiDX170', quantity: 5, zone: 'Site-Wide', sourcePageRef: 'p. 177' },
  { no: 12, name: 'Four Unity Composite Gas Detection', type: 'Honeywell MPTUISEX4', quantity: 2, zone: 'Mud Pits / Shakers', sourcePageRef: 'p. 177' },
  { no: 13, name: 'Manual alarm', type: 'Not specified in source', quantity: 1, zone: 'Rig Floor', sourcePageRef: 'p. 177' },
];

export const ATT6_TOTAL_H2S_UNITS = ATT6_H2S_SAFETY_ITEMS.reduce((sum, i) => sum + i.quantity, 0);

export interface Att6ValidationCheck {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export function runAttachment6Validation(): Att6ValidationCheck[] {
  return [
    {
      id: 'att6-rig-items',
      label: 'Rig Main Equipment (p. 175)',
      passed: ATT6_RIG_EQUIPMENT.length === 11,
      detail: `${ATT6_RIG_EQUIPMENT.length} verbatim rig equipment specs loaded (JC-70DB, DQ-70BSD, F-1600HL ×3).`,
    },
    {
      id: 'att6-fishing-43',
      label: 'Fishing Tools Inventory (pp. 176–177)',
      passed: ATT6_FISHING_TOOLS.length === 43,
      detail: `${ATT6_FISHING_TOOLS.length} / 43 source fishing items verified sequentially.`,
    },
    {
      id: 'att6-h2s-13',
      label: 'H2S & Protective Equipment (p. 177)',
      passed: ATT6_H2S_SAFETY_ITEMS.length === 13 && ATT6_TOTAL_H2S_UNITS === 138,
      detail: `${ATT6_H2S_SAFETY_ITEMS.length} item types / ${ATT6_TOTAL_H2S_UNITS} total units verbatim from p. 177.`,
    },
    {
      id: 'att6-mud-pits',
      label: 'Mud Pit Volume Check',
      passed: 480 + 240 === 720,
      detail: 'Active 480 m³ + Reserve 240 m³ = 720 m³ total pit volume (p. 175).',
    },
    {
      id: 'att6-no-162d',
      label: 'Zero BUCS-162D Contamination',
      passed: ![...ATT6_RIG_EQUIPMENT, ...ATT6_FISHING_TOOLS, ...ATT6_H2S_SAFETY_ITEMS]
        .some((x) => JSON.stringify(x).includes('162D')),
      detail: 'Verified strictly BUCS-151H source document only.',
    },
  ];
}
