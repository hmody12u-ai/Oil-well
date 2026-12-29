export type Att7DecisionParty = 'Contractor' | 'Company/Contractor' | 'Company';

export type Att7TabId =
  | 'workspace'
  | 'diagnostics'
  | 'decision'
  | 'fishing'
  | 'calcs'
  | 'matrix'
  | 'report';

export type Att7HazardVisual =
  | 'stuck-source'
  | 'stuck-wireline'
  | 'stuck-casing'
  | 'sloughing'
  | 'bit-balling'
  | 'inclination'
  | 'kick'
  | 'loss-cmt'
  | 'loss-payzone'
  | 'plugged'
  | 'no-signal'
  | 'lost-tool'
  | 'bad-cement';

export interface Att7ComplexItem {
  id: string;
  num: number;
  situation: string;
  procedure: string;
  decisionParty: Att7DecisionParty;
  sourcePartyLabel: string;
  sourcePageRef: string;
  zoneMdM: number;
  holeContext: string;
  hazardVisual: Att7HazardVisual;
  relatedAtt6Category?: string;
}

export interface Att7DiagnosticScenario {
  id: string;
  title: string;
  zoneMdM: number;
  hazardVisual: Att7HazardVisual;
  sourceRef: string;
  relatedAtt6Category?: string;
  observedSymptoms: string;
  availableMeasurements: string;
  possibleCauses: string[];
  supportingEvidence: string;
  diagnosticConfidence: 'Low' | 'Moderate' | 'High';
  safetyConsiderations: string;
  recommendedReview: string;
  verificationCriteria: string;
  replayFrames: { pct: number; label: string; depthOffsetM: number; tensionFactor: number; status: 'NORMAL' | 'WARN' | 'STUCK' | 'HOLD' }[];
}

export interface Att7DecisionStageDef {
  num: number;
  title: string;
  subtitle: string;
  holdPointLabel: string;
  requiredFields: { key: keyof Att7StageFormState; label: string }[];
}

export interface Att7StageFormState {
  // Stage 1
  eventSummary: string;
  eventDepthMdM: string;
  sourcePresent: boolean;
  // Stage 2
  cableTensionVerified: boolean;
  depthTieInVerified: boolean;
  mudRecordsChecked: boolean;
  // Stage 3
  wellConditionNotes: string;
  equipmentConditionNotes: string;
  // Stage 4
  selectedDiagnosisId: string;
  diagnosisConfirmedByEngineer: boolean;
  // Stage 5
  selectedRecoveryOptionId: string;
  recoveryRationale: string;
  // Stage 6
  reviewerName: string;
  finalStatus: 'OPEN' | 'HOLD' | 'RESOLVED_SIM' | 'ESCALATED_COMPANY';
  verificationNotes: string;
}

export interface Att7RecoveryOption {
  id: string;
  title: string;
  authority: Att7DecisionParty;
  summary: string;
  keyConstraints: string;
  relatedAtt6Category?: string;
  sourceRef: string;
}

export interface Att7DecisionLogEntry {
  id: string;
  timestampIso: string;
  complexId: string;
  situation: string;
  selectedParty: Att7DecisionParty;
  expectedParty: Att7DecisionParty;
  isCorrect: boolean;
  note: string;
}

export interface Att7WorkflowApprovalEntry {
  id: string;
  stageNum: number;
  stageTitle: string;
  timestampIso: string;
  actorNote: string;
  status: 'APPROVED' | 'REASSESSED';
}

export interface Att7CalcInputs {
  cableDepthM: number;
  referenceDepthM: number;
  reelMarksLengthM: number;
  toolOdIn: number;
  toolLengthM: number;
  boreholeIdIn: number;
  observedTensionKn: number;
  nominalTensionKn: number;
  tensionLimitKn: number;
  fishOdIn: number;
  fishLengthM: number;
  holeSizeLabel: '16"' | '12-1/4"' | '8-1/2"' | '6"';
}

export interface Att7PersistedWorkflow {
  stageForm: Att7StageFormState;
  approvedStages: number[];
  approvalsHistory: Att7WorkflowApprovalEntry[];
  calcs: Att7CalcInputs;
}
