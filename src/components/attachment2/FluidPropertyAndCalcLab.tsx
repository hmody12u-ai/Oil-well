import React, { useMemo, useState } from 'react';
import { ArrowRightLeft, Calculator, RotateCcw } from 'lucide-react';
import { ATT2_PROP_ORDER } from '../../data/bucs151hAttachment2Data';
import { evaluatePropStatus } from '../../data/bucs151hAttachment2Validation';
import { useWellLifecycle } from '../../lib/wellLifecycleContext';
import type {
  Att2CalcCard,
  Att2ComparisonStatus,
  Att2Mode,
  Att2PropKey,
  Att2SectionProfile,
} from '../../types/attachment2';

interface MudPropertyLabProps {
  profile: Att2SectionProfile;
  mode: Att2Mode;
  inputs: Record<Att2PropKey, string>;
  onChangeInput: (key: Att2PropKey, val: string) => void;
  onResetInputs: () => void;
}

function statusBadgeClass(status: Att2ComparisonStatus): string {
  switch (status) {
    case 'Within specified range':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40';
    case 'Below specified range':
      return 'bg-sky-500/15 text-sky-300 border-sky-500/40';
    case 'Above specified range':
      return 'bg-rose-500/15 text-rose-300 border-rose-500/40';
    default:
      return 'bg-slate-800/80 text-slate-400 border-slate-700';
  }
}

export const MudPropertyLab: React.FC<MudPropertyLabProps> = ({
  profile,
  mode,
  inputs,
  onChangeInput,
  onResetInputs,
}) => {
  const { params, updateParam } = useWellLifecycle();
  const [syncedNotice, setSyncedNotice] = useState<string | null>(null);

  const evaluations = useMemo(() => {
    return ATT2_PROP_ORDER.map((meta) => {
      const spec = profile.specs[meta.key];
      const rawVal = inputs[meta.key] ?? '';
      const status = evaluatePropStatus(rawVal, spec);
      return { meta, spec, rawVal, status };
    });
  }, [inputs, profile.specs]);

  const counts = useMemo(() => {
    const c = { within: 0, below: 0, above: 0, na: 0 };
    evaluations.forEach((e) => {
      if (e.status === 'Within specified range') c.within++;
      else if (e.status === 'Below specified range') c.below++;
      else if (e.status === 'Above specified range') c.above++;
      else c.na++;
    });
    return c;
  }, [evaluations]);

  const numericMw = Number(inputs.mw);
  const canSyncMw = Number.isFinite(numericMw) && numericMw >= 0.85 && numericMw <= 2.5;

  const handleSyncMw = () => {
    if (!canSyncMw) return;
    updateParam('activeMudWeightGcm3', Number(numericMw.toFixed(2)));
    setSyncedNotice(`Synced MW ${numericMw.toFixed(2)} g/cm³ to Part 18 Well Model`);
    window.setTimeout(() => setSyncedNotice(null), 3200);
  };

  return (
    <div className="space-y-4">
      {/* Top Bar & Mode Feedback */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-white">
              Mud Property Monitoring Lab — {profile.shortLabel}
            </h3>
            <span className="text-[10px] font-mono-tech text-amber-300 border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 rounded">
              {mode === 'original'
                ? 'ORIGINAL PROGRAM (READ-ONLY VIEW)'
                : mode === 'simulation'
                  ? 'LEARNING SIMULATION (EDITABLE HYPOTHETICALS)'
                  : 'COMPARISON MODE (SPEC VS. HYPOTHETICAL)'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Enter hypothetical measurements to compare against original BUCS-151H Attachment II limits. Not real field lab results.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!canSyncMw}
            onClick={handleSyncMw}
            className="px-3 py-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/30 disabled:opacity-40 border border-cyan-500/40 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>Sync MW → Part 18 ({params.activeMudWeightGcm3.toFixed(2)})</span>
          </button>
          <button
            type="button"
            onClick={onResetInputs}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Hypotheticals</span>
          </button>
        </div>
      </div>

      {syncedNotice && (
        <div className="px-3.5 py-2 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-xs text-emerald-200">
          {syncedNotice}
        </div>
      )}

      {/* Summary Counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
          <div className="text-[10.5px] text-slate-400">Within specified range</div>
          <div className="text-lg font-bold font-mono-tech text-emerald-300">{counts.within}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
          <div className="text-[10.5px] text-slate-400">Below specified range</div>
          <div className="text-lg font-bold font-mono-tech text-sky-300">{counts.below}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
          <div className="text-[10.5px] text-slate-400">Above specified range</div>
          <div className="text-lg font-bold font-mono-tech text-rose-300">{counts.above}</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5">
          <div className="text-[10.5px] text-slate-400">Not available in source</div>
          <div className="text-lg font-bold font-mono-tech text-slate-300">{counts.na}</div>
        </div>
      </div>

      {/* Main Editable Property Comparison Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead className="bg-slate-950/70 border-b border-slate-800 text-[11px] text-slate-400">
            <tr>
              <th className="px-3.5 py-2.5 font-semibold">Property</th>
              <th className="px-3.5 py-2.5 font-semibold">Unit</th>
              <th className="px-3.5 py-2.5 font-semibold">Original Program Spec (Source)</th>
              {mode !== 'original' && (
                <th className="px-3.5 py-2.5 font-semibold">Hypothetical Input</th>
              )}
              {mode !== 'original' && (
                <th className="px-3.5 py-2.5 font-semibold">Comparison Status</th>
              )}
              <th className="px-3.5 py-2.5 font-semibold">Source / Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {evaluations.map(({ meta, spec, rawVal, status }) => (
              <tr key={meta.key} className="hover:bg-slate-800/30 transition">
                <td className="px-3.5 py-2.5 font-semibold text-white whitespace-nowrap">
                  {meta.label}
                </td>
                <td className="px-3.5 py-2.5 font-mono-tech text-slate-400 whitespace-nowrap">
                  {meta.unit}
                </td>
                <td className="px-3.5 py-2.5 font-mono-tech text-cyan-200 whitespace-nowrap">
                  {spec.rawSourceLabel}
                </td>
                {mode !== 'original' && (
                  <td className="px-3.5 py-2 whitespace-nowrap">
                    <input
                      type="number"
                      step="any"
                      value={rawVal}
                      placeholder={spec.available ? 'Enter value' : '—'}
                      onChange={(e) => onChangeInput(meta.key, e.target.value)}
                      className="w-28 px-2.5 py-1 rounded-md bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none text-white font-mono-tech text-xs"
                    />
                  </td>
                )}
                {mode !== 'original' && (
                  <td className="px-3.5 py-2.5 whitespace-nowrap">
                    <span
                      className={`inline-block px-2 py-0.5 rounded border text-[10.5px] font-semibold ${statusBadgeClass(status)}`}
                    >
                      {status}
                    </span>
                  </td>
                )}
                <td className="px-3.5 py-2.5 text-[11px] text-slate-400 max-w-xs">
                  {spec.sourceNote ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface MudCalculationsLabProps {
  profile: Att2SectionProfile;
  inputs: Record<Att2PropKey, string>;
}

export function computeMudCalculations(
  profile: Att2SectionProfile,
  inputs: Record<Att2PropKey, string>,
  calcArgs: {
    tvdM: number;
    holeIdIn: number;
    pipeOdIn: number;
    pipeIdIn: number;
    sectionLengthM: number;
    surfaceVolM3: number;
    fann600: number;
    fann300: number;
    annularFrictionPsig: number;
  }
): Att2CalcCard[] {
  const mw = Number(inputs.mw) || ((profile.specs.mw.min ?? 1.2) + (profile.specs.mw.max ?? 1.2)) / 2;
  const { tvdM, holeIdIn, pipeOdIn, pipeIdIn, sectionLengthM, surfaceVolM3, fann600, fann300, annularFrictionPsig } = calcArgs;

  // 1. Hydrostatic Pressure (P = 0.00981 * MW_g_cm3 * TVD_m -> MPa; * 145.038 -> psi)
  const hpMpa = 0.00981 * mw * tvdM;
  const hpPsi = hpMpa * 145.0377;

  // 2. Annular Volume (m³ = (pi / 4) * ((ID_m)^2 - (OD_m)^2) * L_m)
  const holeIdM = holeIdIn * 0.0254;
  const pipeOdM = pipeOdIn * 0.0254;
  const pipeIdM = pipeIdIn * 0.0254;
  const annularVolM3 = Math.max(0, (Math.PI / 4) * (holeIdM * holeIdM - pipeOdM * pipeOdM) * sectionLengthM);

  // 3. Pipe Displacement (closed-end metal steel volume = (pi/4)*(OD^2 - ID^2)*L)
  const pipeDispM3 = Math.max(0, (Math.PI / 4) * (pipeOdM * pipeOdM - pipeIdM * pipeIdM) * sectionLengthM);
  const pipeCapM3 = Math.max(0, (Math.PI / 4) * (pipeIdM * pipeIdM) * sectionLengthM);

  // 4. Circulating-System Volume
  const totalCircM3 = surfaceVolM3 + pipeCapM3 + annularVolM3;

  // 5. Fluid Density Conversion
  const ppg = mw * 8.3454;
  const lbFt3 = mw * 62.428;
  const gradPsiFt = ppg * 0.052;

  // 6. Basic Rheology (Bingham Plastic Model from hypothetical dial readings)
  const pvCp = Math.max(0, fann600 - fann300);
  const ypLb100ft2 = Math.max(0, fann300 - pvCp);
  const ypPa = ypLb100ft2 * 0.4788;

  // 7. Simplified ECD (g/cm³ = MW + (dP_psi / (0.052 * TVD_ft)) / 8.3454)
  const tvdFt = tvdM * 3.28084;
  const ecdPpg = ppg + (tvdFt > 0 ? annularFrictionPsig / (0.052 * tvdFt) : 0);
  const ecdGcm3 = ecdPpg / 8.3454;

  return [
    {
      id: 'calc-hp',
      title: '1. Hydrostatic Pressure',
      equation: 'P_h (MPa) = 0.00981 × MW (g/cm³) × TVD (m)',
      units: 'MPa / psi',
      inputsSummary: `MW = ${mw.toFixed(2)} g/cm³, TVD = ${tvdM.toFixed(1)} m`,
      outputLabel: 'Hydrostatic Pressure',
      outputValue: `${hpMpa.toFixed(2)} MPa (${Math.round(hpPsi).toLocaleString()} psi)`,
      assumptions: 'Static uniform fluid column; ignores temperature/pressure compressibility and annular friction.',
      status: 'VALID',
    },
    {
      id: 'calc-annvol',
      title: '2. Annular Volume',
      equation: 'V_ann = (π/4) × (D_hole² − OD_pipe²) × L',
      units: 'm³ (bbl)',
      inputsSummary: `Hole = ${holeIdIn.toFixed(2)}", Pipe OD = ${pipeOdIn.toFixed(2)}", L = ${sectionLengthM.toFixed(1)} m`,
      outputLabel: 'Annular Capacity',
      outputValue: `${annularVolM3.toFixed(2)} m³ (${(annularVolM3 * 6.2898).toFixed(1)} bbl)`,
      assumptions: 'Ideal cylindrical gauge hole without washout or excess factor.',
      status: holeIdIn <= pipeOdIn ? 'WARNING' : 'VALID',
      note: holeIdIn <= pipeOdIn ? 'Hole diameter must exceed drill-pipe OD.' : undefined,
    },
    {
      id: 'calc-disp',
      title: '3. Pipe Metal Displacement',
      equation: 'V_disp = (π/4) × (OD_pipe² − ID_pipe²) × L',
      units: 'm³ (L/m)',
      inputsSummary: `OD = ${pipeOdIn.toFixed(2)}", ID = ${pipeIdIn.toFixed(2)}", L = ${sectionLengthM.toFixed(1)} m`,
      outputLabel: 'Steel Displacement',
      outputValue: `${pipeDispM3.toFixed(2)} m³ (${sectionLengthM > 0 ? ((pipeDispM3 * 1000) / sectionLengthM).toFixed(2) : '0.00'} L/m)`,
      assumptions: 'Uniform pipe body cross-section; excludes tool-joint upsets and BHA collars.',
      status: pipeOdIn <= pipeIdIn ? 'WARNING' : 'VALID',
      note: pipeOdIn <= pipeIdIn ? 'Pipe OD must exceed Pipe ID.' : undefined,
    },
    {
      id: 'calc-circvol',
      title: '4. Circulating-System Volume',
      equation: 'V_total = V_surface + V_pipe_cap + V_annulus',
      units: 'm³ (bbl)',
      inputsSummary: `Surf = ${surfaceVolM3.toFixed(0)} m³, String Cap = ${pipeCapM3.toFixed(2)} m³, Ann = ${annularVolM3.toFixed(2)} m³`,
      outputLabel: 'Total Active Volume',
      outputValue: `${totalCircM3.toFixed(2)} m³ (${(totalCircM3 * 6.2898).toFixed(1)} bbl)`,
      assumptions: 'Educational estimate assuming gauge hole and single uniform pipe diameter.',
      status: 'VALID',
    },
    {
      id: 'calc-density',
      title: '5. Fluid Density Conversion',
      equation: 'ppg = g/cm³ × 8.3454 | lb/ft³ = g/cm³ × 62.428 | grad = ppg × 0.052',
      units: 'g/cm³ · SG · ppg · lb/ft³',
      inputsSummary: `Input MW = ${mw.toFixed(2)} g/cm³ (≡ SG)`,
      outputLabel: 'Equivalent Densities',
      outputValue: `${ppg.toFixed(2)} ppg | ${lbFt3.toFixed(1)} lb/ft³ | ${gradPsiFt.toFixed(3)} psi/ft`,
      assumptions: 'Pure water baseline density 1.00 g/cm³ = 8.3454 ppg = 62.428 lb/ft³.',
      status: 'VALID',
    },
    {
      id: 'calc-rheo',
      title: '6. Basic Rheology (Bingham Concept)',
      equation: 'PV = θ600 − θ300 | YP (lb/100ft²) = θ300 − PV | YP (Pa) = YP × 0.4788',
      units: 'mPa·s (cP) & Pa',
      inputsSummary: `Hypothetical θ600 = ${fann600}, θ300 = ${fann300}`,
      outputLabel: 'PV & YP Estimate',
      outputValue: `PV = ${pvCp.toFixed(1)} mPa·s | YP = ${ypPa.toFixed(1)} Pa (${ypLb100ft2.toFixed(1)} lb/100ft²)`,
      assumptions: 'Idealized Bingham Plastic model using hypothetical 600/300 rpm dial readings.',
      status: fann600 < fann300 ? 'WARNING' : 'VALID',
      note: fann600 < fann300 ? 'θ600 should normally be ≥ θ300.' : undefined,
    },
    {
      id: 'calc-ecd',
      title: '7. Simplified ECD',
      equation: 'ECD (ppg) = MW (ppg) + ΔP_ann (psi) / (0.052 × TVD_ft)',
      units: 'g/cm³ (ppg)',
      inputsSummary: `MW = ${mw.toFixed(2)} g/cm³, ΔP_ann = ${annularFrictionPsig} psi, TVD = ${tvdM.toFixed(1)} m`,
      outputLabel: 'Simulated ECD',
      outputValue: `${ecdGcm3.toFixed(3)} g/cm³ (${ecdPpg.toFixed(2)} ppg)`,
      assumptions: 'Simplified single-term annular friction loss; excludes cuttings loading, eccentricity, and transient surge/swab.',
      status: ecdGcm3 > mw + 0.12 ? 'WARNING' : 'VALID',
      note:
        ecdGcm3 > mw + 0.12
          ? 'Elevated simulated friction increment — highlights narrow-margin loss risk.'
          : undefined,
    },
  ];
}

export const MudCalculationsLab: React.FC<MudCalculationsLabProps> = ({ profile, inputs }) => {
  const { params } = useWellLifecycle();
  const [tvdM, setTvdM] = useState<number>(Math.min(params.tdTvdM, profile.depthBaseM));
  const [holeIdIn, setHoleIdIn] = useState<number>(profile.holeSizeIn);
  const [pipeOdIn, setPipeOdIn] = useState<number>(profile.holeSizeIn <= 6.5 ? 3.5 : 5.0);
  const [pipeIdIn, setPipeIdIn] = useState<number>(profile.holeSizeIn <= 6.5 ? 2.764 : 4.276);
  const [sectionLengthM, setSectionLengthM] = useState<number>(
    Number(Math.max(100, profile.depthBaseM - profile.depthTopM).toFixed(1))
  );
  const [surfaceVolM3, setSurfaceVolM3] = useState<number>(profile.volumeEstimate.surfaceVolumeM3);
  const [fann600, setFann600] = useState<number>(52);
  const [fann300, setFann300] = useState<number>(36);
  const [annularFrictionPsig, setAnnularFrictionPsig] = useState<number>(profile.holeSizeIn <= 6.5 ? 240 : 120);

  const cards = useMemo(
    () =>
      computeMudCalculations(profile, inputs, {
        tvdM,
        holeIdIn,
        pipeOdIn,
        pipeIdIn,
        sectionLengthM,
        surfaceVolM3,
        fann600,
        fann300,
        annularFrictionPsig,
      }),
    [profile, inputs, tvdM, holeIdIn, pipeOdIn, pipeIdIn, sectionLengthM, surfaceVolM3, fann600, fann300, annularFrictionPsig]
  );

  return (
    <div className="space-y-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Engineering Calculation Workspace</h3>
            <span className="text-[10px] font-mono-tech text-amber-300 border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 rounded">
              HYPOTHETICAL / EDUCATIONAL
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Transparent engineering equations with explicit units, assumptions, and live recalculation. Not for operational rig execution.
          </p>
        </div>
      </div>

      {/* Editable Inputs Strip */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">TVD (m)</span>
          <input type="number" value={tvdM} onChange={(e) => setTvdM(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">Hole ID (in)</span>
          <input type="number" step="0.25" value={holeIdIn} onChange={(e) => setHoleIdIn(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">Pipe OD / ID (in)</span>
          <div className="flex gap-1.5">
            <input type="number" step="0.1" value={pipeOdIn} onChange={(e) => setPipeOdIn(Number(e.target.value) || 0)} className="w-1/2 px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
            <input type="number" step="0.1" value={pipeIdIn} onChange={(e) => setPipeIdIn(Number(e.target.value) || 0)} className="w-1/2 px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
          </div>
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">Interval L (m)</span>
          <input type="number" value={sectionLengthM} onChange={(e) => setSectionLengthM(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">Surf. Vol (m³)</span>
          <input type="number" value={surfaceVolM3} onChange={(e) => setSurfaceVolM3(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">Dial θ600 (hyp.)</span>
          <input type="number" value={fann600} onChange={(e) => setFann600(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">Dial θ300 (hyp.)</span>
          <input type="number" value={fann300} onChange={(e) => setFann300(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
        </label>
        <label className="space-y-1">
          <span className="text-[10.5px] text-slate-400">Ann. ΔP (psi, hyp.)</span>
          <input type="number" value={annularFrictionPsig} onChange={(e) => setAnnularFrictionPsig(Number(e.target.value) || 0)} className="w-full px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-white font-mono-tech" />
        </label>
      </div>

      {/* 7 Transparent Equation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {cards.map((card) => (
          <div
            key={card.id}
            className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-xs font-bold text-white">{card.title}</h4>
              <span
                className={`text-[10px] font-mono-tech px-1.5 py-0.5 rounded border ${
                  card.status === 'VALID'
                    ? 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10'
                    : 'text-amber-300 border-amber-500/40 bg-amber-500/10'
                }`}
              >
                {card.status}
              </span>
            </div>
            <div className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-800 font-mono-tech text-[11px] text-cyan-300">
              {card.equation}
            </div>
            <div className="text-[11px] text-slate-400">
              <strong>Inputs:</strong> {card.inputsSummary}
            </div>
            <div className="pt-1 flex items-baseline justify-between gap-2 border-t border-slate-800">
              <span className="text-[11px] text-slate-400">{card.outputLabel}</span>
              <span className="text-sm font-bold font-mono-tech text-white">{card.outputValue}</span>
            </div>
            <p className="text-[10.5px] text-slate-400 leading-relaxed">
              <strong>Assumptions ({card.units}):</strong> {card.assumptions}
            </p>
            {card.note && (
              <p className="text-[10.5px] text-amber-300 leading-relaxed">{card.note}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
