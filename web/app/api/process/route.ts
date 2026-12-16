// POST /api/process
//  - multipart `audio`  -> ASR -> extract -> validate
//  - multipart `text`   -> extract -> validate   (re-run after the doctor edits the transcript)
import { transcribe } from "@/lib/asr";
import { extract } from "@/lib/extract";
import { validate } from "@/lib/validate";
import { normalizeNumbers } from "@/lib/numbers";
import type { ProcessResult } from "@/lib/schema";

export const maxDuration = 60;

const MAX_AUDIO_BYTES = 4 * 1024 * 1024; // Vercel functions cap request bodies at ~4.5 MB

export async function POST(request: Request) {
  try {
    const data = await request.formData();
    const audio = data.get("audio");
    let transcript = (data.get("text") as string | null)?.trim() ?? "";
    let asr: { ms: number; provider: string } | undefined;

    if (audio instanceof File && audio.size > 0) {
      if (audio.size > MAX_AUDIO_BYTES) {
        return Response.json({ error: "الملف أكبر من 4MB. سجّل أقصر أو ارفع mp3." }, { status: 413 });
      }
      const t = Date.now();
      const r = await transcribe(audio);
      asr = { ms: Date.now() - t, provider: r.provider };
      transcript = r.text;
    }
    if (!transcript) {
      return Response.json({ error: "مفيش صوت ولا نص" }, { status: 400 });
    }

    // Number words -> digits in code, so the LLM only copies numbers and never converts them.
    transcript = normalizeNumbers(transcript);
    const t = Date.now();
    const { form, corrected, provider } = await extract(transcript);
    const result: ProcessResult = {
      transcript,
      suggested_transcript: corrected,
      form,
      warnings: validate(form, { transcript }),
      timings: { asr_ms: asr?.ms, llm_ms: Date.now() - t },
      providers: { asr: asr?.provider, llm: provider },
    };
    return Response.json(result);
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[/api/process]", message);
    return Response.json({ error: message }, { status: 500 });
  }
}
