import type {
  HydraulicPartGuide,
  HydraulicPartId,
  HydraulicSectionData,
  HydraulicSectionId,
  OriginalHydraulicChartAsset,
  PressureLossCategoryId,
  VerifiedHydraulicParamRow,
} from '../types/module05';

// Internal provenance retained strictly in code comments (NOT exposed in UI):
// Source: (BHDC-36) BUCS-151H (bs217h) Well Drilling Program-FINAL.pdf
// Section 5 — Hydraulic Analysis (5.1 8-1/2 in Hole section, 5.2 6 in Hole section)
// Separate Reference Dataset: Table 9-1 Hydraulic Calculation (Sections 9)

export const MODULE05_META = {
  title: 'HYDRAULIC ANALYSIS',
  subtitle: 'BUCS-151H — Drilling Fluid Hydraulics & Hole Cleaning Analysis',
  wellName: 'BUCS-151H',
  field: 'Buzurgan Oilfield',
  dome: 'South Dome',
  rig: 'BHDC-36 / Rig 70DB',
  wellType: 'Horizontal Producer',
  totalDepthDisplay: '4,563.87 m',
  casingSeatDisplay: '4,201 m',
  software: 'Landmark software',
  summarySourceText:
    'According to the Hydraulic Analysis result for the 8½" and 6" hole sections, the carrying capacity of the mud needs to be improved, taking measures such as short trips and pumping high-viscosity mud to improve the efficiency of cuttings carrying. A standard analysis report simulated by Landmark software shall be provided to the company man as an additional request on location.',
  summaryAr:
    'وفقاً لنتائج التحليل الهيدروليكي لقسمي الحفر 8½ إنش و6 إنش، يجب تحسين قدرة سائل الحفر على حمل الفتات (Carrying Capacity)، وذلك من خلال إجراءات مثل الرحلات القصيرة (Short Trips) وضخ طين عالي اللزوجة (High-Viscosity Mud) لرفع كفاءة تنظيف البئر وإخراج الفتات الصخري.',
  tableNote: 'Mud properties & parameters will adjust as per down hole situation.',
  nonLiveNotice:
    'Documentary engineering analysis values and educational conceptual visualizations only — no live connection to rig pumps, Landmark software, or downhole sensors is claimed.',
};

export const HYDRAULIC_SECTIONS: Record<HydraulicSectionId, HydraulicSectionData> = {
  'hyd-8-5': {
    id: 'hyd-8-5',
    shortLabel: '8½" Hole',
    title: '8½-Inch Hole Hydraulic Analysis',
    subtitle: 'Intermediate Build & Horizontal Landing · Interval 2,826.5–4,203.59 m',
    holeSizeLabel: '8½ inches',
    accentHex: '#38bdf8',
    accentTextClass: 'text-sky-300',
    accentBgClass: 'bg-sky-500/15',
    accentBorderClass: 'border-sky-500/45',
    depthIntervalDisplay: '2,826.5 – 4,203.59 m',
    minCleaningFlowRateM3Min: 1.6663,
    minCleaningFlowRateLabel: 'Minimum Flow Rate for Hole Cleaning = 1.6663 m³/min',
    pumpRateMaxLabel: '1.250 – 1.800 m³/min',
    pressureAxisMaxLabel: '0 – 35,000 kPa',
    annularAxisRangeLabel: '50 – 170 m/min',
    depthAxisRangeLabel: '0 – 4,203.59 m',
    pressureLossChart: {
      id: 'orig-hyd-85-ploss',
      sectionId: 'hyd-8-5',
      chartKind: 'pressure_loss',
      title: '8½-Inch Hole — Pressure Loss vs. Pump Rate',
      caption: 'Original BUCS-151H Hydraulic Analysis — 8½-inch Pressure Loss vs. Pump Rate',
      imagePath: '/assets/bucs151h_hydraulics/chart_8_5_pressure_loss.png',
      alt: 'Original BUCS-151H 8-1/2 inch hole pressure loss versus pump rate chart',
      xAxisLabel: 'Pump Rate (m³/min)',
      yAxisLabel: 'Pressure Loss (kPa)',
      axisRangeNote: 'Pump Rate: 1.250 – 1.800 m³/min · Pressure Loss: 0 – 35,000 kPa',
      sourceNote: 'Minimum Flow Rate for Hole Cleaning = 1.6663 m³/min (marked vertically on source chart)',
    },
    annularVelocityChart: {
      id: 'orig-hyd-85-av',
      sectionId: 'hyd-8-5',
      chartKind: 'annular_velocity',
      title: '8½-Inch Hole — Annular Velocity vs. Distance along String',
      caption: 'Original BUCS-151H Hydraulic Analysis — 8½-inch Annular Velocity vs. Depth',
      imagePath: '/assets/bucs151h_hydraulics/chart_8_5_annular_velocity.png',
      alt: 'Original BUCS-151H 8-1/2 inch hole annular velocity versus distance along string chart',
      xAxisLabel: 'Annular Velocity (m/min)',
      yAxisLabel: 'Distance along String (m)',
      axisRangeNote: 'Annular Velocity: 50 – 170 m/min · Distance along String: 0 – 4,200+ m',
      sourceNote: 'Includes Critical Velocity (solid red) and 7 pump-rate profiles from 1.2500 to 1.8000 m³/min',
    },
    pressureLossLegend: [
      {
        id: 'max_pump',
        categoryId: 'max_pump',
        label: 'Maximum Pump/Surface Working - Pressure',
        colorHex: '#ef4444',
        lineStyle: 'solid',
        descriptionEn: 'Upper surface working-pressure boundary plotted as a flat reference limit across the pump-rate range.',
        descriptionAr: 'الحد الأعلى لضغط العمل السطحي للمضخة (خط مرجعي أحمر أفقي أعلى المخطط). يجب أن يبقى إجمالي فقدان الضغط تحته دائماً.',
      },
      {
        id: 'system_loss',
        categoryId: 'system_loss',
        label: 'System Pressure Loss vs. Pump Rate',
        colorHex: '#3b82f6',
        lineStyle: 'solid',
        descriptionEn: 'Total circulating pressure loss combining drill string, annulus, and bit nozzle losses across pump rates.',
        descriptionAr: 'إجمالي فقدان الضغط في منظومة التدوير بالكامل (خيط الحفر + الفراغ الحلقي + فتحات رأس الحفر).',
      },
      {
        id: 'string_loss',
        categoryId: 'string_loss',
        label: 'String Pressure Loss vs. Pump Rate',
        colorHex: '#cbd5e1',
        lineStyle: 'solid',
        descriptionEn: 'Frictional pressure drop consumed internally as mud flows downward inside the drill pipe and BHA.',
        descriptionAr: 'الضغط المفقود بالاحتكاك داخل أنابيب الحفر والتجميعة السفلية أثناء نزول الطين (يمثل عادة الجزء الأكبر).',
      },
      {
        id: 'annulus_loss',
        categoryId: 'annulus_loss',
        label: 'Annulus Pressure Loss vs. Pump Rate',
        colorHex: '#22c55e',
        lineStyle: 'solid',
        descriptionEn: 'Frictional pressure drop generated by upward return flow through the annular space; directly governs ECD.',
        descriptionAr: 'فقدان الضغط داخل الفراغ الحلقي أثناء صعود الطين والفتات إلى السطح؛ وهو المؤثر المباشر على قيمة الـ ECD.',
      },
      {
        id: 'bit_loss',
        categoryId: 'bit_loss',
        label: 'Bit Pressure Loss vs. Pump Rate',
        colorHex: '#e879f9',
        lineStyle: 'solid',
        descriptionEn: 'Pressure drop across the bit nozzles converting pump energy into high-velocity cleaning jets.',
        descriptionAr: 'هبوط الضغط عبر نوزلات رأس الحفر (5×16) لتوليد نفثات سريعة لتنظيف القاع وتفتيت الصخر.',
      },
    ],
    annularVelocityLegend: [
      {
        id: 'crit_vel',
        label: 'Critical Velocity',
        colorHex: '#ef4444',
        lineStyle: 'solid',
        isCritical: true,
        descriptionEn: 'Source reference curve defining the threshold velocity profile plotted against distance along string.',
        descriptionAr: 'منحنى السرعة الحرجة (Critical Velocity) باللون الأحمر — يُظهر المرجع الأعلى المطلوب مقارنةً بمنحنيات الضخ.',
      },
      {
        id: 'q_125',
        label: 'Pump Rate: 1.2500 (m³/min)',
        colorHex: '#22c55e',
        lineStyle: 'dashed',
        pumpRateM3Min: 1.25,
        descriptionEn: 'Lowest plotted pump-rate profile (1,250 L/min), sitting farthest below the minimum cleaning flow rate.',
        descriptionAr: 'أدنى معدل ضخ مرسوم (1,250 L/min) — بعيد عن الحد الأدنى المطلوب لتنظيف البئر.',
      },
      {
        id: 'q_135',
        label: 'Pump Rate: 1.3500 (m³/min)',
        colorHex: '#3b82f6',
        lineStyle: 'dotted',
        pumpRateM3Min: 1.35,
        descriptionEn: 'Annular velocity depth profile at 1.3500 m³/min (1,350 L/min).',
        descriptionAr: 'منحنى السرعة الحلقية مع العمق عند معدل ضخ 1,350 L/min.',
      },
      {
        id: 'q_145',
        label: 'Pump Rate: 1.4500 (m³/min)',
        colorHex: '#a3e635',
        lineStyle: 'dashdot',
        pumpRateM3Min: 1.45,
        descriptionEn: 'Annular velocity depth profile at 1.4500 m³/min (1,450 L/min), just below the 1,500 L/min calculation table case.',
        descriptionAr: 'منحنى السرعة عند 1,450 L/min — قريب من معدل الضخ المذكور في جدول الحسابات (1,500 L/min).',
      },
      {
        id: 'q_155',
        label: 'Pump Rate: 1.5500 (m³/min)',
        colorHex: '#e879f9',
        lineStyle: 'dashdot',
        pumpRateM3Min: 1.55,
        descriptionEn: 'Annular velocity depth profile at 1.5500 m³/min (1,550 L/min), slightly above the 1,500 L/min table rate.',
        descriptionAr: 'منحنى السرعة عند 1,550 L/min — لا يزال أدنى من خط التنظيف المرجعي (1.6663 m³/min).',
      },
      {
        id: 'q_165',
        label: 'Pump Rate: 1.6500 (m³/min)',
        colorHex: '#22d3ee',
        lineStyle: 'dashed',
        pumpRateM3Min: 1.65,
        descriptionEn: 'Annular velocity depth profile at 1.6500 m³/min (1,650 L/min), approaching the 1.6663 m³/min cleaning reference.',
        descriptionAr: 'منحنى السرعة عند 1,650 L/min — قريب جداً من الحد الأدنى المطبوع (1.6663 m³/min).',
      },
      {
        id: 'q_175',
        label: 'Pump Rate: 1.7500 (m³/min)',
        colorHex: '#94a3b8',
        lineStyle: 'dotted',
        pumpRateM3Min: 1.75,
        descriptionEn: 'Annular velocity depth profile at 1.7500 m³/min (1,750 L/min), above the 1.6663 m³/min cleaning flow-rate mark.',
        descriptionAr: 'منحنى السرعة عند 1,750 L/min — أعلى من معدل الضخ الأدنى لتنظيف البئر (1.6663 m³/min).',
      },
      {
        id: 'q_180',
        label: 'Pump Rate: 1.8000 (m³/min)',
        colorHex: '#38bdf8',
        lineStyle: 'dashdot',
        pumpRateM3Min: 1.8,
        descriptionEn: 'Highest plotted pump-rate profile (1,800 L/min) shown on the source 8½-inch chart.',
        descriptionAr: 'أعلى معدل ضخ مرسوم في مخطط 8½ إنش (1,800 L/min).',
      },
    ],
    sectionSummaryEn:
      'The hydraulic calculation table lists 1,500 L/min (1.500 m³/min) for both 8½-inch sub-intervals, while the separate Landmark hydraulic chart marks a Minimum Flow Rate for Hole Cleaning of 1.6663 m³/min. This aligns with the document summary recommending short trips and high-viscosity mud to strengthen cuttings carrying.',
    sectionSummaryAr:
      'يُظهر جدول الحسابات معدل ضخ 1,500 L/min (أي 1.500 m³/min) لقسمي 8½ إنش، بينما يُؤشر مخطط Landmark الأصلي الحد الأدنى لتنظيف البئر عند 1.6663 m³/min. هذا يفسّر توصية التقرير بضرورة تحسين قدرة حمل الفتات عبر Short Trips وطين عالي اللزوجة.',
  },

  'hyd-6-0': {
    id: 'hyd-6-0',
    shortLabel: '6" Hole',
    title: '6-Inch Hole Hydraulic Analysis',
    subtitle: 'Horizontal Reservoir Section · Interval 4,203.59–4,563.87 m',
    holeSizeLabel: '6 inches',
    accentHex: '#10b981',
    accentTextClass: 'text-emerald-300',
    accentBgClass: 'bg-emerald-500/15',
    accentBorderClass: 'border-emerald-500/45',
    depthIntervalDisplay: '4,203.59 – 4,563.87 m',
    minCleaningFlowRateM3Min: 1.0349,
    minCleaningFlowRateLabel: 'Minimum Flow Rate for Hole Cleaning = 1.0349 m³/min',
    pumpRateMaxLabel: '0.500 – 1.000+ m³/min',
    pressureAxisMaxLabel: '0 – 30,000 kPa',
    annularAxisRangeLabel: '20 – 130+ m/min',
    depthAxisRangeLabel: '0 – 4,563.87 m',
    pressureLossChart: {
      id: 'orig-hyd-60-ploss',
      sectionId: 'hyd-6-0',
      chartKind: 'pressure_loss',
      title: '6-Inch Hole — Pressure Loss vs. Pump Rate',
      caption: 'Original BUCS-151H Hydraulic Analysis — 6-inch Pressure Loss vs. Pump Rate',
      imagePath: '/assets/bucs151h_hydraulics/chart_6_pressure_loss.png',
      alt: 'Original BUCS-151H 6 inch hole pressure loss versus pump rate chart',
      xAxisLabel: 'Pump Rate (m³/min)',
      yAxisLabel: 'Pressure Loss (kPa)',
      axisRangeNote: 'Pump Rate: 0.500 – 1.000+ m³/min · Pressure Loss: 0 – 30,000 kPa',
      sourceNote: 'Minimum Flow Rate for Hole Cleaning = 1.0349 m³/min (marked vertically on source chart)',
    },
    annularVelocityChart: {
      id: 'orig-hyd-60-av',
      sectionId: 'hyd-6-0',
      chartKind: 'annular_velocity',
      title: '6-Inch Hole — Annular Velocity vs. Distance along String',
      caption: 'Original BUCS-151H Hydraulic Analysis — 6-inch Annular Velocity vs. Depth',
      imagePath: '/assets/bucs151h_hydraulics/chart_6_annular_velocity.png',
      alt: 'Original BUCS-151H 6 inch hole annular velocity versus distance along string chart',
      xAxisLabel: 'Annular Velocity (m/min)',
      yAxisLabel: 'Distance along String (m)',
      axisRangeNote: 'Annular Velocity: 20 – 130+ m/min · Distance along String: 0 – 4,560+ m',
      sourceNote: 'Includes Critical Velocity (solid red) and 5 pump-rate profiles from 0.5000 to 0.9000 m³/min',
    },
    pressureLossLegend: [
      {
        id: 'max_pump',
        categoryId: 'max_pump',
        label: 'Maximum Pump/Surface Working - Pressure',
        colorHex: '#ef4444',
        lineStyle: 'solid',
        descriptionEn: 'Upper surface pump pressure limit plotted horizontally across the 6-inch pump-rate range.',
        descriptionAr: 'الحد الأعلى لضغط العمل السطحي للمضخة في مقطع 6 إنش (خط أحمر أفقي أعلى المخطط).',
      },
      {
        id: 'system_loss',
        categoryId: 'system_loss',
        label: 'System Pressure Loss vs. Pump Rate',
        colorHex: '#3b82f6',
        lineStyle: 'solid',
        descriptionEn: 'Total circulating pressure drop combining internal string, annulus, and bit nozzle losses.',
        descriptionAr: 'إجمالي فقدان الضغط في كامل منظومة التدوير لمقطع 6 إنش مع ارتفاع معدل الضخ.',
      },
      {
        id: 'string_loss',
        categoryId: 'string_loss',
        label: 'String Pressure Loss vs. Pump Rate',
        colorHex: '#cbd5e1',
        lineStyle: 'solid',
        descriptionEn: 'Internal friction pressure loss inside the smaller-diameter 6-inch hole drill string (dominates total loss).',
        descriptionAr: 'فقدان الضغط داخل خيط الحفر الصغير (يمثل النسبة الأكبر من كامل ضغط التدوير هنا).',
      },
      {
        id: 'annulus_loss',
        categoryId: 'annulus_loss',
        label: 'Annulus Pressure Loss vs. Pump Rate',
        colorHex: '#94a3b8',
        lineStyle: 'solid',
        descriptionEn: 'Annular return friction loss (drawn with a thick black line in the original 6-inch legend near the bottom axis).',
        descriptionAr: 'فقدان الضغط في الفراغ الحلقي لمقطع 6 إنش (مرسوم بخط أسود سميك في مفتاح الرسم الأصلي).',
      },
      {
        id: 'bit_loss',
        categoryId: 'bit_loss',
        label: 'Bit Pressure Loss vs. Pump Rate',
        colorHex: '#e879f9',
        lineStyle: 'solid',
        descriptionEn: 'Bit pressure drop across the 6×14 nozzles; comparatively small in the 6-inch hydraulic calculation table (50.62 psi).',
        descriptionAr: 'هبوط الضغط عبر نوزلات البت (6×14) — منخفض نسبياً في جدول الحسابات (50.62 psi).',
      },
    ],
    annularVelocityLegend: [
      {
        id: 'crit_vel',
        label: 'Critical Velocity',
        colorHex: '#ef4444',
        lineStyle: 'solid',
        isCritical: true,
        descriptionEn: 'Critical velocity reference curve plotted across the full 6-inch horizontal string length.',
        descriptionAr: 'منحنى السرعة الحرجة (Critical Velocity) باللون الأحمر حتى العمق الكلي 4,563.87 m.',
      },
      {
        id: 'q_050',
        label: 'Pump Rate: 0.5000 (m³/min)',
        colorHex: '#22c55e',
        lineStyle: 'dashed',
        pumpRateM3Min: 0.5,
        descriptionEn: 'Lowest plotted pump-rate profile (500 L/min) in the 6-inch hole section.',
        descriptionAr: 'أدنى معدل ضخ مرسوم في قسم 6 إنش (500 L/min).',
      },
      {
        id: 'q_060',
        label: 'Pump Rate: 0.6000 (m³/min)',
        colorHex: '#3b82f6',
        lineStyle: 'dotted',
        pumpRateM3Min: 0.6,
        descriptionEn: 'Annular velocity profile at 0.6000 m³/min (600 L/min).',
        descriptionAr: 'منحنى السرعة الحلقية عند معدل ضخ 600 L/min.',
      },
      {
        id: 'q_070',
        label: 'Pump Rate: 0.7000 (m³/min)',
        colorHex: '#a3e635',
        lineStyle: 'dashdot',
        pumpRateM3Min: 0.7,
        descriptionEn: 'Annular velocity profile at 0.7000 m³/min (700 L/min).',
        descriptionAr: 'منحنى السرعة الحلقية عند معدل ضخ 700 L/min.',
      },
      {
        id: 'q_080',
        label: 'Pump Rate: 0.8000 (m³/min)',
        colorHex: '#e879f9',
        lineStyle: 'dashdot',
        pumpRateM3Min: 0.8,
        descriptionEn: 'Matches the 800 L/min (0.800 m³/min) flow rate listed in the hydraulic calculation table.',
        descriptionAr: 'يطابق تماماً معدل الضخ المذكور في جدول الحسابات (800 L/min = 0.800 m³/min).',
      },
      {
        id: 'q_090',
        label: 'Pump Rate: 0.9000 (m³/min)',
        colorHex: '#22d3ee',
        lineStyle: 'dashed',
        pumpRateM3Min: 0.9,
        descriptionEn: 'Highest plotted pump-rate profile (900 L/min) — still below the 1.0349 m³/min cleaning reference line.',
        descriptionAr: 'أعلى معدل ضخ مرسوم (900 L/min) — لا يزال أقل من الخط المرجعي لتنظيف البئر (1.0349 m³/min).',
      },
    ],
    sectionSummaryEn:
      'In the 6-inch horizontal reservoir interval, the hydraulic calculation table uses 800 L/min (0.800 m³/min), while the Landmark chart marks Minimum Flow Rate for Hole Cleaning at 1.0349 m³/min. With lower bit hydraulic power (6.24 HHP) and horizontal gravity settling, hole-cleaning vigilance via short trips and high-viscosity mud is especially important.',
    sectionSummaryAr:
      'في المقطع الأفقي 6 إنش يذكر جدول الحسابات معدل ضخ 800 L/min (0.800 m³/min)، بينما يؤشر المخطط الأصلي الحد الأدنى لتنظيف البئر عند 1.0349 m³/min. ومع انخفاض القدرة الهيدروليكية للبت (6.24 HHP) وترسّب الفتات بالجاذبية في المسار الأفقي، تصبح إجراءات التنظيف ذات أولوية خاصة.',
  },
};

export const HYDRAULIC_SECTION_LIST: HydraulicSectionData[] = [
  HYDRAULIC_SECTIONS['hyd-8-5'],
  HYDRAULIC_SECTIONS['hyd-6-0'],
];

export const ALL_ORIGINAL_HYDRAULIC_CHARTS: OriginalHydraulicChartAsset[] =
  HYDRAULIC_SECTION_LIST.flatMap((s) => [s.pressureLossChart, s.annularVelocityChart]);

// Verified Hydraulic Calculation Table (separate reference dataset from the Landmark charts)
export const VERIFIED_HYDRAULIC_PARAMS: VerifiedHydraulicParamRow[] = [
  {
    key: 'hole_size',
    parameter: 'Hole size',
    unit: 'in',
    val85Upper: '8½ in',
    val85Lower: '8½ in',
    val60: '6 in',
  },
  {
    key: 'interval',
    parameter: 'Interval',
    unit: 'm',
    val85Upper: '2826.5–3350 m',
    val85Lower: '3350–4203.59 m',
    val60: '4203.59–4563.87 m',
  },
  {
    key: 'mud_weight',
    parameter: 'Mud weight',
    unit: 'g/cm³',
    val85Upper: '1.25 g/cm³',
    val85Lower: '1.35 g/cm³',
    val60: '1.20 g/cm³',
  },
  {
    key: 'flow_rate',
    parameter: 'Flow rate',
    unit: 'L/min',
    val85Upper: '1500 L/min',
    val85Lower: '1500 L/min',
    val60: '800 L/min',
    conversionNote: {
      formula: 'Q (m³/min) = Q (L/min) ÷ 1000',
      val85UpperConv: '1.500',
      val85LowerConv: '1.500',
      val60Conv: '0.800',
      convUnit: 'm³/min',
    },
  },
  {
    key: 'rpm',
    parameter: 'RPM',
    unit: 'rpm',
    val85Upper: '35–40',
    val85Lower: '35–40',
    val60: '30–60',
  },
  {
    key: 'nozzle',
    parameter: 'Nozzle configuration',
    unit: '1/32"',
    val85Upper: '5 × 16',
    val85Lower: '5 × 16',
    val60: '6 × 14',
  },
  {
    key: 'spp',
    parameter: 'Standpipe pressure',
    unit: 'psi',
    val85Upper: '1267.63 psi',
    val85Lower: '2639.25 psi',
    val60: '3277.6 psi',
    conversionNote: {
      formula: 'P (kPa) = P (psi) × 6.89476',
      val85UpperConv: '8,740',
      val85LowerConv: '18,197',
      val60Conv: '22,598',
      convUnit: 'kPa',
    },
  },
  {
    key: 'nozzle_loss',
    parameter: 'Nozzle pressure loss',
    unit: 'psi',
    val85Upper: '156.48 psi',
    val85Lower: '169.0 psi',
    val60: '50.62 psi',
    conversionNote: {
      formula: 'ΔP_bit (kPa) = ΔP_bit (psi) × 6.89476',
      val85UpperConv: '1,079',
      val85LowerConv: '1,165',
      val60Conv: '349',
      convUnit: 'kPa',
    },
  },
  {
    key: 'bit_hhp',
    parameter: 'Bit hydraulic power',
    unit: 'HHP',
    val85Upper: '36.17 HHP',
    val85Lower: '39.06 HHP',
    val60: '6.24 HHP',
  },
  {
    key: 'jet_vel',
    parameter: 'Jetting velocity',
    unit: 'm/s',
    val85Upper: '39.47 m/s',
    val85Lower: '39.47 m/s',
    val60: '22.91 m/s',
  },
  {
    key: 'jet_impact',
    parameter: 'Jet impact force',
    unit: 'lb',
    val85Upper: '277.3 lb',
    val85Lower: '299.5 lb',
    val60: '82.4 lb',
  },
  {
    key: 'ecd',
    parameter: 'ECD on bottom',
    unit: 'g/cm³',
    val85Upper: '1.33 g/cm³',
    val85Lower: '1.51 g/cm³',
    val60: '1.32 g/cm³',
  },
  {
    key: 'min_av',
    parameter: 'Minimum annular velocity',
    unit: 'm/s',
    val85Upper: '1.09 m/s',
    val85Lower: '1.09 m/s',
    val60: '0.58 m/s',
    conversionNote: {
      formula: 'V (m/min) = V (m/s) × 60',
      val85UpperConv: '65.4',
      val85LowerConv: '65.4',
      val60Conv: '34.8',
      convUnit: 'm/min',
    },
  },
];

export interface PressureLossPathDefinition {
  id: PressureLossCategoryId;
  titleEn: string;
  titleAr: string;
  colorHex: string;
  explanationEn: string;
  explanationAr: string;
  tableValue85Upper: string;
  tableValue85Lower: string;
  tableValue60: string;
  sourceLabel: string;
}

export const PRESSURE_LOSS_PATHS: PressureLossPathDefinition[] = [
  {
    id: 'max_pump',
    titleEn: 'Maximum Pump Surface Working Pressure',
    titleAr: 'الحد الأعلى لضغط العمل السطحي للمضخة',
    colorHex: '#ef4444',
    explanationEn:
      'Upper operating limit plotted as a red horizontal line on the Landmark hydraulic analysis charts. Total system pressure loss must stay beneath this ceiling.',
    explanationAr:
      'الحد الأقصى للضغط الذي تتحمله المضخة ومعدات السطح. يظهر كخط أحمر أفقي أعلى المخططات (~35,000 kPa في 8½" و~30,000 kPa في 6").',
    tableValue85Upper: 'Not provided in source',
    tableValue85Lower: 'Not provided in source',
    tableValue60: 'Not provided in source',
    sourceLabel: 'Shown as curve ceiling on original charts; numeric table value not separately listed.',
  },
  {
    id: 'system_loss',
    titleEn: 'Total System Pressure Loss',
    titleAr: 'إجمالي فقدان الضغط بالمنظومة (SPP)',
    colorHex: '#3b82f6',
    explanationEn:
      'Cumulative pressure required at the standpipe to circulate drilling fluid down the string, through the bit nozzles, and back up the annulus.',
    explanationAr:
      'مجموع كل فواقد الضغط: داخل الأنابيب + عبر نوزلات البت + داخل الفراغ الحلقي. يُقاس على السطح كضغط الستاند بايب (SPP).',
    tableValue85Upper: '1267.63 psi',
    tableValue85Lower: '2639.25 psi',
    tableValue60: '3277.6 psi',
    sourceLabel: 'SOURCE: Hydraulic Calculation Table (Standpipe pressure)',
  },
  {
    id: 'string_loss',
    titleEn: 'Drill-String Pressure Loss',
    titleAr: 'فقدان الضغط داخل خيط الحفر',
    colorHex: '#cbd5e1',
    explanationEn:
      'Frictional energy lost inside the drill pipe, heavy-weight drill pipe, drill collars, and BHA as mud travels downward toward the bit.',
    explanationAr:
      'الطاقة المستهلكة بالاحتكاك أثناء نزول الطين داخل أنابيب الحفر والتجميعة السفلية — وتمثل النسبة الأكبر خصوصاً في مقطع 6 إنش الصغير.',
    tableValue85Upper: 'Not provided in source',
    tableValue85Lower: 'Not provided in source',
    tableValue60: 'Not provided in source',
    sourceLabel: 'Shown as curve on original charts; numeric breakdown not separately listed in table.',
  },
  {
    id: 'annulus_loss',
    titleEn: 'Annular Pressure Loss',
    titleAr: 'فقدان الضغط داخل الفراغ الحلقي',
    colorHex: '#22c55e',
    explanationEn:
      'Frictional resistance along the return path between the drill string and wellbore wall. Adds directly to bottomhole pressure to produce ECD.',
    explanationAr:
      'المقاومة الاحتكاكية أثناء صعود الطين والفتات بين الأنبوب وجدار البئر. تُضاف مباشرة إلى الضغط الهيدروستاتيكي لتكوّن ECD on bottom.',
    tableValue85Upper: 'Not provided in source',
    tableValue85Lower: 'Not provided in source',
    tableValue60: 'Not provided in source',
    sourceLabel: 'Shown as curve on original charts (ECD reflects its bottomhole contribution).',
  },
  {
    id: 'bit_loss',
    titleEn: 'Bit / Nozzle Pressure Loss',
    titleAr: 'فقدان الضغط عبر نوزلات رأس الحفر',
    colorHex: '#e879f9',
    explanationEn:
      'Hydraulic energy converted at the bit nozzles into high-velocity jets (39.47 m/s in 8½"; 22.91 m/s in 6") to sweep drilled cuttings off the rock face.',
    explanationAr:
      'هبوط الضغط عبر فتحات النوزلات لتحويل الضغط إلى سرعة نفث عالية تُنظف القاع وتمنع تكوّن الكرات الطينية على رأس الحفر.',
    tableValue85Upper: '156.48 psi',
    tableValue85Lower: '169.0 psi',
    tableValue60: '50.62 psi',
    sourceLabel: 'SOURCE: Hydraulic Calculation Table (Nozzle pressure loss)',
  },
];

export const HYDRAULIC_PART_ORDER: HydraulicPartId[] = [
  'mud_pump',
  'standpipe',
  'drill_string_flow',
  'bit_nozzles',
  'annulus_return',
  'horizontal_interval',
  'cuttings_bed',
  'surface_return',
];

export const HYDRAULIC_PART_GUIDES: Record<HydraulicPartId, HydraulicPartGuide> = {
  mud_pump: {
    id: 'mud_pump',
    titleEn: 'Surface Mud Pumps',
    titleAr: 'مضخات الطين السطحية (Mud Pumps)',
    accentHex: '#38bdf8',
    roleAr:
      'القلب النابض لدائرة التدوير: تضخ سائل الحفر بمعدل محدد (1,500 L/min في 8½" و800 L/min في 6") وبضغط يتغلب على جميع فواقد الاحتكاك في البئر.',
    physicsAr:
      'ترتفع الطاقة المطلوبة طردياً مع مربع سرعة الضخ تقريباً (ΔP ∝ Q²)، لذا فإن أي زيادة بسيطة في معدل الضخ ترفع ضغط السطح بسرعة كبيرة.',
    stepsAr: [
      'تسحب المضخة الطين النظيف من خزانات الطين (Mud Pits).',
      'ترفع ضغطه إلى ما يعادل مجموع فواقد الضغط بالمنظومة (SPP).',
      'تبقيه دائماً أقل من الحد الأعلى لضغط العمل السطحي (الخط الأحمر في المخطط الأصلي).',
    ],
    bucsValueAr:
      '8½": 1,500 L/min (1.500 m³/min) | 6": 800 L/min (0.800 m³/min).',
  },
  standpipe: {
    id: 'standpipe',
    titleEn: 'Standpipe & Surface Manifold',
    titleAr: 'أنبوب الوقوف ومقياس الضغط (Standpipe / SPP)',
    accentHex: '#3b82f6',
    roleAr:
      'المسار الفولاذي الصاعد على البرج والذي يربط المضخات بالتوب درايف، ويُقاس عنده ضغط السطح الكلي (Standpipe Pressure — SPP).',
    physicsAr:
      'قراءة الـ SPP تساوي مجموع: فقدان الضغط داخل الخيط + عبر النوزلات + داخل الفراغ الحلقي. إذا سُدّت نوزلة يرتفع SPP، وإذا حدث ثقب بالأنبوب (Washout) ينخفض فجأة.',
    stepsAr: [
      'يعبر الطين من المضخة إلى الـ Standpipe ثم إلى الـ Rotary Hose.',
      'يقرأ المهندس هنا قيمة الـ SPP للمقارنة مع منحنى System Pressure Loss.',
    ],
    bucsValueAr:
      '8½" العلوي: 1267.63 psi | 8½" السفلي: 2639.25 psi | 6": 3277.6 psi.',
  },
  drill_string_flow: {
    id: 'drill_string_flow',
    titleEn: 'Downward Flow Inside Drill String',
    titleAr: 'التدفق الهابط داخل خيط الحفر',
    accentHex: '#cbd5e1',
    roleAr:
      'ينقل الطين النظيف من السطح حتى قاع البئر بسرعة عالية نسبياً داخل الأقطار الداخلية الضيقة للأنابيب والتجميعة السفلية.',
    physicsAr:
      'بسبب ضيق القطر الداخلي للأنابيب وطول المسار (حتى 4,563.87 m)، يستهلك هذا المسار النسبة الأكبر من إجمالي فقدان الضغط (String Pressure Loss).',
    stepsAr: [
      'يهبط الطين داخل أنابيب الحفر باتجاه المنحنى ثم القسم الأفقي.',
      'يتسارع عند مروره خلال أدوات القياس (MWD / Motor) مما يزيد هبوط الضغط.',
    ],
    bucsValueAr:
      'القسم 8½" حتى 4,203.59 m | القسم 6" حتى 4,563.87 m (يظهر بوضوح كمنحنى String Pressure Loss الأسود في المخطط الأصلي).',
  },
  bit_nozzles: {
    id: 'bit_nozzles',
    titleEn: 'Bit Nozzles & Jet Impact',
    titleAr: 'نوزلات رأس الحفر وقوة النفث (Bit Nozzles)',
    accentHex: '#e879f9',
    roleAr:
      'تحويل ضغط السائل داخل خيط الحفر إلى نفثات سريعة جداً تنظف القاع وتمنع التصاق الفتات بأسنان رأس الحفر.',
    physicsAr:
      'تتحكم مساحة النوزلات في سرعة النفث (Jetting Velocity) وقوة الصدم (Jet Impact Force) والقدرة الهيدروليكية للبت (Bit HHP).',
    stepsAr: [
      'يدخل الطين إلى جسم رأس الحفر ويتجمع عند الفتحات الضيقة.',
      'في 8½" (5×16) يندفع بسرعة 39.47 m/s وبقوة صدم 277.3–299.5 lb.',
      'في 6" (6×14) يندفع بسرعة 22.91 m/s وبقوة صدم 82.4 lb فقط.',
    ],
    bucsValueAr:
      '8½": 5×16 · 156.48–169.0 psi · 36.17–39.06 HHP | 6": 6×14 · 50.62 psi · 6.24 HHP.',
  },
  annulus_return: {
    id: 'annulus_return',
    titleEn: 'Annular Return Flow & ECD',
    titleAr: 'التدفق الصاعد في الفراغ الحلقي والـ ECD',
    accentHex: '#22c55e',
    roleAr:
      'يعيد الطين المحمّل بالفتات الصخري من قاع البئر نحو السطح داخل الفراغ المحصور بين خارج الأنبوب وجدار البئر.',
    physicsAr:
      'مقاومة هذا التدفق تُولّد Annulus Pressure Loss، والتي تُضاف مباشرةً على كثافة الطين الساكنة (MW) لتُعطي الكثافة الدوارة المكافئة (ECD on bottom).',
    stepsAr: [
      'في مقطع 8½" العلوي: MW = 1.25 → ECD = 1.33 g/cm³.',
      'في مقطع 8½" السفلي: MW = 1.35 → ECD = 1.51 g/cm³ (أعلى قفزة هيدروليكية!).',
      'في مقطع 6": MW = 1.20 → ECD = 1.32 g/cm³.',
    ],
    bucsValueAr:
      'أدنى سرعة حلقية في الجدول: 1.09 m/s (65.4 m/min) في 8½" | 0.58 m/s (34.8 m/min) في 6".',
  },
  horizontal_interval: {
    id: 'horizontal_interval',
    titleEn: 'Horizontal Reservoir Section (6")',
    titleAr: 'القسم الأفقي الإنتاجي (6 إنش)',
    accentHex: '#10b981',
    roleAr:
      'الجزء الأكثر حساسية للتنظيف في BUCS-151H لأنه يمتد أفقياً داخل المكمن بين 4,203.59 و4,563.87 m.',
    physicsAr:
      'في الآبار العمودية تعاكس الجاذبية صعود الفتات مباشرةً، أما في القسم الأفقي فإن الجاذبية تسحب الفتات جانبياً نحو الجدار السفلي (Low Side) فيميل للترسّب!',
    stepsAr: [
      'يدور خيط الحفر (30–60 rpm) لتقليب الفتات المترسب وإعادة تعليقه في الطين.',
      'يدفعه الطين نحو المنحنى ثم للأعلى نحو السطح.',
      'عندما يكون معدل الضخ أقل من الحد المرجعي (1.0349 m³/min) تصبح الرحلات القصيرة وضخ الطين عالي اللزوجة ضرورية.',
    ],
    bucsValueAr:
      'Flow rate الجدول: 800 L/min (0.800 m³/min) مقابل الحد الأدنى بالمخطط: 1.0349 m³/min.',
  },
  cuttings_bed: {
    id: 'cuttings_bed',
    titleEn: 'Cuttings Transport & Bed Formation',
    titleAr: 'نقل الفتات الصخري وتكوّن سرير الفتات (Cuttings Bed)',
    accentHex: '#f59e0b',
    roleAr:
      'الهدف الأساسي من التحليل الهيدروليكي: ضمان عدم تراكم الفتات الصخري أسفل الأنبوب حتى لا يرتفع الاحتكاك أو يحدث التصاق أنابيب.',
    physicsAr:
      'إذا كانت السرعة الحلقية أقل من السرعة الحرجة (Critical Velocity) أو كان الطين ضعيف اللزوجة، يترسب الفتات على الجدار السفلي ويُشكّل سريراً يعيق الحركة ويزيد العزم والـ ECD.',
    stepsAr: [
      'تخرج القطع الصخرية من تحت البت محمولةً بالطين.',
      'في المنحنى والقسم الأفقي تحتاج لدوران الخيط + لزوجة كافية + ضخ مستمر.',
      'يوصي برنامج BUCS-151H بـ Short Trips وضخ High-Viscosity Mud لتعزيز كفاءة الحمل.',
    ],
    bucsValueAr:
      'تنص خلاصة التحليل الهيدروليكي صراحةً على الحاجة لتحسين قدرة حمل الطين في مقطعي 8½" و6".',
  },
  surface_return: {
    id: 'surface_return',
    titleEn: 'Surface Return & Shale Shakers',
    titleAr: 'خط العودة والهزازات السطحية (Shale Shakers)',
    accentHex: '#22d3ee',
    roleAr:
      'نهاية دورة الطين حيث يعود محمّلاً بالفتات عبر خط التدفق (Flow Line) إلى الهزازات السطحية لفصل الصخر وإعادة الطين النظيف للخزانات.',
    physicsAr:
      'مراقبة حجم وشكل الفتات الراجع على الهزاز تعطي المهندس مؤشراً بصرياً مباشراً على نجاح التنظيف (Hole Cleaning) واستقرار جدار البئر.',
    stepsAr: [
      'يصل الطين من رأس البئر إلى خط العودة عند ضغط جوي.',
      'تعزل الهزازات الفتات الصخري عن سائل الحفر.',
      'يُعاد تدوير الطين النظيف إلى المضخات لتبدأ دورة جديدة.',
    ],
    bucsValueAr:
      'دورة مغلقة تعليمية متصلة بين السطح وقاع بئر BUCS-151H (4,563.87 m).',
  },
};

export const HOLE_CLEANING_TOPICS = [
  {
    id: 'hc-carrying',
    titleEn: 'Drilling-Fluid Carrying Capacity',
    titleAr: 'قدرة سائل الحفر على حمل الفتات',
    bodyEn:
      'Carrying capacity describes how effectively the drilling fluid lifts and suspends drilled rock cuttings from bottomhole to surface without letting them slip downward or settle along the low side.',
    bodyAr:
      'تصف قدرة سائل الحفر على رفع وتعليق الفتات الصخري من قاع البئر إلى السطح دون أن ينزلق للأسفل أو يترسب على الجدار السفلي.',
  },
  {
    id: 'hc-transport',
    titleEn: 'Cuttings Transport in Horizontal Wells',
    titleAr: 'نقل الفتات في الآبار الأفقية',
    bodyEn:
      'In horizontal sections, gravity acts perpendicular to the flow path, pulling cuttings directly onto the low side to form a cuttings bed. Adequate pump rate, mud rheology, and pipe rotation work together to keep cuttings suspended.',
    bodyAr:
      'في المقطع الأفقي تعمل الجاذبية عمودياً على اتجاه التدفق، فتسحب الفتات مباشرةً نحو الجدار السفلي مكونةً «سرير فتات». لذلك تتكامل سرعة الضخ ولزوجة الطين ودوران الخيط لإعادة تعليق الفتات ونقله.',
  },
  {
    id: 'hc-av-cv',
    titleEn: 'Annular Velocity vs. Critical Velocity',
    titleAr: 'السرعة الحلقية مقابل السرعة الحرجة',
    bodyEn:
      'Annular velocity measures upward fluid speed in the space between pipe and hole wall. The source Landmark charts plot multiple pump-rate profiles alongside a red Critical Velocity reference curve to highlight where carrying efficiency requires reinforcement.',
    bodyAr:
      'السرعة الحلقية هي سرعة صعود الطين بين الأنبوب وجدار البئر. وتضع مخططات Landmark منحنيات الضخ المختلفة إلى جانب خط السرعة الحرجة الأحمر لتوضيح الفجوة التي تتطلب تعزيز التنظيف.',
  },
  {
    id: 'hc-ploss',
    titleEn: 'Why Pressure Loss Matters',
    titleAr: 'أهمية تحليل فواقد الضغط',
    bodyEn:
      'Increasing pump rate improves cuttings transport, but also raises system pressure loss (approaching the pump working limit) and annular pressure loss (raising bottomhole ECD toward fracture gradient). Hydraulic design balances both constraints.',
    bodyAr:
      'رفع معدل الضخ يحسّن التنظيف، لكنه في الوقت نفسه يرفع ضغط السطح (باتجاه حد المضخة) ويرفع فقدان الضغط الحلقي (فيزيد ECD قريباً من ضغط الكسر). لذا فإن الهيدروليك هو فن الموازنة بين الاثنين.',
  },
  {
    id: 'hc-6inch',
    titleEn: 'Why the 6-Inch Horizontal Interval Needs Extra Attention',
    titleAr: 'لماذا يستحق مقطع 6 إنش الأفقي اهتماماً خاصاً؟',
    bodyEn:
      'It is the deepest horizontal reservoir interval (4,203.59–4,563.87 m) with smaller flow rate (800 L/min vs. 1.0349 m³/min cleaning reference) and lower bit hydraulic power (6.24 HHP). Source guidance highlights short trips and high-viscosity mud to assist cuttings removal.',
    bodyAr:
      'لأنه أعمق مقطع أفقي في المكمن (4,203.59–4,563.87 m) وبمعدل ضخ أصغر (800 L/min مقابل 1.0349 m³/min في المخطط) وقدرة هيدروليكية أقل للبت (6.24 HHP)، لذا تركز التوصية على الرحلات القصيرة وضخ طين عالي اللزوجة.',
  },
];
