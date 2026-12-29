export type M15OperationStatus = 'Planned' | 'In Progress' | 'Completed' | 'Delayed';

export type M15PhaseId =
  | 'phase-26'
  | 'phase-16'
  | 'phase-12-14'
  | 'phase-8-12'
  | 'phase-6'
  | 'phase-handover';

export type M15OperationCategory =
  | 'Milestone'
  | 'Drilling'
  | 'Tripping / Conditioning'
  | 'Casing / Liner'
  | 'Wellhead / BOP'
  | 'Logging / Evaluation'
  | 'Handover';

export type M15DurationBasis = 'source-com-days' | 'calculated-hours';

export interface M15ScheduleOperation {
  no: number;
  phaseId: M15PhaseId;
  category: M15OperationCategory;
  operation: string;
  sourceLabelNote?: string;
  hours: number;
  daysSource: number;
  comDaysSource: number;
  depthMdM: number;
  isCriticalMilestone?: boolean;
  milestoneLabel?: string;
  notes?: string;
}

export interface M15ComputedOperation extends M15ScheduleOperation {
  plannedStartDay: number;
  plannedEndDay: number;
  plannedDurationDays: number;
  calcDurationDays: number;
  calcComDays: number;
  simDelayHours: number;
  simDurationDays: number;
  simStartDay: number;
  simEndDay: number;
  status: M15OperationStatus;
  tvdEstimateM: number;
  isDrillingAdvance: boolean;
}

export interface M15PhaseSummary {
  id: M15PhaseId;
  order: number;
  title: string;
  shortTitle: string;
  holeSize: string;
  casingOrLiner: string;
  targetDepthMdM: number;
  accentColor: string;
  opRangeLabel: string;
}

export interface M15CriticalMilestone {
  id: string;
  opNo: number;
  label: string;
  shortLabel: string;
  depthMdM: number;
  sourceComDay: number;
  calcComDay: number;
  color: string;
}

export interface M15DiscrepancyNote {
  id: string;
  title: string;
  severity: 'Audit Flag' | 'Source Note';
  detail: string;
}

export interface M15ValidationCheck {
  name: string;
  passed: boolean;
  detail: string;
}
