// Transcript -> PatientForm via Groq chat completions with strict JSON-schema output.
import { extractionJsonSchema, type PatientForm } from "./schema";
import { DRUGS } from "./validate";

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";

// Known drugs with how they sound in Egyptian Arabic, so the model can map garbled ASR text to a real name.
const DRUG_LIST = Object.values(DRUGS)
  .map((d) => `${d.aliases[0]} (${d.aliases.slice(1).join(", ")}) ← ${d.ar.join(" / ")}`)
  .join("\n");

const SYSTEM = `You extract patient data from a doctor's dictation (Egyptian Arabic mixed with English medical terms), transcribed by a speech recognition model that may garble words.
Rules:
- Fill a field ONLY if the doctor stated it. Otherwise use null or an empty list. Never guess.
- Negation matters: "معندوش X" means the patient does NOT have X, so do not list it.
- Speech recognition often turns drug names into ordinary English or Arabic look-alike words. Correct them to the real drug name only when the context makes it clear, and add a short note to unclear_fields whenever you corrected or doubted something.
- If a drug name was lost entirely (e.g. only a number was heard), do not invent one: leave it out and explain in unclear_fields.
- Copy numbers exactly as transcribed. Do not "fix" doses or vitals; a separate validator checks them.
- Numbers in the text are already digits. Copy each number from the text as-is; never compute or change one.
- Write drugs, allergies, chronic conditions and tests as standard short English terms (e.g. penicillin, diabetes, hypertension, CBC, chest x-ray). Name, complaint and duration stay in Arabic as said.
- Write every note in unclear_fields in short Egyptian Arabic.

Known drugs (English name, brand names ← how it may sound in the transcript). Prefer these when the sound matches; if a garbled word matches none of them, keep what you heard and flag it:
${DRUG_LIST}`;

export async function extract(transcript: string): Promise<{ form: PatientForm; corrected: string; provider: string }> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY is not set");
  const model = process.env.GROQ_LLM_MODEL ?? "openai/gpt-oss-120b";

  const res = await fetch(GROQ_CHAT_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0,
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: transcript },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: "patient_form", strict: true, schema: extractionJsonSchema },
      },
    }),
  });
  if (!res.ok) throw new Error(`Groq LLM error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const content: string | undefined = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("Groq LLM returned no content");
  const { corrected_transcript, ...form } = JSON.parse(content) as PatientForm & { corrected_transcript: string };
  return { form, corrected: corrected_transcript?.trim() || transcript, provider: `groq:${model}` };
}
