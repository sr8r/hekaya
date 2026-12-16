// Rule-based checks on the extracted form. The LLM proposes, this code verifies:
// numbers the ASR may have garbled (5 -> 50) cannot be fixed by the LLM, so we flag them here.
//
// PROTOTYPE DATA: the dose ranges below are rough single-dose ranges for adults and MUST be
// reviewed by a pharmacist or doctor before any real use.
import type { Medication, PatientForm, Warning } from "./schema";
import { numbersIn } from "./numbers";

// `ar` = how it sounds when said in Egyptian Arabic (given to the LLM so it can map garbled ASR text).
type DrugRule = { aliases: string[]; ar: string[]; minMg: number; maxMg: number; form: "tablet" | "liquid-ok" };

export const DRUGS: Record<string, DrugRule> = {
  bisoprolol:    { aliases: ["concor", "bisoprolol"], ar: ["كونكور"], minMg: 1.25, maxMg: 20, form: "tablet" },
  metformin:     { aliases: ["glucophage", "metformin", "cidophage"], ar: ["جلوكوفاج","سيدوفاج","ميتفورمين"], minMg: 500, maxMg: 1000, form: "tablet" },
  amlodipine:    { aliases: ["amlodipine", "norvasc"], ar: ["أملوديبين","نورفاسك"], minMg: 2.5, maxMg: 10, form: "tablet" },
  amoxiclav:     { aliases: ["augmentin", "amoxicillin/clavulanate", "hibiotic", "megamox"], ar: ["أوجمنتين","اوجمنتين","هايبيوتك","ميجاموكس"], minMg: 375, maxMg: 1000, form: "liquid-ok" },
  paracetamol:   { aliases: ["panadol", "paracetamol", "cetal", "abimol"], ar: ["بنادول","سيتال","أبيمول","باراسيتامول"], minMg: 500, maxMg: 1000, form: "liquid-ok" },
  metoclopramide:{ aliases: ["primperan", "metoclopramide"], ar: ["بريمبيران"], minMg: 5, maxMg: 10, form: "liquid-ok" },
  folic_acid:    { aliases: ["folic acid"], ar: ["فوليك أسيد"], minMg: 0.4, maxMg: 5, form: "tablet" },
  omeprazole:    { aliases: ["omeprazole", "gastrazole", "risek"], ar: ["أوميبرازول","جاسترازول","ريسك"], minMg: 10, maxMg: 40, form: "tablet" },
  atorvastatin:  { aliases: ["atorvastatin", "lipitor", "ator"], ar: ["أتورفاستاتين","ليبيتور","أتور"], minMg: 10, maxMg: 80, form: "tablet" },
  ibuprofen:     { aliases: ["brufen", "ibuprofen"], ar: ["بروفين","ايبوبروفين"], minMg: 200, maxMg: 800, form: "liquid-ok" },
  ciprofloxacin: { aliases: ["ciprofloxacin", "cipro", "ciprobay"], ar: ["سيبرو","سيبروباي"], minMg: 250, maxMg: 750, form: "tablet" },
  aspirin:       { aliases: ["aspirin", "aspocid"], ar: ["أسبرين","أسبوسيد"], minMg: 75, maxMg: 1000, form: "tablet" },
};

export function findDrug(name: string): [string, DrugRule] | null {
  const n = name.toLowerCase();
  for (const [key, rule] of Object.entries(DRUGS)) {
    if (rule.aliases.some((a) => n.includes(a))) return [key, rule];
  }
  return null;
}

// "مل" / ml = liquid. Spoken "ملي" / "مللي" / "ملّي" is how Egyptians say milligram, so not liquid.
const LIQUID_UNIT = /(\bml\b|مل(?![ّ]?ي|لي|يجرام|ليجرام))/i;

function parseDose(dose: string): { value: number; unitIsMl: boolean } | null {
  const m = dose.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
  if (!m) return null;
  return { value: parseFloat(m[0]), unitIsMl: LIQUID_UNIT.test(dose) };
}

function checkMeds(meds: Medication[], list: string, out: Warning[]) {
  meds.forEach((med, i) => {
    const field = `${list}[${i}]`;
    const hit = findDrug(med.name);
    if (!hit) {
      out.push({ field, level: "warning", message: `"${med.name}" مش في قايمة الأدوية المعروفة للسيستم، راجع الاسم والجرعة` });
      return;
    }
    if (!med.dose) return;
    const parsed = parseDose(med.dose);
    if (!parsed) return;
    const [, rule] = hit;
    const mlOnTablet = parsed.unitIsMl && rule.form === "tablet";
    if (mlOnTablet) {
      out.push({ field, level: "warning", message: `${med.name}: الوحدة "${med.dose}" مكتوبة مل، والدوا ده أقراص. غالباً المقصود مجم` });
    }
    // For tablets "ml" is almost surely mis-heard "mg", so still range-check the number as mg.
    const comparableAsMg = !parsed.unitIsMl || mlOnTablet;
    if (comparableAsMg && (parsed.value < rule.minMg || parsed.value > rule.maxMg)) {
      out.push({
        field,
        level: "error",
        message: `${med.name} ${parsed.value}: برا المعتاد (${rule.minMg}–${rule.maxMg} مجم للجرعة). ممكن الرقم اتسمع غلط`,
      });
    }
  });
}

function range(v: number | null, lo: number, hi: number, field: string, label: string, out: Warning[]) {
  if (v !== null && (v < lo || v > hi)) {
    out.push({ field, level: "error", message: `${label} = ${v} رقم مش منطقي، راجعه` });
  }
}

// Numbers in the form that were never said are almost surely invented by the LLM (e.g. 45 -> 55).
// Only checks values the doctor hasn't edited (still equal to the model's original output).
function checkSpoken(form: PatientForm, transcript: string, original: PatientForm | undefined, out: Warning[]) {
  const said = numbersIn(transcript);
  const fields: [keyof PatientForm, string][] = [
    ["age", "السن"], ["bp_systolic", "الضغط الانقباضي"], ["bp_diastolic", "الضغط الانبساطي"], ["fasting_glucose", "السكر الصايم"],
  ];
  for (const [k, label] of fields) {
    const v = form[k] as number | null;
    if (v === null || (original && original[k] !== v)) continue;
    if (!said.has(v)) out.push({ field: k, level: "error", message: `${label} = ${v}، بس الرقم ده متقالش في الكلام. راجعه` });
  }
  for (const list of ["current_medications", "prescribed"] as const) {
    form[list].forEach((m, i) => {
      const n = m.dose?.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
      if (!n || (original && original[list][i]?.dose === undefined) || (original && original[list][i]?.dose !== m.dose)) return;
      if (!said.has(parseFloat(n[0]))) out.push({ field: `${list}[${i}]`, level: "error", message: `${m.name}: الجرعة ${n[0]} متقالتش في الكلام` });
    });
  }
}

export function validate(form: PatientForm, ctx?: { transcript?: string; original?: PatientForm }): Warning[] {
  const out: Warning[] = [];
  if (ctx?.transcript) checkSpoken(form, ctx.transcript, ctx.original, out);
  range(form.age, 0, 120, "age", "السن", out);
  range(form.bp_systolic, 60, 260, "bp_systolic", "الضغط الانقباضي", out);
  range(form.bp_diastolic, 30, 160, "bp_diastolic", "الضغط الانبساطي", out);
  range(form.fasting_glucose, 30, 700, "fasting_glucose", "السكر الصايم", out);
  if (form.bp_systolic !== null && form.bp_diastolic !== null && form.bp_systolic <= form.bp_diastolic) {
    out.push({ field: "bp_systolic", level: "error", message: "الانقباضي لازم يبقى أكبر من الانبساطي" });
  }
  if (form.pregnant && form.gender === "male") {
    out.push({ field: "pregnant", level: "error", message: "حامل والنوع ذكر؟ راجع" });
  }
  checkMeds(form.current_medications, "current_medications", out);
  checkMeds(form.prescribed, "prescribed", out);
  for (const note of form.unclear_fields) {
    out.push({ field: "llm", level: "warning", message: note });
  }
  return out;
}
