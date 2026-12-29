import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { WC_BARRIER_ELEMENTS, WC_TRAINING_SCENARIOS } from '../../data/bucs151hModule17Data';
import type { WcBarrierDemoStatus, WcBarrierNoteRecord } from '../../types/module17';

/* ============================================================================
   1. INTERACTIVE WELL BARRIER MANAGEMENT (NO FAKE CERTIFICATES!)
   ============================================================================ */
interface WellBarrierManagerProps {
  notes: Record<string, WcBarrierNoteRecord>;
  onUpdateNote: (elementId: string, status: WcBarrierDemoStatus, note: string) => void;
}

export function WellBarrierManager({ notes, onUpdateNote }: WellBarrierManagerProps) {
  const [selectedId, setSelectedId] = useState<string>(WC_BARRIER_ELEMENTS[0].id);
  const [noteInput, setNoteInput] = useState('');

  const selected = useMemo(
    () => WC_BARRIER_ELEMENTS.find((b) => b.id === selectedId) ?? WC_BARRIER_ELEMENTS[0],
    [selectedId]
  );

  const primaryEls = WC_BARRIER_ELEMENTS.filter((b) => b.group === 'Primary Barrier');
  const secondaryEls = WC_BARRIER_ELEMENTS.filter((b) => b.group === 'Secondary Barrier');

  const activeRec = notes[selected.id];
  const currentStatus: WcBarrierDemoStatus = activeRec?.status ?? selected.defaultStatus;

  const statusColor = (st: WcBarrierDemoStatus) =>
    st === 'Intact (Demo)'
      ? 'text-emerald-400'
      : st === 'Degraded (Demo)'
        ? 'text-rose-400'
        : 'text-amber-300';

  const handleSaveNote = (status: WcBarrierDemoStatus) => {
    const clean = noteInput.trim() || `Educational status set to ${status} (not an operational certificate).`;
    onUpdateNote(selected.id, status, clean);
    setNoteInput('');
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Well Barrier Envelope Management</span>
          </h3>
          <p className="text-slate-400 mt-0.5 text-[11px]">
            All elements default to <strong className="text-amber-300">Pending Verification</strong>. No fictional verification certificates or operational approvals are generated.
          </p>
        </div>
        <span className="font-mono-tech text-[10.5px] text-slate-300">
          {Object.values(notes).filter((n) => n.status === 'Intact (Demo)').length}/{WC_BARRIER_ELEMENTS.length} Marked Demo Intact
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-4 items-start">
        {/* Interactive 2D Barrier Envelope SVG */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5">
          <svg
            viewBox="0 0 460 440"
            className="w-full h-auto block rounded-lg bg-[#0b111c] border border-slate-800"
            role="img"
            aria-label="Interactive Primary and Secondary Well Barrier Envelope schematic for BUCS-151H"
          >
            {/* Formation rock */}
            <rect x="0" y="130" width="460" height="310" fill="#261f18" />
            <line x1="0" y1="130" x2="460" y2="130" stroke="#94a3b8" strokeWidth="1.5" />
            <text x="16" y="122" fontSize="8" fill="#cbd5e1" fontFamily="monospace">GROUND / WELLHEAD LEVEL</text>

            {/* Secondary Barrier Envelope Dashed Outer Boundary (Red/Amber) */}
            <path
              d="M 122 24 L 338 24 L 338 148 L 318 148 L 318 398 L 142 398 L 142 148 L 122 148 Z"
              fill="rgba(244, 63, 94, 0.06)"
              stroke="#fb7185"
              strokeWidth="2.2"
              strokeDasharray="7 5"
              pointerEvents="none"
            />
            <text x="348" y="42" fontSize="7.6" fill="#fda4af" fontFamily="monospace" fontWeight="700">
              SECONDARY
            </text>
            <text x="348" y="54" fontSize="7.6" fill="#fda4af" fontFamily="monospace" fontWeight="700">
              ENVELOPE
            </text>

            {/* Primary Barrier Envelope Dashed Inner Boundary (Cyan/Emerald) */}
            <rect
              x="176"
              y="168"
              width="108"
              height="208"
              rx="6"
              fill="rgba(16, 185, 129, 0.08)"
              stroke="#34d399"
              strokeWidth="2"
              strokeDasharray="6 4"
              pointerEvents="none"
            />
            <text x="14" y="274" fontSize="7.6" fill="#6ee7b7" fontFamily="monospace" fontWeight="700">
              PRIMARY
            </text>
            <text x="14" y="286" fontSize="7.6" fill="#6ee7b7" fontFamily="monospace" fontWeight="700">
              ENVELOPE
            </text>

            {/* Clickable Barrier Elements */}
            {[
              { id: 'sb-annular-bop', x: 162, y: 34, w: 136, h: 28, label: 'ANNULAR BOP', color: '#dc2626' },
              { id: 'sb-ram-bop', x: 156, y: 68, w: 148, h: 32, label: 'RAM BOPs (SHEAR/PIPE)', color: '#b91c1c' },
              { id: 'sb-choke-kill', x: 306, y: 74, w: 112, h: 22, label: 'CHOKE / KILL VALVES', color: '#c2410c' },
              { id: 'sb-drillstring-ibop', x: 40, y: 74, w: 112, h: 22, label: 'IBOP / SAFETY VALVE', color: '#0369a1' },
              { id: 'sb-wellhead', x: 152, y: 108, w: 156, h: 32, label: 'WELLHEAD ASSEMBLY', color: '#0e7490' },
              { id: 'sb-casing-strings', x: 148, y: 152, w: 164, h: 22, label: 'CASING STRINGS', color: '#475569' },
              { id: 'pb-mud-column', x: 190, y: 192, w: 80, h: 124, label: 'MUD\nCOLUMN', color: '#0284c7' },
              { id: 'pb-bha-float', x: 194, y: 326, w: 72, h: 28, label: 'BHA FLOAT', color: '#0f766e' },
              { id: 'pb-cement-sheath', x: 146, y: 360, w: 168, h: 26, label: 'CEMENT SHEATH & SHOE', color: '#64748b' },
            ].map((node) => {
              const st = notes[node.id]?.status ?? 'Pending Verification';
              const isSel = selected.id === node.id;
              return (
                <g key={node.id} onClick={() => setSelectedId(node.id)} className="cursor-pointer">
                  <rect
                    x={node.x}
                    y={node.y}
                    width={node.w}
                    height={node.h}
                    rx="4"
                    fill={node.color}
                    stroke={
                      isSel
                        ? '#38bdf8'
                        : st === 'Degraded (Demo)'
                          ? '#f43f5e'
                          : st === 'Intact (Demo)'
                            ? '#4ade80'
                            : '#fde68a'
                    }
                    strokeWidth={isSel ? 2.8 : 1.3}
                  />
                  {node.label.includes('\n') ? (
                    node.label.split('\n').map((ln, idx) => (
                      <text key={idx} x={node.x + node.w / 2} y={node.y + node.h / 2 - 4 + idx * 12} fontSize="8" fill="#fff" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                        {ln}
                      </text>
                    ))
                  ) : (
                    <text x={node.x + node.w / 2} y={node.y + node.h / 2 + 3} fontSize="7.4" fill="#fff" fontFamily="monospace" textAnchor="middle" fontWeight="700">
                      {node.label}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Reservoir Pay Zone */}
            <rect x="64" y="404" width="332" height="24" rx="4" fill="#78350f" fillOpacity="0.65" stroke="#f59e0b" strokeWidth="1" />
            <text x="230" y="419" fontSize="8" fill="#fde68a" fontFamily="monospace" textAnchor="middle" fontWeight="700">
              SUBSURFACE RESERVOIR / PORE PRESSURE ZONE (MISHRIF)
            </text>
          </svg>
        </div>

        {/* Right Side: Element Directory & Inspector */}
        <div className="space-y-3.5">
          {/* Selected Element Inspector */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-[10px] font-mono-tech text-slate-400">
                  {selected.group} · {selected.sourceRef} · {selected.provenance}
                </div>
                <h4 className="text-base font-bold text-white mt-0.5">{selected.name}</h4>
              </div>
              <span className={`font-mono-tech text-[10.5px] font-bold ${statusColor(currentStatus)}`}>
                {currentStatus}
              </span>
            </div>

            <p className="text-slate-300 leading-relaxed text-[11.5px]">{selected.purpose}</p>
            <div className="text-[11px] text-rose-300/90">
              Failure Impact: {selected.failureImpact}
            </div>
            <div className="text-[11px] text-slate-400">
              Verification Basis: {selected.verificationBasis}
            </div>

            {activeRec && (
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-[10.5px] text-slate-300">
                Latest Local Note ({activeRec.updatedAt}): {activeRec.note}
              </div>
            )}

            <div className="pt-2 border-t border-slate-800 space-y-2">
              <input
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Optional educational inspection note (never an approval cert)..."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-[11px] text-white outline-none"
              />
              <div className="flex flex-wrap gap-1.5">
                {(['Intact (Demo)', 'Degraded (Demo)', 'Pending Verification'] as WcBarrierDemoStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleSaveNote(st)}
                    className={`px-3 py-1.5 rounded-lg border text-[10.5px] font-semibold cursor-pointer whitespace-nowrap transition ${
                      currentStatus === st
                        ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-200'
                        : 'bg-slate-950 border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    Set {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Primary & Secondary Element Lists */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { title: 'Primary Barrier Elements', items: primaryEls },
              { title: 'Secondary Barrier Elements', items: secondaryEls },
            ].map((grp) => (
              <div key={grp.title} className="bg-slate-900 border border-slate-800 rounded-xl divide-y divide-slate-800/80 overflow-hidden">
                <div className="px-3 py-2 bg-slate-950/80 font-bold text-white text-[11px]">{grp.title}</div>
                {grp.items.map((el) => {
                  const st = notes[el.id]?.status ?? el.defaultStatus;
                  return (
                    <button
                      key={el.id}
                      type="button"
                      onClick={() => setSelectedId(el.id)}
                      className={`w-full px-3 py-2 text-left transition cursor-pointer ${
                        selected.id === el.id ? 'bg-cyan-500/10' : 'hover:bg-slate-950/50'
                      }`}
                    >
                      <div className="text-[11px] font-medium text-white truncate">{el.name}</div>
                      <div className={`text-[9.5px] font-mono-tech ${statusColor(st)}`}>{st}</div>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. 7 INTERACTIVE TRAINING SCENARIOS (KNOWLEDGE CHECK STUDIO)
   ============================================================================ */
interface TrainingScenariosProps {
  answers: Record<string, number>;
  onSelectAnswer: (scenarioId: string, optionIndex: number) => void;
}

export function WellControlTrainingScenarios({
  answers,
  onSelectAnswer,
}: TrainingScenariosProps) {
  const [selectedId, setSelectedId] = useState<string>(WC_TRAINING_SCENARIOS[0].id);
  const scenario = WC_TRAINING_SCENARIOS.find((s) => s.id === selectedId) ?? WC_TRAINING_SCENARIOS[0];

  const picked = answers[scenario.id];
  const isAnswered = typeof picked === 'number';
  const isCorrect = isAnswered && picked === scenario.correctIndex;

  const correctCount = WC_TRAINING_SCENARIOS.filter((s) => answers[s.id] === s.correctIndex).length;

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 font-bold text-white">
          <GraduationCap className="w-4 h-4 text-cyan-300" />
          <span>Interactive Well Control Training Scenarios (7 Modules)</span>
        </div>
        <span className="font-mono-tech text-[11px] text-emerald-400 font-bold">
          Score: {correctCount}/{WC_TRAINING_SCENARIOS.length} Correct (Educational)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] gap-4 items-start">
        <div className="bg-slate-900 border border-slate-800 rounded-xl divide-y divide-slate-800/80 overflow-hidden">
          {WC_TRAINING_SCENARIOS.map((sc) => {
            const ans = answers[sc.id];
            const ok = ans === sc.correctIndex;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setSelectedId(sc.id)}
                className={`w-full p-3 text-left transition cursor-pointer ${
                  selectedId === sc.id ? 'bg-cyan-500/12' : 'hover:bg-slate-950/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white truncate">{sc.title}</span>
                  {typeof ans === 'number' && (
                    <span className={`font-mono-tech text-[9.5px] font-bold ${ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {ok ? 'PASS' : 'RETRY'}
                    </span>
                  )}
                </div>
                <div className="text-[10px] font-mono-tech text-slate-400 mt-0.5">
                  {sc.focusArea} · {sc.difficulty}
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4 text-xs">
          <div className="pb-3 border-b border-slate-800 space-y-1">
            <div className="text-[10.5px] font-mono-tech text-cyan-300">
              {scenario.focusArea} · {scenario.difficulty} · {scenario.sourceRef}
            </div>
            <h4 className="text-base font-bold text-white">{scenario.title}</h4>
            <p className="text-slate-300 leading-relaxed pt-1">{scenario.situation}</p>
          </div>

          <div className="space-y-2.5">
            <div className="font-semibold text-white text-sm flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-amber-300" />
              <span>{scenario.question}</span>
            </div>

            <div className="space-y-2">
              {scenario.options.map((opt, idx) => {
                const chosen = picked === idx;
                const showCorrect = isAnswered && idx === scenario.correctIndex;
                const showWrong = chosen && idx !== scenario.correctIndex;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => onSelectAnswer(scenario.id, idx)}
                    className={`w-full p-3 rounded-lg border text-left transition cursor-pointer flex items-start gap-2.5 ${
                      showCorrect
                        ? 'bg-emerald-950/35 border-emerald-500/60 text-emerald-100'
                        : showWrong
                          ? 'bg-rose-950/35 border-rose-500/60 text-rose-100'
                          : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-slate-600'
                    }`}
                  >
                    <span className="font-mono-tech text-[10.5px] text-slate-400 mt-0.5 shrink-0">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {isAnswered && (
            <div
              className={`rounded-xl p-3.5 border text-[11.5px] leading-relaxed flex items-start gap-2.5 ${
                isCorrect
                  ? 'bg-emerald-950/25 border-emerald-500/40 text-emerald-100'
                  : 'bg-amber-950/25 border-amber-500/40 text-amber-100'
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-bold mb-0.5">{isCorrect ? 'Correct — Engineering Rationale' : 'Review Recommended'}</div>
                <p>{scenario.explanation}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
