import { useEffect, useState } from 'react';
import { Calculator, Info, Layers, Table2 } from 'lucide-react';
import { getDerivedDragSpread } from '../../data/bucs151hModule04Data';
import type {
  FrictionSectionData,
  FrictionSectionId,
  Module04AnimState,
  OperationKey,
} from '../../types/module04';
import { FrictionTagBadge } from './FrictionTagBadge';
import { OriginalLandmarkChartPanel } from './OriginalLandmarkChartPanel';
import { SectionChartsPanel } from './SectionChartsPanel';
import { WellboreMechanicalSchematic } from './WellboreMechanicalSchematic';

interface FrictionSectionDashboardProps {
  section: FrictionSectionData;
  anim: Module04AnimState;
  reducedMotion: boolean;
  onSelectSection: (id: FrictionSectionId) => void;
}

export function FrictionSectionDashboard({
  section,
  anim,
  reducedMotion,
  onSelectSection,
}: FrictionSectionDashboardProps) {
  const [selectedOpKey, setSelectedOpKey] = useState<OperationKey>(
    section.operations[0]?.key ?? 'pooh'
  );

  // Ensure selected operation exists when switching sections (e.g., 7" casing only has POOH & RIH)
  useEffect(() => {
    if (!section.operations.some((o) => o.key === selectedOpKey)) {
      setSelectedOpKey(section.operations[0]?.key ?? 'pooh');
    }
  }, [section, selectedOpKey]);

  const peakWohOp = section.operations.reduce((a, b) => (b.wohKn > a.wohKn ? b : a));
  const peakTorqueOp = section.operations.reduce((a, b) => (b.torqueNm > a.torqueNm ? b : a));
  const hookCond = section.conditions.find((c) => c.key === 'hook_weight');
  const rigCapCond = section.conditions.find((c) => c.key === 'rig_capacity');
  const dragSpread = getDerivedDragSpread(section);

  return (
    <div className="space-y-4">
      {/* Section Title Header */}
      <section className={`bg-slate-900 border ${section.accentBorderClass} rounded-2xl p-4 space-y-3`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Layers className={`w-4 h-4 ${section.accentTextClass}`} />
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                {section.title}
              </h2>
              <FrictionTagBadge category="SOURCE DATA" compact />
            </div>
            <p className="text-xs text-slate-400">{section.subtitle}</p>
          </div>
          <div className={`px-3 py-1.5 rounded-lg border ${section.accentBorderClass} ${section.accentBgClass} text-xs font-mono-tech font-bold ${section.accentTextClass}`}>
            {section.depthLabel}: {section.depthValueM.toLocaleString()} m
          </div>
        </div>

        {/* KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-1">
          <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
            <div className="text-[10px] text-slate-400">Section Size</div>
            <div className={`text-sm font-bold font-mono-tech mt-0.5 ${section.accentTextClass}`}>
              {section.holeOrCasingSize}
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
            <div className="text-[10px] text-slate-400">{section.depthLabel}</div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
              {section.depthValueM.toLocaleString()} m
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
            <div className="text-[10px] text-slate-400">Peak WOH ({peakWohOp.item})</div>
            <div className="text-sm font-bold font-mono-tech text-white mt-0.5">
              {peakWohOp.wohKn.toFixed(1)} kN
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
            <div className="text-[10px] text-slate-400">Peak Torque ({peakTorqueOp.item})</div>
            <div className="text-sm font-bold font-mono-tech text-amber-300 mt-0.5">
              {peakTorqueOp.torqueNm.toFixed(1)} N.m
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
            <div className="text-[10px] text-slate-400">Hook + Top Drive</div>
            <div className="text-sm font-bold font-mono-tech text-slate-200 mt-0.5">
              {hookCond?.valueDisplay}
            </div>
          </div>
          <div className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2">
            <div className="text-[10px] text-slate-400">Rig Lifting Cap.</div>
            <div className="text-sm font-bold font-mono-tech text-sky-300 mt-0.5">
              {rigCapCond?.valueDisplay}
            </div>
          </div>
        </div>
      </section>

      {/* Source Table + Derived Drag Spread + Calculating Conditions */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Exact Source Engineering Table */}
        <section className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Table2 className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-bold text-white">
                Analyzed Loading Results ({section.shortLabel})
              </h3>
            </div>
            <FrictionTagBadge category="SOURCE DATA" compact />
          </div>
          <p className="text-[11px] text-slate-400">
            Click any operation row to highlight its loading value in the charts and 2D wellbore schematic.
          </p>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                  <th className="text-left px-3 py-2.5 font-semibold">Item</th>
                  <th className="text-right px-3 py-2.5 font-semibold">WOH (kN)</th>
                  <th className="text-right px-3 py-2.5 font-semibold">Torque (N.m)</th>
                </tr>
              </thead>
              <tbody>
                {section.operations.map((op) => {
                  const isSel = op.key === selectedOpKey;
                  return (
                    <tr
                      key={op.key}
                      onClick={() => setSelectedOpKey(op.key)}
                      className={`border-b border-slate-800/70 last:border-b-0 transition cursor-pointer ${
                        isSel
                          ? 'bg-slate-800/90 text-white'
                          : 'bg-slate-900 hover:bg-slate-800/45 text-slate-200'
                      }`}
                    >
                      <td className="px-3 py-2.5 font-semibold">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: isSel ? '#fbbf24' : section.accentHex }}
                          />
                          {op.item}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-tech font-bold">
                        {op.wohKn.toFixed(1)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono-tech">
                        <span className={op.torqueNm === 0 ? 'text-slate-400' : 'text-amber-300 font-bold'}>
                          {op.torqueNm.toFixed(1)}
                        </span>
                        {op.torqueNote && (
                          <span className="block text-[10px] font-sans text-amber-300/90">
                            ({op.torqueNote})
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Derived POOH - RIH Drag Spread */}
          {dragSpread && (
            <div className="bg-slate-950 border border-sky-500/35 rounded-xl p-3 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-300">
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Derived Axial Drag Spread (POOH − RIH)</span>
                </div>
                <FrictionTagBadge category="DERIVED DATA" compact />
              </div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-[11px] font-mono-tech text-slate-300">
                  {dragSpread.formula}
                </span>
                <span className="text-sm font-extrabold font-mono-tech text-sky-300">
                  {dragSpread.deltaKn.toFixed(1)} kN
                </span>
              </div>
              <p className="text-[10.5px] text-slate-400">
                Computed directly from verified POOH and RIH hook-load rows — not a separate field measurement.
              </p>
            </div>
          )}
        </section>

        {/* Calculating Conditions Grid */}
        <section className="xl:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-white">
              Calculating Conditions ({section.shortLabel})
            </h3>
            <FrictionTagBadge category="SOURCE DATA" compact />
          </div>
          <p className="text-[11px] text-slate-400">
            Exact modeling inputs stated for this section, preserving original engineering units and missing-value transparency.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {section.conditions.map((cond) => (
              <div
                key={cond.key}
                className={`rounded-xl border px-3 py-2.5 ${
                  cond.isMissing
                    ? 'bg-slate-950/60 border-amber-500/30'
                    : 'bg-slate-950 border-slate-800'
                }`}
              >
                <div className="text-[10.5px] text-slate-400 leading-snug">{cond.label}</div>
                <div
                  className={`mt-1 font-bold ${
                    cond.isMissing
                      ? 'text-[11px] italic text-amber-300 font-sans'
                      : 'text-sm font-mono-tech text-white'
                  }`}
                >
                  {cond.valueDisplay}
                </div>
              </div>
            ))}
          </div>

          {/* Section Engineering Summary */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 flex items-start gap-2.5">
            <Info className={`w-4 h-4 shrink-0 mt-0.5 ${section.accentTextClass}`} />
            <div className="text-xs text-slate-300 leading-relaxed">
              <strong className="text-white">Section Summary: </strong>
              {section.engineeringSummary}
            </div>
          </div>
        </section>
      </div>

      {/* Interactive Bar Charts */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <SectionChartsPanel
          section={section}
          selectedOpKey={selectedOpKey}
          onSelectOp={setSelectedOpKey}
        />
      </section>

      {/* Focused 2D Wellbore Schematic */}
      <WellboreMechanicalSchematic
        anim={anim}
        reducedMotion={reducedMotion}
        activeSectionId={section.id}
        selectedOpKey={selectedOpKey}
        onSelectSection={onSelectSection}
        onSelectOp={(key) => {
          if (section.operations.some((o) => o.key === key)) {
            setSelectedOpKey(key);
          }
        }}
      />

      {/* Original Cropped Landmark Engineering Charts */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <OriginalLandmarkChartPanel
          sectionTitle={section.title}
          charts={section.originalCharts}
          missingNote={section.missingChartNote}
        />
      </section>
    </div>
  );
}
