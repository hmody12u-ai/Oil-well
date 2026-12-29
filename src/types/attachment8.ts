export type Att8TabId =
  | 'status'
  | 'audit'
  | 'wellview'
  | 'dossier'
  | 'handover'
  | 'export';

export type Att8CheckStatus = 'VERIFIED' | 'WARNING' | 'PENDING' | 'FLAGGED';

export interface Att8AuditCheck {
  id: string;
  title: string;
  category: string;
  status: Att8CheckStatus;
  detail: string;
  significance: string;
  sourceRef: string;
}

export interface Att8HandoverGate {
  id: string;
  label: string;
  required: boolean;
  autoDone: boolean;
  manualDone: boolean;
  note: string;
}

export interface Att8ReportVersion {
  id: string;
  versionLabel: string;
  generatedAtIso: string;
  format: 'MD' | 'CSV' | 'HTML' | 'JSON' | 'PDF';
  summary: string;
}

export interface Att8PersistedHandover {
  manualCheckedIds: string[];
  handoverNotes: string;
  leadReviewerName: string;
  recommendations: string;
  reportVersions: Att8ReportVersion[];
}
