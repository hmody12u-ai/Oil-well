import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, PlayCircle, Wrench } from 'lucide-react';
import {
  ATT3_BOND_ARCHETYPES,
  ATT3_DIAGNOSTIC_PROBLEMS,
  ATT3_SCENARIO_EXERCISES,
} from '../../data/bucs151hAttachment3Data';
import type { Att3FaultMode } from '../../engine/cementingEngine';
import type { Att3BondArchetype } from '../../types/attachment3';

interface EquipmentAndDiagnosticsPanelProps {
  faultMode: Att3FaultMode;
  onInjectFault: (mode: Att3FaultMode) => void;
}

export const EquipmentAndDiagnosticsPanel: React.FC<EquipmentAndDiagnosticsPanelProps> = ({
  faultMode,
  onInjectFault,
}) => {
  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Wrench className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">
              Cementing Problems, Diagnostics &amp; Fault Simulation
            </h3>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Inspect symptoms, root causes, and engineering-based corrective approaches. Activate a fault scenario to observe live responses on the 2D Simulator gauges and pressure trends.
          </p>
        </div>
        {faultMode !== 'none' && (
          <button
            type="button"
            onClick={() => onInjectFault('none')}
            className="px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-xs font-semibold text-emerald-200 cursor-pointer"
          >
            Clear Active Fault ({faultMode})
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {ATT3_DIAGNOSTIC_PROBLEMS.map((prob) => {
          const isActiveFault = prob.faultModeKey !== 'none' && faultMode === prob.faultModeKey;
          return (
            <div
              key={prob.id}
              className={`bg-slate-900 border rounded-xl p-4 space-y-2.5 ${
                isActiveFault ? 'border-rose-500/70' : 'border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-white">{prob.title}</h4>
                  <span
                    className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-mono-tech border ${
                      prob.severity === 'Critical'
                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                        : prob.severity === 'High'
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                          : 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                    }`}
                  >
                    {prob.severity.toUpperCase()}
                  </span>
                </div>
                {prob.faultModeKey !== 'none' && (
                  <button
                    type="button"
                    onClick={() => onInjectFault(isActiveFault ? 'none' : prob.faultModeKey)}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold border flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                      isActiveFault
                        ? 'bg-rose-600/25 border-rose-500 text-rose-100'
                        : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                    }`}
                  >
                    <PlayCircle className="w-3 h-3" />
                    <span>{isActiveFault ? 'Active in Sim' : 'Inject in Sim'}</span>
                  </button>
                )}
              </div>

              <div className="space-y-1.5 text-[11px] text-slate-300">
                <div>
                  <strong className="text-slate-200">Symptoms:</strong> {prob.symptoms.join(' ')}
                </div>
                <div>
                  <strong className="text-slate-200">Possible Causes:</strong> {prob.causes.join(' ')}
                </div>
                <div>
                  <strong className="text-cyan-300">Corrective Approaches:</strong>{' '}
                  {prob.correctiveApproaches.join(' ')}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const BondEvaluationAndScenariosPanel: React.FC = () => {
  const [selectedBond, setSelectedBond] = useState<Att3BondArchetype['id']>('excellent');
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const bond =
    ATT3_BOND_ARCHETYPES.find((b) => b.id === selectedBond) ?? ATT3_BOND_ARCHETYPES[0];

  const correctCount = ATT3_SCENARIO_EXERCISES.filter((sc) => {
    const picked = answers[sc.id];
    return sc.options.find((o) => o.id === picked)?.correct;
  }).length;

  return (
    <div className="space-y-5">
      {/* CBL / VDL Conceptual Bond Evaluation Studio */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white">
              Cement Bond Evaluation Concepts (CBL / VDL Illustration)
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Conceptual acoustic log archetypes showing how bond quality is assessed.{' '}
              <span className="text-amber-300">NOT actual BUCS-151H wireline log data.</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ATT3_BOND_ARCHETYPES.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBond(b.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer whitespace-nowrap ${
                  selectedBond === b.id
                    ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {b.title.split('(')[0].trim()}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Synthetic Conceptual SVG CBL + VDL Track */}
          <div className="lg:col-span-5 bg-[#090f1d] border border-slate-800 rounded-lg p-3">
            <svg viewBox="0 0 320 200" className="w-full h-auto" role="img" aria-label={`Conceptual CBL/VDL log for ${bond.title}`}>
              <text x="58" y="16" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
                CBL Amp (mV)
              </text>
              <text x="220" y="16" textAnchor="middle" fill="#cbd5e1" fontSize="9.5" fontFamily="monospace">
                VDL Acoustic Arrivals
              </text>
              <rect x="12" y="24" width="92" height="156" fill="#0f172a" stroke="#334155" />
              <rect x="124" y="24" width="184" height="156" fill="#0f172a" stroke="#334155" />

              {/* CBL Curve (moves right with higher amplitude) */}
              <path
                d={Array.from({ length: 16 })
                  .map((_, i) => {
                    const y = 26 + i * 10;
                    const jitter =
                      bond.id === 'channeling'
                        ? (i % 3 === 0 ? 18 : -10)
                        : bond.id === 'micro-annulus'
                          ? (i % 2 === 0 ? 4 : -4)
                          : (i % 2 === 0 ? 2 : -2);
                    const x = 16 + Math.min(82, Math.max(4, (bond.cblAmplitudeMv / 75) * 76 + jitter));
                    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.5"
              />

              {/* VDL Casing Arrivals (straight vertical stripes) */}
              {(bond.id === 'free-pipe' || bond.id === 'micro-annulus' || bond.id === 'channeling') &&
                [142, 160, 178, 196].map((lx, idx) => (
                  <line
                    key={lx}
                    x1={lx}
                    y1="26"
                    x2={lx}
                    y2="178"
                    stroke="#e2e8f0"
                    strokeWidth={bond.id === 'free-pipe' ? '4' : '2.2'}
                    opacity={bond.id === 'free-pipe' ? 0.9 : bond.id === 'micro-annulus' ? 0.55 : idx % 2 === 0 ? 0.7 : 0.2}
                    strokeDasharray={bond.id === 'channeling' ? '14 8' : undefined}
                  />
                ))}

              {/* VDL Formation Arrivals (wavy chevrons) */}
              {(bond.id === 'excellent' || bond.id === 'micro-annulus' || bond.id === 'channeling') &&
                [218, 244, 270, 294].map((fx) => (
                  <path
                    key={fx}
                    d={`M ${fx} 26 Q ${fx + 10} 58 ${fx - 4} 90 Q ${fx - 12} 128 ${fx + 6} 178`}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth={bond.id === 'excellent' ? '3.5' : '2'}
                    opacity={bond.id === 'excellent' ? 0.9 : bond.id === 'micro-annulus' ? 0.6 : 0.35}
                  />
                ))}

              <text x="160" y="194" textAnchor="middle" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                Conceptual Educational Waveform — Not Field Data
              </text>
            </svg>
          </div>

          {/* Bond Interpretation Details */}
          <div className="lg:col-span-7 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
                <div className="text-[10.5px] text-slate-400">Conceptual Bond Index</div>
                <div className="text-xl font-bold font-mono-tech text-white">{bond.bondIndexPct}%</div>
              </div>
              <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-3">
                <div className="text-[10.5px] text-slate-400">Typical CBL Amplitude</div>
                <div className="text-xl font-bold font-mono-tech text-cyan-300">{bond.cblAmplitudeMv} mV</div>
              </div>
            </div>
            <div className="space-y-1.5 text-slate-300 leading-relaxed">
              <p><strong className="text-white">Casing Arrivals:</strong> {bond.casingArrivals}</p>
              <p><strong className="text-white">Formation Arrivals:</strong> {bond.formationArrivals}</p>
              <p><strong className="text-white">Interpretation:</strong> {bond.interpretation}</p>
              <p className="text-amber-200"><strong>Follow-up Concept:</strong> {bond.correctiveNote}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Engineering Learning Exercises */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">
              Interactive Cementing Engineering Exercises ({correctCount}/{ATT3_SCENARIO_EXERCISES.length} Correct)
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Realistic BUCS-151H cementing scenarios linked to source program findings and safety principles.
            </p>
          </div>
          <span className="text-[10.5px] font-mono-tech text-cyan-300">TRAINING SCENARIO</span>
        </div>

        <div className="space-y-3">
          {ATT3_SCENARIO_EXERCISES.map((sc) => {
            const pickedId = answers[sc.id];
            const pickedOpt = sc.options.find((o) => o.id === pickedId);
            return (
              <div key={sc.id} className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5 space-y-2.5 text-xs">
                <div className="font-bold text-white">{sc.title}</div>
                <p className="text-slate-300 leading-relaxed">{sc.situation}</p>
                <p className="text-cyan-200 font-semibold">{sc.question}</p>
                <div className="grid grid-cols-1 gap-1.5">
                  {sc.options.map((opt) => {
                    const selected = pickedId === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [sc.id]: opt.id }))}
                        className={`px-3 py-2 rounded-lg text-left border transition cursor-pointer ${
                          selected
                            ? opt.correct
                              ? 'bg-emerald-950/50 border-emerald-500/60 text-emerald-100'
                              : 'bg-rose-950/50 border-rose-500/60 text-rose-100'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <strong className="font-mono-tech uppercase mr-2">{opt.id}.</strong>
                        {opt.text}
                      </button>
                    );
                  })}
                </div>
                {pickedOpt && (
                  <div
                    className={`flex items-start gap-2 px-3 py-2 rounded-lg text-[11px] ${
                      pickedOpt.correct
                        ? 'bg-emerald-950/35 text-emerald-200'
                        : 'bg-amber-950/35 text-amber-200'
                    }`}
                  >
                    {pickedOpt.correct ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>{pickedOpt.explanation}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
