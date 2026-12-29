export type HseProvenance =
  | 'Source Requirement'
  | 'Verified Site Record'
  | 'User-Entered'
  | 'Demonstration'
  | 'Pending Verification';

export type HseTabId =
  | 'dashboard'
  | 'ptw'
  | 'site-plan'
  | 'risk'
  | 'h2s'
  | 'ppe'
  | 'environment'
  | 'emergency'
  | 'training';

export type PermitType =
  | 'Hot Work'
  | 'Working at Height'
  | 'Confined Space'
  | 'Lifting Operations'
  | 'Electrical Isolation'
  | 'Excavation'
  | 'General Work Permit';

export type PermitStatus =
  | 'Draft'
  | 'Pending Review'
  | 'Simulated Active'
  | 'Closed'
  | 'Suspended';

export interface HsePermitRecord {
  id: string;
  permitType: PermitType;
  workDescription: string;
  workLocation: string;
  linkedZoneId?: string;
  responsibleDepartment: string;
  hazards: string[];
  initialRiskLevel: RiskLevel;
  requiredControls: string[];
  authorizationStatus: PermitStatus;
  validityStart: string;
  validityEnd: string;
  closureVerification: string;
  provenance: HseProvenance;
}

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export type AlarpStatus =
  | 'Broadly Acceptable'
  | 'ALARP — Controls Required'
  | 'Intolerable — Stop / Redesign';

export interface HseRiskRecord {
  id: string;
  hazard: string;
  category: string;
  linkedZoneId?: string;
  consequences: string;
  likelihood: 1 | 2 | 3 | 4 | 5;
  severity: 1 | 2 | 3 | 4 | 5;
  residualLikelihood: 1 | 2 | 3 | 4 | 5;
  residualSeverity: 1 | 2 | 3 | 4 | 5;
  existingControls: string[];
  additionalControls: string[];
  responsibleRole: string;
  status: 'Open' | 'Under Review' | 'Mitigated' | 'Closed';
  alarpStatus: AlarpStatus;
  provenance: HseProvenance;
}

export type WindDirection = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export type SiteZoneKind =
  | 'rig'
  | 'bop'
  | 'pump'
  | 'mud'
  | 'shaker'
  | 'cuttings'
  | 'power'
  | 'fuel'
  | 'storage'
  | 'road'
  | 'muster'
  | 'exit'
  | 'cabin'
  | 'emergency-eq';

export interface SiteZoneInfo {
  id: string;
  tagId: string;
  name: string;
  kind: SiteZoneKind;
  x: number;
  y: number;
  w: number;
  h: number;
  hazardRadius?: number;
  description: string;
  restricted: boolean;
  classificationZone?: string;
  hasExhaustFan?: boolean;
  hasH2sSensor?: boolean;
  safetyRequirements: string[];
  ppeRequired: string[];
  emergencyNote: string;
  provenance: HseProvenance;
}

export type EquipmentInspectionStatus =
  | 'Pending Verification'
  | 'Checked (Demo)'
  | 'Defect Open';

export interface EquipmentInspectionState {
  zoneId: string;
  status: EquipmentInspectionStatus;
  lastChecked: string;
  note: string;
  provenance: HseProvenance;
}

export interface H2sStationRecord {
  id: string;
  linkedZoneId: string;
  location: string;
  detectorType: string;
  status: 'Offline — Pending Site Data' | 'Simulated Standby' | 'Simulated Alert';
  recordedPpm: number | null;
  referenceBasis: string;
  lastChecked: string;
  provenance: HseProvenance;
}

export interface H2sAlarmEvent {
  id: string;
  timestamp: string;
  stationId: string;
  stationLocation: string;
  triggerType: string;
  recordedValueText: string;
  actionTaken: string;
  provenance: HseProvenance;
}

export interface PpeRequirementItem {
  id: string;
  name: string;
  standardRole: string;
  zonesRequired: string;
  compliantCount: number;
  inspectedCount: number;
  conditionNote: string;
  lastInspected: string;
  provenance: HseProvenance;
}

export type EnvironmentalDomain =
  | 'Oil Spill Prevention'
  | 'Waste Management'
  | 'Air Quality'
  | 'Noise Monitoring'
  | 'Wastewater Management'
  | 'Pollution Reporting'
  | 'Environmental Inspections';

export interface EnvironmentalRecord {
  id: string;
  domain: EnvironmentalDomain;
  linkedZoneId?: string;
  status: 'Requirement Active' | 'Pending Site Data' | 'Observation Open' | 'Compliant (Demo)';
  metricText: string;
  sourceRequirement: string;
  lastInspection: string;
  nextAction: string;
  provenance: HseProvenance;
}

export interface EmergencyRoleContact {
  id: string;
  roleTitle: string;
  organization: string;
  responsibility: string;
  contactVisibility: string;
  provenance: HseProvenance;
}

export interface EmergencyScenario {
  id: string;
  title: string;
  severity: RiskLevel;
  linkedZoneId: string;
  trigger: string;
  targetMuster: 'Primary (Upwind)' | 'Secondary (Alternate)';
  steps: string[];
  sourceBasis: string;
}

export interface TrainingAndInspectionRecord {
  id: string;
  recordType:
    | 'Toolbox Talk'
    | 'Safety Induction'
    | 'Training'
    | 'Emergency Drill'
    | 'Daily Inspection'
    | 'Corrective Action';
  title: string;
  dateLabel: string;
  ownerRole: string;
  linkedZoneId?: string;
  linkedSource?: string;
  status: 'Scheduled' | 'Open' | 'Completed (Demo)' | 'Pending Verification';
  detail: string;
  provenance: HseProvenance;
}

export interface HseWorkflowEvent {
  id: string;
  timestamp: string;
  sourceModule: string;
  summary: string;
  affectedModules: string[];
}

export interface HseValidationCheck {
  name: string;
  passed: boolean;
  detail: string;
}

export interface HseWorkspaceState {
  permits: HsePermitRecord[];
  risks: HseRiskRecord[];
  ppeItems: PpeRequirementItem[];
  envRecords: EnvironmentalRecord[];
  trainingRecords: TrainingAndInspectionRecord[];
  alarmHistory: H2sAlarmEvent[];
  inspections: Record<string, EquipmentInspectionState>;
  workflowLog: HseWorkflowEvent[];
  windDirection: WindDirection;
}
