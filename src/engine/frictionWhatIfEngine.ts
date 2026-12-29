import { FRICTION_SECTIONS } from '../data/bucs151hModule04Data';
import type {
  FrictionSectionId,
  ManualWhatIfInputs,
  WhatIfOpComparison,
  WhatIfStepTrace,
  WhatIfSummary,
} from '../types/module04';

const G_ACCEL = 9.81; // kN per metric tonne
const BASE_BUOYANCY = 0.82; // Standard representative drilling-mud buoyancy baseline for sensitivity ratio

// Representative conceptual cased vs. open-hole contact weights for each section
// (explicitly a sensitivity weighting — NOT a claimed wellbore survey split)
const SECTION_CONTACT_WEIGHTS: Record<FrictionSectionId, { cased: number; open: number }> = {
  'sec-8-5': { cased: 0.45, open: 0.55 },
  'sec-7-0': { cased: 0.50, open: 0.50 },
  'sec-6-0': { cased: 0.72, open: 0.28 },
};

export function getBaselineInputsForSection(sectionId: FrictionSectionId): ManualWhatIfInputs {
  const sec = FRICTION_SECTIONS[sectionId];
  const getNum = (key: string, fallback: number) =>
    sec.conditions.find((c) => c.key === key)?.numericValue ?? fallback;

  return {
    sectionId,
    casingFf: getNum('ff_casing', 0.25),
    openHoleFf: getNum('ff_open', 0.30),
    bitTorqueNm: getNum('bit_torque', 0),
    rpm: getNum('rpm', 0),
    stringSpeedMpm: getNum('string_speed', sectionId === 'sec-7-0' ? 12 : 30),
    wobSlidingT: getNum('wob_sliding', 0),
    wobRotatingT: getNum('wob_rotating', 0),
    hookWeightT: getNum('hook_weight', 25),
    rigCapacityT: getNum('rig_capacity', 450),
    buoyancyFactor: BASE_BUOYANCY,
  };
}

/**
 * Pure transparent sensitivity model anchored strictly to the verified BUCS-151H baseline.
 * Produces clearly labeled SIMULATED ESTIMATES showing how changing friction factors,
 * WOB, bit torque, RPM, speed, buoyancy, hook weight, or rig capacity impacts loading.
 */
export function computeWhatIfFriction(inputs: ManualWhatIfInputs): WhatIfSummary {
  const sec = FRICTION_SECTIONS[inputs.sectionId];
  const base = getBaselineInputsForSection(inputs.sectionId);
  const w = SECTION_CONTACT_WEIGHTS[inputs.sectionId];

  const effFfBase = w.cased * base.casingFf + w.open * base.openHoleFf;
  const effFfSim = w.cased * inputs.casingFf + w.open * inputs.openHoleFf;
  const ffRatio = effFfBase > 0 ? effFfSim / effFfBase : 1;

  const buoyRatio = BASE_BUOYANCY > 0 ? inputs.buoyancyFactor / BASE_BUOYANCY : 1;
  const deltaHookKn = (inputs.hookWeightT - base.hookWeightT) * G_ACCEL;

  // Gentle dynamic viscous speed factor (±2% to ±8% realistic sensitivity band)
  const speedDelta = inputs.stringSpeedMpm - base.stringSpeedMpm;
  const speedDragFactor = Math.max(0.92, Math.min(1.18, 1 + speedDelta * 0.0025));

  // Gentle rotational hydrodynamic drag factor based on RPM
  const rpmRatio = base.rpm > 0 ? inputs.rpm / base.rpm : 1;
  const rpmTorqueFactor = base.rpm > 0 ? Math.max(0.88, Math.min(1.22, 0.9 + 0.1 * rpmRatio)) : 1;

  // Baseline POOH / RIH anchor
  const poohBase = sec.operations.find((o) => o.key === 'pooh')?.wohKn ?? 1500;
  const rihBase = sec.operations.find((o) => o.key === 'rih')?.wohKn ?? 1300;

  const neutralWohBase = (poohBase + rihBase) / 2;
  const hookBaseKn = base.hookWeightT * G_ACCEL;
  // String weight part responds to buoyancy; traveling block + hook (25 T) does not float
  const stringNeutralBaseKn = Math.max(0, neutralWohBase - hookBaseKn);
  const neutralWohSim = stringNeutralBaseKn * buoyRatio + inputs.hookWeightT * G_ACCEL;

  const baseDragOneWayKn = (poohBase - rihBase) / 2;
  const simDragOneWayKn = baseDragOneWayKn * ffRatio * buoyRatio * speedDragFactor;

  const deltaWobSlideKn = (inputs.wobSlidingT - base.wobSlidingT) * G_ACCEL;
  const deltaWobRotKn = (inputs.wobRotatingT - base.wobRotatingT) * G_ACCEL;
  const deltaBitTorque = inputs.bitTorqueNm - base.bitTorqueNm;

  const operations: WhatIfOpComparison[] = sec.operations.map((op) => {
    let simWoh = op.wohKn;
    let simTorque = op.torqueNm;

    // Offset from neutral baseline for this operation
    const baseOffsetFromNeutral = op.wohKn - neutralWohBase;

    if (op.key === 'pooh') {
      simWoh = neutralWohSim + simDragOneWayKn;
      // 7" casing carries rotary hanger torque; 8.5"/6" stay strictly at 0.0 N.m
      simTorque = op.torqueNm > 0 ? op.torqueNm * ffRatio * buoyRatio : 0;
    } else if (op.key === 'rih') {
      simWoh = neutralWohSim - simDragOneWayKn;
      simTorque = op.torqueNm > 0 ? op.torqueNm * ffRatio * buoyRatio : 0;
    } else if (op.key === 'rotating') {
      // Rotating largely relieves axial drag; shift neutral by buoyancy/hook and apply ΔWOB
      simWoh =
        (stringNeutralBaseKn + baseOffsetFromNeutral) * buoyRatio +
        inputs.hookWeightT * G_ACCEL -
        deltaWobRotKn;
      const baseStringTorque = Math.max(0, op.torqueNm - base.bitTorqueNm);
      const simStringTorque = baseStringTorque * ffRatio * buoyRatio * rpmTorqueFactor;
      // Extra WOB lightly increases bit/contact torque
      const wobTorqueAdd = deltaWobRotKn * 12;
      simTorque = Math.max(0, simStringTorque + inputs.bitTorqueNm + wobTorqueAdd);
    } else if (op.key === 'back_reaming') {
      // Partial axial drag + rotation
      simWoh =
        neutralWohSim +
        baseOffsetFromNeutral * ffRatio * buoyRatio * speedDragFactor;
      simTorque = Math.max(0, op.torqueNm * ffRatio * buoyRatio * rpmTorqueFactor);
    } else if (op.key === 'rotating_off_bottom') {
      simWoh =
        (stringNeutralBaseKn + baseOffsetFromNeutral) * buoyRatio +
        inputs.hookWeightT * G_ACCEL;
      simTorque = Math.max(0, op.torqueNm * ffRatio * buoyRatio * rpmTorqueFactor);
    } else if (op.key === 'sliding') {
      // Sliding experiences full axial friction opposing downward motion
      const slideDragExtra = (simDragOneWayKn - baseDragOneWayKn) * 0.85;
      simWoh =
        (stringNeutralBaseKn + baseOffsetFromNeutral) * buoyRatio +
        inputs.hookWeightT * G_ACCEL -
        slideDragExtra -
        deltaWobSlideKn * 0.7;
      // No surface rotation in sliding (stays strictly 0.0 N.m)
      simTorque = 0;
    }

    // Ensure physically positive hook load floor
    simWoh = Math.max(inputs.hookWeightT * G_ACCEL, simWoh);
    simWoh = +simWoh.toFixed(1);
    simTorque = +simTorque.toFixed(1);

    const deltaWohKn = +(simWoh - op.wohKn).toFixed(1);
    const pctWoh = op.wohKn > 0 ? +((deltaWohKn / op.wohKn) * 100).toFixed(1) : 0;
    const deltaTorqueNm = +(simTorque - op.torqueNm).toFixed(1);
    const pctTorque = op.torqueNm > 0 ? +((deltaTorqueNm / op.torqueNm) * 100).toFixed(1) : 0;

    return {
      key: op.key,
      item: op.item,
      baseWohKn: op.wohKn,
      simWohKn: simWoh,
      deltaWohKn,
      pctWoh,
      baseTorqueNm: op.torqueNm,
      simTorqueNm: simTorque,
      deltaTorqueNm,
      pctTorque,
      torqueNote: op.torqueNote,
    };
  });

  const baseDragSpreadKn = +(poohBase - rihBase).toFixed(1);
  const simPooh = operations.find((o) => o.key === 'pooh')?.simWohKn ?? poohBase;
  const simRih = operations.find((o) => o.key === 'rih')?.simWohKn ?? rihBase;
  const simDragSpreadKn = +(simPooh - simRih).toFixed(1);
  const deltaDragSpreadKn = +(simDragSpreadKn - baseDragSpreadKn).toFixed(1);

  const basePeakWohKn = Math.max(...operations.map((o) => o.baseWohKn));
  const simPeakWohKn = Math.max(...operations.map((o) => o.simWohKn));
  const basePeakTorqueNm = Math.max(...operations.map((o) => o.baseTorqueNm));
  const simPeakTorqueNm = Math.max(...operations.map((o) => o.simTorqueNm));

  const baseRigCapKn = base.rigCapacityT * G_ACCEL;
  const simRigCapKn = Math.max(100, inputs.rigCapacityT * G_ACCEL);
  const baseRigUtilPct = +((basePeakWohKn / baseRigCapKn) * 100).toFixed(1);
  const simRigUtilPct = +((simPeakWohKn / simRigCapKn) * 100).toFixed(1);

  // Conceptual sliding weight transfer loss estimate relative to baseline
  const estimatedWeightTransferLossPct = Math.min(
    95,
    Math.max(5, Math.round((effFfSim / 0.6) * 55))
  );

  // Build clear human-readable Arabic diffs explaining WHAT changed and WHY
  const keyDiffsAr: string[] = [];
  if (Math.abs(effFfSim - effFfBase) > 0.004) {
    const dir = effFfSim > effFfBase ? 'ارتفاع' : 'انخفاض';
    keyDiffsAr.push(
      `${dir} معامل الاحتكاك الفعّال (μ_eff) من ${effFfBase.toFixed(3)} إلى ${effFfSim.toFixed(3)} (${((ffRatio - 1) * 100).toFixed(1)}%) — غيّر فرق السحب (POOH − RIH) بمقدار ${deltaDragSpreadKn >= 0 ? '+' : ''}${deltaDragSpreadKn.toFixed(1)} kN.`
    );
  }
  if (Math.abs(buoyRatio - 1) > 0.005) {
    keyDiffsAr.push(
      `تغيّر معامل الطفو (Buoyancy) إلى ${inputs.buoyancyFactor.toFixed(2)} عدّل الوزن الفعلي المغمور لخيط الأنابيب بنسبة ${((buoyRatio - 1) * 100).toFixed(1)}%، فغيّر كل قيم WOH والعزم تبعاً لذلك.`
    );
  }
  if (Math.abs(deltaBitTorque) >= 50 && base.bitTorqueNm > 0) {
    keyDiffsAr.push(
      `تعديل عزم رأس الحفر (Bit Torque) بمقدار ${deltaBitTorque >= 0 ? '+' : ''}${deltaBitTorque.toFixed(0)} N.m يُضاف مباشرةً (1:1) إلى عزم السطح في عملية Rotating.`
    );
  }
  if (Math.abs(deltaHookKn) >= 5) {
    keyDiffsAr.push(
      `تعديل وزن الهوك والتوب درايف إلى ${inputs.hookWeightT} T أضاف/طرح ${deltaHookKn >= 0 ? '+' : ''}${deltaHookKn.toFixed(1)} kN مباشرةً في جميع العمليات.`
    );
  }
  if (Math.abs(speedDelta) >= 2) {
    keyDiffsAr.push(
      `تغيير سرعة الحركة إلى ${inputs.stringSpeedMpm} m/min أضاف معامل سحب ديناميكي (${((speedDragFactor - 1) * 100).toFixed(1)}%) على POOH / RIH.`
    );
  }
  if (base.rpm > 0 && Math.abs(inputs.rpm - base.rpm) >= 2) {
    keyDiffsAr.push(
      `تعديل سرعة الدوران إلى ${inputs.rpm} rpm أثّر بمقدار ${((rpmTorqueFactor - 1) * 100).toFixed(1)}% على عزم الاحتكاك الدوراني للخيط.`
    );
  }
  if (keyDiffsAr.length === 0) {
    keyDiffsAr.push(
      'أنت الآن على القيم المرجعية الأصلية لبئر BUCS-151H تماماً (Delta = 0). حرّك أي مؤشر بالأعلى لترى الفرق الفوري بالفيزياء والأرقام!'
    );
  }

  // Engineering status evaluation
  let statusLevel: WhatIfSummary['statusLevel'] = 'safe';
  let statusTitleAr = 'ضمن النطاق الآمن والمريح';
  let statusSummaryAr =
    'الحمل المحوري على البرج والعزم الدوراني وفرق السحب كلها ضمن هوامش آمنة ومشابهة لتقييم بئر BUCS-151H.';

  if (simRigUtilPct >= 75 || simPeakTorqueNm >= 22000 || ffRatio >= 1.75) {
    statusLevel = 'critical';
    statusTitleAr = 'تحذير تشغيلي — إجهاد احتكاك مرتفع جداً';
    statusSummaryAr =
      'القيم الجديدة تولّد سحباً أو عزماً مرتفعاً يهدد قدرة الرفع، أو كفاءة نقل الوزن للبت (Sliding)، أو يعرّض الخيط لخطر الانبعاج الحلزوني وStick-Slip.';
  } else if (simRigUtilPct >= 55 || simPeakTorqueNm >= 16000 || ffRatio >= 1.3) {
    statusLevel = 'watch';
    statusTitleAr = 'منطقة مراقبة — ارتفاع ملحوظ بالاحتكاك';
    statusSummaryAr =
      'العمليات لا تزال ممكنة ولكن ينصح بمراجعة تنظيف البئر (Hole Cleaning)، أو إضافة مزيّت لطين الحفر، أو عمل Wiper Trip لتفادي التصاق الأنابيب.';
  }

  // Step-by-step transparent educational worked calculations
  const steps: WhatIfStepTrace[] = [
    {
      stepNumber: 1,
      titleAr: 'حساب معامل الاحتكاك الفعّال الموزون (μ_eff)',
      formula: 'μ_eff = (w_cased × μ_casing) + (w_open × μ_open)',
      substituted: `(${w.cased.toFixed(2)} × ${inputs.casingFf.toFixed(2)}) + (${w.open.toFixed(2)} × ${inputs.openHoleFf.toFixed(2)})`,
      resultText: `${effFfSim.toFixed(3)} (المرجع: ${effFfBase.toFixed(3)} | النسبة: ${ffRatio.toFixed(2)}×)`,
      explanationAr:
        'يجمع هذا المعامل تأثير احتكاك الفولاذ داخل البطانة مع احتكاك الصخر المكشوف ليمثل مقاومة البئر الكلية كرقم واحد مفهوم.',
    },
    {
      stepNumber: 2,
      titleAr: 'الوزن المحايد المغمور للخيط (Neutral WOH)',
      formula: 'WOH_neutral = [(POOH_base + RIH_base)/2 − W_hook_base] × (BF/0.82) + W_hook_sim',
      substituted: `[${stringNeutralBaseKn.toFixed(1)}] × (${inputs.buoyancyFactor.toFixed(2)}/${BASE_BUOYANCY}) + ${(inputs.hookWeightT * G_ACCEL).toFixed(1)}`,
      resultText: `${neutralWohSim.toFixed(1)} kN (المرجع: ${neutralWohBase.toFixed(1)} kN)`,
      explanationAr:
        'هذا هو الوزن النظري للخيط المعلّق داخل سائل الحفر لو كان الاحتكاك يساوي صفراً. الهوك والتوب درايف لا يتأثران بالطفو.',
    },
    {
      stepNumber: 3,
      titleAr: 'قوة الاحتكاك المحوري باتجاه واحد (One-Way Drag)',
      formula: 'Drag_sim = [(POOH_base − RIH_base)/2] × (μ_eff/μ_base) × (BF/0.82) × f_speed',
      substituted: `${baseDragOneWayKn.toFixed(1)} × ${ffRatio.toFixed(2)} × ${buoyRatio.toFixed(2)} × ${speedDragFactor.toFixed(3)}`,
      resultText: `${simDragOneWayKn.toFixed(1)} kN (فرق السحب POOH−RIH: ${simDragSpreadKn.toFixed(1)} kN)`,
      explanationAr:
        'في السحب (POOH) نجمع هذا الرقم على الوزن المحايد، وفي الإنزال (RIH) نطرحه منه! لذلك دائماً فرق (POOH − RIH) يساوي ضعف الاحتكاك.',
    },
    {
      stepNumber: 4,
      titleAr: 'حساب POOH و RIH المحسوبَين',
      formula: 'POOH = WOH_neutral + Drag_sim | RIH = WOH_neutral − Drag_sim',
      substituted: `${neutralWohSim.toFixed(1)} ± ${simDragOneWayKn.toFixed(1)}`,
      resultText: `POOH = ${simPooh.toFixed(1)} kN · RIH = ${simRih.toFixed(1)} kN`,
      explanationAr:
        'إذا قمت بتكبير معامل الاحتكاك ستلاحظ أن POOH يصعد للأعلى وRIH يهبط للأسفل — وتتباعد القراءتان فوراً!',
    },
    {
      stepNumber: 5,
      titleAr: 'نسبة استهلاك قدرة رفع البرج (Rig Capacity Margin)',
      formula: 'Utilization % = [Peak WOH (kN) ÷ (Rig Capacity (T) × 9.81)] × 100',
      substituted: `[${simPeakWohKn.toFixed(1)} ÷ ${simRigCapKn.toFixed(1)}] × 100`,
      resultText: `${simRigUtilPct.toFixed(1)}% (المرجع: ${baseRigUtilPct.toFixed(1)}%)`,
      explanationAr:
        'كلما بقيت النسبة تحت 55% كان لديك هامش أمان واسع للتعامل مع أي Overpull مفاجئ أو التصاق أنابيب.',
    },
  ];

  return {
    sectionId: inputs.sectionId,
    effectiveFfBase: +effFfBase.toFixed(3),
    effectiveFfSim: +effFfSim.toFixed(3),
    ffRatio: +ffRatio.toFixed(3),
    neutralWohKn: +neutralWohSim.toFixed(1),
    baseDragSpreadKn,
    simDragSpreadKn,
    deltaDragSpreadKn,
    basePeakWohKn,
    simPeakWohKn,
    basePeakTorqueNm,
    simPeakTorqueNm,
    baseRigUtilPct,
    simRigUtilPct,
    rigCapacityKn: +simRigCapKn.toFixed(1),
    estimatedWeightTransferLossPct,
    statusLevel,
    statusTitleAr,
    statusSummaryAr,
    keyDiffsAr,
    operations,
    steps,
  };
}
