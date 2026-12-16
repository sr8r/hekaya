"use client";
import { useState } from "react";
import { Recorder } from "@/components/Recorder";
import { FormView } from "@/components/FormView";
import type { PatientForm, ProcessResult } from "@/lib/schema";
import { SAMPLE } from "@/lib/sample";
import RewriteDiff from "@/components/rb/RewriteDiff";
import { saveCase } from "@/lib/cases";
import { validate } from "@/lib/validate";

type State =
  | { kind: "idle" }
  | { kind: "busy"; step: string }
  | { kind: "error"; message: string }
  | { kind: "done"; result: ProcessResult };

// The live demo at the end of the story: record or upload -> transcript -> editable, validated form.
export function Demo() {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [transcript, setTranscript] = useState("");
  const [form, setForm] = useState<PatientForm | null>(null);
  const [original, setOriginal] = useState<PatientForm | null>(null);
  const [heard, setHeard] = useState(""); // what the ASR produced, before any correction
  const [suggested, setSuggested] = useState("");
  const [savedFor, setSavedFor] = useState<PatientForm | null>(null); // which form was last saved

  function show(result: ProcessResult) {
    setTranscript(result.transcript);
    setHeard(result.transcript);
    setSuggested(result.suggested_transcript ?? result.transcript);
    setForm(result.form);
    setOriginal(result.form);
    setState({ kind: "done", result });
  }

  async function send(body: FormData, step: string) {
    setState({ kind: "busy", step });
    try {
      const res = await fetch("/api/process", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      show(data as ProcessResult);
    } catch (e) {
      setState({ kind: "error", message: e instanceof Error ? e.message : String(e) });
    }
  }

  function onAudio(file: File) {
    const fd = new FormData();
    fd.append("audio", file);
    send(fd, "بسمع وبملا الفورم…");
  }

  function reExtract() {
    const fd = new FormData();
    fd.append("text", transcript);
    send(fd, "بعيد ملء الفورم من النص المعدّل…");
  }

  function save() {
    if (!form) return;
    saveCase(transcript, form);
    setSavedFor(form);
  }

  function download() {
    const blob = new Blob([JSON.stringify({ transcript, form, saved_at: new Date().toISOString() }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `patient-${form?.name ?? "form"}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const busy = state.kind === "busy";
  const openErrors = form && original ? validate(form, { transcript, original }).filter((w) => w.level === "error").length : 0;
  const timings = state.kind === "done" ? state.result.timings : null;

  return (
    <div className="flex flex-col gap-6">
      <Recorder onAudio={onAudio} disabled={busy}>
        <button onClick={() => show(SAMPLE)} disabled={busy} className="text-white/70 underline decoration-white/20 underline-offset-4 hover:text-white disabled:opacity-40">
          مش معاك مايك؟ شوف مثال جاهز
        </button>
        {busy && (
          <span className="flex items-center gap-2 text-white">
            <span className="size-2 animate-ping rounded-full bg-accent" /> {state.step}
          </span>
        )}
        {state.kind === "error" && <span className="w-full text-red-300">حصلت مشكلة: {state.message}</span>}
      </Recorder>

      {form && original && (
        <>
          <div className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg">النص اللي اتسمع</h3>
              {timings?.asr_ms !== undefined && state.kind === "done" && state.result.providers.asr !== "example" && (
                <span className="text-xs text-muted" dir="ltr">
                  {((timings.asr_ms + timings.llm_ms) / 1000).toFixed(1)}s
                </span>
              )}
            </div>
            {suggested && suggested !== heard && (
              <div className="flex flex-col gap-2">
                <p className="text-sm text-muted">الموديل شاف إن فيه كلام اتسمع غلط. وافق أو ارفض كل تعديل:</p>
                <RewriteDiff
                  key={heard}
                  original={heard}
                  suggestion={suggested}
                  title="تصحيحات مقترحة"
                  addedColor="#70e1ac"
                  removedColor="#fc8d92"
                  fontSize={16}
                  strikeThrough
                  surfaceColor="#19191b"
                  color="#fafafa"
                  duration={260}
                  width={640}
                  radius={22}
                  onChange={(text) => setTranscript(text)}
                  onComplete={(text) => setTranscript(text)}
                />
              </div>
            )}
            <textarea className="min-h-28 w-full rounded-xl border border-line bg-paper/50 p-3 leading-loose focus:border-accent focus:outline-none" value={transcript} onChange={(e) => setTranscript(e.target.value)} />
            <button onClick={reExtract} disabled={busy || !transcript.trim()} className="self-start rounded-full border border-ink/20 px-4 py-2 text-sm hover:border-accent hover:text-accent disabled:opacity-40">
              صلّحت كلمة؟ املا الفورم تاني
            </button>
          </div>

          <FormView form={form} onChange={setForm} transcript={transcript} original={original} />

          <div className="flex flex-wrap items-center gap-4">
            <button onClick={save} disabled={savedFor === form} className="rounded-full bg-ink px-7 py-3.5 font-medium text-paper hover:bg-accent disabled:bg-emerald-700">
              {savedFor === form ? "✓ اتحفظ" : openErrors ? `فيه ${openErrors} غلط أحمر، احفظ برضه؟` : "راجعت، احفظ الكشف"}
            </button>
            <button onClick={download} className="text-sm text-muted underline decoration-line underline-offset-4 hover:text-accent">نزّله JSON</button>
            {savedFor === form && (
              <a href="#ask" className="text-sm font-medium text-accent hover:underline">اسأل عنه تحت ↓</a>
            )}
          </div>
        </>
      )}
    </div>
  );
}
