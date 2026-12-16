// A real output from our Colab benchmark (story 2, synthetic voice), used by the "show an example"
// button so the review screen can be tried without API keys. Note the ASR error "50 مل" (was 5 mg).
import type { ProcessResult } from "./schema";

export const SAMPLE: ProcessResult = {
  transcript:
    "المريض محمود 45 سنة جايبي يشتكي من صداع بقاله أسبوعان ضغطه 140 على 90 بياخد كونكور 50 مل الصبح معندوش سكر ومعندوش حساسية من حاجة",
  suggested_transcript:
    "المريض محمود 45 سنة جاي يشتكي من صداع بقاله أسبوعين ضغطه 140 على 90 بياخد كونكور 50 مل الصبح معندوش سكر ومعندوش حساسية من حاجة",
  form: {
    name: "محمود",
    age: 45,
    gender: "male",
    pregnant: null,
    chief_complaint: "صداع",
    duration: "أسبوعان",
    bp_systolic: 140,
    bp_diastolic: 90,
    fasting_glucose: null,
    chronic_conditions: [],
    current_medications: [{ name: "Concor (bisoprolol)", dose: "50 مل", frequency: "once daily in the morning" }],
    allergies: [],
    prescribed: [],
    tests_ordered: [],
    unclear_fields: ["اسم الدوا اتسمع «كونكور» واتكتب Concor"],
  },
  warnings: [],
  timings: { asr_ms: 3320, llm_ms: 6800 },
  providers: { asr: "example", llm: "example" },
};
