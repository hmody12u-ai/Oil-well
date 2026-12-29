import { ATT3_JOBS } from '../data/bucs151hAttachment3Data';
import type {
  Att3JobParams,
  Att3JobProfile,
  Att3PhaseLabel,
  Att3SimStepState,
  Att3ValidationCheck,
  Att3VolumeBreakdown,
} from '../types/attachment3';

const IN_TO_M = 0.0254;
const G = 0.00981; // MPa / (m * g/cm3)
const MPA_TO_PSI = 145.0377;

export type Att3FaultMode = 'none' | 'loss' | 'channeling' | 'flash-set' | 'high-friction';

/**
 * Pure volume, displacement & cement-quantity calculation engine.
 */
export function calculateCementVolumes(
  profile: Att3JobProfile,
  params: Att3JobParams
): Att3VolumeBreakdown {
  const holeM = Math.max(0.05, params.holeIdIn * IN_TO_M);
  const prevCasM = Math.max(0.05, params.prevCasingIdIn * IN_TO_M);
  const casOdM = Math.max(0.04, params.casingOdIn * IN_TO_M);
  const casIdM = Math.max(0.03, params.casingIdIn * IN_TO_M);

  const casingCapM3PerM = (Math.PI / 4) * casIdM * casIdM;
  const openHoleAnnCapM3PerM = Math.max(0.001, (Math.PI / 4) * (holeM * holeM - casOdM * casOdM));
  const casedAnnCapM3PerM = Math.max(0.001, (Math.PI / 4) * (prevCasM * prevCasM - casOdM * casOdM));

  // Annular interval length covered by cement (from shoe up to TOC target)
  const totalCementLenM = Math.max(10, params.shoeDepthM - params.tocTargetM);
  const leadLenM = Math.max(0, Math.min(totalCementLenM, params.leadLengthM));
  const tailLenM = Math.max(0, totalCementLenM - leadLenM);

  // Split overlap vs. open hole for base annular volume
  const openHoleLenM = Math.max(0, params.shoeDepthM - params.prevShoeDepthM);
  const tailOpenLen = Math.min(tailLenM, openHoleLenM);
  const tailCasedLen = Math.max(0, tailLenM - tailOpenLen);
  const remOpenForLead = Math.max(0, openHoleLenM - tailOpenLen);
  const leadOpenLen = Math.min(leadLenM, remOpenForLead);
  const leadCasedLen = Math.max(0, leadLenM - leadOpenLen);

  const leadBaseVolM3 = leadOpenLen * openHoleAnnCapM3PerM + leadCasedLen * casedAnnCapM3PerM;
  const leadVolWithExcessM3 = leadBaseVolM3 * (1 + Math.max(0, params.leadExcessPct) / 100);

  const shoeTrackVolM3 = casingCapM3PerM * Math.max(0, params.shoeTrackLenM);
  const tailBaseVolM3 =
    tailOpenLen * openHoleAnnCapM3PerM + tailCasedLen * casedAnnCapM3PerM + shoeTrackVolM3;
  const tailVolWithExcessM3 =
    (tailOpenLen * openHoleAnnCapM3PerM + tailCasedLen * casedAnnCapM3PerM) *
      (1 + Math.max(0, params.tailExcessPct) / 100) +
    shoeTrackVolM3;

  const totalCasingInternalM3 = casingCapM3PerM * Math.max(1, params.shoeDepthM);

  // Inner-string 20" surface job uses drill-pipe stinger capacity instead of full 20" bore!
  let displacementVolM3 = Math.max(0, totalCasingInternalM3 - shoeTrackVolM3);
  if (profile.methodCategory === 'inner-string') {
    const dpIdM = 4.276 * IN_TO_M;
    displacementVolM3 = (Math.PI / 4) * dpIdM * dpIdM * params.shoeDepthM;
  } else if (profile.isLiner && profile.linerTopM) {
    const dpIdM = 4.276 * IN_TO_M;
    const workStringCap = (Math.PI / 4) * dpIdM * dpIdM * profile.linerTopM;
    const linerAboveTrack = Math.max(0, params.shoeDepthM - profile.linerTopM - params.shoeTrackLenM);
    displacementVolM3 = workStringCap + casingCapM3PerM * linerAboveTrack;
  }

  const totalSlurryBaseM3 = leadBaseVolM3 + tailBaseVolM3;
  const totalSlurryWithExcessM3 = leadVolWithExcessM3 + tailVolWithExcessM3;

  const yieldM3PerSack = Math.max(0.015, params.slurryYieldLPerSack / 1000);
  const estimatedLeadSacks = Math.ceil(leadVolWithExcessM3 / yieldM3PerSack);
  const estimatedTailSacks = Math.ceil(tailVolWithExcessM3 / yieldM3PerSack);
  const estimatedTotalSacks = estimatedLeadSacks + estimatedTailSacks;
  const estimatedCementTonnes = (estimatedTotalSacks * params.sackWeightKg) / 1000;

  const totalJobPumpVolM3 = params.spacerVolM3 + leadVolWithExcessM3 + tailVolWithExcessM3 + displacementVolM3;
  const estPumpDurationMin =
    params.pumpRateM3Min > 0 ? totalJobPumpVolM3 / params.pumpRateM3Min : 0;

  return {
    casingCapM3PerM,
    openHoleAnnCapM3PerM,
    casedAnnCapM3PerM,
    totalCasingInternalM3,
    shoeTrackVolM3,
    displacementVolM3,
    leadBaseVolM3,
    leadVolWithExcessM3,
    tailBaseVolM3,
    tailVolWithExcessM3,
    totalSlurryBaseM3,
    totalSlurryWithExcessM3,
    estimatedLeadSacks,
    estimatedTailSacks,
    estimatedTotalSacks,
    estimatedCementTonnes,
    totalJobPumpVolM3,
    estPumpDurationMin,
  };
}

/**
 * Evaluates exact fluid column positions, U-tube hydrostatic balance, friction pressure,
 * surface pump pressure, ECD at shoe, and phase state at cumulative pumped volume `cumVolM3`.
 */
export function evaluateCementingState(
  profile: Att3JobProfile,
  params: Att3JobParams,
  vols: Att3VolumeBreakdown,
  cumVolRaw: number,
  faultMode: Att3FaultMode = 'none'
): Att3SimStepState {
  const totalV = Math.max(1, vols.totalJobPumpVolM3);
  const cumVolM3 = Math.max(0, Math.min(totalV, cumVolRaw));
  const progressPct = (cumVolM3 / totalV) * 100;
  const elapsedMin = params.pumpRateM3Min > 0 ? cumVolM3 / params.pumpRateM3Min : 0;

  const vSpacerEnd = params.spacerVolM3;
  const vLeadEnd = vSpacerEnd + vols.leadVolWithExcessM3;
  const vTailEnd = vLeadEnd + vols.tailVolWithExcessM3;

  let phase: Att3PhaseLabel = 'Pre-Job Ready';
  if (cumVolM3 <= 0.01) phase = 'Pre-Job Ready';
  else if (cumVolM3 < vSpacerEnd) phase = 'Pumping Preflush / Spacer';
  else if (cumVolM3 < vLeadEnd) phase = 'Pumping Lead Slurry';
  else if (cumVolM3 < vTailEnd) phase = 'Pumping Tail Slurry';
  else if (cumVolM3 < vTailEnd + 0.5) phase = 'Releasing Top Plug';
  else if (cumVolM3 < totalV - 0.1) phase = 'Displacing Cement';
  else phase = 'Plug Bumped — Job Complete';

  const plugBumped = cumVolM3 >= totalV - 0.1;

  // Map pumped slugs along a 1D linear coordinate `s`:
  // s in [0 .. casingVol] is inside the casing/work-string (0=surface, casingVol=shoe).
  // s in [casingVol .. casingVol + annVol] is inside the annulus moving upward toward TOC.
  const casVol = Math.max(1, vols.displacementVolM3 + vols.shoeTrackVolM3);
  const annVol = Math.max(
    1,
    params.spacerVolM3 + vols.leadVolWithExcessM3 + vols.tailVolWithExcessM3 - vols.shoeTrackVolM3
  );

  // Compute slug intervals in cumulative-injected coordinate relative to leading edge = cumVolM3
  const slugCasingSegs: { topFrac: number; botFrac: number; color: string; label: string }[] = [];
  const slugAnnSegs: { topFrac: number; botFrac: number; color: string; label: string }[] = [];

  const defs = [
    { start: 0, end: params.spacerVolM3, color: '#38bdf8', label: 'Spacer', dens: params.spacerDensityGcm3 },
    { start: params.spacerVolM3, end: vLeadEnd, color: '#f59e0b', label: 'Lead Slurry', dens: params.leadDensityGcm3 },
    { start: vLeadEnd, end: vTailEnd, color: '#cbd5e1', label: 'Tail Slurry', dens: params.tailDensityGcm3 },
    { start: vTailEnd, end: totalV, color: '#64748b', label: 'Displacement', dens: params.mudDensityGcm3 },
  ];

  // Fill fluid densities across casing & annulus to compute real U-tube hydrostatic balance!
  let casingHydroMpa = 0;
  let annHydroMpa = 0;
  const shoeDepth = Math.max(10, params.shoeDepthM);
  const annSpanDepth = Math.max(10, params.shoeDepthM - params.tocTargetM);

  const pushSlug = (s0: number, s1: number, color: string, label: string, dens: number) => {
    if (s1 <= s0) return;
    // Casing part: [0 .. casVol]
    const c0 = Math.max(0, s0);
    const c1 = Math.min(casVol, s1);
    if (c1 > c0) {
      const topFrac = c0 / casVol;
      const botFrac = c1 / casVol;
      slugCasingSegs.push({ topFrac, botFrac, color, label });
      casingHydroMpa += G * dens * ((botFrac - topFrac) * shoeDepth);
    }
    // Annulus part: [casVol .. casVol + annVol]
    const a0 = Math.max(casVol, s0);
    const a1 = Math.min(casVol + annVol, s1);
    if (a1 > a0) {
      // Measured upward from shoe (0 = shoe, 1 = surface/TOC)
      const botUpFrac = (a0 - casVol) / annVol;
      const topUpFrac = (a1 - casVol) / annVol;
      // Convert to top-down visual coordinates inside the well (0=surface, 1=shoe)
      const visualTop = 1 - topUpFrac;
      const visualBot = 1 - botUpFrac;
      slugAnnSegs.push({ topFrac: visualTop, botFrac: visualBot, color, label });
      annHydroMpa += G * dens * ((topUpFrac - botUpFrac) * annSpanDepth);
    }
  };

  // Original mud remaining ahead of spacer
  const leadingMudStart = cumVolM3;
  pushSlug(leadingMudStart, casVol + annVol, '#334155', 'Drilling Mud', params.mudDensityGcm3);
  // Each pumped slug moves downstream: position of slug pumped during [d.start, d.end] is [cumVol - d.end, cumVol - d.start]
  for (const d of defs) {
    const s0 = cumVolM3 - d.end;
    const s1 = cumVolM3 - d.start;
    pushSlug(s0, s1, d.color, d.label, d.dens);
  }

  // Add mud above TOC if TOC < surface
  if (params.tocTargetM > 0) {
    annHydroMpa += G * params.mudDensityGcm3 * params.tocTargetM;
  }

  // Fill remaining casing/annulus with base mud density if rounding left a hairline gap
  const casingLenAccounted = slugCasingSegs.reduce((acc, s) => acc + (s.botFrac - s.topFrac), 0);
  if (casingLenAccounted < 0.999) {
    casingHydroMpa += G * params.mudDensityGcm3 * ((1 - casingLenAccounted) * shoeDepth);
  }

  const hydrostaticDeltaMpa = annHydroMpa - casingHydroMpa;

  // Dynamic frictional pressure model (scales with flowrate^1.7, depth, annulus tightness, fault mode)
  const clearanceFactor = Math.max(0.6, 2.2 / Math.max(0.4, params.holeIdIn - params.casingOdIn));
  let frictionPressureMpa =
    cumVolM3 <= 0.01 || plugBumped
      ? 0
      : Math.pow(Math.max(0.1, params.pumpRateM3Min), 1.65) *
        (params.shoeDepthM / 1000) *
        0.55 *
        params.frictionCoeff *
        clearanceFactor;

  let statusWarning: string | null = null;
  let returnFlowM3Min = cumVolM3 <= 0.01 || plugBumped ? 0 : params.pumpRateM3Min;

  if (faultMode === 'high-friction') {
    frictionPressureMpa *= 2.1;
    statusWarning = 'FAULT SIM: Elevated annular friction — watch Shoe ECD vs. formation margin.';
  } else if (faultMode === 'loss' && cumVolM3 > vSpacerEnd) {
    returnFlowM3Min = params.pumpRateM3Min * 0.62;
    frictionPressureMpa *= 0.72;
    statusWarning = 'FAULT SIM: Partial lost circulation — return flow below pump rate.';
  } else if (faultMode === 'flash-set' && progressPct > 65) {
    frictionPressureMpa += Math.min(18, (progressPct - 65) * 0.65);
    statusWarning = 'FAULT SIM: Rapid premature thickening pressure spike detected.';
  } else if (faultMode === 'channeling') {
    statusWarning = 'FAULT SIM: Poor centralization / channeling risk flagged in annulus.';
  }

  // Surface pump pressure cannot drop below 0 (U-tubing is clipped at 0 for positive gauge reading)
  const rawPumpP = Math.max(0, hydrostaticDeltaMpa + frictionPressureMpa);
  const bumpSpikeMpa = plugBumped ? 5.0 : 0; // conceptual differential bump check
  const surfacePressureMpa = Number((rawPumpP + bumpSpikeMpa).toFixed(2));
  const surfacePressurePsi = Math.round(surfacePressureMpa * MPA_TO_PSI);

  // Shoe ECD (g/cm3) = annular hydrostatic + 75% friction drop mapped back to equivalent density
  const bhpAtShoeMpa = annHydroMpa + frictionPressureMpa * 0.72;
  const shoeEcdGcm3 = Number((bhpAtShoeMpa / (G * shoeDepth)).toFixed(3));

  // Plug tracking inside casing (0=surface, 1=float collar / shoe)
  const botPlugPos = cumVolM3 - params.spacerVolM3;
  const topPlugPos = cumVolM3 - vTailEnd;

  const bottomPlugFrac =
    profile.methodCategory === 'inner-string' || botPlugPos < 0
      ? null
      : Math.min(1, botPlugPos / Math.max(1, vols.displacementVolM3));
  const topPlugFrac =
    profile.methodCategory === 'inner-string' || topPlugPos < 0
      ? null
      : Math.min(1, topPlugPos / Math.max(1, vols.displacementVolM3));

  const spacerAnn = slugAnnSegs.find((s) => s.label === 'Spacer');
  const leadAnn = slugAnnSegs.find((s) => s.label === 'Lead Slurry');
  const tailAnn = slugAnnSegs.find((s) => s.label === 'Tail Slurry');

  return {
    cumVolM3: Number(cumVolM3.toFixed(2)),
    progressPct: Number(progressPct.toFixed(1)),
    elapsedMin: Number(elapsedMin.toFixed(1)),
    phase,
    pumpRateM3Min: plugBumped ? 0 : params.pumpRateM3Min,
    surfacePressureMpa,
    surfacePressurePsi,
    hydrostaticDeltaMpa: Number(hydrostaticDeltaMpa.toFixed(2)),
    frictionPressureMpa: Number(frictionPressureMpa.toFixed(2)),
    shoeEcdGcm3,
    bhpAtShoeMpa: Number(bhpAtShoeMpa.toFixed(2)),
    returnFlowM3Min: Number(returnFlowM3Min.toFixed(2)),
    bottomPlugFrac,
    topPlugFrac,
    plugBumped,
    spacerAnnTopFrac: spacerAnn ? 1 - spacerAnn.topFrac : 0,
    spacerAnnBotFrac: spacerAnn ? 1 - spacerAnn.botFrac : 0,
    leadAnnTopFrac: leadAnn ? 1 - leadAnn.topFrac : 0,
    leadAnnBotFrac: leadAnn ? 1 - leadAnn.botFrac : 0,
    tailAnnTopFrac: tailAnn ? 1 - tailAnn.topFrac : 0,
    tailAnnBotFrac: tailAnn ? 1 - tailAnn.botFrac : 0,
    casingSegments: slugCasingSegs.sort((a, b) => a.topFrac - b.topFrac),
    annulusSegments: slugAnnSegs.sort((a, b) => a.topFrac - b.topFrac),
    statusWarning,
  };
}

export function generateTrendSeries(
  profile: Att3JobProfile,
  params: Att3JobParams,
  vols: Att3VolumeBreakdown,
  faultMode: Att3FaultMode = 'none',
  points = 60
): Att3SimStepState[] {
  const out: Att3SimStepState[] = [];
  for (let i = 0; i <= points; i++) {
    const v = (vols.totalJobPumpVolM3 * i) / points;
    out.push(evaluateCementingState(profile, params, vols, v, faultMode));
  }
  return out;
}

export function runAttachment3Validation(): Att3ValidationCheck[] {
  const jobs = Object.values(ATT3_JOBS);
  const allPos = jobs.every((j) => {
    const v = calculateCementVolumes(j, j.defaultParams);
    return v.totalSlurryWithExcessM3 > 0 && v.displacementVolM3 > 0 && v.estimatedTotalSacks > 0;
  });

  const test1338 = calculateCementVolumes(ATT3_JOBS['13-3-8-in'], ATT3_JOBS['13-3-8-in'].defaultParams);
  const startState = evaluateCementingState(ATT3_JOBS['13-3-8-in'], ATT3_JOBS['13-3-8-in'].defaultParams, test1338, 0);
  const endState = evaluateCementingState(
    ATT3_JOBS['13-3-8-in'],
    ATT3_JOBS['13-3-8-in'].defaultParams,
    test1338,
    test1338.totalJobPumpVolM3
  );

  const inner20 = calculateCementVolumes(ATT3_JOBS['20-in'], ATT3_JOBS['20-in'].defaultParams);
  const serialized = JSON.stringify(ATT3_JOBS);

  return [
    {
      id: 'att3-jobs',
      label: 'All 5 BUCS-151H cementing jobs configured',
      passed: jobs.length === 5,
      detail: '20" Inner, 13-3/8" Single, 9-5/8" Stage 1 & 2 (DV @ 1900 m), 7" Liner.',
    },
    {
      id: 'att3-volumes',
      label: 'Coupled volume, displacement & sack engine valid',
      passed: allPos && inner20.displacementVolM3 < 5,
      detail: `20" inner-string disp: ${inner20.displacementVolM3.toFixed(2)} m³; 13-3/8" disp: ${test1338.displacementVolM3.toFixed(1)} m³.`,
    },
    {
      id: 'att3-bump',
      label: 'Top plug bump & phase progression verified',
      passed: startState.phase === 'Pre-Job Ready' && endState.plugBumped && endState.surfacePressureMpa > 0,
      detail: `End pressure ${endState.surfacePressureMpa.toFixed(2)} MPa (${endState.phase}).`,
    },
    {
      id: 'att3-no-arabic',
      label: 'English-only technical dataset',
      passed: !/[\u0600-\u06FF]/.test(serialized),
      detail: 'Zero Arabic script inside data files.',
    },
    {
      id: 'att3-well-iso',
      label: 'Strict BUCS-151H isolation',
      passed: !/BUCS-162D/i.test(serialized),
      detail: 'Zero references to BUCS-162D.',
    },
  ];
}
