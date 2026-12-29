import { BUCS151H_SURFACE_DATUM } from '../data/bucs151hWellModelData';
import type {
  CalcIntegrityCard,
  CoupledEngineeringResults,
  MonthlyForecastPoint,
  NodalPoint,
  OperatingPoint,
  OperationalDecisionRecord,
  SharedWellParameters,
} from '../types/module18';

/**
 * Verified initial parameters strictly anchored to BUCS-151H source files.
 * Parameters absent from the drilling PDF (permeability, skin, tubing, etc.)
 * are explicitly flagged as ILLUSTRATIVE ASSUMPTION in the UI & report.
 */
export const DEFAULT_SHARED_WELL_PARAMS: SharedWellParameters = {
  // BUCS-151H source geometry & drilling fluid
  mb21TopTvdM: 3844.7,
  tdTvdM: BUCS151H_SURFACE_DATUM.plannedTdTvdM, // 3850.70 m
  tdMdM: BUCS151H_SURFACE_DATUM.plannedTdMdM, // 4563.87 m
  lateralLengthM: BUCS151H_SURFACE_DATUM.horizontalLengthSourceM, // 360.27 m
  finalHoleDiameterIn: 6.0,
  liner7IdIn: 6.184,
  liner7OdIn: 7.0,
  linerShoeMdM: BUCS151H_SURFACE_DATUM.linerShoeMdM, // 4201.0 m
  cementExcessPct: 30,
  activeMudWeightGcm3: 1.2, // Sec. 13.5.4 (6" hole)
  owcSouthDomeTvdssM: -3885, // Sec. 2.2 MB21 South Dome

  // BU-1 PVT table (Section 2, Table 2-1)
  initialPressurePsig: 6350,
  currentPressurePsig: 5240,
  bubblePointPsig: 2660,
  apiGravityDeg: 22.5,
  oilViscosityCp: 0.96,
  initialGorScfBbl: 645,
  oilFvfRbStb: 1.41,
  tempGradientCPer100m: 2.25, // midpoint of 1.6–2.9 °C/100 m

  // Illustrative petrophysical assumptions (NOT in drilling program PDF — editable!)
  permeabilityMd: 45,
  kvKhRatio: 0.25,
  netPayThicknessM: 18,
  porosityFrac: 0.17,
  waterSaturationFrac: 0.28,
  drainageRadiusM: 450,
  skinFactor: 1.5,

  // Completion configuration (explicitly deferred in drilling program — editable!)
  completionType: 'slotted-liner',
  tubingOdIn: 3.5,
  tubingIdIn: 2.992,
  packerDepthMdM: 4050,
  wellheadPressurePsig: 420,
  chokeSize64th: 48,
  artificialLift: 'natural',
  gasLiftDepthMdM: 2500,
  espBoostPsi: 1100,

  // Production forecast assumptions (illustrative)
  initialWaterCutPct: 12,
  maxWaterCutPct: 72,
  waterBreakthroughMonths: 28,
  pressureDeclinePctPerYear: 4.5,
  forecastMonths: 60,
};

export const INITIAL_OPERATIONAL_DECISIONS: OperationalDecisionRecord[] = [
  {
    id: 'dec-mb1',
    stageCode: 'Sec. 2.4 / 17.1.5',
    dateLabel: 'Pre-Spud Design',
    category: 'Well Control',
    issue: 'Weak Lower Fars MB1 anhydrite & MB3/MB4 communication risk in 12-1/4" hole.',
    decision:
      'Set 9-5/8" casing 0.6–0.8 m TVD into MB1 cap rock; apply extra caution during hard shut-in; track FIT @ 13-3/8" shoe (2.37 g/cm³).',
    sourceRef: 'BUCS-151H Sec. 2.4, 5, 13.5.1 & 17.1.5',
    provenance: 'BUCS-151H SOURCE DATA',
  },
  {
    id: 'dec-h2s',
    stageCode: 'Sec. 2.4 / 16',
    dateLabel: 'Pay Zone Entry',
    category: 'HSE / H₂S',
    issue: 'Mishrif reservoir gas contains H₂S (0.6%–2.5% reported in source).',
    decision:
      'Enforce anti-H₂S drills, keep fluid pH ≥ 9.5 (H₂S ≤ 50 mg/m³ target), and stage muster/escape controls before entering pay zone.',
    sourceRef: 'BUCS-151H Sec. 2.4, 16 & 17.1.3',
    provenance: 'BUCS-151H SOURCE DATA',
  },
  {
    id: 'dec-r2',
    stageCode: 'Table 15-1 Audit',
    dateLabel: 'Schedule Review',
    category: 'Schedule Audit',
    issue: 'Row 2 cumulative-days offset: printed total 86.00 d vs. sum of 2,088 hours = 87.00 d.',
    decision:
      'Preserve both figures transparently in Part 15 and Final Report; flag for drilling-program reconciliation.',
    sourceRef: 'BUCS-151H Table 15-1 (Row 2)',
    provenance: 'BUCS-151H SOURCE DATA',
  },
  {
    id: 'dec-kt-1352',
    stageCode: 'Sec. 13.5 Audit',
    dateLabel: 'Well Control Review',
    category: 'Well Control',
    issue: 'Subsection 13.5.2 is absent in the source PDF between 13.5.1 (12-1/4") and 13.5.3 (8-1/2").',
    decision:
      'Explicitly preserve absence without fabricating missing data; track 13.5.1, 13.5.3, and 13.5.4 verified limits.',
    sourceRef: 'BUCS-151H Section 13.5',
    provenance: 'BUCS-151H SOURCE DATA',
  },
  {
    id: 'dec-comp',
    stageCode: 'Completion Handover',
    dateLabel: 'Deferred Program',
    category: 'Completion',
    issue: 'X-mas tree, tubing, and production completion details are deferred outside the drilling program.',
    decision:
      'Provide editable completion & artificial-lift simulator labeled strictly as illustrative until the completion program is issued.',
    sourceRef: 'BUCS-151H Sec. 13 & Part 15 Op 33',
    provenance: 'ILLUSTRATIVE ASSUMPTION',
  },
];

// Unit conversion constants
const M_TO_FT = 3.28084;
const IN_TO_MM = 25.4;
const MPA_TO_PSI = 145.0377;
const G_MPA_PER_M_GCM3 = 0.00981;

/**
 * Specific gravity of crude oil from API gravity.
 */
function oilSpecificGravity(api: number): number {
  return 141.5 / (Math.max(10, Math.min(60, api)) + 131.5);
}

/**
 * Joshi (1988) steady-state horizontal well Productivity Index (STB/d/psi)
 * with anisotropy (beta = sqrt(kh/kv)), clamped for numerical stability.
 */
export function computeJoshiProductivityIndex(p: SharedWellParameters): number {
  const kh = Math.max(0.5, p.permeabilityMd);
  const kv = Math.max(0.05, kh * Math.max(0.02, Math.min(2, p.kvKhRatio)));
  const hFt = Math.max(5, p.netPayThicknessM * M_TO_FT);
  const lFt = Math.max(50, p.lateralLengthM * M_TO_FT);
  const reFt = Math.max(lFt * 0.65, p.drainageRadiusM * M_TO_FT);
  const rwFt = Math.max(0.1, (p.finalHoleDiameterIn / 2) / 12);
  const beta = Math.sqrt(kh / kv);

  const halfL = lFt / 2;
  const term = Math.pow(reFt / halfL, 4) + 0.0625;
  const aFt = halfL * Math.sqrt(0.5 + Math.sqrt(term));
  const safeA = Math.max(halfL * 1.05, aFt);

  const num = 0.007078 * kh * hFt;
  const geoArg = (safeA + Math.sqrt(Math.max(1, safeA * safeA - halfL * halfL))) / halfL;
  const term1 = Math.log(Math.max(1.05, geoArg));
  const completionSkinAdd =
    p.completionType === 'open-hole'
      ? -0.3
      : p.completionType === 'slotted-liner'
        ? 0.2
        : 0.7;
  const effectiveSkin = p.skinFactor + completionSkinAdd;
  const denom2 = Math.max(0.15, (beta * hFt) / lFt);
  const term2 = denom2 * Math.log(Math.max(1.05, (beta * hFt) / (2 * rwFt)));
  const totalDenom = Math.max(0.35, term1 + term2 + (denom2 * effectiveSkin));

  const j = num / (Math.max(0.2, p.oilViscosityCp) * Math.max(0.8, p.oilFvfRbStb) * totalDenom);
  return Number(Math.max(0.1, Math.min(80, j)).toFixed(3));
}

/**
 * Compute IPR bottomhole flowing pressure (Pwf) for a given liquid rate (STB/d),
 * combining linear Darcy flow above Pb and Vogel curve below Pb.
 */
function iprPwfAtRate(q: number, pr: number, pb: number, j: number): number {
  const safePb = Math.min(pr, Math.max(100, pb));
  const qb = j * Math.max(0, pr - safePb);
  if (q <= qb || pr <= safePb) {
    return Math.max(0, pr - q / Math.max(0.05, j));
  }
  const qvMax = (j * safePb) / 1.8;
  const frac = Math.min(1, (q - qb) / Math.max(1, qvMax));
  const disc = Math.max(0, 1 - 0.8 * frac - 0.2 * frac * frac);
  // Solve 1 - 0.2(pwf/pb) - 0.8(pwf/pb)^2 = frac
  const a = 0.8;
  const b = 0.2;
  const c = frac - 1;
  const root = (-b + Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a);
  void disc;
  return Math.max(0, safePb * root);
}

/**
 * Simplified physical Vertical Lift Performance (VLP) curve (psig):
 * Pwf = WHP + choke ΔP + Hydrostatic (adjusted by WC%, API, GL) + Tubing Friction - ESP Boost.
 */
function vlpPwfAtRate(q: number, p: SharedWellParameters, waterCutPct: number): number {
  const wc = Math.max(0, Math.min(0.99, waterCutPct / 100));
  const sgOil = oilSpecificGravity(p.apiGravityDeg);
  const sgWater = 1.14; // Buzurgan saline formation brine (200,000–250,000 ppm)
  const sgMix = sgOil * (1 - wc) + sgWater * wc;

  // Gas lightening effect (mild for natural flow, stronger for gas lift)
  const gorFactor = Math.min(0.18, (p.initialGorScfBbl / 3500) * (1 - wc * 0.6));
  const liftLightening = p.artificialLift === 'gas-lift' ? 0.22 : 0;
  const gradPsiFt = Math.max(0.19, 0.433 * sgMix * (1 - gorFactor - liftLightening));

  const tvdFt = p.tdTvdM * M_TO_FT;
  const mdFt = p.tdMdM * M_TO_FT;
  const hydroPsi = gradPsiFt * tvdFt;

  // Friction loss scaling with q^1.85 / ID^4.85 (Hazen-Williams style engineering approximation)
  const idIn = Math.max(1.8, p.tubingIdIn);
  const frictionPsi = (0.000185 * sgMix * mdFt * Math.pow(q / 1000, 1.85)) / Math.pow(idIn / 2.992, 4.85);

  // Mild choke back-pressure delta P
  const chokeRatio = 48 / Math.max(16, Math.min(96, p.chokeSize64th));
  const chokePsi = 35 * Math.pow(q / 2500, 1.4) * Math.pow(chokeRatio, 2);

  const espDelta = p.artificialLift === 'esp' ? Math.max(0, p.espBoostPsi) : 0;
  return Math.max(120, p.wellheadPressurePsig + hydroPsi + frictionPsi + chokePsi - espDelta);
}

/**
 * Find Nodal Equilibrium where IPR(q) intersects VLP(q).
 */
export function solveOperatingPoint(
  p: SharedWellParameters,
  resPressure: number,
  waterCutPct: number
): { curve: NodalPoint[]; op: OperatingPoint } {
  const j = computeJoshiProductivityIndex(p);
  const pb = Math.min(resPressure, p.bubblePointPsig);
  const qb = j * Math.max(0, resPressure - pb);
  const qMax = Math.max(800, Math.ceil((qb + (j * pb) / 1.8) * 1.05));
  const step = qMax / 40;

  const curve: NodalPoint[] = [];
  let bestQ = 0;
  let bestPwf = resPressure;
  let found = false;

  let prevDiff = iprPwfAtRate(0, resPressure, pb, j) - vlpPwfAtRate(0, p, waterCutPct);
  for (let i = 0; i <= 40; i++) {
    const q = Math.round(i * step);
    const pwfIpr = iprPwfAtRate(q, resPressure, pb, j);
    const pwfVlp = vlpPwfAtRate(q, p, waterCutPct);
    curve.push({
      qLiquidStbd: q,
      pwfIprPsig: Number(pwfIpr.toFixed(0)),
      pwfVlpPsig: Number(pwfVlp.toFixed(0)),
    });
    const diff = pwfIpr - pwfVlp;
    if (i > 0 && prevDiff >= 0 && diff <= 0 && !found) {
      const t = prevDiff / Math.max(1, prevDiff - diff);
      bestQ = (i - 1 + t) * step;
      bestPwf = iprPwfAtRate(bestQ, resPressure, pb, j);
      found = true;
    }
    prevDiff = diff;
  }

  if (!found) {
    return {
      curve,
      op: {
        flows: false,
        qLiquidStbd: 0,
        qOilStbd: 0,
        qWaterStbd: 0,
        qGasMmscfd: 0,
        pwfPsig: Number(resPressure.toFixed(0)),
        drawdownPsig: 0,
        productivityIndexStbdPsi: j,
        belowBubblePoint: false,
        note: 'No natural intersection — VLP exceeds IPR across all rates. Increase artificial lift, enlarge tubing, or lower WHP.',
      },
    };
  }

  const wc = Math.max(0, Math.min(0.99, waterCutPct / 100));
  const qOil = bestQ * (1 - wc);
  const qWater = bestQ * wc;
  // Mild GOR rise if Pwf falls below bubble point
  const freeGasBoost = bestPwf < pb ? 1 + 0.45 * ((pb - bestPwf) / Math.max(1, pb)) : 1.0;
  const qGasMmscfd = (qOil * p.initialGorScfBbl * freeGasBoost) / 1_000_000;

  return {
    curve,
    op: {
      flows: true,
      qLiquidStbd: Math.round(bestQ),
      qOilStbd: Math.round(qOil),
      qWaterStbd: Math.round(qWater),
      qGasMmscfd: Number(qGasMmscfd.toFixed(3)),
      pwfPsig: Math.round(bestPwf),
      drawdownPsig: Math.round(Math.max(0, resPressure - bestPwf)),
      productivityIndexStbdPsi: j,
      belowBubblePoint: bestPwf < pb,
      note:
        bestPwf < pb
          ? 'Operating below bubble point (2,660 psig) — free gas liberation elevates GOR (illustrative model).'
          : 'Single-phase undersaturated oil inflow above bubble point (illustrative model).',
    },
  };
}

/**
 * Full coupled lifecycle calculation engine reading from SharedWellParameters.
 */
export function runCoupledLifecycleModel(p: SharedWellParameters): CoupledEngineeringResults {
  const warnings: string[] = [];

  // 1. Subsea & OWC Standoff (RTKB = 32.7 m from BUCS-151H)
  const rtkbM = BUCS151H_SURFACE_DATUM.rtkbElevationM;
  const tdTvdssM = Number((-(p.tdTvdM - rtkbM)).toFixed(2));
  const owcStandoffM = Number((tdTvdssM - p.owcSouthDomeTvdssM).toFixed(2));
  if (owcStandoffM < 15) {
    warnings.push(
      `Low OWC standoff (${owcStandoffM.toFixed(1)} m above South Dome MB21 OWC ${p.owcSouthDomeTvdssM} m TVDSS) — elevated edge-water coning risk.`
    );
  }

  // 2. Reservoir temperature (25 °C surface assumption + gradient from Sec. 2.3)
  const reservoirTempC = Number((25 + (p.tdTvdM / 100) * p.tempGradientCPer100m).toFixed(1));

  // 3. Hydrostatic & Overbalance (using TVD, never MD!)
  const mudHydrostaticMpa = Number((G_MPA_PER_M_GCM3 * p.activeMudWeightGcm3 * p.tdTvdM).toFixed(2));
  const mudHydrostaticPsig = Number((mudHydrostaticMpa * MPA_TO_PSI).toFixed(0));
  const overbalancePsig = Number((mudHydrostaticPsig - p.currentPressurePsig).toFixed(0));
  if (overbalancePsig < 0) {
    warnings.push(
      `Underbalanced mud weight (${p.activeMudWeightGcm3.toFixed(2)} g/cm³ gives ${mudHydrostaticPsig} psig vs. ${p.currentPressurePsig} psig reservoir pressure) — kick risk!`
    );
  }

  // 4. Open-hole & annular cement geometry
  const holeRadiusM = ((p.finalHoleDiameterIn * IN_TO_MM) / 1000) / 2;
  const linerOdRadiusM = ((p.liner7OdIn * IN_TO_MM) / 1000) / 2;
  const openHoleVolM3 = Number((Math.PI * holeRadiusM * holeRadiusM * p.lateralLengthM).toFixed(2));
  const radialClearanceMm = Number((((8.5 - p.liner7OdIn) / 2) * IN_TO_MM).toFixed(2));
  const annularArea85To7 = Math.PI * (Math.pow((8.5 * IN_TO_MM) / 2000, 2) - linerOdRadiusM * linerOdRadiusM);
  const linerLengthM = Math.max(0, p.linerShoeMdM - BUCS151H_SURFACE_DATUM.linerHangerMdM);
  const annularCementCheckM3 = Number(
    (annularArea85To7 * linerLengthM * (1 + Math.max(0, p.cementExcessPct) / 100)).toFixed(1)
  );

  // 5. Drainage area & Volumetric OOIP estimate (illustrative petrophysics!)
  const lateralDrainageAreaM2 = Math.PI * p.drainageRadiusM * p.drainageRadiusM;
  const lateralDrainageAreaKm2 = Number((lateralDrainageAreaM2 / 1_000_000).toFixed(3));
  const areaAcres = lateralDrainageAreaM2 / 4046.86;
  const hFt = p.netPayThicknessM * M_TO_FT;
  const estimatedOoipMMstb = Number(
    ((7758 * areaAcres * hFt * p.porosityFrac * (1 - p.waterSaturationFrac)) / p.oilFvfRbStb / 1_000_000).toFixed(2)
  );

  // 6. Nodal Analysis at initial / current state
  const { curve: nodalCurve, op: operatingPoint } = solveOperatingPoint(
    p,
    p.currentPressurePsig,
    p.initialWaterCutPct
  );

  if (!operatingPoint.flows) {
    warnings.push(operatingPoint.note);
  }

  if (p.tubingOdIn >= p.liner7IdIn - 0.5) {
    warnings.push(
      `Tubing OD (${p.tubingOdIn.toFixed(2)}") is tight relative to 7" liner ID (${p.liner7IdIn.toFixed(3)}") — verify packer & running clearance.`
    );
  }

  // 7. 60-month illustrative forecast profile (material-balance decline + logistic edge-water cut)
  const forecast: MonthlyForecastPoint[] = [];
  const totalMonths = Math.max(12, Math.min(120, Math.round(p.forecastMonths)));
  let cumOilBbl = 0;
  let cumWaterBbl = 0;
  let cumGasMscf = 0;

  for (let m = 0; m <= totalMonths; m++) {
    const tYears = m / 12;
    const pRes = Math.max(
      p.bubblePointPsig * 0.85,
      p.currentPressurePsig * Math.exp(-(p.pressureDeclinePctPerYear / 100) * tYears)
    );
    // Logistic water-cut breakthrough representing Buzurgan MB21 edge-water drive
    const kLogistic = 0.14;
    const s = 1 / (1 + Math.exp(-kLogistic * (m - p.waterBreakthroughMonths)));
    const wcPct =
      p.initialWaterCutPct +
      (p.maxWaterCutPct - p.initialWaterCutPct) * s;

    const { op } = solveOperatingPoint(p, pRes, wcPct);
    const days = m === 0 ? 0 : 30.4375;
    cumOilBbl += op.qOilStbd * days;
    cumWaterBbl += op.qWaterStbd * days;
    cumGasMscf += op.qGasMmscfd * 1000 * days;

    const gor = op.qOilStbd > 0 ? Math.round((op.qGasMmscfd * 1_000_000) / op.qOilStbd) : p.initialGorScfBbl;

    forecast.push({
      month: m,
      year: Number(tYears.toFixed(2)),
      resPressurePsig: Math.round(pRes),
      waterCutPct: Number(wcPct.toFixed(1)),
      qLiquidStbd: op.qLiquidStbd,
      qOilStbd: op.qOilStbd,
      qWaterStbd: op.qWaterStbd,
      qGasMmscfd: op.qGasMmscfd,
      gorScfBbl: gor,
      cumOilMMstb: Number((cumOilBbl / 1_000_000).toFixed(3)),
      cumWaterMMstb: Number((cumWaterBbl / 1_000_000).toFixed(3)),
      cumGasBscf: Number((cumGasMscf / 1_000_000).toFixed(3)),
    });
  }

  // 8. Engineering Calculation Integrity Cards
  const integrityCards: CalcIntegrityCard[] = [
    {
      id: 'calc-owc',
      title: 'MB21 OWC Standoff (TVDSS)',
      equation: 'TVDSS = −(TVD_RKB − RTKB) ;  Standoff = TVDSS_TD − OWC_SouthDome',
      inputsSummary: `TVD=${p.tdTvdM.toFixed(1)} m, RTKB=${rtkbM} m, OWC=${p.owcSouthDomeTvdssM} m`,
      outputValue: `${owcStandoffM.toFixed(1)}`,
      unit: 'm above OWC',
      assumptions: 'Vertical datum conversion assuming negative-down subsea convention.',
      sourceTag: 'Module 01 RTKB + Sec. 2.2 OWC',
      provenance: 'CALCULATED VALUE',
      validationStatus: owcStandoffM >= 15 ? 'VALID' : 'WARNING',
      validationNote: owcStandoffM < 15 ? 'Close to edge-water transition zone.' : undefined,
    },
    {
      id: 'calc-hydro',
      title: 'Hydrostatic Pressure & Overbalance',
      equation: 'P_h = 0.00981 × MW × TVD ;  ΔP = P_h(psig) − P_res(psig)',
      inputsSummary: `MW=${p.activeMudWeightGcm3.toFixed(2)} g/cm³, TVD=${p.tdTvdM.toFixed(1)} m, P_res=${p.currentPressurePsig} psig`,
      outputValue: `${mudHydrostaticPsig} (${overbalancePsig >= 0 ? '+' : ''}${overbalancePsig})`,
      unit: 'psig (ΔP)',
      assumptions: 'Static fluid column; ignores annular friction and swab/surge.',
      sourceTag: 'Sec. 13.5.4 MW + Table 2-1 P_res',
      provenance: 'CALCULATED VALUE',
      validationStatus: overbalancePsig >= 0 ? 'VALID' : 'WARNING',
      validationNote: overbalancePsig < 0 ? 'Negative overbalance indicates underbalanced column.' : undefined,
    },
    {
      id: 'calc-cement',
      title: '7" Liner Annular Cement Estimate',
      equation: 'V_cem = π × (r_hole² − r_liner²) × L_liner × (1 + Excess%)',
      inputsSummary: `8-1/2" hole, 7" OD liner, L=${linerLengthM.toFixed(0)} m, Excess=${p.cementExcessPct}%`,
      outputValue: `${annularCementCheckM3.toFixed(1)}`,
      unit: 'm³ slurry',
      assumptions: 'Gauge cylindrical borehole; actual caliper washout not included.',
      sourceTag: 'Sec. 5 Casing + Sec. 11 Cementing',
      provenance: 'CALCULATED VALUE',
      validationStatus: 'VALID',
    },
    {
      id: 'calc-joshi',
      title: 'Horizontal Productivity Index (Joshi)',
      equation: 'J_H = 0.007078·k_h·h / [μ_o·B_o·(ln(geo) + (β·h/L)·ln(β·h/2r_w) + S_eff)]',
      inputsSummary: `k_h=${p.permeabilityMd} mD, h=${p.netPayThicknessM} m, L=${p.lateralLengthM.toFixed(0)} m, μ=${p.oilViscosityCp} cP, B_o=${p.oilFvfRbStb}`,
      outputValue: `${operatingPoint.productivityIndexStbdPsi.toFixed(2)}`,
      unit: 'STB/d/psi',
      assumptions: 'Steady-state homogeneous anisotropic box; k, h, kv/kh & S are illustrative.',
      sourceTag: 'Table 2-1 PVT + Joshi (1988) model',
      provenance: 'ILLUSTRATIVE ASSUMPTION',
      validationStatus: 'VALID',
    },
    {
      id: 'calc-ooip',
      title: 'Local Drainage OOIP Estimate',
      equation: 'OOIP = 7758 · A(acres) · h(ft) · φ · (1 − S_w) / B_o',
      inputsSummary: `r_e=${p.drainageRadiusM} m (${lateralDrainageAreaKm2} km²), φ=${(p.porosityFrac * 100).toFixed(0)}%, S_w=${(p.waterSaturationFrac * 100).toFixed(0)}%, B_o=${p.oilFvfRbStb}`,
      outputValue: `${estimatedOoipMMstb.toFixed(2)}`,
      unit: 'MMstb',
      assumptions: 'Circular drainage area around BUCS-151H; φ, S_w, h & r_e not in drilling PDF.',
      sourceTag: 'Table 2-1 B_o + User petrophysics',
      provenance: 'ILLUSTRATIVE ASSUMPTION',
      validationStatus: 'NEEDS INPUT',
      validationNote: 'Replace illustrative φ, S_w, h with interpreted wireline log values.',
    },
    {
      id: 'calc-nodal',
      title: 'Initial Nodal Operating Oil Rate',
      equation: 'Solve IPR(q) = VLP(q)  →  q_oil = q_liq × (1 − WC)',
      inputsSummary: `WHP=${p.wellheadPressurePsig} psig, Tubing ID=${p.tubingIdIn}", Lift=${p.artificialLift}, WC=${p.initialWaterCutPct}%`,
      outputValue: operatingPoint.flows ? `${operatingPoint.qOilStbd.toLocaleString()}` : '0',
      unit: 'STB/d (model)',
      assumptions: 'Illustrative forecast only — NOT actual BUCS-151H well test rate.',
      sourceTag: 'BU-1 PVT + Nodal VLP/IPR model',
      provenance: 'ILLUSTRATIVE ASSUMPTION',
      validationStatus: operatingPoint.flows ? 'VALID' : 'WARNING',
      validationNote: operatingPoint.flows ? undefined : 'No flow intersection under current lift/WHP.',
    },
  ];

  return {
    tdTvdssM,
    owcStandoffM,
    reservoirTempC,
    mudHydrostaticMpa,
    mudHydrostaticPsig,
    overbalancePsig,
    openHoleVolM3,
    annularCementCheckM3,
    radialClearanceMm,
    lateralDrainageAreaKm2,
    estimatedOoipMMstb,
    nodalCurve,
    operatingPoint,
    forecast,
    integrityCards,
    warnings,
  };
}
