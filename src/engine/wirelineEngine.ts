import {
  ATT5_CHECKLIST_ITEMS,
  ATT5_RUN_INTERVALS,
  ATT5_SOURCE_CONSTRAINTS,
} from '../data/bucs151hAttachment5Data';
import {
  BUCS151H_CASING_SECTIONS,
  BUCS151H_HOLE_SECTIONS,
  BUCS151H_SURFACE_DATUM,
  findFormationByMd,
  interpolateStationByMd,
} from '../data/bucs151hWellModelData';
import type {
  Att5ConstraintAlert,
  Att5LogPoint,
  Att5PhaseId,
  Att5RepeatMetric,
  Att5SimInputs,
  Att5ValidationCheck,
  Att5WellboreContext,
} from '../types/attachment5';

function parseInches(text: string): number | null {
  const num = Number.parseFloat(text);
  return Number.isFinite(num) ? num : null;
}

/**
 * Resolves exact BUCS-151H wellbore geometry, casing ID, formation, trajectory,
 * and active Attachment V speed constraint at any measured depth.
 */
export function resolveBucs151hContext(
  rawMdM: number,
  runIntervalId: string
): Att5WellboreContext {
  const mdM = Math.max(0, Math.min(BUCS151H_SURFACE_DATUM.plannedTdMdM, rawMdM));
  const station = interpolateStationByMd(mdM);
  const fm = findFormationByMd(mdM);
  const run = ATT5_RUN_INTERVALS.find((r) => r.id === runIntervalId) ?? ATT5_RUN_INTERVALS[0];

  // Determine innermost casing/liner physically installed at mdM for the selected logging run
  const innermostCasing = (() => {
    const candidates = BUCS151H_CASING_SECTIONS.filter(
      (c) => mdM >= c.topMdM && mdM <= c.bottomMdM
    );
    if (run.id === 'run-13-38-ch' || run.id === 'run-12-14-oh') {
      return (
        candidates.find((c) => c.id === 'csg-13-38') ??
        candidates.find((c) => c.id === 'csg-20') ??
        null
      );
    }
    if (run.id === 'run-9-58-ch' || run.id === 'run-8-12-oh') {
      return (
        candidates.find((c) => c.parentCasingId === '9-5-8-in') ??
        candidates.find((c) => c.id === 'csg-13-38') ??
        candidates.find((c) => c.id === 'csg-20') ??
        null
      );
    }
    // 7" CH or 6" OH: 7" liner sits inside 9-5/8" from 2676 m to 4201 m
    return (
      candidates.find((c) => c.id === 'csg-7-liner') ??
      candidates.find((c) => c.parentCasingId === '9-5-8-in') ??
      candidates.find((c) => c.id === 'csg-13-38') ??
      candidates.find((c) => c.id === 'csg-20') ??
      null
    );
  })();

  const isCased =
    run.holeType === 'CH'
      ? mdM <= run.endMdM
      : innermostCasing !== null && mdM <= innermostCasing.bottomMdM;

  const holeSection =
    BUCS151H_HOLE_SECTIONS.find(
      (h) => mdM >= h.plannedStartMdM && mdM <= h.plannedEndMdM
    ) ?? BUCS151H_HOLE_SECTIONS[BUCS151H_HOLE_SECTIONS.length - 1];

  const holeDiameterIn = (() => {
    const raw = holeSection.holeDiameterIn.replace('"', '');
    if (raw === '12-1/4') return 12.25;
    if (raw === '8-1/2') return 8.5;
    return parseInches(raw) ?? 6.0;
  })();

  const casingShoeDepthM = innermostCasing ? innermostCasing.bottomMdM : null;
  const knownShoeDepths = [120, 2177.7, 2826.3, 4201.0];
  const nearCasingShoe = knownShoeDepths.some((s) => Math.abs(mdM - s) <= 30);
  const withinWellhead100m = mdM <= ATT5_SOURCE_CONSTRAINTS.wellheadApproachDistM;

  let activeSpeedLimitMMin = isCased
    ? ATT5_SOURCE_CONSTRAINTS.maxCasingSpeedMMin
    : ATT5_SOURCE_CONSTRAINTS.maxOpenHoleSpeedMMin;
  let activeSpeedLimitReason = isCased
    ? 'Source p. 172: ≤ 80 m/min inside casing'
    : 'Source p. 172: ≤ 50 m/min in open hole';

  if (withinWellhead100m) {
    activeSpeedLimitMMin = ATT5_SOURCE_CONSTRAINTS.wellheadApproachMaxSpeedMMin;
    activeSpeedLimitReason = 'Source p. 173: < 10 m/min within 100 m of wellhead (POOH emphasis)';
  }

  return {
    mdM: Number(mdM.toFixed(2)),
    tvdM: Number(station.tvd.toFixed(2)),
    incDeg: Number(station.inc.toFixed(2)),
    aziDeg: Number(station.azi.toFixed(2)),
    vsectM: Number(station.vsect.toFixed(2)),
    nsM: Number(station.ns.toFixed(2)),
    ewM: Number(station.ew.toFixed(2)),
    trajectoryPhase: station.phase,
    formationName: fm.name,
    lithology: fm.lithology,
    isReservoir: Boolean(fm.isReservoir),
    holeSectionLabel: holeSection.label,
    holeDiameterIn,
    casingInsideLabel: isCased && innermostCasing ? innermostCasing.sectionLabel : 'Open Hole',
    casingIdIn: isCased && innermostCasing ? parseInches(innermostCasing.idIn) : null,
    isCased,
    casingShoeDepthM,
    nearCasingShoe,
    withinWellhead100m,
    activeSpeedLimitMMin,
    activeSpeedLimitReason,
  };
}

export function evaluateWirelineConstraints(
  inputs: Att5SimInputs,
  ctx: Att5WellboreContext,
  phase: Att5PhaseId
): Att5ConstraintAlert[] {
  const alerts: Att5ConstraintAlert[] = [];

  if (phase === 'pooh' && ctx.withinWellhead100m && inputs.speedMMin >= ATT5_SOURCE_CONSTRAINTS.wellheadApproachMaxSpeedMMin) {
    alerts.push({
      id: 'wellhead-speed',
      severity: 'ALERT',
      code: 'WH-100M-SPD',
      message: `POOH speed ${inputs.speedMMin.toFixed(1)} m/min must be reduced below ${ATT5_SOURCE_CONSTRAINTS.wellheadApproachMaxSpeedMMin} m/min within 100 m of wellhead.`,
      sourceRef: 'Att. V, p. 173',
    });
  } else if (
    (phase === 'rih' || phase === 'pooh') &&
    ctx.isCased &&
    inputs.speedMMin > ATT5_SOURCE_CONSTRAINTS.maxCasingSpeedMMin
  ) {
    alerts.push({
      id: 'casing-speed',
      severity: 'ALERT',
      code: 'CSG-MAX-SPD',
      message: `Speed ${inputs.speedMMin.toFixed(1)} m/min exceeds source casing limit (${ATT5_SOURCE_CONSTRAINTS.maxCasingSpeedMMin} m/min).`,
      sourceRef: 'Att. V, p. 172',
    });
  } else if (
    (phase === 'rih' || phase === 'pooh') &&
    !ctx.isCased &&
    inputs.speedMMin > ATT5_SOURCE_CONSTRAINTS.maxOpenHoleSpeedMMin
  ) {
    alerts.push({
      id: 'oh-speed',
      severity: 'ALERT',
      code: 'OH-MAX-SPD',
      message: `Speed ${inputs.speedMMin.toFixed(1)} m/min exceeds source open-hole limit (${ATT5_SOURCE_CONSTRAINTS.maxOpenHoleSpeedMMin} m/min).`,
      sourceRef: 'Att. V, p. 172',
    });
  }

  if (
    (phase === 'repeat-log' || phase === 'main-log') &&
    inputs.speedMMin > ATT5_SOURCE_CONSTRAINTS.initialPullSpeedMaxMMin
  ) {
    alerts.push({
      id: 'log-speed',
      severity: 'WARN',
      code: 'LOG-PULL-SPD',
      message: `Logging speed ${inputs.speedMMin.toFixed(1)} m/min is above the source-described ${ATT5_SOURCE_CONSTRAINTS.initialPullSpeedMinMMin}–${ATT5_SOURCE_CONSTRAINTS.initialPullSpeedMaxMMin} m/min initial pull-up logging reference.`,
      sourceRef: 'Att. V, p. 172',
    });
  }

  if (ctx.nearCasingShoe && (phase === 'rih' || phase === 'pooh')) {
    alerts.push({
      id: 'shoe-caution',
      severity: 'WARN',
      code: 'SHOE-ZONE',
      message: 'Approaching / exiting casing shoe — slow down hoist speed per program.',
      sourceRef: 'Att. V, pp. 172–173',
    });
  }

  if (inputs.tensionKn >= inputs.totalTensionLimitKn) {
    alerts.push({
      id: 'tot-tension',
      severity: 'ALERT',
      code: 'TENSION-MAX',
      message: `Cable tension ${inputs.tensionKn.toFixed(1)} kN reached/exceeded set total tension limit (${inputs.totalTensionLimitKn.toFixed(1)} kN).`,
      sourceRef: 'Att. V, p. 172',
    });
  } else if (inputs.tensionKn >= inputs.totalTensionLimitKn * 0.85) {
    alerts.push({
      id: 'tot-tension-warn',
      severity: 'WARN',
      code: 'TENSION-85',
      message: `Cable tension ${inputs.tensionKn.toFixed(1)} kN is above 85% of total limit (${inputs.totalTensionLimitKn.toFixed(1)} kN).`,
      sourceRef: 'Att. V, p. 172',
    });
  }

  if (!inputs.instrumentResponseOk) {
    alerts.push({
      id: 'inst-abn',
      severity: 'ALERT',
      code: 'TOOL-ABN',
      message: 'Abnormal downhole instrument response active — slow down hoist, record/print abnormal reading for maintenance check.',
      sourceRef: 'Att. V, pp. 169 & 172',
    });
  }

  return alerts;
}

/**
 * Generates an explicitly marked DEMO dataset across the selected actual BUCS-151H run interval,
 * including a 50 m repeat pass. NEVER labeled as real BUCS-151H measurements.
 */
export function generateDemoDataset(runIntervalId: string): Att5LogPoint[] {
  const run = ATT5_RUN_INTERVALS.find((r) => r.id === runIntervalId) ?? ATT5_RUN_INTERVALS[0];
  const start = run.startMdM;
  const end = run.endMdM;
  const span = Math.max(100, end - start);
  const step = Math.max(10, Math.round(span / 45));
  const points: Att5LogPoint[] = [];

  for (let md = start; md <= end; md += step) {
    const ctx = resolveBucs151hContext(md, runIntervalId);
    const wave = Math.sin(md * 0.045) * 0.5 + Math.cos(md * 0.017) * 0.5;
    const isWashout = !ctx.isCased && wave > 0.72;
    const baseCal = ctx.isCased ? (ctx.casingIdIn ?? 8.535) : ctx.holeDiameterIn + (isWashout ? 0.65 : wave * 0.14);
    const baseDt = ctx.isCased ? ATT5_SOURCE_CONSTRAINTS.sonicCasingDtRefUsFt + wave * 0.8 : (ctx.isReservoir ? 72 + wave * 9 : 60 + wave * 7);
    const baseDen = ctx.isCased ? null : Number((ctx.isReservoir ? 2.38 - wave * 0.08 : 2.55 + wave * 0.06).toFixed(3));
    const baseNphi = ctx.isCased ? null : Number((ctx.isReservoir ? 0.19 + wave * 0.04 : 0.11 + wave * 0.03).toFixed(3));
    const baseGr = Number((ctx.isReservoir ? 34 + wave * 14 : 68 + wave * 24).toFixed(1));

    points.push({
      id: `demo-m-${md.toFixed(0)}`,
      mdM: Number(md.toFixed(2)),
      tvdM: ctx.tvdM,
      caliperIn: Number(baseCal.toFixed(2)),
      sonicDtUsFt: Number(baseDt.toFixed(1)),
      densityGcm3: baseDen,
      neutronPu: baseNphi,
      grApi: Math.max(8, baseGr),
      pass: 'main',
      qualityFlag: isWashout ? 'WASH_OUT' : 'OK',
      origin: 'DEMO',
      note: 'Synthetic demonstration sample — NOT field data',
    });
  }

  // 50 m repeat section from bottom upward (Attachment V p. 172)
  const repeatStart = Math.max(start, end - ATT5_SOURCE_CONSTRAINTS.repeatSectionLengthM);
  const rStep = 5;
  for (let md = repeatStart; md <= end; md += rStep) {
    const ctx = resolveBucs151hContext(md, runIntervalId);
    const wave = Math.sin(md * 0.045) * 0.5 + Math.cos(md * 0.017) * 0.5;
    const jitter = Math.sin(md * 0.37) * 0.025;
    const baseCal = ctx.isCased ? (ctx.casingIdIn ?? 8.535) + jitter * 0.5 : ctx.holeDiameterIn + wave * 0.14 + jitter * 0.8;
    const baseDt = ctx.isCased ? ATT5_SOURCE_CONSTRAINTS.sonicCasingDtRefUsFt + wave * 0.8 + jitter * 6 : (ctx.isReservoir ? 72 + wave * 9 : 60 + wave * 7) + jitter * 12;
    const baseDen = ctx.isCased ? null : Number(((ctx.isReservoir ? 2.38 - wave * 0.08 : 2.55 + wave * 0.06) + jitter * 0.25).toFixed(3));
    const baseNphi = ctx.isCased ? null : Number(((ctx.isReservoir ? 0.19 + wave * 0.04 : 0.11 + wave * 0.03) + jitter * 0.15).toFixed(3));
    const baseGr = Number(((ctx.isReservoir ? 34 + wave * 14 : 68 + wave * 24) + jitter * 20).toFixed(1));

    points.push({
      id: `demo-r-${md.toFixed(0)}`,
      mdM: Number(md.toFixed(2)),
      tvdM: ctx.tvdM,
      caliperIn: Number(baseCal.toFixed(2)),
      sonicDtUsFt: Number(baseDt.toFixed(1)),
      densityGcm3: baseDen,
      neutronPu: baseNphi,
      grApi: Math.max(8, baseGr),
      pass: 'repeat',
      qualityFlag: 'OK',
      origin: 'DEMO',
      note: 'Synthetic 50 m repeat pass — NOT field data',
    });
  }

  return points.sort((a, b) => a.mdM - b.mdM);
}

export function computeRepeatComparison(dataset: Att5LogPoint[]): Att5RepeatMetric[] {
  const mains = dataset.filter((d) => d.pass === 'main');
  const repeats = dataset.filter((d) => d.pass === 'repeat');
  const channels: Array<{
    key: 'caliperIn' | 'sonicDtUsFt' | 'densityGcm3' | 'neutronPu' | 'grApi';
    label: Att5RepeatMetric['channel'];
    unit: string;
  }> = [
    { key: 'caliperIn', label: 'CAL', unit: 'in' },
    { key: 'sonicDtUsFt', label: 'DT', unit: 'μs/ft' },
    { key: 'densityGcm3', label: 'DEN', unit: 'g/cm³' },
    { key: 'neutronPu', label: 'CNC/NPHI', unit: 'v/v' },
    { key: 'grApi', label: 'GR', unit: 'API' },
  ];

  return channels.map((ch) => {
    const diffs: number[] = [];
    for (const r of repeats) {
      const rv = r[ch.key];
      if (rv === null) continue;
      let nearest: Att5LogPoint | null = null;
      let bestDist = Infinity;
      for (const m of mains) {
        if (m[ch.key] === null) continue;
        const dist = Math.abs(m.mdM - r.mdM);
        if (dist < bestDist) {
          bestDist = dist;
          nearest = m;
        }
      }
      if (nearest && bestDist <= 20 && nearest[ch.key] !== null) {
        diffs.push(rv - (nearest[ch.key] as number));
      }
    }
    if (diffs.length === 0) {
      return { channel: ch.label, unit: ch.unit, pairsCount: 0, rmsDelta: null, maxAbsDelta: null };
    }
    const rms = Math.sqrt(diffs.reduce((s, d) => s + d * d, 0) / diffs.length);
    const maxAbs = Math.max(...diffs.map((d) => Math.abs(d)));
    return {
      channel: ch.label,
      unit: ch.unit,
      pairsCount: diffs.length,
      rmsDelta: Number(rms.toFixed(3)),
      maxAbsDelta: Number(maxAbs.toFixed(3)),
    };
  });
}

export function parseWirelineCsv(csvText: string, runIntervalId: string): Att5LogPoint[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const idx = (names: string[]) => headers.findIndex((h) => names.some((n) => h.includes(n)));
  const mdIdx = idx(['md', 'depth']);
  if (mdIdx === -1) return [];
  const calIdx = idx(['cal']);
  const dtIdx = idx(['dt', 'sonic']);
  const denIdx = idx(['den', 'rhob']);
  const nphiIdx = idx(['nphi', 'cnc', 'neut']);
  const grIdx = idx(['gr', 'gamma']);
  const passIdx = idx(['pass']);

  const toNum = (arr: string[], i: number): number | null => {
    if (i < 0 || i >= arr.length) return null;
    const raw = arr[i].trim();
    if (!raw || raw === '-' || raw.toUpperCase() === 'NULL' || raw === '-999.25') return null;
    const v = Number(raw);
    return Number.isFinite(v) ? v : null;
  };

  const out: Att5LogPoint[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(',');
    const md = toNum(cols, mdIdx);
    if (md === null || md < 0) continue;
    const ctx = resolveBucs151hContext(md, runIntervalId);
    const passRaw = passIdx >= 0 ? (cols[passIdx] ?? '').toLowerCase() : 'main';
    out.push({
      id: `csv-${i}-${md.toFixed(1)}`,
      mdM: Number(md.toFixed(2)),
      tvdM: ctx.tvdM,
      caliperIn: toNum(cols, calIdx),
      sonicDtUsFt: toNum(cols, dtIdx),
      densityGcm3: toNum(cols, denIdx),
      neutronPu: toNum(cols, nphiIdx),
      grApi: toNum(cols, grIdx),
      pass: passRaw.includes('rep') ? 'repeat' : 'main',
      qualityFlag: 'OK',
      origin: 'USER',
      note: 'Imported via CSV (user-provided dataset)',
    });
  }
  return out.sort((a, b) => a.mdM - b.mdM);
}

export function exportWirelineAscii(dataset: Att5LogPoint[], runLabel: string): string {
  const hasDemo = dataset.some((d) => d.origin === 'DEMO');
  const lines = [
    '~VERSION INFORMATION',
    ' VERS.  2.0 : CWLS-STYLE ASCII EXPORT (PETROSIM LAB)',
    ' WRAP.  NO  : SINGLE LINE PER DEPTH',
    '~WELL INFORMATION',
    ' WELL.  BUCS-151H',
    ' FLD .  Buzurgan Oilfield (South Dome, Iraq)',
    ' RIG .  70DB (BHDC-36)',
    ` RUN .  ${runLabel}`,
    ` NOTE.  ${hasDemo ? 'CONTAINS DEMO/SYNTHETIC DATA - NOT ACTUAL BUCS-151H FIELD MEASUREMENTS' : 'USER-ENTERED / IMPORTED DATASET'}`,
    '~CURVE INFORMATION',
    ' MD   .M      : Measured Depth (RTKB)',
    ' TVD  .M      : Planned TVD from BUCS-151H trajectory',
    ' CAL  .IN     : Caliper',
    ' DT   .US/FT  : Sonic Transit Time (source casing ref ~57 us/ft)',
    ' DEN  .G/CM3  : Bulk Density',
    ' NPHI .V/V    : Compensated Neutron (CNC)',
    ' GR   .API    : Gamma Ray',
    ' PASS .TEXT   : MAIN or REPEAT',
    ' ORIG .TEXT   : SOURCE / USER / DEMO',
    '~A  MD       TVD      CAL     DT      DEN     NPHI    GR      PASS    ORIG',
  ];
  const f = (v: number | null, dec = 2) => (v === null ? '-999.25' : v.toFixed(dec)).padStart(8);
  for (const pt of dataset) {
    lines.push(
      ` ${pt.mdM.toFixed(2).padStart(8)} ${pt.tvdM.toFixed(2).padStart(8)} ${f(pt.caliperIn, 2)} ${f(pt.sonicDtUsFt, 1)} ${f(pt.densityGcm3, 3)} ${f(pt.neutronPu, 3)} ${f(pt.grApi, 1)}  ${pt.pass.padEnd(7)} ${pt.origin}`
    );
  }
  return lines.join('\n');
}

export function runAttachment5Validation(): Att5ValidationCheck[] {
  const serialized = JSON.stringify({
    ATT5_SOURCE_CONSTRAINTS,
    ATT5_RUN_INTERVALS,
    ATT5_CHECKLIST_ITEMS,
  });
  const casedCtx = resolveBucs151hContext(1500, 'run-8-12-oh');
  const ohCtx = resolveBucs151hContext(3500, 'run-8-12-oh');
  const whCtx = resolveBucs151hContext(60, 'run-8-12-oh');
  const demo = generateDemoDataset('run-8-12-oh');
  const hasRepeat = demo.some((d) => d.pass === 'repeat');

  return [
    {
      id: 'att5-speeds',
      label: 'Source speed & distance rules exact',
      passed:
        ATT5_SOURCE_CONSTRAINTS.maxCasingSpeedMMin === 80 &&
        ATT5_SOURCE_CONSTRAINTS.maxOpenHoleSpeedMMin === 50 &&
        ATT5_SOURCE_CONSTRAINTS.wellheadApproachDistM === 100 &&
        ATT5_SOURCE_CONSTRAINTS.wellheadApproachMaxSpeedMMin === 10 &&
        ATT5_SOURCE_CONSTRAINTS.repeatSectionLengthM === 50 &&
        ATT5_SOURCE_CONSTRAINTS.sonicCasingDtRefUsFt === 57 &&
        ATT5_SOURCE_CONSTRAINTS.radioactiveClearanceFt === 65,
      detail: '80 cased · 50 OH · 2–3 pull · 50 m repeat · 57 μs/ft · <10 @ 100 m · 65 ft.',
    },
    {
      id: 'att5-well-link',
      label: 'Connected to real BUCS-151H geometry',
      passed:
        casedCtx.isCased &&
        !ohCtx.isCased &&
        ohCtx.incDeg > 10 &&
        whCtx.withinWellhead100m &&
        whCtx.activeSpeedLimitMMin === 10,
      detail: 'Uses unified casing shoes, trajectory stations & formation tops.',
    },
    {
      id: 'att5-demo-isolation',
      label: 'Demo dataset strictly separated & repeat pass wired',
      passed: demo.length > 10 && hasRepeat && demo.every((d) => d.origin === 'DEMO'),
      detail: 'All optional demo curves tagged DEMO with 50 m repeat pass.',
    },
    {
      id: 'att5-no-arabic',
      label: 'English-only technical dataset',
      passed: !/[\u0600-\u06FF]/.test(serialized),
      detail: 'Zero Arabic script detected.',
    },
    {
      id: 'att5-well-iso',
      label: 'Strict BUCS-151H isolation',
      passed: !/BUCS-162D/i.test(serialized),
      detail: 'Zero references to BUCS-162D.',
    },
  ];
}
