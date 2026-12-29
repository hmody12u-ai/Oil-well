import React, { useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Database,
  Plus,
  Trash2,
  Wrench,
} from 'lucide-react';
import { ATT5_CHECKLIST_ITEMS } from '../../data/bucs151hAttachment5Data';
import type {
  Att5CalibrationRecord,
  Att5ToolInventoryItem,
  Att5ToolStatus,
  Att5UnitSubsystemStatus,
} from '../../types/attachment5';

interface WirelinePrepPanelProps {
  unitStatus: Att5UnitSubsystemStatus;
  onUpdateUnitStatus: (patch: Partial<Att5UnitSubsystemStatus>) => void;
  tools: Att5ToolInventoryItem[];
  onUpdateTool: (id: string, patch: Partial<Att5ToolInventoryItem>) => void;
  checkedIds: string[];
  onToggleCheck: (id: string) => void;
}

export const WirelinePrepPanel: React.FC<WirelinePrepPanelProps> = ({
  unitStatus,
  onUpdateUnitStatus,
  tools,
  onUpdateTool,
  checkedIds,
  onToggleCheck,
}) => {
  const prepItems = ATT5_CHECKLIST_ITEMS.filter((c) => c.section === 'prep');
  const subsystems: Array<[keyof Att5UnitSubsystemStatus, string]> = [
    ['dcBatteryOn', 'DC Battery ON'],
    ['engineRunning', 'Logging Unit Engine'],
    ['ptoConnected', 'PTO Connected (Air Ready)'],
    ['hydraulicGenOn', 'Hydraulic Generator ON'],
    ['surfacePanelOn', 'Surface Panels (External First)'],
    ['acquisitionOsOn', 'Main Computer / Acq. OS'],
    ['slipRingConnected', 'Slip Ring Connected'],
    ['cableContinuityOk', 'Cable & Head Continuity OK'],
  ];

  const onlineCount = subsystems.filter(([k]) => Boolean(unitStatus[k])).length;

  return (
    <div className="space-y-4">
      {/* Logging Unit Power-Up & Cablehead Checks */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-cyan-400" />
              <span>Logging Unit &amp; Surface Panel Status (Att. V, pp. 168–169)</span>
            </h3>
            <span className="text-xs font-mono-tech text-cyan-300">
              {onlineCount} / {subsystems.length} ON
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {subsystems.map(([key, label]) => {
              const on = Boolean(unitStatus[key]);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onUpdateUnitStatus({ [key]: !on })}
                  className={`px-3 py-2 rounded-lg border text-left text-xs font-semibold flex items-center justify-between gap-2 cursor-pointer ${
                    on
                      ? 'bg-emerald-950/35 border-emerald-500/45 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <span className="truncate">{label}</span>
                  <span className="font-mono-tech text-[10px]">{on ? 'OK' : 'OFF'}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
            <label className="space-y-1">
              <span className="text-[10.5px] text-slate-400">Cablehead Insulation (MΩ — User Entry)</span>
              <input
                type="text"
                placeholder="Not entered"
                value={unitStatus.cableheadInsulationMohm}
                onChange={(e) => onUpdateUnitStatus({ cableheadInsulationMohm: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10.5px] text-slate-400">Pre-Job Inspection Notes</span>
              <input
                type="text"
                placeholder="Record surface check observations..."
                value={unitStatus.lastCheckNotes}
                onChange={(e) => onUpdateUnitStatus({ lastCheckNotes: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white"
              />
            </label>
          </div>
        </div>

        {/* 22-Step Summary Checklist */}
        <div className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-emerald-400" />
              <span>Pre-Job Verification Checklist (Steps 1–22)</span>
            </h3>
            <span className="text-[10.5px] font-mono-tech text-slate-400">SOURCE: pp. 168–169</span>
          </div>
          <div className="space-y-1.5">
            {prepItems.map((item) => {
              const done = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleCheck(item.id)}
                  className={`w-full text-left p-2.5 rounded-lg border flex items-start gap-2.5 cursor-pointer ${
                    done
                      ? 'bg-emerald-950/25 border-emerald-500/40 text-emerald-100'
                      : 'bg-slate-950/60 border-slate-800 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${done ? 'text-emerald-400' : 'text-slate-600'}`} />
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono-tech text-cyan-300">
                      {item.stepRef} · {item.sourcePageRef}
                    </div>
                    <div className="text-xs mt-0.5">{item.text}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Downhole Instrument String Inventory (Editable Asset Numbers & Abnormal Reports) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">Downhole Instrument String Inventory &amp; Asset Numbers</h3>
            <p className="text-[11px] text-slate-400">
              Linked to BUCS-151H Table 12-2 requirements. Enter real asset numbers and record abnormal responses for maintenance lab checking (Steps 16–18).
            </p>
          </div>
          <span className="text-[10px] font-mono-tech text-amber-300">USER-EDITABLE</span>
        </div>

        <table className="w-full min-w-[780px] text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-[10.5px] text-slate-400 text-left">
              <th className="py-2 pr-2">Tool</th>
              <th className="py-2 px-2">Asset #</th>
              <th className="py-2 px-2">Status</th>
              <th className="py-2 px-2">Source Run Ref (Table 12-2)</th>
              <th className="py-2 px-2">Abnormal Response Note</th>
              <th className="py-2 pl-2">Ready</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {tools.map((t) => (
              <tr key={t.id} className="align-middle">
                <td className="py-2 pr-2">
                  <div className="font-bold text-white">{t.abbreviation}</div>
                  <div className="text-[10.5px] text-slate-400">{t.name}</div>
                </td>
                <td className="py-2 px-2">
                  <input
                    type="text"
                    placeholder="Enter asset #"
                    value={t.assetNumber}
                    onChange={(e) => onUpdateTool(t.id, { assetNumber: e.target.value })}
                    className="w-28 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech"
                  />
                </td>
                <td className="py-2 px-2">
                  <select
                    value={t.status}
                    onChange={(e) => onUpdateTool(t.id, { status: e.target.value as Att5ToolStatus })}
                    className={`px-2 py-1 rounded bg-slate-950 border font-mono-tech text-[11px] ${
                      t.status === 'ABNORMAL'
                        ? 'border-rose-500 text-rose-300'
                        : t.status === 'CALIBRATION_DUE'
                          ? 'border-amber-500 text-amber-300'
                          : t.status === 'OFFLINE'
                            ? 'border-slate-700 text-slate-400'
                            : 'border-emerald-500/50 text-emerald-300'
                    }`}
                  >
                    <option value="OK">OK</option>
                    <option value="CALIBRATION_DUE">CAL DUE</option>
                    <option value="ABNORMAL">ABNORMAL</option>
                    <option value="OFFLINE">OFFLINE</option>
                  </select>
                </td>
                <td className="py-2 px-2 text-[10.5px] text-slate-300 max-w-[230px]">{t.sourceRunRef}</td>
                <td className="py-2 px-2">
                  <input
                    type="text"
                    placeholder="No abnormality recorded"
                    value={t.abnormalNote}
                    onChange={(e) => onUpdateTool(t.id, { abnormalNote: e.target.value })}
                    className="w-48 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-slate-200"
                  />
                </td>
                <td className="py-2 pl-2">
                  <input
                    type="checkbox"
                    checked={t.markedReady}
                    onChange={(e) => onUpdateTool(t.id, { markedReady: e.target.checked })}
                    className="accent-emerald-400 w-4 h-4 cursor-pointer"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface WirelineCalibrationPanelProps {
  tools: Att5ToolInventoryItem[];
  calibrations: Att5CalibrationRecord[];
  onAddCalibration: (rec: Att5CalibrationRecord) => void;
  onToggleBackup: (id: string) => void;
  onDeleteCalibration: (id: string) => void;
}

export const WirelineCalibrationPanel: React.FC<WirelineCalibrationPanelProps> = ({
  tools,
  calibrations,
  onAddCalibration,
  onToggleBackup,
  onDeleteCalibration,
}) => {
  const [toolId, setToolId] = useState<string>(tools[0]?.id ?? 'tool-gr');
  const [calibrationRef, setCalibrationRef] = useState<string>('');
  const [calDate, setCalDate] = useState<string>('');
  const [validUntil, setValidUntil] = useState<string>('');
  const [parameterLabel, setParameterLabel] = useState<string>('Reference Response');
  const [unit, setUnit] = useState<string>('API');
  const [beforeValue, setBeforeValue] = useState<string>('');
  const [afterValue, setAfterValue] = useState<string>('');
  const [condition, setCondition] = useState<Att5CalibrationRecord['condition']>('PASS');
  const [notes, setNotes] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tool = tools.find((t) => t.id === toolId) ?? tools[0];
    const bVal = Number(beforeValue);
    const aVal = Number(afterValue);
    if (!Number.isFinite(bVal) || !Number.isFinite(aVal)) return;

    onAddCalibration({
      id: `cal-${Date.now()}`,
      toolId: tool.id,
      toolName: `${tool.abbreviation} — ${tool.name}`,
      assetNumber: tool.assetNumber || 'Not entered',
      calibrationRef: calibrationRef.trim() || 'User Entry',
      calDate: calDate || 'Not specified',
      validUntil: validUntil || 'Not specified',
      parameterLabel: parameterLabel.trim() || 'Raw reading',
      unit: unit.trim() || 'unit',
      beforeValue: bVal,
      afterValue: aVal,
      condition,
      backedUp: false,
      origin: 'USER',
      notes: notes.trim(),
    });
    setBeforeValue('');
    setAfterValue('');
    setNotes('');
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400" />
            <span>Downhole Tool Calibration &amp; Backup Records (Module 2 — Att. V, p. 170)</span>
          </h3>
          <span className="text-[10px] font-mono-tech text-amber-300">USER-ENTERED ONLY</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Zero fabricated calibration results are preloaded. Enter actual calibrator readings, validity dates, before/after comparison, and mark backup completion per Attachment V p. 170.
        </p>
      </div>

      {/* Add User Calibration Entry Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-3 text-xs"
      >
        <label className="space-y-1 col-span-2 md:col-span-2">
          <span className="text-[10.5px] text-slate-400">Select Instrument</span>
          <select
            value={toolId}
            onChange={(e) => setToolId(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white"
          >
            {tools.map((t) => (
              <option key={t.id} value={t.id}>
                {t.abbreviation} — {t.name}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">Calibration Ref #</span>
          <input type="text" placeholder="Cert / Cal ID" value={calibrationRef} onChange={(e) => setCalibrationRef(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">Cal Date</span>
          <input type="date" value={calDate} onChange={(e) => setCalDate(e.target.value)} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">Valid Until</span>
          <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">Parameter</span>
          <input type="text" value={parameterLabel} onChange={(e) => setParameterLabel(e.target.value)} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">Unit</span>
          <input type="text" value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">Before Reading *</span>
          <input type="number" step="any" required placeholder="e.g. 57.0" value={beforeValue} onChange={(e) => setBeforeValue(e.target.value)} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">After Reading *</span>
          <input type="number" step="any" required placeholder="e.g. 57.1" value={afterValue} onChange={(e) => setAfterValue(e.target.value)} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">Condition</span>
          <select value={condition} onChange={(e) => setCondition(e.target.value as Att5CalibrationRecord['condition'])} className="w-full px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech">
            <option value="PASS">PASS</option>
            <option value="RECHECK">RECHECK</option>
            <option value="FAIL">FAIL</option>
          </select>
        </label>
        <label className="space-y-1 col-span-2 md:col-span-3 xl:col-span-4">
          <span className="text-[10.5px] text-slate-400">Notes</span>
          <input type="text" placeholder="String check verification notes..." value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white" />
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Save Record</span>
          </button>
        </div>
      </form>

      {/* Calibration History Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-x-auto">
        {calibrations.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400">
            No calibration records entered yet. Add your verified before/after readings above.
          </div>
        ) : (
          <table className="w-full min-w-[760px] text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-[10.5px] text-slate-400 text-left">
                <th className="py-2 pr-2">Instrument / Asset</th>
                <th className="py-2 px-2">Ref / Validity</th>
                <th className="py-2 px-2">Before → After (Δ)</th>
                <th className="py-2 px-2">Status</th>
                <th className="py-2 px-2">Origin</th>
                <th className="py-2 px-2">Backed Up</th>
                <th className="py-2 pl-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {calibrations.map((c) => {
                const delta = c.afterValue - c.beforeValue;
                return (
                  <tr key={c.id}>
                    <td className="py-2 pr-2">
                      <div className="font-semibold text-white">{c.toolName}</div>
                      <div className="text-[10.5px] font-mono-tech text-slate-400">Asset: {c.assetNumber}</div>
                    </td>
                    <td className="py-2 px-2 font-mono-tech text-[11px] text-slate-300">
                      <div>{c.calibrationRef}</div>
                      <div className="text-slate-400">{c.calDate} → {c.validUntil}</div>
                    </td>
                    <td className="py-2 px-2 font-mono-tech text-[11px]">
                      <span className="text-white">{c.beforeValue}</span> → <span className="text-cyan-300">{c.afterValue}</span> {c.unit}{' '}
                      <span className="text-slate-400">(Δ {delta >= 0 ? `+${delta.toFixed(3)}` : delta.toFixed(3)})</span>
                    </td>
                    <td className={`py-2 px-2 font-mono-tech font-bold ${c.condition === 'PASS' ? 'text-emerald-300' : c.condition === 'FAIL' ? 'text-rose-300' : 'text-amber-300'}`}>
                      {c.condition}
                    </td>
                    <td className="py-2 px-2 font-mono-tech text-amber-300">{c.origin}</td>
                    <td className="py-2 px-2">
                      <input type="checkbox" checked={c.backedUp} onChange={() => onToggleBackup(c.id)} className="accent-emerald-400 cursor-pointer" />
                    </td>
                    <td className="py-2 pl-2">
                      <button
                        type="button"
                        onClick={() => onDeleteCalibration(c.id)}
                        className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-rose-300 cursor-pointer"
                        aria-label="Delete calibration record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
