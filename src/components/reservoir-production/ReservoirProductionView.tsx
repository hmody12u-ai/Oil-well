import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  MISHRIF_PAY_ZONES,
  PRESSURE_TEMP_FACTS,
  TABLE_2_1_ROWS,
} from '../../data/bucs151hModule02Data';
import { TABLE_3_2_ROWS } from '../../data/bucs151hModule03Data';
import {
  BUCS151H_CASING_SECTIONS,
  BUCS151H_FORMATIONS,
  BUCS151H_SURFACE_DATUM,
} from '../../data/bucs151hWellModelData';
import { useWellLifecycle } from '../../lib/wellLifecycleContext';
import type { ArtificialLiftType, CompletionType } from '../../types/module18';
import {
  ProductionWellXmas2D,
  type InspectableElementId,
} from './ProductionWellXmas2D';

interface ReservoirProductionViewProps {
  reducedMotion: boolean;
  onSwitchModule: (moduleId: string) => void;
}

type ControlPanelTab = 'tree' | 'reservoir';
type DataTableTab = 'mishrif' | 'tops' | 'pvt';

interface InspectorDetail {
  title: string;
  spec: string;
  description: string;
  sourceNote: string;
}

export const ReservoirProductionView: React.FC<ReservoirProductionViewProps> = ({
  reducedMotion,
  onSwitchModule,
}) => {
  const { params, results, decisions, updateParam } = useWellLifecycle();
  const shoe20 = BUCS151H_CASING_SECTIONS.find((c) => c.id === 'csg-20')?.bottomMdM ?? 120;
  const shoe1338 = BUCS151H_CASING_SECTIONS.find((c) => c.id === 'csg-13-38')?.bottomMdM ?? 2177.7;
  const shoe958 = BUCS151H_CASING_SECTIONS.find((c) => c.id === 'csg-9-58-s4')?.bottomMdM ?? 2826.3;
  const lfMb5Top = BUCS151H_FORMATIONS.find((f) => f.id === 'lf-mb5')?.topTvdRtkb ?? 2097.7;
  const [selectedId, setSelectedId] = useState<InspectableElementId>('mishrif-mb21');
  const [valveOpen, setValveOpen] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [controlTab, setControlTab] = useState<ControlPanelTab>('reservoir');
  const [dataTab, setDataTab] = useState<DataTableTab>('mishrif');
  const [timeSec, setTimeSec] = useState(0);

  // Smooth RAF clock driving animated flow inside the wellbore and separator
  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setTimeSec((now - start) / 1000);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  // Playback loop stepping across the 60-month production forecast
  useEffect(() => {
    if (!playing || reducedMotion) return;
    const id = window.setInterval(() => {
      setSelectedMonth((m) => (m >= results.forecast.length - 1 ? 0 : m + 1));
    }, 340);
    return () => window.clearInterval(id);
  }, [playing, reducedMotion, results.forecast.length]);

  const activePoint =
    results.forecast[Math.min(results.forecast.length - 1, Math.max(0, selectedMonth))] ??
    results.forecast[0];
  const lastPoint = results.forecast[results.forecast.length - 1] ?? activePoint;

  const displayOil = valveOpen ? activePoint.qOilStbd : 0;
  const displayWater = valveOpen ? activePoint.qWaterStbd : 0;
  const displayGas = valveOpen ? activePoint.qGasMmscfd : 0;
  const displayWc = activePoint.waterCutPct;
  const displayPres = activePoint.resPressurePsig;
  const maxMonths = Math.max(12, results.forecast.length - 1);

  const inspectorMap: Record<InspectableElementId, InspectorDetail> = useMemo(
    () => ({
      xmas: {
        title: 'Surface Christmas Tree & Choke',
        spec: `WHP ${params.wellheadPressurePsig} psig · Choke ${params.chokeSize64th}/64" · ${valveOpen ? 'Open' : 'Shut-In'}`,
        description:
          'Controls surface production rate, houses master/wing/swab valves, and safely isolates the wellhead for shut-in or intervention.',
        sourceNote: 'Illustrative surface equipment · deferred outside BUCS-151H drilling program',
      },
      separator: {
        title: '3-Phase Test Separator',
        spec: `Oil ${displayOil.toLocaleString()} STB/d · Gas ${displayGas.toFixed(2)} MMscf/d · Water ${displayWater.toLocaleString()} BWPD`,
        description:
          'Separates produced multiphase fluid into stabilized crude oil, formation water, and associated gas streams for well testing.',
        sourceNote: 'Simulated surface metering output',
      },
      tubing: {
        title: 'Production Tubing String',
        spec: `${params.tubingOdIn}" OD / ${params.tubingIdIn.toFixed(3)}" ID`,
        description:
          'Primary conduit carrying hydrocarbons from the packer up to the Christmas Tree while protecting the 7" liner from corrosion and pressure.',
        sourceNote: 'User-entered / illustrative completion string',
      },
      lift: {
        title:
          params.artificialLift === 'esp'
            ? 'Electric Submersible Pump (ESP)'
            : params.artificialLift === 'gas-lift'
              ? 'Gas-Lift Injection Valve'
              : 'Natural Reservoir Drive',
        spec:
          params.artificialLift === 'esp'
            ? `+${params.espBoostPsi} psi discharge boost`
            : params.artificialLift === 'gas-lift'
              ? `Mandrel @ ${params.gasLiftDepthMdM} m MD`
              : `P_res ${displayPres} psig`,
        description:
          params.artificialLift === 'esp'
            ? 'Adds mechanical head downhole to lift fluid when reservoir pressure drops or water cut rises.'
            : params.artificialLift === 'gas-lift'
              ? 'Injects gas into the tubing column to reduce hydrostatic fluid gradient.'
              : 'Flows under native Mishrif reservoir pressure and edge-water drive.',
        sourceNote: 'Illustrative lift selection',
      },
      packer: {
        title: 'Production Packer',
        spec: `Set @ ${params.packerDepthMdM} m MD inside 7" Liner (ID ${params.liner7IdIn}")`,
        description:
          'Seals the tubing–casing annulus above T1 so produced pressure and fluids stay inside the tubing.',
        sourceNote: '7" liner ID from BUCS-151H Sec. 5; packer setting illustrative',
      },
      lateral: {
        title: '6" Horizontal Production Lateral',
        spec: `${params.finalHoleDiameterIn}" ${params.completionType} · L = ${params.lateralLengthM.toFixed(1)} m`,
        description:
          'Open reservoir contact interval extending horizontally from T1 into T2/TD inside the Mishrif MB21 grainstone pay zone.',
        sourceNote: 'Hole size & lateral length from BUCS-151H; completion type illustrative',
      },
      casings: {
        title: 'Cemented Casing Envelope',
        spec: `20" @ ${shoe20} m · 13-3/8" @ ${shoe1338.toLocaleString()} m · 9-5/8" @ ${shoe958.toLocaleString()} m · 7" @ ${params.linerShoeMdM.toLocaleString()} m`,
        description:
          'Nested steel casing strings cemented across upper clays, fragile Lower Fars anhydrites, and caprock shales.',
        sourceNote: `${BUCS151H_SURFACE_DATUM.wellName} program Sec. 5 & Sec. 11`,
      },
      'upper-fars': {
        title: 'Upper Fars Formation',
        spec: `0 – ${lfMb5Top.toLocaleString()} m TVD/MD · Clay, shale, interbedded sand`,
        description:
          'Shallow Tertiary sequence penetrated in the 26" and 16" hole sections above the evaporite seals.',
        sourceNote: `${BUCS151H_SURFACE_DATUM.wellName} Table 3-2 (Planned tops)`,
      },
      'lower-fars': {
        title: 'Lower Fars Formation (MB5–MB1)',
        spec: `${lfMb5Top.toLocaleString()} – ${shoe958.toLocaleString()} m · Anhydrite, salt, shale`,
        description:
          'Five evaporitic members acting as regional seal; note fragile MB1 anhydrite and potential gas-cut zones.',
        sourceNote: `${BUCS151H_SURFACE_DATUM.wellName} Sec. 2.4 & Table 3-2`,
      },
      'jeribe-asmari': {
        title: 'Jeribe & Upper Asmari Formations',
        spec: 'Carbonate sequence · Non-commercial oil show noted',
        description:
          'Limestone and wackestone beds with microfractures and minor CO2 gas (0.2%–0.7%) reported in offset data.',
        sourceNote: 'BUCS-151H Sec. 2.1 & Sec. 2.4',
      },
      cretaceous: {
        title: 'Shiranish / Khasib / Tanuma',
        spec: 'Caprock shales & marly limestones',
        description:
          'Dense Cretaceous overburden sealing the underlying Mishrif carbonate reservoir complex.',
        sourceNote: 'BUCS-151H Table 3-2',
      },
      'mishrif-cap': {
        title: 'Mishrif MA, MB11 & MB12 Zones',
        spec: 'Compact limestone, mudstone & thin wackestone',
        description:
          'Upper subdivisions of the Cretaceous Mishrif reservoir sitting directly above the MB21 main pay interval.',
        sourceNote: 'BUCS-151H Sec. 2.1',
      },
      'mishrif-mb21': {
        title: 'Mishrif MB21 — Main Pay Zone',
        spec: `Top ${params.mb21TopTvdM.toFixed(1)} m TVD · φ ${(params.porosityFrac * 100).toFixed(1)}% · k_h ${params.permeabilityMd} mD · S_w ${(params.waterSaturationFrac * 100).toFixed(0)}%`,
        description:
          'Primary BUCS-151H target grainstone and packstone interval hosting the entire horizontal production lateral.',
        sourceNote: 'Top depth from BUCS-151H; φ, k_h, S_w adjustable model inputs',
      },
      'mishrif-lower': {
        title: 'Mishrif MB22, MC1 & MC2 Zones',
        spec: 'Compact mudstone barrier & basal packstone',
        description:
          'Lower Mishrif subdivisions beneath MB21 separating the main horizontal pay from deeper packstone units.',
        sourceNote: 'BUCS-151H Sec. 2.1',
      },
      aquifer: {
        title: 'South Dome Edge-Water Aquifer (OWC)',
        spec: `OWC ${params.owcSouthDomeTvdssM} m TVDSS · Standoff ${results.owcStandoffM.toFixed(1)} m`,
        description:
          'Oil–water contact providing edge-water pressure support and governing long-term water breakthrough timing.',
        sourceNote: 'OWC reference from BUCS-151H South Dome MB21 data',
      },
    }),
    [params, results, valveOpen, displayOil, displayGas, displayWater, displayPres]
  );

  const activeInfo = inspectorMap[selectedId];

  // === Chart 1: Nodal Analysis (IPR vs VLP) ===
  const nw = 460;
  const nh = 236;
  const npL = 52;
  const npR = 16;
  const npT = 18;
  const npB = 36;
  const npw = nw - npL - npR;
  const nph = nh - npT - npB;
  const maxQ = Math.max(1000, ...results.nodalCurve.map((c) => c.qLiquidStbd));
  const maxP = Math.max(params.currentPressurePsig * 1.08, ...results.nodalCurve.map((c) => c.pwfVlpPsig), 3000);
  const nx = (q: number) => npL + Math.min(1, Math.max(0, q / maxQ)) * npw;
  const ny = (p: number) => npT + nph - Math.min(1, Math.max(0, p / maxP)) * nph;
  const iprLine = results.nodalCurve.map((c) => `${nx(c.qLiquidStbd).toFixed(1)},${ny(c.pwfIprPsig).toFixed(1)}`).join(' ');
  const vlpLine = results.nodalCurve.map((c) => `${nx(c.qLiquidStbd).toFixed(1)},${ny(c.pwfVlpPsig).toFixed(1)}`).join(' ');

  // === Chart 2: 60-Month Forecast Profile ===
  const fw = 500;
  const fh = 236;
  const fpL = 52;
  const fpR = 44;
  const fpT = 18;
  const fpB = 36;
  const fpw = fw - fpL - fpR;
  const fph = fh - fpT - fpB;
  const maxRate = Math.max(500, ...results.forecast.map((d) => Math.max(d.qOilStbd, d.qWaterStbd))) * 1.15;
  const fx = (m: number) => fpL + (m / maxMonths) * fpw;
  const fyRate = (r: number) => fpT + fph - (r / maxRate) * fph;
  const fyWc = (wc: number) => fpT + fph - (wc / 100) * fph;
  const oilLine = results.forecast.map((d) => `${fx(d.month).toFixed(1)},${fyRate(d.qOilStbd).toFixed(1)}`).join(' ');
  const waterLine = results.forecast.map((d) => `${fx(d.month).toFixed(1)},${fyRate(d.qWaterStbd).toFixed(1)}`).join(' ');
  const wcLine = results.forecast.map((d) => `${fx(d.month).toFixed(1)},${fyWc(d.waterCutPct).toFixed(1)}`).join(' ');

  return (
    <div className="flex-1 max-w-[1440px] w-full mx-auto px-4 py-5 space-y-5">
      {/* Clean Page Heading & Quiet Unboxed Metadata */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1 min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight text-balance">
            Reservoir, X-mas Tree &amp; Oil Production Hub
          </h2>
          <p className="text-xs text-slate-400">
            {BUCS151H_SURFACE_DATUM.wellName} · {BUCS151H_SURFACE_DATUM.field} · Pad {BUCS151H_SURFACE_DATUM.pad} · Synced with {decisions.length} shared engineering records &amp; BU-1 PVT
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs shrink-0">
          <button
            type="button"
            onClick={() => onSwitchModule('module02')}
            className="px-3 py-1.5 rounded-md border border-slate-700 hover:border-slate-500 text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>Geology</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
          </button>
          <button
            type="button"
            onClick={() => onSwitchModule('module03')}
            className="px-3 py-1.5 rounded-md border border-slate-700 hover:border-slate-500 text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>21 Tops</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
          </button>
          <button
            type="button"
            onClick={() => onSwitchModule('module13')}
            className="px-3 py-1.5 rounded-md border border-slate-700 hover:border-slate-500 text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>Wellhead</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
          </button>
          <button
            type="button"
            onClick={() => onSwitchModule('module18')}
            className="px-3 py-1.5 rounded-md border border-slate-700 hover:border-slate-500 text-slate-200 flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <span>Part 18 Report</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* 5-Column Tabular Telemetry Ribbon */}
      <section aria-label="Live reservoir and production metrics" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
          <div className="text-[11px] text-slate-400">Oil rate (model)</div>
          <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
            <span className="text-2xl font-semibold text-amber-300">{displayOil.toLocaleString()}</span>
            <span className="text-[11px] text-slate-400">STB/d</span>
          </div>
          <div className="text-[10.5px] font-mono tabular-nums text-slate-400 mt-0.5">
            Cum {activePoint.cumOilMMstb.toFixed(2)} MMstb
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
          <div className="text-[11px] text-slate-400">Water cut</div>
          <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
            <span className="text-2xl font-semibold text-cyan-300">{displayWc.toFixed(1)}</span>
            <span className="text-[11px] text-slate-400">%</span>
          </div>
          <div className="text-[10.5px] font-mono tabular-nums text-slate-400 mt-0.5">
            {displayWater.toLocaleString()} BWPD
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
          <div className="text-[11px] text-slate-400">Associated gas</div>
          <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
            <span className="text-2xl font-semibold text-slate-100">{displayGas.toFixed(2)}</span>
            <span className="text-[11px] text-slate-400">MMscf/d</span>
          </div>
          <div className="text-[10.5px] font-mono tabular-nums text-slate-400 mt-0.5">
            GOR {activePoint.gorScfBbl} scf/bbl
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
          <div className="text-[11px] text-slate-400">Reservoir pressure</div>
          <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
            <span className="text-2xl font-semibold text-emerald-300">{displayPres.toLocaleString()}</span>
            <span className="text-[11px] text-slate-400">psig</span>
          </div>
          <div className="text-[10.5px] font-mono tabular-nums text-slate-400 mt-0.5">
            Bubble point {params.bubblePointPsig} psig
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 col-span-2 sm:col-span-1">
          <div className="text-[11px] text-slate-400">Local OOIP &amp; temp</div>
          <div className="mt-1 flex items-baseline gap-1.5 font-mono tabular-nums">
            <span className="text-2xl font-semibold text-white">{results.estimatedOoipMMstb}</span>
            <span className="text-[11px] text-slate-400">MMstb</span>
          </div>
          <div className="text-[10.5px] font-mono tabular-nums text-slate-400 mt-0.5">
            {results.reservoirTempC} °C · OWC +{results.owcStandoffM.toFixed(1)} m
          </div>
        </div>
      </section>

      {/* Main Split Console: 2D Cutaway + Inspector & Live Sliders */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-8 space-y-3">
          <ProductionWellXmas2D
            params={params}
            results={results}
            timeSec={timeSec}
            selectedMonth={selectedMonth}
            valveOpen={valveOpen}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onToggleValve={() => setValveOpen((v) => !v)}
            reducedMotion={reducedMotion}
          />

          {/* Timeline Scrubber Bar */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="px-3 py-1.5 rounded-md border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{playing ? 'Pause' : 'Play 5-Yr Life'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setSelectedMonth(0);
                  setValveOpen(true);
                }}
                className="px-3 py-1.5 rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>First Oil</span>
              </button>
            </div>

            <label className="flex items-center gap-3 flex-1 min-w-[200px] max-w-md text-xs">
              <span className="font-mono tabular-nums text-slate-300 whitespace-nowrap">
                Month {selectedMonth} / {maxMonths}
              </span>
              <input
                type="range"
                min={0}
                max={maxMonths}
                value={selectedMonth}
                onChange={(e) => {
                  setPlaying(false);
                  setSelectedMonth(Number(e.target.value));
                }}
                className="w-full accent-amber-400"
              />
            </label>

            <span className="font-mono tabular-nums text-[11px] text-cyan-300 whitespace-nowrap">
              PI {results.operatingPoint.productivityIndexStbdPsi.toFixed(2)} STB/d/psi
            </span>
          </div>
        </div>

        {/* Right Side Console: Selected Component Inspector + Live Controls */}
        <aside className="xl:col-span-4 space-y-4">
          {/* Active Selection Readout */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-1.5">
            <div className="text-[11px] text-slate-400">Selected layer or hardware</div>
            <h3 className="text-sm font-bold text-white">{activeInfo.title}</h3>
            <div className="font-mono tabular-nums text-[11px] text-amber-300">{activeInfo.spec}</div>
            <p className="text-xs text-slate-300 leading-relaxed pt-1">{activeInfo.description}</p>
            <div className="text-[10.5px] text-slate-500 pt-1 border-t border-slate-800">
              {activeInfo.sourceNote}
            </div>
          </div>

          {/* Live Parameter Controls */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-4">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-950 border border-slate-800">
              <button
                type="button"
                onClick={() => setControlTab('reservoir')}
                className={`flex-1 py-1.5 px-2 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                  controlTab === 'reservoir'
                    ? 'bg-slate-800 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Reservoir Props
              </button>
              <button
                type="button"
                onClick={() => setControlTab('tree')}
                className={`flex-1 py-1.5 px-2 rounded-md text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                  controlTab === 'tree'
                    ? 'bg-slate-800 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                X-mas Tree &amp; Lift
              </button>
            </div>

            {controlTab === 'reservoir' ? (
              <div className="space-y-3 text-xs">
                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Permeability (k_h)</span>
                    <span className="font-mono tabular-nums text-cyan-300">{params.permeabilityMd} mD</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={250}
                    step={1}
                    value={params.permeabilityMd}
                    onChange={(e) => updateParam('permeabilityMd', Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Effective porosity (φ)</span>
                    <span className="font-mono tabular-nums text-emerald-300">{(params.porosityFrac * 100).toFixed(1)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={0.32}
                    step={0.005}
                    value={params.porosityFrac}
                    onChange={(e) => updateParam('porosityFrac', Number(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Water saturation (S_w)</span>
                    <span className="font-mono tabular-nums text-sky-300">{(params.waterSaturationFrac * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={0.7}
                    step={0.01}
                    value={params.waterSaturationFrac}
                    onChange={(e) => updateParam('waterSaturationFrac', Number(e.target.value))}
                    className="w-full accent-sky-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Net pay thickness (h)</span>
                    <span className="font-mono tabular-nums text-amber-300">{params.netPayThicknessM} m</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={55}
                    step={1}
                    value={params.netPayThicknessM}
                    onChange={(e) => updateParam('netPayThicknessM', Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Anisotropy (k_v / k_h)</span>
                    <span className="font-mono tabular-nums text-slate-200">{params.kvKhRatio.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={1.0}
                    step={0.05}
                    value={params.kvKhRatio}
                    onChange={(e) => updateParam('kvKhRatio', Number(e.target.value))}
                    className="w-full accent-slate-300"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Skin factor (S)</span>
                    <span className="font-mono tabular-nums text-white">{params.skinFactor.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={-3}
                    max={12}
                    step={0.5}
                    value={params.skinFactor}
                    onChange={(e) => updateParam('skinFactor', Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </label>

                <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                  Pressure gradient {PRESSURE_TEMP_FACTS.tempSystemLabel} · Initial coeff {PRESSURE_TEMP_FACTS.initialPressureCoeff} · Current MB21 ≈ {PRESSURE_TEMP_FACTS.currentPressureCoeff}
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div>
                  <div className="text-slate-300 font-semibold mb-1.5">Lateral completion</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['open-hole', 'Open-Hole'],
                        ['slotted-liner', 'Slotted'],
                        ['sand-screen', 'Screen'],
                      ] as Array<[CompletionType, string]>
                    ).map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => updateParam('completionType', val)}
                        className={`py-1.5 px-2 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                          params.completionType === val
                            ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200'
                            : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-slate-300 font-semibold mb-1.5">Artificial lift</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['natural', 'Natural'],
                        ['gas-lift', 'Gas Lift'],
                        ['esp', 'ESP'],
                      ] as Array<[ArtificialLiftType, string]>
                    ).map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => updateParam('artificialLift', val)}
                        className={`py-1.5 px-2 rounded-md border text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                          params.artificialLift === val
                            ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                            : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Choke size</span>
                    <span className="font-mono tabular-nums text-amber-300">{params.chokeSize64th}/64&quot;</span>
                  </div>
                  <input
                    type="range"
                    min={16}
                    max={96}
                    step={2}
                    value={params.chokeSize64th}
                    onChange={(e) => updateParam('chokeSize64th', Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Wellhead pressure (WHP)</span>
                    <span className="font-mono tabular-nums text-cyan-300">{params.wellheadPressurePsig} psig</span>
                  </div>
                  <input
                    type="range"
                    min={150}
                    max={1200}
                    step={10}
                    value={params.wellheadPressurePsig}
                    onChange={(e) => updateParam('wellheadPressurePsig', Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-300">Tubing ID</span>
                    <span className="font-mono tabular-nums text-slate-200">{params.tubingIdIn.toFixed(3)}&quot;</span>
                  </div>
                  <input
                    type="range"
                    min={2.441}
                    max={4.892}
                    step={0.05}
                    value={params.tubingIdIn}
                    onChange={(e) => {
                      const id = Number(e.target.value);
                      updateParam('tubingIdIn', id);
                      updateParam('tubingOdIn', Number((id + 0.51).toFixed(2)));
                    }}
                    className="w-full accent-slate-300"
                  />
                </label>

                {params.artificialLift === 'esp' && (
                  <label className="block space-y-1">
                    <div className="flex justify-between">
                      <span className="text-emerald-300">ESP boost</span>
                      <span className="font-mono tabular-nums text-emerald-300">+{params.espBoostPsi} psi</span>
                    </div>
                    <input
                      type="range"
                      min={400}
                      max={2600}
                      step={50}
                      value={params.espBoostPsi}
                      onChange={(e) => updateParam('espBoostPsi', Number(e.target.value))}
                      className="w-full accent-emerald-400"
                    />
                  </label>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Side-by-Side Production Engineering Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-white">Nodal Analysis — IPR vs VLP (Month 0)</span>
            <span className="font-mono text-[10.5px] text-slate-400">
              <span className="text-amber-300">IPR</span> · <span className="text-cyan-300">VLP ({params.artificialLift})</span>
            </span>
          </div>
          <svg viewBox={`0 0 ${nw} ${nh}`} className="w-full h-auto block" role="img" aria-label="IPR versus VLP Nodal Analysis plot">
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const gx = npL + t * npw;
              const gy = npT + t * nph;
              return (
                <g key={t}>
                  <line x1={gx} y1={npT} x2={gx} y2={npT + nph} stroke="#1e293b" strokeWidth="1" />
                  <line x1={npL} y1={gy} x2={npL + npw} y2={gy} stroke="#1e293b" strokeWidth="1" />
                  <text x={gx} y={nh - 17} textAnchor="middle" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                    {Math.round(t * maxQ)}
                  </text>
                  <text x={npL - 6} y={gy + 3} textAnchor="end" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                    {Math.round((1 - t) * maxP)}
                  </text>
                </g>
              );
            })}
            <polyline points={iprLine} fill="none" stroke="#f59e0b" strokeWidth="2.4" />
            <polyline points={vlpLine} fill="none" stroke="#22d3ee" strokeWidth="2.4" />
            {results.operatingPoint.flows && (
              <g>
                <circle
                  cx={nx(results.operatingPoint.qLiquidStbd)}
                  cy={ny(results.operatingPoint.pwfPsig)}
                  r="5"
                  fill="#10b981"
                  stroke="#ecfdf5"
                  strokeWidth="1.4"
                />
                <text
                  x={Math.min(nw - 90, nx(results.operatingPoint.qLiquidStbd) + 10)}
                  y={Math.max(28, ny(results.operatingPoint.pwfPsig) - 8)}
                  fill="#6ee7b7"
                  fontSize="8.8"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {results.operatingPoint.qLiquidStbd} STB/d
                </text>
              </g>
            )}
            <text x={npL + npw / 2} y={nh - 4} textAnchor="middle" fill="#94a3b8" fontSize="9.2">
              Liquid Rate (STB/d)
            </text>
            <text x={12} y={npT + nph / 2} textAnchor="middle" fill="#94a3b8" fontSize="9.2" transform={`rotate(-90 12 ${npT + nph / 2})`}>
              Pwf (psig)
            </text>
          </svg>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-white">5-Year Forecast — Oil, Water &amp; WC%</span>
            <span className="font-mono text-[10.5px] text-slate-400">
              <span className="text-amber-300">Oil</span> · <span className="text-cyan-300">Water</span> · <span className="text-rose-300">WC%</span> · Cum {lastPoint.cumOilMMstb.toFixed(2)} MMstb
            </span>
          </div>
          <svg viewBox={`0 0 ${fw} ${fh}`} className="w-full h-auto block" role="img" aria-label="60 month oil and water production forecast chart">
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const gx = fpL + t * fpw;
              const gy = fpT + t * fph;
              return (
                <g key={t}>
                  <line x1={gx} y1={fpT} x2={gx} y2={fpT + fph} stroke="#1e293b" strokeWidth="1" />
                  <line x1={fpL} y1={gy} x2={fpL + fpw} y2={gy} stroke="#1e293b" strokeWidth="1" />
                  <text x={gx} y={fh - 17} textAnchor="middle" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                    M{Math.round(t * maxMonths)}
                  </text>
                  <text x={fpL - 6} y={gy + 3} textAnchor="end" fill="#64748b" fontSize="8.5" fontFamily="monospace">
                    {Math.round((1 - t) * maxRate)}
                  </text>
                  <text x={fpL + fpw + 6} y={gy + 3} fill="#fda4af" fontSize="8.5" fontFamily="monospace">
                    {Math.round((1 - t) * 100)}%
                  </text>
                </g>
              );
            })}
            <polyline points={oilLine} fill="none" stroke="#f59e0b" strokeWidth="2.3" />
            <polyline points={waterLine} fill="none" stroke="#22d3ee" strokeWidth="1.9" />
            <polyline points={wcLine} fill="none" stroke="#fb7185" strokeWidth="1.7" strokeDasharray="5 3" />
            <line x1={fx(selectedMonth)} y1={fpT} x2={fx(selectedMonth)} y2={fpT + fph} stroke="#e2e8f0" strokeWidth="1.2" strokeDasharray="3 3" />
            <circle cx={fx(selectedMonth)} cy={fyRate(activePoint.qOilStbd)} r="4" fill="#f59e0b" stroke="#020617" />
            <text x={fpL + fpw / 2} y={fh - 4} textAnchor="middle" fill="#94a3b8" fontSize="9.2">
              Production Time (Months)
            </text>
            <text x={12} y={fpT + fph / 2} textAnchor="middle" fill="#94a3b8" fontSize="9.2" transform={`rotate(-90 12 ${fpT + fph / 2})`}>
              Rate (STB/d)
            </text>
          </svg>
        </div>
      </div>

      {/* Unified Formation Layers & Reservoir Properties Explorer */}
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white">Formation Layers &amp; Verified Reservoir Data</h3>
            <p className="text-xs text-slate-400">
              Switch between Mishrif pay zones, all 21 predicted formation tops, and BU-1 PVT fluid reference values.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-950 border border-slate-800">
            <button
              type="button"
              onClick={() => setDataTab('mishrif')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                dataTab === 'mishrif' ? 'bg-slate-800 text-amber-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              7 Mishrif Zones
            </button>
            <button
              type="button"
              onClick={() => setDataTab('tops')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                dataTab === 'tops' ? 'bg-slate-800 text-sky-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              21 Formation Tops
            </button>
            <button
              type="button"
              onClick={() => setDataTab('pvt')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                dataTab === 'pvt' ? 'bg-slate-800 text-emerald-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              BU-1 PVT Fluid Data
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          {dataTab === 'mishrif' && (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-left text-slate-400 font-mono text-[10.5px]">
                  <th className="py-2 pr-3">Zone</th>
                  <th className="py-2 px-3">Role</th>
                  <th className="py-2 px-3">Lithology</th>
                  <th className="py-2 pl-3">Reservoir Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {MISHRIF_PAY_ZONES.map((z) => (
                  <tr
                    key={z.id}
                    onClick={() =>
                      setSelectedId(
                        z.code === 'MB21'
                          ? 'mishrif-mb21'
                          : z.code === 'MA' || z.code === 'MB11' || z.code === 'MB12'
                            ? 'mishrif-cap'
                            : 'mishrif-lower'
                      )
                    }
                    className={`cursor-pointer transition-colors ${
                      z.isMainPayZone ? 'bg-amber-500/10 hover:bg-amber-500/15' : 'hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-2.5 pr-3 font-mono font-bold text-white whitespace-nowrap">{z.code}</td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-slate-300">
                      {z.isMainPayZone ? 'Main horizontal pay' : 'Sub-zone'}
                    </td>
                    <td className="py-2.5 px-3 text-slate-200">{z.lithologyDescription}</td>
                    <td className="py-2.5 pl-3 text-slate-400">{z.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {dataTab === 'tops' && (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-left text-slate-400 font-mono text-[10.5px]">
                  <th className="py-2 pr-3">#</th>
                  <th className="py-2 px-3">Formation</th>
                  <th className="py-2 px-3">TVD (m)</th>
                  <th className="py-2 px-3">MD (m)</th>
                  <th className="py-2 pl-3">Lithology Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {TABLE_3_2_ROWS.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-800/40">
                    <td className="py-2 pr-3 font-mono tabular-nums text-slate-500">{row.order}</td>
                    <td className="py-2 px-3 font-semibold text-white whitespace-nowrap">{row.normalizedName}</td>
                    <td className="py-2 px-3 font-mono tabular-nums text-cyan-300 whitespace-nowrap">{row.tvdRtkbDisplay}</td>
                    <td className="py-2 px-3 font-mono tabular-nums text-slate-300 whitespace-nowrap">{row.mdRtkbDisplay}</td>
                    <td className="py-2 pl-3 text-slate-400">{row.lithology}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {dataTab === 'pvt' && (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-left text-slate-400 font-mono text-[10.5px]">
                  <th className="py-2 pr-3">Parameter</th>
                  <th className="py-2 px-3">Value</th>
                  <th className="py-2 px-3">Unit</th>
                  <th className="py-2 pl-3">Explanation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {TABLE_2_1_ROWS.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-800/40">
                    <td className="py-2.5 pr-3 font-semibold text-white">{row.parameter}</td>
                    <td className="py-2.5 px-3 font-mono tabular-nums font-bold text-emerald-300 whitespace-nowrap">{row.valueDisplay}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-400 whitespace-nowrap">{row.unit}</td>
                    <td className="py-2.5 pl-3 text-slate-400">{row.explanation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </div>
  );
};
