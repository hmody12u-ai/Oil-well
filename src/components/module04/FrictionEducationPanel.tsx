import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react';
import { MODULE04_EDUCATION_TOPICS } from '../../data/bucs151hModule04Data';

const STEP_BY_STEP_GUIDE_AR = [
  {
    num: 1,
    title: 'ما الهدف من تحليل الاحتكاك (Torque & Drag)؟',
    body: 'في الآبار الأفقية مثل BUCS-151H لا ينزل الأنبوب عمودياً فقط، بل ينحني ويمشي أفقياً لمئات الأمتار. الجاذبية تضغطه على جدار البئر فتولّد احتكاكاً يعيق السحب (Drag) ويستهلك عزم الدوران (Torque). هذا التحليل يتأكد أن البرج والتوب درايف والخيط يتحملون هذه القوى بأمان قبل التنفيذ.',
  },
  {
    num: 2,
    title: 'كيف نختار معامل الاحتكاك (Friction Factor μ)؟',
    body: 'نستعمل قيمتين بناءً على خبرة حقول ميسان (Missan Oilfields): قيمة 0.25 داخل البطانة الفولاذية (أملس نسبياً — فولاذ على فولاذ)، وقيمة 0.30 داخل الصخر المكشوف (أخشن بـ +20% بسبب عدم انتظام الجدار والفتات).',
  },
  {
    num: 3,
    title: 'ما الفرق بين POOH و RIH وما سرّ الطرح بينهما؟',
    body: 'عند السحب للأعلى (POOH) يقاوم الاحتكاك للأَسفل فَيُجمع على وزن الخيط (يزيد WOH). وعند الإنزال (RIH) يسند الاحتكاك للأعلى فَيُطرح من الوزن (ينخفض WOH). لذلك فإن (POOH − RIH) = ضعف قوة الاحتكاك المحوري بالضبط! مثال 8½": 1,536.3 − 1,295.2 = 241.1 kN.',
  },
  {
    num: 4,
    title: 'لماذا يوجد عزم في Rotating ولا يوجد في POOH / RIH / Sliding؟',
    body: 'في POOH و RIH و Sliding (لحفر 8½" و6") لا يدور الخيط من السطح، لذلك يكون العزم السطحي 0.0 N.m. أما في Rotating فيدور كامل الخيط بسرعة 40 أو 60 rpm، فيتطلب عزماً يتغلب على احتكاك الجدار + عزم البت (مثلاً 8½": 12,049.5 N.m منها 3,000 N.m فقط للبت!).',
  },
  {
    num: 5,
    title: 'لماذا نراقب Rotating Off Bottom؟',
    body: 'عندما يرفع الحفار البت عن القاع ويستمر بالدوران، يصبح عزم البت صفراً. لذلك يكون العزم المقاس (7,749.6 N.m في 8½" · 4,172.7 N.m في 6") هو مقياس حقيقي ومباشر لاحتكاك جدار البئر وحده!',
  },
  {
    num: 6,
    title: 'لماذا تم تحليل بطانة 7" وحدها وبسرعة أبطأ (12 m/min)؟',
    body: 'بطانة 7" أثقل وأكثر صلابة من خيط الحفر، فتسجّل أعلى حمل هوك بالبئر كله (1,606.9 kN في POOH). لذا نُنزلها بسرعة 12 m/min بدلاً من 30 m/min لتقليل ضغط Surge/Swab والاحتكاك الديناميكي وحماية الطبقات.',
  },
  {
    num: 7,
    title: 'ماذا تعني نتيجة الأمان النهائية لـ BUCS-151H؟',
    body: 'أثناء الحفر الانزلاقي (Sliding) لا يوجد انبعاج جيبي (Sinusoidal) أو حلزوني (Helical/Spiral) أو قفل ميكانيكي (Lock-up). التوب درايف يتحمل العزم الدوراني، وقدرة البرج (450 T ≈ 4,414.5 kN) تحمل أعلى حمل (1,606.9 kN ≈ 36.4%) بهامش أمان كبير جداً.',
  },
];

export function FrictionEducationPanel() {
  const [openId, setOpenId] = useState<string>(MODULE04_EDUCATION_TOPICS[0].id);

  return (
    <div className="space-y-4">
      {/* Detailed Arabic Step-by-Step Guide */}
      <section className="bg-slate-900 border border-sky-500/35 rounded-2xl p-4 space-y-3" dir="rtl">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-sky-400" />
          <h3 className="text-sm font-extrabold text-white">
            دليل الفهم التفصيلي خطوة بخطوة — تحليل الاحتكاك من الصفر حتى القرار الهندسي
          </h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          اقرأ هذه الخطوات بالترتيب لتفهم الصورة الكاملة بوضوح تام قبل تجربة تغيير المعطيات في مختبر «ماذا لو؟».
        </p>

        <div className="space-y-2.5 pt-1">
          {STEP_BY_STEP_GUIDE_AR.map((st) => (
            <div
              key={st.num}
              className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex items-start gap-3"
            >
              <span className="w-6 h-6 rounded-full bg-sky-500/20 border border-sky-400/50 text-sky-300 text-xs font-mono-tech font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                {st.num}
              </span>
              <div className="space-y-1 text-xs leading-relaxed">
                <div className="font-bold text-white">{st.title}</div>
                <p className="text-slate-300">{st.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold text-white">
            Friction Analysis — Engineering Concepts &amp; Definitions
          </h3>
        </div>
        <p className="text-xs text-slate-400">
          Concise petroleum-engineering explanations clarifying drill-string loading terms used throughout BUCS-151H mechanical analysis.
        </p>

        <div className="space-y-2 pt-1">
          {MODULE04_EDUCATION_TOPICS.map((topic) => {
            const isOpen = openId === topic.id;
            return (
              <div
                key={topic.id}
                className={`rounded-xl border transition overflow-hidden ${
                  isOpen
                    ? 'bg-slate-950 border-sky-500/45'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? '' : topic.id)}
                  className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="text-xs font-bold text-slate-100">{topic.question}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-sky-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-4 pb-3.5 text-xs text-slate-300 leading-relaxed border-t border-slate-800/80 pt-2.5">
                    {topic.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-300 space-y-1 leading-relaxed">
          <div className="font-bold text-amber-300">Educational &amp; Documentary Scope Only</div>
          <p>
            This module explains the BUCS-151H design-analysis documentation strictly for engineering education. It does not issue field operating procedures, real-time rig commands, or live equipment monitoring.
          </p>
        </div>
      </div>
    </div>
  );
}
