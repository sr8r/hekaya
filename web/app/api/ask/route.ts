// POST /api/ask  { question, cases: [{ id, saved_at, transcript, form }] }  ->  { answer, case_ids }
// The model only answers and picks which saved visits match. The page then shows those visits'
// real stored data, so the numbers on screen never pass through the model.
export const maxDuration = 30;

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const MAX_CASES = 200;

type InCase = { id: string; saved_at: string; transcript?: string; form: Record<string, unknown> };

const SYSTEM = `You help a doctor look up visits they saved earlier. You get the doctor's question (Egyptian Arabic) and a JSON list of saved visits.
Rules:
- Answer ONLY from the saved visits. Never invent a patient, a number, a drug or a date.
- Put in case_ids the id of every visit that answers the question (a patient name may be written slightly differently, e.g. احمد / أحمد). Use [] when nothing matches.
- "answer" is one or two short sentences in Egyptian Arabic. When visits are shown, do not repeat all their fields; the screen shows them. Mention the key fact asked about.
- If nothing matches, say so plainly and suggest what the doctor could ask instead.
- Dates: saved_at is ISO time; "آخر كشف" means the newest.`;

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["answer", "case_ids"],
  properties: {
    answer: { type: "string" },
    case_ids: { type: "array", items: { type: "string" } },
  },
} as const;

export async function POST(request: Request) {
  try {
    const { question, cases } = (await request.json()) as { question?: string; cases?: InCase[] };
    const q = question?.trim();
    if (!q) return Response.json({ error: "اكتب سؤال" }, { status: 400 });
    if (q.length > 500) return Response.json({ error: "السؤال طويل أوي" }, { status: 400 });
    const list = (Array.isArray(cases) ? cases : [])
      .slice()
      .sort((a, b) => String(a.saved_at).localeCompare(String(b.saved_at))) // oldest -> newest
      .slice(-MAX_CASES);
    if (list.length === 0) return Response.json({ answer: "مفيش كشوفات محفوظة لسه. احفظ كشف الأول وبعدين اسألني عنه.", case_ids: [] });

    const key = process.env.GROQ_API_KEY;
    if (!key) throw new Error("GROQ_API_KEY is not set");
    const model = process.env.GROQ_LLM_MODEL ?? "openai/gpt-oss-120b";

    // Compact view for the model: drop empty fields, cap the transcript.
    const compact = list.map((c) => ({
      id: String(c.id),
      saved_at: c.saved_at,
      ...Object.fromEntries(Object.entries(c.form ?? {}).filter(([, v]) => v !== null && !(Array.isArray(v) && v.length === 0))),
      transcript: c.transcript?.slice(0, 600),
    }));

    const res = await fetch(GROQ_CHAT_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        temperature: 0,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: `Now: ${new Date().toISOString()}\nSaved visits, oldest to newest:\n${JSON.stringify(compact)}\n\nQuestion: ${q}` },
        ],
        response_format: { type: "json_schema", json_schema: { name: "lookup", strict: true, schema } },
      }),
    });
    if (!res.ok) throw new Error(`Groq LLM error ${res.status}: ${await res.text()}`);
    const data = await res.json();
    const out = JSON.parse(data?.choices?.[0]?.message?.content ?? "{}") as { answer?: string; case_ids?: string[] };
    const known = new Set(compact.map((c) => c.id));
    return Response.json({
      answer: out.answer ?? "",
      case_ids: (out.case_ids ?? []).filter((id) => known.has(id)), // ignore any id the model made up
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[/api/ask]", message);
    return Response.json({ error: message }, { status: 500 });
  }
}
