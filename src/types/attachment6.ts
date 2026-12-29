export type Att6TabId = 'rig' | 'fishing' | 'h2s' | 'report';

export interface Att6RigEquipmentItem {
  id: string;
  label: string;
  value: string;
  category: 'Hoisting' | 'Rotation' | 'Circulation' | 'Storage' | 'Monitoring' | 'Capacity';
  sourcePageRef: string;
  svgKey?: 'crown' | 'block' | 'topdrive' | 'drawworks' | 'pumps' | 'pits' | 'mudlog';
  numericRating?: number;
  unit?: string;
}

export interface Att6FishingToolItem {
  no: number;
  name: string;
  type: string;
  category:
    | 'Overshot / Slip Socket'
    | 'Magnet'
    | 'Junk Basket'
    | 'Mill'
    | 'Junk Sub'
    | 'Safety Joint'
    | 'Spear'
    | 'Tap'
    | 'Jar / Accelerator';
  compatibleHoles: string[];
  sourcePageRef: string;
}

export interface Att6H2sSafetyItem {
  no: number;
  name: string;
  type: string;
  quantity: number;
  zone: 'Rig Floor' | 'Living / Escape' | 'Mud Pits / Shakers' | 'Site-Wide';
  sourcePageRef: string;
}

export interface Att6ChecklistState {
  fishingReadyNos: number[];
  h2sReadyCounts: Record<number, number>;
  notes: string;
}
