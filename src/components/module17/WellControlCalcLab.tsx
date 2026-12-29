import React, { useMemo, useState } from 'react';
import { AlertCircle, Calculator, Info } from 'lucide-react';
import {
  MODULE17_META,
  WC_KICK_TOLERANCE_ROWS,
} from '../../data/bucs151hModule17Data';

type CalcId = 'hydrostatic' | 'gradient' | 'emw' | 'differential' | 'formation';

const CALC_TABS: { id: CalcId; label: string }[] = [
  { id: 'hydrostatic', label: 'Hydrostatic Pressure' },
  { id: 'gradient', label: 'Pressure Gradient' },
  { id: 'emw', label: 'Equivalent Mud Weight' },
  { id: 'differential', label: 'Pressure Differential' },
  { id: 'formation', label: 'Formation Pressure Rel.' },
];

const G = MODULE17_META.gravityConstMpaPerMGcm3; // 0.00981 MPa / (m · g/cm³)

export const WellControlCalcLab: React.FC = () => {
  const [activeCalc, setActiveCalc] = useState<CalcId>('hydrostatic');

  // Shared user-editable inputs (prefilled with verified BUCS-151H 6" section values where helpful)
  const [mwGcm3, setMwGcm3] = useState<string>('1.20');
  const [tvdM, setTvdM] = useState<string>('3850.7');
  const [pressureMpa, setPressureMpa] = useState<string>('45.33');
  const [sidppMpa, setSidppMpa] = useState<string>('0');
  const [formationPressureMpa, setFormationPressureMpa] = useState<string>('');
  const [surfaceBhpMpa, setSurfaceBhpMpa] = useState<string>('');
  const [annFrictionMpa, setAnnFrictionMpa] = useState<string>('0.8');

  const parseNum = (s: string): number | null => {
    const trimmed = s.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
  };

  const applySectionPreset = (rowId: string) => {
    const row = WC_KICK_TOLERANCE_ROWS.find((r) => r.id === rowId);
    if (!row) return;
    setMwGcm3(row.mudWeightGcm3.toFixed(2));
    if (row.id === 'kt-1225') {
      setTvdM('2177.7');
      setPressureMpa((G * row.mudWeightGcm3 * 2177.7).toFixed(2));
    } else if (row.id === 'kt-850') {
      setTvdM('2905.7');
      setPressureMpa((G * row.mudWeightGcm3 * 2905.7).toFixed(2));
    } else {
      setTvdM('3850.7');
      setPressureMpa((G * row.mudWeightGcm3 * 3850.7).toFixed(2));
    }
    setSidppMpa('0');
    setFormationPressureMpa('');
    setSurfaceBhpMpa('');
  };

  const result = useMemo(() => {
    const mw = parseNum(mwGcm3);
    const tvd = parseNum(tvdM);
    const p = parseNum(pressureMpa);
    const sidpp = parseNum(sidppMpa) ?? 0;
    const fp = parseNum(formationPressureMpa);
    const bhp = parseNum(surfaceBhpMpa);
    const afp = parseNum(annFrictionMpa) ?? 0;

    if (activeCalc === 'hydrostatic') {
      if (mw === null || tvd === null || mw <= 0 || tvd <= 0) {
        return {
          ok: false,
          formula: 'P_h (MPa) = 0.00981 × MW (g/cm³) × TVD (m)',
          warning: 'Enter positive numeric values for Mud Weight (g/cm³) and True Vertical Depth (m).',
          steps: [],
          value: '—',
          unit: 'MPa',
          sourceRef: 'Standard physics · TVD datum from BUCS-151H Well Data (always use TVD, never MD).',
        };
      }
      const ph = G * mw * tvd;
      const psi = ph * 145.0377;
      return {
        ok: true,
        formula: 'P_h (MPa) = 0.00981 × MW (g/cm³) × TVD (m)',
        warning: '',
        steps: [
          `Gravity factor = 0.00981 MPa/(m·g/cm³)`,
          `P_h = 0.00981 × ${mw.toFixed(3)} × ${tvd.toFixed(2)}`,
          `P_h = ${ph.toFixed(3)} MPa (${(ph * 10).toFixed(2)} bar · ${psi.toFixed(0)} psi)`,
        ],
        value: ph.toFixed(3),
        unit: 'MPa',
        sourceRef: 'BUCS-151H uses metric units (g/cm³, m, MPa) in Section 13.5.',
      };
    }

    if (activeCalc === 'gradient') {
      if (mw === null || mw <= 0) {
        return {
          ok: false,
          formula: 'Grad (MPa/m) = 0.00981 × MW (g/cm³)',
          warning: 'Enter a positive Mud Weight in g/cm³.',
          steps: [],
          value: '—',
          unit: 'MPa/m',
          sourceRef: 'Standard hydrostatic gradient relation.',
        };
      }
      const gradMpaM = G * mw;
      const gradKpaM = gradMpaM * 1000;
      const gradPsiFt = gradMpaM * 44.2075;
      return {
        ok: true,
        formula: 'Grad (MPa/m) = 0.00981 × MW (g/cm³)',
        warning: '',
        steps: [
          `Grad = 0.00981 × ${mw.toFixed(3)} g/cm³`,
          `Grad = ${gradMpaM.toFixed(5)} MPa/m (${gradKpaM.toFixed(2)} kPa/m)`,
          `Oilfield equivalent = ${gradPsiFt.toFixed(3)} psi/ft`,
        ],
        value: gradMpaM.toFixed(5),
        unit: 'MPa/m',
        sourceRef: 'Derived directly from verified fluid density.',
      };
    }

    if (activeCalc === 'emw') {
      if (p === null || tvd === null || p <= 0 || tvd <= 0) {
        return {
          ok: false,
          formula: 'EMW (g/cm³) = Pressure (MPa) / (0.00981 × TVD (m))',
          warning: 'Enter positive Pressure (MPa) and TVD (m) values.',
          steps: [],
          value: '—',
          unit: 'g/cm³',
          sourceRef: 'Used to express formation/FIT/fracture pressures as equivalent mud weight.',
        };
      }
      const emw = p / (G * tvd);
      const ppg = emw * 8.3454;
      return {
        ok: true,
        formula: 'EMW (g/cm³) = Pressure (MPa) / (0.00981 × TVD (m))',
        warning: '',
        steps: [
          `Denominator = 0.00981 × ${tvd.toFixed(2)} = ${(G * tvd).toFixed(4)}`,
          `EMW = ${p.toFixed(3)} / ${(G * tvd).toFixed(4)}`,
          `EMW = ${emw.toFixed(3)} g/cm³ (${ppg.toFixed(2)} ppg)`,
        ],
        value: emw.toFixed(3),
        unit: 'g/cm³',
        sourceRef: 'BUCS-151H Sec. 13.5 FIT/strength values are reported directly in g/cm³.',
      };
    }

    if (activeCalc === 'differential') {
      if (mw === null || tvd === null || mw <= 0 || tvd <= 0) {
        return {
          ok: false,
          formula: 'ΔP = P_hydrostatic − P_pore   (or Dynamic ΔP = BHP − P_pore)',
          warning: 'Enter Mud Weight & TVD, plus a Pore Pressure (MPa) value to evaluate differential.',
          steps: [],
          value: '—',
          unit: 'MPa',
          sourceRef: 'Positive ΔP = overbalanced; Negative ΔP = underbalanced.',
        };
      }
      const ph = G * mw * tvd;
      if (fp === null) {
        return {
          ok: false,
          formula: 'ΔP = P_hydrostatic − P_pore   (and Dynamic BHP = P_hydrostatic + ΔP_friction)',
          warning:
            'Formation Pore Pressure is NOT explicitly tabulated in Section 13.5 — enter your user/study value above (never fabricated).',
          steps: [`Static Hydrostatic P_h = ${ph.toFixed(3)} MPa`, `Dynamic BHP = ${(ph + afp).toFixed(3)} MPa (with AFP ${afp.toFixed(2)} MPa)`],
          value: 'Pending Input',
          unit: '',
          sourceRef: 'Missing-data warning: exact pore pressure MPa requires external pore-pressure log.',
        };
      }
      const diffStatic = ph - fp;
      const diffDyn = ph + afp - fp;
      return {
        ok: true,
        formula: 'ΔP = P_hydrostatic − P_pore   (Dynamic: P_h + AFP − P_pore)',
        warning:
          diffStatic < 0
            ? 'Negative static ΔP indicates an underbalanced condition (kick risk in educational model).'
            : '',
        steps: [
          `P_h = 0.00981 × ${mw.toFixed(2)} × ${tvd.toFixed(1)} = ${ph.toFixed(3)} MPa`,
          `Static ΔP = ${ph.toFixed(3)} − ${fp.toFixed(3)} = ${diffStatic >= 0 ? '+' : ''}${diffStatic.toFixed(3)} MPa`,
          `Dynamic ΔP = (${ph.toFixed(3)} + ${afp.toFixed(2)}) − ${fp.toFixed(3)} = ${diffDyn >= 0 ? '+' : ''}${diffDyn.toFixed(3)} MPa`,
        ],
        value: `${diffStatic >= 0 ? '+' : ''}${diffStatic.toFixed(3)}`,
        unit: 'MPa (Static)',
        sourceRef: 'User-entered pore pressure compared against calculated hydrostatic column.',
      };
    }

    // Formation pressure relationship (shut-in educational concept)
    if (mw === null || tvd === null || mw <= 0 || tvd <= 0) {
      return {
        ok: false,
        formula: 'P_formation = P_hydrostatic + SIDPP   (Static equilibrium concept)',
        warning: 'Enter valid Mud Weight (g/cm³), TVD (m), and optional SIDPP (MPa).',
        steps: [],
        value: '—',
        unit: 'MPa',
        sourceRef: 'Educational concept only — not a live kill-sheet execution tool.',
      };
    }
    const ph = G * mw * tvd;
    const pForm = bhp !== null ? bhp : ph + sidpp;
    const eqEmw = pForm / (G * tvd);
    return {
      ok: true,
      formula: 'P_formation = P_hydrostatic + SIDPP   (→ Kill MW ≈ P_form / (0.00981 × TVD))',
      warning:
        'Educational relationship only. Actual kill-mud weight requires verified field gauges and company-approved engineering sign-off.',
      steps: [
        `P_h = 0.00981 × ${mw.toFixed(2)} × ${tvd.toFixed(1)} = ${ph.toFixed(3)} MPa`,
        bhp !== null
          ? `Using directly entered BHP / P_form = ${bhp.toFixed(3)} MPa`
          : `P_form = ${ph.toFixed(3)} + ${sidpp.toFixed(2)} (SIDPP) = ${pForm.toFixed(3)} MPa`,
        `Equivalent Formation EMW = ${pForm.toFixed(3)} / (0.00981 × ${tvd.toFixed(1)}) = ${eqEmw.toFixed(3)} g/cm³`,
      ],
      value: pForm.toFixed(3),
      unit: 'MPa',
      sourceRef: 'Standard well-control equilibrium relation (educational demonstration).',
    };
  }, [activeCalc, mwGcm3, tvdM, pressureMpa, sidppMpa, formationPressureMpa, surfaceBhpMpa, annFrictionMpa]);

  return (
    <div className="space-y-4">
      {/* Sub-tabs */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CALC_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveCalc(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer whitespace-nowrap ${
                activeCalc === t.id
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400/55'
                  : 'bg-slate-800/70 text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-400 mr-1">Sec. 13.5 Presets:</span>
          {WC_KICK_TOLERANCE_ROWS.map((row) => (
            <button
              key={row.id}
              type="button"
              onClick={() => applySectionPreset(row.id)}
              className="px-2.5 py-1 rounded-md text-[11px] font-mono-tech border border-slate-700 bg-slate-950 hover:border-cyan-400/50 text-slate-200 cursor-pointer whitespace-nowrap"
            >
              {row.sectionLabel.replace(' Hole Section', '')} ({row.mudWeightGcm3.toFixed(2)})
            </button>
          ))}
        </div>
      </div>

      {/* Main calculator layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Inputs */}
        <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Calculator className="w-4 h-4 text-cyan-400" />
            <span>Calculator Inputs</span>
          </div>
          <p className="text-[11px] text-slate-400">
            All values entered here are tagged{' '}
            <span className="font-mono-tech text-sky-300">USER-ENTERED DATA</span>. Always use{' '}
            <strong className="text-slate-200">TVD</strong> (never MD) for hydrostatic calculations.
          </p>

          <div className="space-y-3 text-xs">
            {(activeCalc === 'hydrostatic' ||
              activeCalc === 'gradient' ||
              activeCalc === 'differential' ||
              activeCalc === 'formation') && (
              <label className="block space-y-1">
                <span className="text-slate-300 font-medium">Mud Weight (g/cm³)</span>
                <input
                  type="number"
                  step="0.01"
                  value={mwGcm3}
                  onChange={(e) => setMwGcm3(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white font-mono-tech focus:outline-none focus:border-cyan-400"
                />
              </label>
            )}

            {activeCalc !== 'gradient' && (
              <label className="block space-y-1">
                <span className="text-slate-300 font-medium">True Vertical Depth — TVD (m)</span>
                <input
                  type="number"
                  step="0.1"
                  value={tvdM}
                  onChange={(e) => setTvdM(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white font-mono-tech focus:outline-none focus:border-cyan-400"
                />
              </label>
            )}

            {activeCalc === 'emw' && (
              <label className="block space-y-1">
                <span className="text-slate-300 font-medium">Target Pressure (MPa)</span>
                <input
                  type="number"
                  step="0.01"
                  value={pressureMpa}
                  onChange={(e) => setPressureMpa(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white font-mono-tech focus:outline-none focus:border-cyan-400"
                />
              </label>
            )}

            {activeCalc === 'differential' && (
              <>
                <label className="block space-y-1">
                  <span className="text-slate-300 font-medium">
                    Formation Pore Pressure (MPa) — optional / user input
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Not tabulated in Sec. 13.5 — enter value"
                    value={formationPressureMpa}
                    onChange={(e) => setFormationPressureMpa(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white font-mono-tech focus:outline-none focus:border-amber-400"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-300 font-medium">
                    Illustrative Annular Friction Pressure (MPa)
                  </span>
                  <input
                    type="number"
                    step="0.1"
                    value={annFrictionMpa}
                    onChange={(e) => setAnnFrictionMpa(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white font-mono-tech focus:outline-none focus:border-emerald-400"
                  />
                </label>
              </>
            )}

            {activeCalc === 'formation' && (
              <>
                <label className="block space-y-1">
                  <span className="text-slate-300 font-medium">
                    Demo Shut-In Drill Pipe Pressure — SIDPP (MPa)
                  </span>
                  <input
                    type="number"
                    step="0.1"
                    value={sidppMpa}
                    onChange={(e) => setSidppMpa(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white font-mono-tech focus:outline-none focus:border-cyan-400"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-300 font-medium">
                    Direct Formation Pressure Override (MPa, optional)
                  </span>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Leave blank to compute P_h + SIDPP"
                    value={surfaceBhpMpa}
                    onChange={(e) => setSurfaceBhpMpa(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white font-mono-tech focus:outline-none focus:border-cyan-400"
                  />
                </label>
              </>
            )}
          </div>
        </div>

        {/* Formula, Result & Step-by-Step Math */}
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-950/85 p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                Computed Result
              </div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-extrabold font-mono-tech text-cyan-300 tabular-nums">
                  {result.value}
                </span>
                <span className="text-sm font-mono-tech text-slate-400">{result.unit}</span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded border text-[10px] font-mono-tech bg-sky-500/15 text-sky-200 border-sky-500/35">
              USER-ENTERED DATA
            </span>
          </div>

          <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-3">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              Governing Formula
            </div>
            <div className="font-mono-tech text-sm text-white mt-1 break-words">
              {result.formula}
            </div>
          </div>

          {result.warning && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-950/30 p-3 flex items-start gap-2 text-xs text-amber-200">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{result.warning}</span>
            </div>
          )}

          {result.steps.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                Step-by-Step Math Explanation
              </div>
              <ol className="space-y-1.5">
                {result.steps.map((st, idx) => (
                  <li
                    key={idx}
                    className="rounded-md border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs font-mono-tech text-slate-200"
                  >
                    <span className="text-cyan-400 mr-2">{idx + 1}.</span>
                    {st}
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="rounded-lg border border-slate-800 bg-slate-900/50 px-3 py-2 flex items-start gap-2 text-[11px] text-slate-400">
            <Info className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span>{result.sourceRef}</span>
          </div>
        </div>
      </div>

      {/* Reference note for BUCS-151H Section 13.5 */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 overflow-x-auto">
        <div className="text-xs font-semibold text-white mb-2">
          Quick Reference — Verified BUCS-151H Section 13.5 Inputs
        </div>
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 text-left">
              <th className="py-1.5 pr-3">Section</th>
              <th className="py-1.5 pr-3">MW (g/cm³)</th>
              <th className="py-1.5 pr-3">Strength / FIT (g/cm³)</th>
              <th className="py-1.5 pr-3">Influx Assumption</th>
              <th className="py-1.5 pr-3">Kill Flowrate</th>
              <th className="py-1.5">Max Allowable Influx</th>
            </tr>
          </thead>
          <tbody className="font-mono-tech text-slate-200">
            {WC_KICK_TOLERANCE_ROWS.map((row) => (
              <tr key={row.id} className="border-b border-slate-800/60">
                <td className="py-1.5 pr-3 font-sans text-cyan-200">{row.sectionLabel}</td>
                <td className="py-1.5 pr-3 tabular-nums">{row.mudWeightGcm3.toFixed(2)}</td>
                <td className="py-1.5 pr-3 tabular-nums">{row.formationStrengthGcm3.toFixed(2)}</td>
                <td className="py-1.5 pr-3 font-sans text-slate-300">
                  {row.influxVolumeM3} m³ {row.formationFluid}
                </td>
                <td className="py-1.5 pr-3 tabular-nums">{row.killingFlowrateM3Min.toFixed(1)} m³/min</td>
                <td className="py-1.5 tabular-nums text-emerald-300">{row.maxAllowableInfluxText}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
