// The patient form the LLM must fill. Every field is required but nullable so the
// JSON schema works with strict (constrained) structured outputs.

export type Medication = {
  name: string;
  dose: string | null;
  frequency: string | null;
};

export type PatientForm = {
  name: string | null;
  age: number | null;
  gender: "male" | "female" | null;
  pregnant: boolean | null;
  chief_complaint: string | null;
  duration: string | null;
  bp_systolic: number | null;
  bp_diastolic: number | null;
  fasting_glucose: number | null;
  chronic_conditions: string[];
  current_medications: Medication[];
  allergies: string[];
  prescribed: Medication[];
  tests_ordered: string[];
  unclear_fields: string[];
};

const nullable = (type: string, description?: string) => ({
  type: [type, "null"],
  ...(description ? { description } : {}),
});

const medication = {
  type: "object",
  additionalProperties: false,
  required: ["name", "dose", "frequency"],
  properties: {
    name: { type: "string", description: "Correct drug name in Latin script" },
    dose: nullable("string", "Dose with unit as stated, e.g. '5 mg'"),
    frequency: nullable("string"),
  },
};

const stringList = { type: "array", items: { type: "string" } };

export const patientFormJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "name", "age", "gender", "pregnant", "chief_complaint", "duration",
    "bp_systolic", "bp_diastolic", "fasting_glucose", "chronic_conditions",
    "current_medications", "allergies", "prescribed", "tests_ordered", "unclear_fields",
  ],
  properties: {
    name: nullable("string"),
    age: nullable("integer"),
    gender: { type: ["string", "null"], enum: ["male", "female", null] },
    pregnant: nullable("boolean"),
    chief_complaint: nullable("string"),
    duration: nullable("string"),
    bp_systolic: nullable("integer"),
    bp_diastolic: nullable("integer"),
    fasting_glucose: nullable("integer"),
    chronic_conditions: stringList,
    current_medications: { type: "array", items: medication },
    allergies: stringList,
    prescribed: { type: "array", items: medication },
    tests_ordered: stringList,
    unclear_fields: {
      ...stringList,
      description: "One short note per field that was ambiguous or that you corrected from a likely ASR error",
    },
  },
} as const;

// What the LLM returns: the form, plus the transcript with speech-recognition mistakes fixed,
// which the review screen shows as accept/reject edits (RewriteDiff).
export const extractionJsonSchema = {
  ...patientFormJsonSchema,
  required: [...patientFormJsonSchema.required, "corrected_transcript"],
  properties: {
    ...patientFormJsonSchema.properties,
    corrected_transcript: {
      type: "string",
      description:
        "The input text with only clear speech-recognition mistakes fixed (misheard drug names and words). Keep every number, the wording and the order exactly as they are. Write drug names the way they are said, in Arabic letters.",
    },
  },
} as const;

export type Warning = {
  field: string;
  level: "error" | "warning";
  message: string;
};

export type ProcessResult = {
  transcript: string;
  /** transcript with ASR mistakes fixed by the LLM; equal to transcript when nothing changed */
  suggested_transcript?: string;
  form: PatientForm;
  warnings: Warning[];
  timings: { asr_ms?: number; llm_ms: number };
  providers: { asr?: string; llm: string };
};
