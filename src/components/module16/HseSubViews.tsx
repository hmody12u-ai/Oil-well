import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Flame,
  HardHat,
  Leaf,
  MapPin,
  Plus,
  ShieldAlert,
  Siren,
  Wind,
} from 'lucide-react';
import {
  EMERGENCY_ROLE_CONTACTS,
  EMERGENCY_SCENARIOS,
  H2S_STATIONS,
  MODULE16_META,
  PERMIT_TYPES,
  SITE_ZONES,
  SOURCE_GAS_AWARENESS,
  SOURCE_QHSE_PROCEDURES,
  assessAlarp,
  classifyRiskScore,
} from '../../data/bucs151hModule16Data';
import type {
  EmergencyScenario,
  EnvironmentalDomain,
  EnvironmentalRecord,
  H2sAlarmEvent,
  HsePermitRecord,
  HseRiskRecord,
  HseWorkflowEvent,
  PermitStatus,
  PermitType,
  PpeRequirementItem,
  RiskLevel,
  TrainingAndInspectionRecord,
  WindDirection,
} from '../../types/module16';
import { RiskMatrixPanel } from './RiskMatrixPanel';

function zoneTag(zoneId?: string): string {
  if (!zoneId) return '';
  return SITE_ZONES.find((z) => z.id === zoneId)?.tagId ?? zoneId;
}

const SELECTABLE_PRIMARY_ZONES = SITE_ZONES.filter(
  (z) => z.kind !== 'exit' && z.kind !== 'muster'
);

const RISK_TEXT_STYLE: Record<RiskLevel, string> = {
  Low: 'text-emerald-400',
  Medium: 'text-amber-300',
  High: 'text-orange-400',
  Critical: 'text-rose-400',
};

const PERMIT_STATUS_STYLE: Record<PermitStatus, string> = {
  Draft: 'text-slate-300 border-slate-700 bg-slate-900',
  'Pending Review': 'text-amber-300 border-amber-500/40 bg-amber-950/35',
  'Simulated Active': 'text-emerald-300 border-emerald-500/40 bg-emerald-950/35',
  Closed: 'text-cyan-300 border-cyan-500/40 bg-cyan-950/35',
  Suspended: 'text-rose-300 border-rose-500/40 bg-rose-950/35',
};

/* ============================================================================
   1. PERMIT TO WORK VIEW
   ============================================================================ */
interface PermitToWorkViewProps {
  permits: HsePermitRecord[];
  onUpdateStatus: (id: string, status: PermitStatus) => void;
  onAddPermit: (permit: HsePermitRecord) => void;
  onJumpToZone: (zoneId: string) => void;
}

export function PermitToWorkView({
  permits,
  onUpdateStatus,
  onAddPermit,
  onJumpToZone,
}: PermitToWorkViewProps) {
  const [selectedId, setSelectedId] = useState<string>(permits[0]?.id ?? '');
  const [typeFilter, setTypeFilter] = useState<PermitType | 'all'>('all');
  const [showNewForm, setShowNewForm] = useState(false);

  const [newType, setNewType] = useState<PermitType>('Hot Work');
  const [newZoneId, setNewZoneId] = useState<string>('pipe-rack');
  const [newDesc, setNewDesc] = useState('');
  const [newLoc, setNewLoc] = useState('');
  const [newDept, setNewDept] = useState('Drilling Crew');
  const [newHazard, setNewHazard] = useState('');
  const [newControl, setNewControl] = useState('');

  const filtered = useMemo(
    () =>
      typeFilter === 'all'
        ? permits
        : permits.filter((p) => p.permitType === typeFilter),
    [permits, typeFilter]
  );

  const active = permits.find((p) => p.id === selectedId) ?? filtered[0] ?? permits[0];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim() || !newLoc.trim()) return;
    const id = `PTW-USR-${String(permits.length + 1).padStart(2, '0')}`;
    const created: HsePermitRecord = {
      id,
      permitType: newType,
      workDescription: newDesc.trim(),
      workLocation: newLoc.trim(),
      linkedZoneId: newZoneId,
      responsibleDepartment: newDept.trim() || 'Drilling Crew',
      hazards: newHazard.trim() ? [newHazard.trim()] : ['Hazard review required before issue'],
      initialRiskLevel: 'Medium',
      requiredControls: newControl.trim()
        ? [newControl.trim()]
        : ['Apply relevant BHDC-36 QHSE management procedure'],
      authorizationStatus: 'Draft',
      validityStart: 'Pending Issue',
      validityEnd: 'Shift End (Max 12 h)',
      closureVerification: 'Awaiting user closeout verification',
      provenance: 'User-Entered',
    };
    onAddPermit(created);
    setSelectedId(id);
    setNewDesc('');
    setNewLoc('');
    setNewHazard('');
    setNewControl('');
    setShowNewForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-300" />
            <span>Permit to Work (PTW) Management</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Covers all 7 BUCS-151H permit categories · Simulation statuses never constitute operational sign-off.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewForm((v) => !v)}
          className="px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{showNewForm ? 'Cancel New Permit' : 'New Permit (User)'}</span>
        </button>
      </div>

      {showNewForm && (
        <form
          onSubmit={handleCreate}
          className="bg-slate-900 border border-cyan-500/40 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs"
        >
          <label className="space-y-1">
            <span className="text-slate-300 font-medium">Permit Type</span>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as PermitType)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
            >
              {PERMIT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-slate-300 font-medium">Work Location</span>
            <input
              value={newLoc}
              onChange={(e) => setNewLoc(e.target.value)}
              required
              placeholder="e.g., Rig Floor / Mud Pits"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-300 font-medium">Linked Site Zone (2D Map)</span>
            <select
              value={newZoneId}
              onChange={(e) => setNewZoneId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
            >
              {SELECTABLE_PRIMARY_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.tagId} — {z.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-slate-300 font-medium">Responsible Department</span>
            <input
              value={newDept}
              onChange={(e) => setNewDept(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
            />
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className="text-slate-300 font-medium">Work Description</span>
            <input
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              required
              placeholder="Describe the simulated task clearly..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-300 font-medium">Primary Hazard</span>
            <input
              value={newHazard}
              onChange={(e) => setNewHazard(e.target.value)}
              placeholder="e.g., Dropped object / gas exposure"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
            />
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className="text-slate-300 font-medium">Required Control</span>
            <input
              value={newControl}
              onChange={(e) => setNewControl(e.target.value)}
              placeholder="e.g., Gas test, fire watch, LOTO verified"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
            />
          </label>
          <div className="md:col-span-3 flex justify-end gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
            >
              Save Draft Permit
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setTypeFilter('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition whitespace-nowrap ${
            typeFilter === 'all'
              ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50'
              : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
          }`}
        >
          All Permits ({permits.length})
        </button>
        {PERMIT_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition whitespace-nowrap ${
              typeFilter === t
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/50'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-4 items-stretch">
        {/* Permit List */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl divide-y divide-slate-800/80 overflow-hidden">
          {filtered.map((p) => {
            const isSel = active?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`w-full p-3.5 text-left transition cursor-pointer flex items-start justify-between gap-3 ${
                  isSel ? 'bg-cyan-500/10' : 'hover:bg-slate-950/60'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white flex flex-wrap items-center gap-1.5">
                    <span>{p.permitType}</span>
                    <span className="font-mono-tech text-[10px] text-slate-400">{p.id}</span>
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5 truncate">{p.workDescription}</div>
                  <div className="text-[10px] text-slate-400 mt-1">
                    {p.workLocation} · {p.provenance}
                  </div>
                </div>
                <span className={`text-[10px] font-mono-tech px-2 py-1 rounded border shrink-0 whitespace-nowrap ${PERMIT_STATUS_STYLE[p.authorizationStatus]}`}>
                  {p.authorizationStatus}
                </span>
              </button>
            );
          })}
        </div>

        {/* Permit Detail Inspector */}
        {active && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3.5 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-slate-800">
              <div>
                <div className="text-[10.5px] font-mono-tech text-slate-400">
                  {active.id} · {active.provenance}
                </div>
                <h4 className="text-base font-bold text-white mt-0.5">{active.permitType}</h4>
              </div>
              <div className="flex items-center gap-2">
                {active.linkedZoneId && (
                  <button
                    type="button"
                    onClick={() => onJumpToZone(active.linkedZoneId!)}
                    className="px-2.5 py-1 rounded border border-cyan-500/40 bg-cyan-950/35 text-cyan-200 text-[10px] font-mono-tech flex items-center gap-1 cursor-pointer hover:bg-cyan-900/40 whitespace-nowrap"
                  >
                    <MapPin className="w-3 h-3" />
                    <span>{zoneTag(active.linkedZoneId)}</span>
                  </button>
                )}
                <span className={`text-[10.5px] font-mono-tech px-2.5 py-1 rounded border ${PERMIT_STATUS_STYLE[active.authorizationStatus]}`}>
                  {active.authorizationStatus}
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-slate-400 text-[11px]">Work Description</div>
              <div className="text-slate-100 leading-relaxed">{active.workDescription}</div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1 font-mono-tech text-[11px]">
              <div>
                <div className="font-sans text-slate-400 text-[10px]">Location</div>
                <div className="text-white font-sans font-medium mt-0.5">{active.workLocation}</div>
              </div>
              <div>
                <div className="font-sans text-slate-400 text-[10px]">Department</div>
                <div className="text-white font-sans font-medium mt-0.5">{active.responsibleDepartment}</div>
              </div>
              <div>
                <div className="font-sans text-slate-400 text-[10px]">Initial Risk</div>
                <div className={`font-bold mt-0.5 ${RISK_TEXT_STYLE[active.initialRiskLevel]}`}>
                  {active.initialRiskLevel}
                </div>
              </div>
              <div>
                <div className="font-sans text-slate-400 text-[10px]">Validity Period</div>
                <div className="text-slate-200 font-sans mt-0.5">
                  {active.validityStart} → {active.validityEnd}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
              <div>
                <div className="font-semibold text-amber-300 mb-1">Identified Hazards</div>
                <ul className="space-y-1 text-slate-300 text-[11px]">
                  {active.hazards.map((h) => (
                    <li key={h}>· {h}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-semibold text-emerald-300 mb-1">Required Controls</div>
                <ul className="space-y-1 text-slate-300 text-[11px]">
                  {active.requiredControls.map((c) => (
                    <li key={c}>· {c}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="text-[11px] text-slate-400">
                Closure &amp; Verification: <span className="text-slate-200">{active.closureVerification}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(['Draft', 'Pending Review', 'Simulated Active', 'Suspended', 'Closed'] as PermitStatus[]).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdateStatus(active.id, st)}
                      className={`px-2.5 py-1.5 rounded-lg border text-[10.5px] font-semibold cursor-pointer transition whitespace-nowrap ${
                        active.authorizationStatus === st
                          ? PERMIT_STATUS_STYLE[st]
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Reference QHSE Procedures */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="text-xs font-bold text-white mb-2">
          Source BHDC-36 QHSE Management Procedures (BUCS-151H)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 text-[11px] text-slate-300">
          {SOURCE_QHSE_PROCEDURES.map((proc) => (
            <div key={proc}>· {proc}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. RISK REGISTER & ALARP WORKFLOW VIEW
   ============================================================================ */
interface RiskRegisterAlarpViewProps {
  risks: HseRiskRecord[];
  onAddRisk: (risk: HseRiskRecord) => void;
  onUpdateRiskStatus: (id: string, status: HseRiskRecord['status']) => void;
  onJumpToZone: (zoneId: string) => void;
}

export function RiskRegisterAlarpView({
  risks,
  onAddRisk,
  onUpdateRiskStatus,
  onJumpToZone,
}: RiskRegisterAlarpViewProps) {
  const [selectedCell, setSelectedCell] = useState<{ likelihood: number; severity: number } | null>(null);
  const [useResidual, setUseResidual] = useState(false);
  const [showAdd, setShowAdd] = useState(false);

  const [hazard, setHazard] = useState('');
  const [consequences, setConsequences] = useState('');
  const [controls, setControls] = useState('');
  const [zoneId, setZoneId] = useState<string>('rig-center');
  const [lik, setLik] = useState<1 | 2 | 3 | 4 | 5>(3);
  const [sev, setSev] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [resLik, setResLik] = useState<1 | 2 | 3 | 4 | 5>(2);
  const [resSev, setResSev] = useState<1 | 2 | 3 | 4 | 5>(3);

  const visibleRisks = useMemo(() => {
    if (!selectedCell) return risks;
    return risks.filter((r) => {
      const l = useResidual ? r.residualLikelihood : r.likelihood;
      const s = useResidual ? r.residualSeverity : r.severity;
      return l === selectedCell.likelihood && s === selectedCell.severity;
    });
  }, [risks, selectedCell, useResidual]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hazard.trim()) return;
    onAddRisk({
      id: `RSK-U${risks.length + 1}`,
      hazard: hazard.trim(),
      category: 'User-Entered Assessment',
      linkedZoneId: zoneId,
      consequences: consequences.trim() || 'Pending consequence review',
      likelihood: lik,
      severity: sev,
      residualLikelihood: resLik,
      residualSeverity: resSev,
      existingControls: controls.trim() ? [controls.trim()] : ['Apply standard site controls'],
      additionalControls: ['Verify effectiveness during pre-job toolbox talk'],
      responsibleRole: 'Site HSE Officer (Template)',
      status: 'Open',
      alarpStatus: assessAlarp(resLik, resSev),
      provenance: 'User-Entered',
    });
    setHazard('');
    setConsequences('');
    setControls('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-4 items-stretch">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">5×5 Risk Matrix</h3>
            <div className="flex gap-1 text-[10px]">
              <button
                type="button"
                onClick={() => setUseResidual(false)}
                className={`px-2 py-1 rounded cursor-pointer ${!useResidual ? 'bg-cyan-500/20 text-cyan-200' : 'text-slate-400 hover:text-white'}`}
              >
                Initial
              </button>
              <button
                type="button"
                onClick={() => setUseResidual(true)}
                className={`px-2 py-1 rounded cursor-pointer ${useResidual ? 'bg-emerald-500/20 text-emerald-200' : 'text-slate-400 hover:text-white'}`}
              >
                Residual
              </button>
            </div>
          </div>
          <RiskMatrixPanel
            risks={risks}
            selectedCell={selectedCell}
            onSelectCell={setSelectedCell}
            useResidual={useResidual}
          />
          <p className="text-[10.5px] text-slate-400 leading-relaxed">
            Section 16 requires hazards to be assessed and controls applied so risks remain <strong className="text-white">As Low As Reasonably Practicable (ALARP)</strong>.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-amber-300" />
                <span>ALARP Assessment Workflow</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Step 1: Identify hazard · Step 2: Score initial L×S · Step 3: Apply controls · Step 4: Verify residual ALARP state.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className="px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{showAdd ? 'Close Form' : 'Add Risk Assessment'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-800">
            <div>
              <div className="text-slate-400 text-[10.5px]">Open / Under Review</div>
              <div className="text-2xl font-bold font-mono-tech text-amber-300 mt-0.5">
                {risks.filter((r) => r.status === 'Open' || r.status === 'Under Review').length}
              </div>
            </div>
            <div>
              <div className="text-slate-400 text-[10.5px]">High / Critical (Initial)</div>
              <div className="text-2xl font-bold font-mono-tech text-rose-400 mt-0.5">
                {risks.filter((r) => r.likelihood * r.severity >= 10).length}
              </div>
            </div>
            <div>
              <div className="text-slate-400 text-[10.5px]">Mitigated / Closed</div>
              <div className="text-2xl font-bold font-mono-tech text-emerald-400 mt-0.5">
                {risks.filter((r) => r.status === 'Mitigated' || r.status === 'Closed').length}
              </div>
            </div>
          </div>

          {showAdd && (
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-800 text-xs">
              <input
                value={hazard}
                onChange={(e) => setHazard(e.target.value)}
                required
                placeholder="Hazard description..."
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
              />
              <input
                value={consequences}
                onChange={(e) => setConsequences(e.target.value)}
                placeholder="Potential consequences..."
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
              />
              <input
                value={controls}
                onChange={(e) => setControls(e.target.value)}
                placeholder="Existing controls..."
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
              />
              <select
                value={zoneId}
                onChange={(e) => setZoneId(e.target.value)}
                className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
                aria-label="Linked site zone for risk"
              >
                {SELECTABLE_PRIMARY_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.tagId} — {z.name}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-2 text-[11px] font-mono-tech">
                <span className="text-slate-400 font-sans">Initial L/S:</span>
                <select value={lik} onChange={(e) => setLik(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)} className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white">
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>L{n}</option>)}
                </select>
                <select value={sev} onChange={(e) => setSev(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)} className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white">
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>S{n}</option>)}
                </select>
                <span className="text-slate-400 font-sans ml-2">Residual:</span>
                <select value={resLik} onChange={(e) => setResLik(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)} className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white">
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>L{n}</option>)}
                </select>
                <select value={resSev} onChange={(e) => setResSev(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)} className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white">
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>S{n}</option>)}
                </select>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-mono-tech text-cyan-300">
                  ALARP: {assessAlarp(resLik, resSev)}
                </span>
                <button type="submit" className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer">
                  Add Entry
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Full Risk Register Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 py-2.5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between text-xs">
          <span className="font-bold text-white">
            HSE Risk Register ({visibleRisks.length}/{risks.length})
          </span>
          <span className="text-slate-400 font-mono-tech text-[10px]">
            Tabular Initial → Residual Scores
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono-tech text-[10px]">
                <th className="py-2.5 px-3">ID</th>
                <th className="py-2.5 px-3">Hazard &amp; Consequences</th>
                <th className="py-2.5 px-3">Initial</th>
                <th className="py-2.5 px-3">Residual</th>
                <th className="py-2.5 px-3">Controls</th>
                <th className="py-2.5 px-3">Responsible</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {visibleRisks.map((r) => {
                const initLvl = classifyRiskScore(r.likelihood, r.severity);
                const resLvl = classifyRiskScore(r.residualLikelihood, r.residualSeverity);
                return (
                  <tr key={r.id} className="hover:bg-slate-950/60">
                    <td className="py-2.5 px-3 font-mono-tech text-slate-400 whitespace-nowrap">{r.id}</td>
                    <td className="py-2.5 px-3 min-w-[230px]">
                      <div className="font-semibold text-white">{r.hazard}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span>{r.consequences} · {r.provenance}</span>
                        {r.linkedZoneId && (
                          <button
                            type="button"
                            onClick={() => onJumpToZone(r.linkedZoneId!)}
                            className="text-cyan-300 hover:underline font-mono-tech cursor-pointer"
                          >
                            [{zoneTag(r.linkedZoneId)}]
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono-tech whitespace-nowrap">
                      <span className={RISK_TEXT_STYLE[initLvl]}>
                        {r.likelihood}×{r.severity}={r.likelihood * r.severity} ({initLvl})
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono-tech whitespace-nowrap">
                      <span className={RISK_TEXT_STYLE[resLvl]}>
                        {r.residualLikelihood}×{r.residualSeverity}={r.residualLikelihood * r.residualSeverity} ({resLvl})
                      </span>
                    </td>
                    <td className="py-2.5 px-3 min-w-[220px] text-[10.5px] text-slate-300">
                      <div>Existing: {r.existingControls[0]}</div>
                      <div className="text-slate-400">Next: {r.additionalControls[0]}</div>
                    </td>
                    <td className="py-2.5 px-3 text-slate-300 whitespace-nowrap">{r.responsibleRole}</td>
                    <td className="py-2.5 px-3">
                      <select
                        value={r.status}
                        onChange={(e) => onUpdateRiskStatus(r.id, e.target.value as HseRiskRecord['status'])}
                        className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[10.5px] text-white cursor-pointer"
                        aria-label={`Update status for risk ${r.id}`}
                      >
                        <option value="Open">Open</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Mitigated">Mitigated</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. H2S MONITORING & AWARENESS VIEW (NO FAKE FIELD READINGS)
   ============================================================================ */
interface H2sMonitoringViewProps {
  windDirection: WindDirection;
  onChangeWind: (d: WindDirection) => void;
  alarmHistory: H2sAlarmEvent[];
  h2sDrillActive: boolean;
  onToggleDrill: () => void;
  onJumpToSitePlan: () => void;
  onJumpToZone: (zoneId: string) => void;
}

export function H2sMonitoringView({
  windDirection,
  onChangeWind,
  alarmHistory,
  h2sDrillActive,
  onToggleDrill,
  onJumpToSitePlan,
  onJumpToZone,
}: H2sMonitoringViewProps) {
  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-300" />
            <span>H₂S Awareness &amp; Monitoring Stations</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            No live H₂S sensor telemetry is connected. Actual field concentration readings are never fabricated here.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs">
            <Wind className="w-3.5 h-3.5 text-sky-300" />
            <span className="text-slate-400">Wind From:</span>
            <select
              value={windDirection}
              onChange={(e) => onChangeWind(e.target.value as WindDirection)}
              className="bg-transparent text-white font-mono-tech font-bold outline-none cursor-pointer"
            >
              {(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as WindDirection[]).map((d) => (
                <option key={d} value={d} className="bg-slate-950 text-white">
                  {d}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={onToggleDrill}
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition whitespace-nowrap ${
              h2sDrillActive
                ? 'bg-rose-600/30 border-rose-400 text-rose-200'
                : 'bg-amber-500/20 border-amber-500/50 text-amber-200 hover:bg-amber-500/30'
            }`}
          >
            {h2sDrillActive ? 'End Educational H₂S Drill' : 'Run Educational Drill'}
          </button>
          <button
            type="button"
            onClick={onJumpToSitePlan}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 cursor-pointer whitespace-nowrap"
          >
            Open 2D Site Plan
          </button>
        </div>
      </div>

      {/* Monitoring Stations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {H2S_STATIONS.map((st) => (
          <div
            key={st.id}
            className={`bg-slate-900 border rounded-xl p-3.5 space-y-2 ${
              h2sDrillActive ? 'border-rose-500/60' : 'border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-mono-tech">
              <span className="text-cyan-300 font-bold">{st.id}</span>
              <span className={h2sDrillActive ? 'text-rose-400 font-bold' : 'text-amber-300'}>
                {h2sDrillActive ? 'DRILL ACTIVE' : 'NO LIVE DATA'}
              </span>
            </div>
            <div className="text-xs font-bold text-white">{st.location}</div>
            <div className="text-xl font-extrabold font-mono-tech text-slate-300">
              {h2sDrillActive ? 'DRILL' : '— ppm'}
            </div>
            <div className="text-[10.5px] text-slate-400 leading-snug">
              {st.referenceBasis}
            </div>
            <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500 font-mono-tech pt-1 border-t border-slate-800/70">
              <span className="truncate">{zoneTag(st.linkedZoneId)}</span>
              <button
                type="button"
                onClick={() => onJumpToZone(st.linkedZoneId)}
                className="text-cyan-300 hover:underline cursor-pointer whitespace-nowrap"
              >
                Locate →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Source Gas Hazard Composition Table */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="text-xs font-bold text-white">
            BUCS-151H Source Gas Hazards &amp; H₂S Fluid Rules
          </div>
          <div className="divide-y divide-slate-800/80 text-xs">
            {SOURCE_GAS_AWARENESS.map((g) => (
              <div key={`${g.horizon}-${g.component}`} className="py-2.5 space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white">{g.horizon} — {g.component}</span>
                  <span className="font-mono-tech text-amber-300 font-bold shrink-0">{g.sourceRange}</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">{g.significance}</p>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-800 grid grid-cols-3 gap-2 text-center font-mono-tech text-[11px]">
            <div className="bg-slate-950 rounded-lg p-2">
              <div className="text-slate-400 font-sans text-[9.5px]">Standard</div>
              <div className="text-white font-bold">{MODULE16_META.h2sStandardRef}</div>
            </div>
            <div className="bg-slate-950 rounded-lg p-2">
              <div className="text-slate-400 font-sans text-[9.5px]">Min Mud pH</div>
              <div className="text-emerald-300 font-bold">≥ {MODULE16_META.mudPhMinInH2s}</div>
            </div>
            <div className="bg-slate-950 rounded-lg p-2">
              <div className="text-slate-400 font-sans text-[9.5px]">Max Fluid H₂S</div>
              <div className="text-amber-300 font-bold">≤ {MODULE16_META.maxFluidH2sMgM3} mg/m³</div>
            </div>
          </div>
        </div>

        {/* Alarm / Drill Event Log */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="text-xs font-bold text-white">Monitoring &amp; Alarm History Log</div>
          <div className="divide-y divide-slate-800/80 text-xs">
            {alarmHistory.map((evt) => (
              <div key={evt.id} className="py-2.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-white">{evt.triggerType} · {evt.stationLocation}</span>
                  <span className="text-[10px] font-mono-tech text-slate-400">{evt.provenance}</span>
                </div>
                <div className="text-[11px] font-mono-tech text-amber-300">{evt.recordedValueText}</div>
                <div className="text-[11px] text-slate-400">{evt.actionTaken}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. PPE COMPLIANCE VIEW (7 REQUIRED CATEGORIES)
   ============================================================================ */
interface PpeComplianceViewProps {
  items: PpeRequirementItem[];
  onRecordCheck: (id: string, compliant: boolean) => void;
}

export function PpeComplianceView({ items, onRecordCheck }: PpeComplianceViewProps) {
  const totalCompliant = items.reduce((s, i) => s + i.compliantCount, 0);
  const totalInspected = items.reduce((s, i) => s + i.inspectedCount, 0);
  const pct = totalInspected > 0 ? Math.round((totalCompliant / totalInspected) * 100) : 0;
  const r = 42;
  const c = 2 * Math.PI * r;

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center gap-6">
        <svg width="112" height="112" viewBox="0 0 112 112" aria-label={`PPE compliance rate ${pct} percent`}>
          <circle cx="56" cy="56" r={r} fill="none" stroke="#1e293b" strokeWidth="10" />
          <circle
            cx="56"
            cy="56"
            r={r}
            fill="none"
            stroke={pct >= 90 ? '#22c55e' : pct >= 75 ? '#f59e0b' : '#ef4444'}
            strokeWidth="10"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct / 100)}
            strokeLinecap="round"
            transform="rotate(-90 56 56)"
            style={{ transition: 'stroke-dashoffset 200ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
          <text x="56" y="54" textAnchor="middle" fill="#fff" fontSize="20" fontFamily="monospace" fontWeight="700">
            {pct}%
          </text>
          <text x="56" y="69" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
            DEMO SAMPLE
          </text>
        </svg>

        <div className="space-y-1.5 flex-1 min-w-[220px]">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <HardHat className="w-4 h-4 text-amber-300" />
            <span>Personal Protective Equipment (PPE) Tracker</span>
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Section 16 mandates PPE to be worn at all times by all personnel on location. Current counts reflect demonstration &amp; user-entered inspection logs ({totalCompliant}/{totalInspected} compliant).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((item) => {
          const itemPct = item.inspectedCount > 0 ? Math.round((item.compliantCount / item.inspectedCount) * 100) : 0;
          return (
            <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs font-bold text-white">{item.name}</h4>
                  <span className="font-mono-tech text-xs font-bold text-emerald-400 shrink-0">{itemPct}%</span>
                </div>
                <p className="text-[11px] text-slate-400">{item.standardRole}</p>
                <div className="text-[10.5px] text-slate-300">Zones: {item.zonesRequired}</div>
              </div>

              <div className="space-y-2">
                <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ${itemPct >= 90 ? 'bg-emerald-500' : itemPct >= 75 ? 'bg-amber-400' : 'bg-rose-500'}`}
                    style={{ width: `${itemPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] font-mono-tech text-slate-400">
                  <span>{item.compliantCount}/{item.inspectedCount} Compliant</span>
                  <span>{item.provenance}</span>
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onRecordCheck(item.id, true)}
                    className="flex-1 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/40 text-emerald-200 text-[10.5px] font-semibold cursor-pointer"
                  >
                    + Log Compliant
                  </button>
                  <button
                    type="button"
                    onClick={() => onRecordCheck(item.id, false)}
                    className="flex-1 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/40 text-rose-200 text-[10.5px] font-semibold cursor-pointer"
                  >
                    + Log Gap
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
   5. ENVIRONMENTAL MONITORING VIEW
   ============================================================================ */
interface EnvironmentalViewProps {
  records: EnvironmentalRecord[];
  onLogObservation: (domain: EnvironmentalDomain, note: string) => void;
  onJumpToZone: (zoneId: string) => void;
}

export function EnvironmentalView({ records, onLogObservation, onJumpToZone }: EnvironmentalViewProps) {
  const [domain, setDomain] = useState<EnvironmentalDomain>('Oil Spill Prevention');
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    onLogObservation(domain, note.trim());
    setNote('');
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Leaf className="w-4 h-4 text-emerald-400" />
              <span>Environmental Protection &amp; Pollution Control</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Zero Pollution objective · Pending site readings are shown explicitly rather than replaced with fabricated measurements.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)_auto] gap-2 text-xs pt-2 border-t border-slate-800">
          <select
            value={domain}
            onChange={(e) => setDomain(e.target.value as EnvironmentalDomain)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
          >
            {records.map((r) => (
              <option key={r.domain} value={r.domain}>
                {r.domain}
              </option>
            ))}
          </select>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            required
            placeholder="Log environmental observation or spill-kit inspection note..."
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer whitespace-nowrap"
          >
            Log Observation
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {records.map((rec) => (
          <div key={rec.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="font-bold text-white">{rec.domain}</div>
              <span
                className={`font-mono-tech text-[10px] shrink-0 ${
                  rec.status === 'Observation Open'
                    ? 'text-amber-300'
                    : rec.status === 'Pending Site Data'
                      ? 'text-slate-400'
                      : 'text-emerald-400'
                }`}
              >
                {rec.status}
              </span>
            </div>
            <div className="text-[11px] font-mono-tech text-cyan-300">{rec.metricText}</div>
            <p className="text-[11px] text-slate-300 leading-relaxed">{rec.sourceRequirement}</p>
            <div className="pt-2 border-t border-slate-800/80 text-[10.5px] text-slate-400 space-y-1">
              <div>Next: {rec.nextAction}</div>
              <div className="flex items-center justify-between gap-2 font-mono-tech">
                <span className="truncate">{rec.lastInspection} · {rec.provenance}</span>
                {rec.linkedZoneId && (
                  <button
                    type="button"
                    onClick={() => onJumpToZone(rec.linkedZoneId!)}
                    className="text-cyan-300 hover:underline cursor-pointer whitespace-nowrap"
                  >
                    {zoneTag(rec.linkedZoneId)} →
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   6. EMERGENCY PREPAREDNESS VIEW (ANONYMIZED CONTACTS)
   ============================================================================ */
interface EmergencyPreparednessViewProps {
  windDirection: WindDirection;
  onActivateDrillScene: (scenario: EmergencyScenario) => void;
}

export function EmergencyPreparednessView({
  windDirection,
  onActivateDrillScene,
}: EmergencyPreparednessViewProps) {
  const [selectedId, setSelectedId] = useState(EMERGENCY_SCENARIOS[0].id);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const scenario = EMERGENCY_SCENARIOS.find((s) => s.id === selectedId) ?? EMERGENCY_SCENARIOS[0];

  const toggleStep = (key: string) =>
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-4 items-stretch">
        <div className="bg-slate-900 border border-slate-800 rounded-xl divide-y divide-slate-800/80 overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-950/80 text-xs font-bold text-white flex items-center gap-2">
            <Siren className="w-4 h-4 text-rose-400" />
            <span>Educational Emergency Scenarios</span>
          </div>
          {EMERGENCY_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => setSelectedId(sc.id)}
              className={`w-full p-3.5 text-left transition cursor-pointer ${
                selectedId === sc.id ? 'bg-rose-500/10' : 'hover:bg-slate-950/60'
              }`}
            >
              <div className="text-xs font-bold text-white">{sc.title}</div>
              <div className="text-[10px] font-mono-tech text-slate-400 mt-0.5">
                <span className={RISK_TEXT_STYLE[sc.severity]}>{sc.severity}</span> · {zoneTag(sc.linkedZoneId)} · {sc.sourceBasis}
              </div>
            </button>
          ))}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
          <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-slate-800">
            <div>
              <h4 className="text-base font-bold text-white">{scenario.title}</h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Trigger: {scenario.trigger} · Wind From {windDirection} · Zone {zoneTag(scenario.linkedZoneId)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onActivateDrillScene(scenario)}
              className="px-3 py-1.5 rounded-lg bg-rose-600/25 hover:bg-rose-600/40 border border-rose-500/50 text-rose-200 text-[11px] font-semibold cursor-pointer whitespace-nowrap flex items-center gap-1.5"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Preview on 2D Site Plan</span>
            </button>
          </div>

          <div className="space-y-2">
            {scenario.steps.map((step, i) => {
              const key = `${scenario.id}-${i}`;
              const done = Boolean(checkedSteps[key]);
              return (
                <label
                  key={key}
                  className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition ${
                    done
                      ? 'bg-emerald-950/25 border-emerald-500/40 text-emerald-100'
                      : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleStep(key)}
                    className="accent-emerald-400 mt-0.5"
                  />
                  <span className="leading-relaxed">
                    <span className="font-mono-tech text-slate-400 mr-1.5">{i + 1}.</span>
                    {step}
                  </span>
                </label>
              );
            })}
          </div>

          <div className="text-[10.5px] text-slate-400 pt-1">
            Muster Guidance: {scenario.targetMuster} — always confirm upwind assembly using the derrick wind indicator.
          </div>
        </div>
      </div>

      {/* Anonymized Emergency Contacts Directory */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-4 py-2.5 bg-slate-950/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-white">Emergency Role Directory (Anonymized for Public Demo)</span>
          <span className="text-[10.5px] text-amber-300">Personal names &amp; phone numbers redacted</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[11px]">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono-tech text-[10px]">
                <th className="py-2 px-3">Role Title</th>
                <th className="py-2 px-3">Organization</th>
                <th className="py-2 px-3">Responsibility</th>
                <th className="py-2 px-3">Contact Visibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {EMERGENCY_ROLE_CONTACTS.map((c) => (
                <tr key={c.id}>
                  <td className="py-2.5 px-3 font-semibold text-white">{c.roleTitle}</td>
                  <td className="py-2.5 px-3 text-slate-300">{c.organization}</td>
                  <td className="py-2.5 px-3 text-slate-300">{c.responsibility}</td>
                  <td className="py-2.5 px-3 font-mono-tech text-[10px] text-amber-300">{c.contactVisibility}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   7. TRAINING, DRILLS, INSPECTIONS & CORRECTIVE ACTIONS VIEW
   ============================================================================ */
interface TrainingInspectionsViewProps {
  records: TrainingAndInspectionRecord[];
  workflowLog: HseWorkflowEvent[];
  onToggleComplete: (id: string) => void;
  onAddRecord: (rec: TrainingAndInspectionRecord) => void;
  onJumpToZone: (zoneId: string) => void;
}

export function TrainingInspectionsView({
  records,
  workflowLog,
  onToggleComplete,
  onAddRecord,
  onJumpToZone,
}: TrainingInspectionsViewProps) {
  const [type, setType] = useState<TrainingAndInspectionRecord['recordType']>('Toolbox Talk');
  const [zoneId, setZoneId] = useState<string>('rig-center');
  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState('Site HSE Officer');
  const [detail, setDetail] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddRecord({
      id: `TRN-U${records.length + 1}`,
      recordType: type,
      title: title.trim(),
      dateLabel: new Date().toISOString().slice(0, 10),
      ownerRole: owner.trim() || 'Drilling Crew',
      linkedZoneId: zoneId,
      linkedSource: 'Manual Entry',
      status: 'Open',
      detail: detail.trim() || 'User-entered HSE record for educational tracking.',
      provenance: 'User-Entered',
    });
    setTitle('');
    setDetail('');
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-cyan-300" />
          <span>Training, Drills, Daily Inspections &amp; Corrective Actions</span>
        </h3>
        <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-5 gap-2 text-xs">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as TrainingAndInspectionRecord['recordType'])}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
          >
            <option value="Toolbox Talk">Toolbox Talk</option>
            <option value="Safety Induction">Safety Induction</option>
            <option value="Training">Training</option>
            <option value="Emergency Drill">Emergency Drill</option>
            <option value="Daily Inspection">Daily Inspection</option>
            <option value="Corrective Action">Corrective Action</option>
          </select>
          <select
            value={zoneId}
            onChange={(e) => setZoneId(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
            aria-label="Linked site zone for training or action"
          >
            {SELECTABLE_PRIMARY_ZONES.map((z) => (
              <option key={z.id} value={z.id}>
                {z.tagId} — {z.name}
              </option>
            ))}
          </select>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Record title..."
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
          />
          <input
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            placeholder="Notes / action details..."
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
          />
          <div className="flex gap-2">
            <input
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              placeholder="Role"
              className="flex-1 min-w-0 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-white"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold cursor-pointer whitespace-nowrap"
            >
              Add
            </button>
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,0.85fr)] gap-4 items-start">
        <div className="bg-slate-900 border border-slate-800 rounded-xl divide-y divide-slate-800/80 overflow-hidden">
          {records.map((rec) => {
            const isDone = rec.status === 'Completed (Demo)';
            return (
              <div key={rec.id} className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-white">{rec.title}</span>
                    <span className="text-[10px] font-mono-tech text-slate-400">
                      {rec.recordType} · {rec.dateLabel} · {rec.provenance}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{rec.detail}</p>
                  <div className="text-[10px] text-slate-500 flex flex-wrap items-center gap-2">
                    <span>Responsible: {rec.ownerRole}</span>
                    {rec.linkedSource && <span className="text-amber-300/90">· Source: {rec.linkedSource}</span>}
                    {rec.linkedZoneId && (
                      <button
                        type="button"
                        onClick={() => onJumpToZone(rec.linkedZoneId!)}
                        className="text-cyan-300 hover:underline font-mono-tech cursor-pointer"
                      >
                        [{zoneTag(rec.linkedZoneId)}]
                      </button>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleComplete(rec.id)}
                  className={`px-3 py-1.5 rounded-lg border text-[10.5px] font-semibold cursor-pointer transition flex items-center gap-1.5 whitespace-nowrap ${
                    isDone
                      ? 'bg-emerald-950/35 border-emerald-500/40 text-emerald-300'
                      : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
                  }`}
                >
                  {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5 text-amber-300" />}
                  <span>{rec.status}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Cross-Module Activity Feed */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5 text-xs">
          <div className="font-bold text-white flex items-center justify-between gap-2">
            <span>Cross-Module Workflow Log</span>
            <span className="text-[10px] font-mono-tech text-slate-400">{workflowLog.length} events</span>
          </div>
          <p className="text-[10.5px] text-slate-400">
            Completing a linked Corrective Action automatically resolves its equipment defect on the 2D Site Plan.
          </p>
          <div className="divide-y divide-slate-800/70 max-h-[380px] overflow-y-auto">
            {workflowLog.length === 0 && (
              <div className="py-6 text-center text-[11px] text-slate-500">
                No workflow updates logged yet. Inspect a site unit, log a defect/gap, or update a permit status.
              </div>
            )}
            {workflowLog.map((evt) => (
              <div key={evt.id} className="py-2 space-y-0.5">
                <div className="flex items-center justify-between gap-2 text-[10px] font-mono-tech">
                  <span className="text-cyan-300 font-bold">{evt.sourceModule}</span>
                  <span className="text-slate-500">{evt.timestamp}</span>
                </div>
                <div className="text-[11px] text-slate-200 leading-snug">{evt.summary}</div>
                <div className="text-[9.5px] text-slate-500 font-mono-tech">
                  Updated: {evt.affectedModules.join(' · ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
