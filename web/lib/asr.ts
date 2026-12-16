// Speech-to-text with Groq's hosted Whisper (free tier, no GPU of our own).
const GROQ_STT_URL = "https://api.groq.com/openai/v1/audio/transcriptions";

// Whisper's `prompt` helps it spell unfamiliar words (max ~224 tokens). Same language as the audio.
const VOCAB_PROMPT =
  "كشف طبي. الدكتور بيتكلم مصري وفيه أسماء أدوية: كونكور، جلوكوفاج، أملوديبين، أوجمنتين، بريمبيران، بنادول، فوليك أسيد، أوميبرازول، بروفين، سيبرو. الضغط مية وعشرين على تمانين.";

export async function transcribe(audio: File): Promise<{ text: string; provider: string }> {
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error("GROQ_API_KEY is not set");
  const model = process.env.GROQ_ASR_MODEL ?? "whisper-large-v3";
  const body = new FormData();
  body.append("file", audio, audio.name || "audio.webm");
  body.append("model", model);
  body.append("language", "ar");
  body.append("prompt", VOCAB_PROMPT);
  body.append("response_format", "json");
  body.append("temperature", "0");
  const res = await fetch(GROQ_STT_URL, { method: "POST", headers: { Authorization: `Bearer ${key}` }, body });
  if (!res.ok) throw new Error(`Groq STT error ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { text: string };
  return { text: data.text.trim(), provider: `groq:${model}` };
}
