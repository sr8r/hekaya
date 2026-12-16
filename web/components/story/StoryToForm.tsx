"use client";
import { motion } from "motion/react";
import { Highlighter } from "@/components/ui/highlighter";

// Section 02: the doctor's words on one side, the fields they become on the other.
// Each colour links a phrase in the dictation to the field it fills.
const C = {
  patient: "#ffcdb8",
  complaint: "#f6df8f",
  vitals: "#bcd8fb",
  meds: "#c4e6b5",
};

const FIELDS: { label: string; value: string; sub?: string; color: string; ltr?: boolean }[] = [
  { label: "الاسم", value: "الحاج سيد", color: C.patient },
  { label: "السن", value: "70", color: C.patient, ltr: true },
  { label: "أمراض مزمنة", value: "Diabetes · Hypertension", color: C.complaint, ltr: true },
  { label: "الشكوى", value: "كحة وسخونية", sub: "من يومين", color: C.complaint },
  { label: "الضغط", value: "160 / 100", color: C.vitals, ltr: true },
  { label: "بياخد", value: "Glucophage 1000 mg", sub: "مرتين في اليوم", color: C.meds, ltr: true },
  { label: "الروشتة", value: "Augmentin 1000 mg", sub: "كل 12 ساعة", color: C.meds, ltr: true },
  { label: "فحوصات", value: "Chest X-ray", color: C.meds, ltr: true },
];

export function StoryToForm() {
  const h = (color: string, delay: number) => ({ action: "highlight" as const, color, isView: true, delay, animationDuration: 500, iterations: 1, padding: 3 });
  return (
    <div className="grid items-start gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
      <blockquote className="font-display text-2xl leading-[1.9] text-ink sm:text-3xl sm:leading-[1.9]">
        <span className="mb-4 block font-sans text-sm tracking-wide text-muted">🎙️ اللي الدكتور قاله، بالظبط كده:</span>
        «عندنا <Highlighter {...h(C.patient, 0)}>الحاج سيد</Highlighter>،{" "}
        <Highlighter {...h(C.patient, 250)}>سبعين سنة</Highlighter>، عنده{" "}
        <Highlighter {...h(C.complaint, 500)}>سكر وضغط</Highlighter> من زمان. جاي عشان{" "}
        <Highlighter {...h(C.complaint, 750)}>كحة وسخونية من يومين</Highlighter>. الضغط{" "}
        <Highlighter {...h(C.vitals, 1000)}>مية وستين على مية</Highlighter>. بياخد{" "}
        <Highlighter {...h(C.meds, 1250)}>جلوكوفاج ألف مرتين في اليوم</Highlighter>. هكتبله{" "}
        <Highlighter {...h(C.meds, 1500)}>أوجمنتين ألف كل اتناشر ساعة</Highlighter>، و
        <Highlighter {...h(C.meds, 1750)}>أشعة على الصدر</Highlighter>.»
      </blockquote>

      <motion.div
        className="rounded-2xl border border-line bg-card p-5 shadow-[0_30px_60px_-30px_rgba(60,40,20,0.25)] sm:p-6"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-20% 0px" }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.22, delayChildren: 0.4 } } }}
      >
        <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
          <span className="font-display text-sm text-muted">فورم الكشف</span>
          <span className="rounded-full bg-paper px-2.5 py-1 text-xs text-muted">اتملت لوحدها</span>
        </div>
        <dl className="flex flex-col gap-2.5">
          {FIELDS.map((f) => (
            <motion.div
              key={f.label}
              variants={{ hidden: { opacity: 0, x: -24 }, show: { opacity: 1, x: 0 } }}
              transition={{ type: "spring", stiffness: 200, damping: 24 }}
              className="flex items-center gap-3 rounded-lg bg-paper/60 px-3 py-2.5"
              style={{ borderInlineStart: `4px solid ${f.color}` }}
            >
              <dt className="w-24 shrink-0 text-sm text-muted">{f.label}</dt>
              <dd className="min-w-0">
                <span className="block font-medium" dir={f.ltr ? "ltr" : undefined} style={f.ltr ? { textAlign: "right" } : undefined}>{f.value}</span>
                {f.sub && <span className="block text-sm text-muted">{f.sub}</span>}
              </dd>
            </motion.div>
          ))}
        </dl>
      </motion.div>
    </div>
  );
}
