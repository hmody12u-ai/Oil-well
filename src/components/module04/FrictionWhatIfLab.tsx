import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import { useState } from 'react';
import { FRICTION_SECTION_LIST, FRICTION_SECTIONS } from '../../data/bucs151hModule04Data';
import { WHATIF_PRESETS } from '../../data/module04WellboreGuide';
import { getBaselineInputsForSection } from '../../engine/frictionWhatIfEngine';
import type {
  FrictionSectionId,
  ManualWhatIfInputs,
  Module04AnimState,
  OperationKey,
  WhatIfSummary,
} from '../../types/module04';
import { FrictionTagBadge } from './FrictionTagBadge';
import { WellboreMechanicalSchematic } from './WellboreMechanicalSchematic';

interface FrictionWhatIfLabProps {
  inputs: ManualWhatIfInputs;
  summary: WhatIfSummary;
  anim: Module04AnimState;
  reducedMotion: boolean;
  onChangeInputs: (next: ManualWhatIfInputs) => void;
  onSelectSection: (sectionId: FrictionSectionId) => void;
  onResetToBaseline: () => void;
}

interface ControlFieldProps {
  labelAr: string;
  labelEn: string;
  value: number;
  baseValue: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  hintAr: string;
  disabled?: boolean;
  onChange: (val: number) => void;
}

function ControlField({
  labelAr,
  labelEn,
  value,
  baseValue,
  min,
  max,
  step,
  unit,
  hintAr,
  disabled,
  onChange,
}: ControlFieldProps) {
  const changed = Math.abs(value - baseValue) > 0.001;
  return (
    <div
      className={`rounded-xl border p-3 space-y-2 transition ${
        disabled
          ? 'bg-slate-950/50 border-slate-800/60 opacity-60'
          : changed
            ? 'bg-slate-950 border-fuchsia-500/55'
            : 'bg-slate-950 border-slate-800'
      }`}
    >
      <div className="flex items-start justify-between gap-2" dir="rtl">
        <div className="min-w-0">
          <div className="text-xs font-bold text-white leading-snug">{labelAr}</div>
          <div className="text-[10px] font-mono-tech text-slate-400" dir="ltr">
            {labelEn} {unit ? `(${unit})` : ''}
          </div>
        </div>
        <input
          type="number"
          dir="ltr"
          disabled={disabled}
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value);
            if (!Number.isNaN(parsed)) {
              onChange(Math.max(min, Math.min(max, parsed)));
            }
          }}
          className="w-24 px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono-tech font-bold text-white text-right focus:outline-none focus:border-fuchsia-400"
        />
      </div>

      <input
        type="range"
        disabled={disabled}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-fuchsia-400 cursor-pointer"
      />

      <div className="flex items-center justify-between gap-2 text-[10px]">
        <span className="font-mono-tech text-slate-400">
          Source: {baseValue} {unit}
        </span>
        {changed && !disabled && (
          <span className="font-mono-tech font-bold text-fuchsia-300">
            Δ {(value - baseValue) >= 0 ? '+' : ''}
            {(value - baseValue).toFixed(step < 1 ? 2 : 0)} {unit}
          </span>
        )}
      </div>
      <p className="text-[10.5px] text-slate-400 leading-relaxed" dir="rtl">
        {hintAr}
      </p>
    </div>
  );
}

export function FrictionWhatIfLab({
  inputs,
  summary,
  anim,
  reducedMotion,
  onChangeInputs,
  onSelectSection,
  onResetToBaseline,
}: FrictionWhatIfLabProps) {
  const [selectedOp, setSelectedOp] = useState<OperationKey>('pooh');
  const [showAllSteps, setShowAllSteps] = useState(true);

  const base = getBaselineInputsForSection(inputs.sectionId);
  const sec = FRICTION_SECTIONS[inputs.sectionId];
  const isCasing = sec.isCasingRun;

  const update = <K extends keyof ManualWhatIfInputs>(key: K, value: ManualWhatIfInputs[K]) => {
    onChangeInputs({ ...inputs, [key]: value });
  };

  const statusClasses =
    summary.statusLevel === 'critical'
      ? 'bg-rose-950/50 border-rose-500/60 text-rose-100'
      : summary.statusLevel === 'watch'
        ? 'bg-amber-950/50 border-amber-500/60 text-amber-100'
        : 'bg-emerald-950/40 border-emerald-500/50 text-emerald-100';

  const statusBadgeColor =
    summary.statusLevel === 'critical'
      ? 'text-rose-300'
      : summary.statusLevel === 'watch'
        ? 'text-amber-300'
        : 'text-emerald-300';

  const activeOpComp =
    summary.operations.find((o) => o.key === selectedOp) ?? summary.operations[0];

  const maxWohChart = Math.max(2000, summary.simPeakWohKn * 1.15);
  const maxTorqueChart = Math.max(14000, summary.simPeakTorqueNm * 1.15);

  return (
    <div className="space-y-4">
      {/* Header & Honest Scope Notice */}
      <section className="bg-slate-900 border border-fuchsia-500/40 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1" dir="rtl">
            <div className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-fuchsia-400" />
              <h2 className="text-base sm:text-lg font-extrabold text-white">
                مختبر المعطيات اليدوية وتجربة «ماذا لو؟» (Manual What-If Lab)
              </h2>
              <FrictionTagBadge category="SIMULATED ESTIMATE" compact />
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
              غيّر أي قيمة يدوياً (معامل الاحتكاك، وزن البت WOB، عزم البت، سرعة الدوران RPM، الطفو، سرعة السحب، قدرة البرج...) وشاهد فوراً <strong className="text-white">شنو راح يختلف بالأرقام والرسوم وداخل البئر</strong> مقارنةً ببيانات بئر BUCS-151H الأصلية.
            </p>
          </div>
          <button
            type="button"
            onClick={onResetToBaseline}
            className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer transition shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة للبيانات الأصلية</span>
          </button>
        </div>

        {/* Section Switcher & Quick Presets */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-400 mr-1">Section:</span>
            {FRICTION_SECTION_LIST.map((s) => {
              const active = inputs.sectionId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onSelectSection(s.id);
                    if (!s.operations.some((o) => o.key === selectedOp)) {
                      setSelectedOp('pooh');
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                    active
                      ? `${s.accentBgClass} ${s.accentTextClass} ${s.accentBorderClass}`
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {s.shortLabel}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5" dir="rtl">
            <span className="text-[11px] font-semibold text-slate-400 ml-1">سيناريوهات جاهزة:</span>
            {WHATIF_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChangeInputs(preset.apply(base))}
                title={preset.descriptionAr}
                className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-700 text-[11px] font-semibold text-slate-200 cursor-pointer transition"
              >
                {preset.nameAr}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Live Engineering Status Alert */}
      <section className={`rounded-2xl border p-4 flex items-start gap-3 ${statusClasses}`} dir="rtl">
        {summary.statusLevel === 'safe' ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        ) : (
          <AlertTriangle className={`w-5 h-5 shrink-0 mt-0.5 ${statusBadgeColor}`} />
        )}
        <div className="space-y-1.5 text-xs leading-relaxed flex-1">
          <div className={`text-sm font-extrabold ${statusBadgeColor}`}>
            {summary.statusTitleAr}
          </div>
          <p className="text-slate-200">{summary.statusSummaryAr}</p>
          <ul className="space-y-1 pt-1 list-disc list-inside text-slate-200">
            {summary.keyDiffsAr.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Manual Parameter Controls Grid */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2" dir="rtl">
          <h3 className="text-sm font-bold text-white">
            أدخل القيم يدوياً أو حرّك المؤشرات ({sec.shortLabel})
          </h3>
          <span className="text-[11px] text-slate-400">
            أي خانة تتغير يتلون إطارها بالبنفسجي وتظهر قيمة الفرق (Δ) فوراً
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
          <ControlField
            labelAr="معامل احتكاك البطانة"
            labelEn="Casing FF"
            value={inputs.casingFf}
            baseValue={base.casingFf}
            min={0.10}
            max={0.65}
            step={0.01}
            unit="μ"
            hintAr="احتكاك الفولاذ مع الفولاذ (كلما ارتفع زاد الشد والعزم)."
            onChange={(v) => update('casingFf', v)}
          />
          <ControlField
            labelAr="معامل احتكاك المفتوح"
            labelEn="Open-Hole FF"
            value={inputs.openHoleFf}
            baseValue={base.openHoleFf}
            min={0.12}
            max={0.75}
            step={0.01}
            unit="μ"
            hintAr="احتكاك الصخر المكشوف والفتات (يرتفع إذا ساء التنظيف)."
            onChange={(v) => update('openHoleFf', v)}
          />
          <ControlField
            labelAr="معامل الطفو في الطين"
            labelEn="Buoyancy Factor"
            value={inputs.buoyancyFactor}
            baseValue={base.buoyancyFactor}
            min={0.65}
            max={1.00}
            step={0.01}
            unit="BF"
            hintAr="كلما زادت كثافة الطين يقل BF فيخف وزن الخيط والاحتكاك."
            onChange={(v) => update('buoyancyFactor', v)}
          />
          <ControlField
            labelAr="عزم رأس الحفر"
            labelEn="Bit Torque"
            value={inputs.bitTorqueNm}
            baseValue={base.bitTorqueNm}
            min={0}
            max={10000}
            step={100}
            unit="N.m"
            disabled={isCasing}
            hintAr={isCasing ? 'غير منطبق في مرحلة إنزال البطانة.' : 'يُضاف مباشرةً 1:1 على عزم التوب درايف السطحي.'}
            onChange={(v) => update('bitTorqueNm', v)}
          />
          <ControlField
            labelAr="سرعة الدوران"
            labelEn="Rotary RPM"
            value={inputs.rpm}
            baseValue={base.rpm}
            min={0}
            max={140}
            step={5}
            unit="rpm"
            disabled={isCasing}
            hintAr={isCasing ? 'لا يوجد دوران حفر في بطانة 7".' : 'تؤثر على احتكاك الدوران وسرعة أنيميشن المخطط.'}
            onChange={(v) => update('rpm', v)}
          />
          <ControlField
            labelAr="سرعة حركة الخيط"
            labelEn="String Speed"
            value={inputs.stringSpeedMpm}
            baseValue={base.stringSpeedMpm}
            min={5}
            max={60}
            step={1}
            unit="m/min"
            hintAr="زيادة السرعة تزيد السحب الديناميكي وخطر Surge/Swab."
            onChange={(v) => update('stringSpeedMpm', v)}
          />
          <ControlField
            labelAr="وزن البت (انزلاقي)"
            labelEn="WOB Sliding"
            value={inputs.wobSlidingT}
            baseValue={base.wobSlidingT}
            min={0}
            max={25}
            step={0.5}
            unit="T"
            disabled={isCasing}
            hintAr={isCasing ? 'غير متوفر في المصدر للبطانة.' : 'يزيد ضغط الانزلاق ويُخفض جزءاً من WOH القابل للقراءة.'}
            onChange={(v) => update('wobSlidingT', v)}
          />
          <ControlField
            labelAr="وزن البت (دوراني)"
            labelEn="WOB Rotating"
            value={inputs.wobRotatingT}
            baseValue={base.wobRotatingT}
            min={0}
            max={25}
            step={0.5}
            unit="T"
            disabled={isCasing}
            hintAr={isCasing ? 'غير متوفر في المصدر للبطانة.' : 'يُنقل للبت بكفاءة أعلى أثناء الدوران مع زيادة طفيفة بالعزم.'}
            onChange={(v) => update('wobRotatingT', v)}
          />
          <ControlField
            labelAr="وزن الهوك والتوب درايف"
            labelEn="Hook + Top Drive"
            value={inputs.hookWeightT}
            baseValue={base.hookWeightT}
            min={10}
            max={80}
            step={1}
            unit="T"
            hintAr="وزن ثابت لا يتأثر بالطفو ويُضاف مباشرةً لجميع القراءات."
            onChange={(v) => update('hookWeightT', v)}
          />
          <ControlField
            labelAr="قدرة رفع البرج"
            labelEn="Rig Capacity"
            value={inputs.rigCapacityT}
            baseValue={base.rigCapacityT}
            min={200}
            max={750}
            step={10}
            unit="T"
            hintAr="نستخدمها لحساب نسبة الأمان والاستهلاك % لأعلى حمل WOH."
            onChange={(v) => update('rigCapacityT', v)}
          />
        </div>
      </section>

      {/* Side-by-Side KPI Impact Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400">Peak WOH (Baseline → Manual)</div>
          <div className="text-lg font-extrabold font-mono-tech text-white">
            {summary.simPeakWohKn.toFixed(1)} <span className="text-xs text-slate-400">kN</span>
          </div>
          <div className="text-[11px] font-mono-tech flex items-center gap-1 text-slate-300">
            <span>Source: {summary.basePeakWohKn.toFixed(1)} kN</span>
            <span className={summary.simPeakWohKn > summary.basePeakWohKn ? 'text-amber-300' : 'text-emerald-300'}>
              ({summary.simPeakWohKn - summary.basePeakWohKn >= 0 ? '+' : ''}
              {(summary.simPeakWohKn - summary.basePeakWohKn).toFixed(1)})
            </span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400">POOH − RIH Drag Spread</div>
          <div className="text-lg font-extrabold font-mono-tech text-sky-300">
            {summary.simDragSpreadKn.toFixed(1)} <span className="text-xs text-slate-400">kN</span>
          </div>
          <div className="text-[11px] font-mono-tech flex items-center gap-1 text-slate-300">
            <span>Source: {summary.baseDragSpreadKn.toFixed(1)} kN</span>
            <span className={summary.deltaDragSpreadKn > 0 ? 'text-rose-300' : 'text-emerald-300'}>
              ({summary.deltaDragSpreadKn >= 0 ? '+' : ''}{summary.deltaDragSpreadKn.toFixed(1)})
            </span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400">Peak Surface Torque</div>
          <div className="text-lg font-extrabold font-mono-tech text-amber-300">
            {summary.simPeakTorqueNm.toFixed(1)} <span className="text-xs text-slate-400">N.m</span>
          </div>
          <div className="text-[11px] font-mono-tech flex items-center gap-1 text-slate-300">
            <span>Source: {summary.basePeakTorqueNm.toFixed(1)}</span>
            <span className={summary.simPeakTorqueNm > summary.basePeakTorqueNm ? 'text-rose-300' : 'text-emerald-300'}>
              ({summary.simPeakTorqueNm - summary.basePeakTorqueNm >= 0 ? '+' : ''}
              {(summary.simPeakTorqueNm - summary.basePeakTorqueNm).toFixed(1)})
            </span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-1">
          <div className="text-[11px] text-slate-400">Rig Lifting Utilization</div>
          <div className={`text-lg font-extrabold font-mono-tech ${statusBadgeColor}`}>
            {summary.simRigUtilPct.toFixed(1)}%
          </div>
          <div className="text-[11px] font-mono-tech text-slate-300">
            Source: {summary.baseRigUtilPct.toFixed(1)}% · Cap {summary.rigCapacityKn.toFixed(0)} kN
          </div>
          <div className="h-2 rounded-full bg-slate-800 overflow-hidden mt-1">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.min(100, summary.simRigUtilPct)}%`,
                backgroundColor:
                  summary.statusLevel === 'critical'
                    ? '#f43f5e'
                    : summary.statusLevel === 'watch'
                      ? '#f59e0b'
                      : '#10b981',
              }}
            />
          </div>
        </div>
      </section>

      {/* Baseline vs Manual Comparison Table + Paired Bars */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2" dir="rtl">
          <h3 className="text-sm font-bold text-white">
            مقارنة تفصيلية: القيم الأصلية (BUCS-151H) مقابل معطياتك اليدوية
          </h3>
          <div className="flex items-center gap-2">
            <FrictionTagBadge category="SOURCE DATA" compact />
            <FrictionTagBadge category="SIMULATED ESTIMATE" compact />
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="bg-slate-950 border-b border-slate-800 text-slate-400">
                <th className="text-left px-3 py-2.5">Operation</th>
                <th className="text-right px-3 py-2.5">Source WOH</th>
                <th className="text-right px-3 py-2.5 text-fuchsia-300">Manual WOH</th>
                <th className="text-right px-3 py-2.5">Δ WOH</th>
                <th className="text-right px-3 py-2.5">Source Torque</th>
                <th className="text-right px-3 py-2.5 text-fuchsia-300">Manual Torque</th>
                <th className="text-right px-3 py-2.5">Δ Torque</th>
              </tr>
            </thead>
            <tbody>
              {summary.operations.map((op) => {
                const isSel = op.key === selectedOp;
                return (
                  <tr
                    key={op.key}
                    onClick={() => setSelectedOp(op.key)}
                    className={`border-b border-slate-800/70 last:border-b-0 cursor-pointer transition ${
                      isSel ? 'bg-slate-800/90' : 'bg-slate-900 hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="px-3 py-2.5 font-semibold text-white">
                      {op.item}
                      {op.torqueNote && (
                        <span className="ml-1 text-[10px] text-amber-300">({op.torqueNote})</span>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tech text-slate-300">
                      {op.baseWohKn.toFixed(1)} kN
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tech font-bold text-white">
                      {op.simWohKn.toFixed(1)} kN
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tech">
                      <span
                        className={`inline-flex items-center gap-0.5 ${
                          Math.abs(op.deltaWohKn) < 0.2
                            ? 'text-slate-400'
                            : op.deltaWohKn > 0
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                        }`}
                      >
                        {op.deltaWohKn > 0.2 && <ArrowUpRight className="w-3 h-3" />}
                        {op.deltaWohKn < -0.2 && <ArrowDownRight className="w-3 h-3" />}
                        {op.deltaWohKn >= 0 ? '+' : ''}
                        {op.deltaWohKn.toFixed(1)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tech text-slate-300">
                      {op.baseTorqueNm.toFixed(1)} N.m
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tech font-bold text-amber-300">
                      {op.simTorqueNm.toFixed(1)} N.m
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-tech">
                      <span
                        className={
                          Math.abs(op.deltaTorqueNm) < 0.5
                            ? 'text-slate-400'
                            : op.deltaTorqueNm > 0
                              ? 'text-rose-300'
                              : 'text-emerald-300'
                        }
                      >
                        {op.deltaTorqueNm >= 0 ? '+' : ''}
                        {op.deltaTorqueNm.toFixed(1)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Paired Visual Bar Chart for Active Operation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
            <div className="text-xs font-bold text-white">
              WOH Comparison — {activeOpComp.item} (kN)
            </div>
            <div className="space-y-1.5 text-[11px] font-mono-tech">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-emerald-300">Source Baseline</span>
                  <span className="text-white">{activeOpComp.baseWohKn.toFixed(1)} kN</span>
                </div>
                <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full transition-all duration-300" style={{ width: `${Math.min(100, (activeOpComp.baseWohKn / maxWohChart) * 100)}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-fuchsia-300">Your Manual Input</span>
                  <span className="text-white">{activeOpComp.simWohKn.toFixed(1)} kN</span>
                </div>
                <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-fuchsia-400 rounded-full transition-all duration-300" style={{ width: `${Math.min(100, (activeOpComp.simWohKn / maxWohChart) * 100)}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
            <div className="text-xs font-bold text-white">
              Torque Comparison — {activeOpComp.item} (N.m)
            </div>
            <div className="space-y-1.5 text-[11px] font-mono-tech">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-emerald-300">Source Baseline</span>
                  <span className="text-amber-300">{activeOpComp.baseTorqueNm.toFixed(1)} N.m</span>
                </div>
                <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full transition-all duration-300" style={{ width: `${Math.min(100, (activeOpComp.baseTorqueNm / maxTorqueChart) * 100)}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-fuchsia-300">Your Manual Input</span>
                  <span className="text-amber-300">{activeOpComp.simTorqueNm.toFixed(1)} N.m</span>
                </div>
                <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-fuchsia-400 rounded-full transition-all duration-300" style={{ width: `${Math.min(100, (activeOpComp.simTorqueNm / maxTorqueChart) * 100)}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live 2D Schematic Reacting to Manual Inputs */}
      <WellboreMechanicalSchematic
        anim={anim}
        reducedMotion={reducedMotion}
        activeSectionId={inputs.sectionId}
        selectedOpKey={selectedOp}
        onSelectSection={(id) => {
          onSelectSection(id);
          if (!FRICTION_SECTIONS[id].operations.some((o) => o.key === selectedOp)) {
            setSelectedOp('pooh');
          }
        }}
        onSelectOp={setSelectedOp}
        liveInputs={inputs}
        liveSummary={summary}
      />

      {/* Transparent Step-by-Step Worked Calculations */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3" dir="rtl">
        <button
          type="button"
          onClick={() => setShowAllSteps((v) => !v)}
          className="w-full flex items-center justify-between gap-2 text-right cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-sky-400" />
            <h3 className="text-sm font-bold text-white">
              شرح تفصيلي ممل لكل خطوة حسابية (مع الأرقام الحية والمعادلات)
            </h3>
          </div>
          {showAllSteps ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {showAllSteps && (
          <div className="space-y-2.5 pt-1">
            {summary.steps.map((st) => (
              <div
                key={st.stepNumber}
                className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-sky-500/20 border border-sky-400/50 text-sky-300 text-xs font-mono-tech font-bold flex items-center justify-center">
                      {st.stepNumber}
                    </span>
                    <span className="text-xs font-bold text-white">{st.titleAr}</span>
                  </div>
                  <span className="text-xs font-mono-tech font-extrabold text-emerald-300" dir="ltr">
                    {st.resultText}
                  </span>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 space-y-1 font-mono-tech text-[11px]" dir="ltr">
                  <div className="text-sky-300">{st.formula}</div>
                  <div className="text-slate-300">⇒ {st.substituted}</div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{st.explanationAr}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Honest Disclaimer */}
      <div className="bg-slate-900 border border-fuchsia-500/35 rounded-2xl p-4 flex items-start gap-3" dir="rtl">
        <ShieldAlert className="w-5 h-5 text-fuchsia-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 leading-relaxed space-y-1">
          <div className="font-bold text-fuchsia-300">
            تنبيه هندسي مهم (الفرق بين بيانات المصدر والمحاكاة اليدوية)
          </div>
          <p>
            بيانات BUCS-151H المرجعية (<span className="text-emerald-300 font-semibold">SOURCE DATA</span>) محفوظة كما هي بدون أي تعديل. الأرقام التي تتغير عند تحريك المؤشرات هي <span className="text-fuchsia-300 font-semibold">SIMULATED ESTIMATE</span> مبنية على نموذج حساسية فيزيائي تعليمي شفاف لمساعدتك على فهم تأثير كل متغير — وليست بديلاً عن برنامج Landmark الهندسي الرسمي.
          </p>
        </div>
      </div>
    </div>
  );
}
