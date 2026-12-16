"use client";
// Saved visits, kept in this browser only (localStorage): no database, nothing leaves the device
// except when the doctor asks a question (then the cases go to /api/ask with the question).
import { useSyncExternalStore } from "react";
import type { PatientForm } from "./schema";

export type SavedCase = {
  id: string;
  saved_at: string; // ISO date
  transcript: string;
  form: PatientForm;
  example?: boolean; // made-up demo case, so the chat works before anything is saved
};

const KEY = "hekaya.cases.v1";
const EVENT = "hekaya-cases";

const blank: PatientForm = {
  name: null, age: null, gender: null, pregnant: null, chief_complaint: null, duration: null,
  bp_systolic: null, bp_diastolic: null, fasting_glucose: null, chronic_conditions: [],
  current_medications: [], allergies: [], prescribed: [], tests_ordered: [], unclear_fields: [],
};

// Made-up patients for the demo. None of them is a real person. Dated a few days back from today.
const daysAgo = (d: number, hour: number) => {
  const t = new Date();
  t.setDate(t.getDate() - d);
  t.setHours(hour, 0, 0, 0);
  return t.toISOString();
};
const examples = (): SavedCase[] => [
  {
    id: "ex-ahmed", saved_at: daysAgo(3, 10), example: true,
    transcript: "أحمد 38 سنة جاي عشان ألم في المعدة وحموضة من أسبوع. الضغط 120 على 80. معندوش حساسية. هكتبله أوميبرازول 40 مرة الصبح قبل الأكل، ونعمل تحليل جرثومة المعدة.",
    form: { ...blank, name: "أحمد", age: 38, gender: "male", chief_complaint: "ألم في المعدة وحموضة", duration: "أسبوع", bp_systolic: 120, bp_diastolic: 80,
      prescribed: [{ name: "Omeprazole", dose: "40 mg", frequency: "مرة الصبح قبل الأكل" }], tests_ordered: ["H. pylori test"] },
  },
  {
    id: "ex-mona", saved_at: daysAgo(2, 9), example: true,
    transcript: "منى 32 سنة حامل في الشهر السادس، جاية بدوخة وغثيان من 3 أيام. الضغط 100 على 60، السكر الصايم 95. بتاخد فوليك أسيد وحديد. عندها حساسية من البنسلين. هكتبلها بريمبيران عند اللزوم، ونعمل صورة دم كاملة.",
    form: { ...blank, name: "منى", age: 32, gender: "female", pregnant: true, chief_complaint: "دوخة وغثيان", duration: "3 أيام", bp_systolic: 100, bp_diastolic: 60, fasting_glucose: 95,
      current_medications: [{ name: "Folic acid", dose: null, frequency: null }, { name: "Iron", dose: null, frequency: null }],
      allergies: ["penicillin"], prescribed: [{ name: "Primperan", dose: null, frequency: "عند اللزوم" }], tests_ordered: ["CBC"] },
  },
  {
    id: "ex-sayed", saved_at: daysAgo(1, 13), example: true,
    transcript: "الحاج سيد 70 سنة عنده سكر وضغط من زمان، بياخد جلوكوفاج 1000 مرتين في اليوم وأملوديبين 10. جاي عشان كحة وسخونية من يومين. الضغط 160 على 100. هكتبله أوجمنتين 1000 كل 12 ساعة، وأشعة على الصدر.",
    form: { ...blank, name: "الحاج سيد", age: 70, gender: "male", chief_complaint: "كحة وسخونية", duration: "يومين", bp_systolic: 160, bp_diastolic: 100,
      chronic_conditions: ["diabetes", "hypertension"],
      current_medications: [{ name: "Glucophage", dose: "1000 mg", frequency: "مرتين في اليوم" }, { name: "Amlodipine", dose: "10 mg", frequency: null }],
      prescribed: [{ name: "Augmentin", dose: "1000 mg", frequency: "كل 12 ساعة" }], tests_ordered: ["chest x-ray"] },
  },
];

let cache: SavedCase[] | null = null;

function read(): SavedCase[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as SavedCase[]) : examples();
  } catch {
    cache = examples();
  }
  return cache;
}

function write(cases: SavedCase[]) {
  cache = cases;
  localStorage.setItem(KEY, JSON.stringify(cases));
  window.dispatchEvent(new Event(EVENT));
}

export function saveCase(transcript: string, form: PatientForm): SavedCase {
  const c: SavedCase = { id: crypto.randomUUID(), saved_at: new Date().toISOString(), transcript, form };
  write([...read(), c]);
  return c;
}

export function deleteCase(id: string) {
  write(read().filter((c) => c.id !== id));
}

export function clearExamples() {
  write(read().filter((c) => !c.example));
}

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};
const EMPTY: SavedCase[] = [];

export function useCases(): SavedCase[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
