"use client";
import { useEffect, useRef, useState } from "react";
import { clearExamples, deleteCase, useCases, type SavedCase } from "@/lib/cases";

// Last chapter: ask about saved visits ("هاتلي كشف أحمد"). The model picks the visits;
// the cards below show the stored data itself.
type Msg = { role: "user"; text: string } | { role: "ai"; text: string; ids: string[] } | { role: "error"; text: string };

const SUGGESTIONS = ["هاتلي كشف أحمد", "مين عنده حساسية من البنسلين؟", "مين ضغطه عالي؟", "آخر كشف كان لمين؟"];

export function Ask() {
  const cases = useCases();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (msgs.length) end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [msgs, busy]);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    setInput("");
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setBusy(true);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, cases: cases.map(({ id, saved_at, transcript, form }) => ({ id, saved_at, transcript, form })) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      setMsgs((m) => [...m, { role: "ai", text: data.answer, ids: data.case_ids }]);
    } catch (e) {
      setMsgs((m) => [...m, { role: "error", text: e instanceof Error ? e.message : String(e) }]);
    } finally {
      setBusy(false);
    }
  }

  const byId = new Map(cases.map((c) => [c.id, c]));
  const examples = cases.filter((c) => c.example).length;

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-card">
      {/* saved visits strip */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4 text-sm sm:px-7">
        <span className="text-muted">الكشوفات المحفوظة ({cases.length}):</span>
        {cases.length === 0 && <span className="text-muted">لسه مفيش. احفظ كشف من فوق.</span>}
        {cases.map((c) => (
          <span key={c.id} className="rounded-full bg-paper px-3 py-1">
            {c.form.name ?? "بدون اسم"}
            {c.example && <span className="text-muted"> · مثال</span>}
          </span>
        ))}
        {examples > 0 && (
          <button onClick={clearExamples} className="ms-auto text-xs text-muted underline underline-offset-4 hover:text-accent">
            شيل الأمثلة
          </button>
        )}
      </div>

      {/* conversation */}
      <div className="flex max-h-[640px] min-h-56 flex-col gap-5 overflow-y-auto px-5 py-6 sm:px-7">
        {msgs.length === 0 && (
          <div className="flex flex-col gap-4">
            <p className="text-muted">اسأل عن أي كشف اتحفظ، بكلامك العادي:</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button key={s} onClick={() => ask(s)} className="rounded-full border border-ink/15 px-4 py-2 text-sm transition hover:border-accent hover:text-accent">
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {msgs.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="max-w-[85%] self-start rounded-2xl rounded-ss-md bg-ink px-4 py-2.5 text-paper">{m.text}</div>
          ) : m.role === "error" ? (
            <p key={i} className="text-sm text-red-700">حصلت مشكلة: {m.text}</p>
          ) : (
            <div key={i} className="flex flex-col gap-3 self-stretch">
              <div className="max-w-[85%] self-end rounded-2xl rounded-se-md bg-paper px-4 py-2.5 leading-relaxed">{m.text}</div>
              {m.ids.map((id) => {
                const c = byId.get(id);
                return c ? <CaseCard key={id} c={c} /> : null;
              })}
            </div>
          ),
        )}
        {busy && (
          <div className="flex gap-1.5 self-end rounded-2xl bg-paper px-4 py-3.5">
            {[0, 1, 2].map((d) => (
              <span key={d} className="size-2 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${d * 120}ms` }} />
            ))}
          </div>
        )}
        <div ref={end} />
      </div>

      {/* input */}
      <form
        onSubmit={(e) => { e.preventDefault(); ask(input); }}
        className="flex items-center gap-2 border-t border-line bg-paper/40 p-3 sm:p-4"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="هاتلي كشف أحمد…"
          className="min-w-0 flex-1 rounded-full border border-line bg-card px-5 py-3 focus:border-accent focus:outline-none"
        />
        <button type="submit" disabled={busy || !input.trim()} className="rounded-full bg-accent px-5 py-3 font-medium text-white transition hover:scale-[1.03] disabled:opacity-40">
          اسأل
        </button>
      </form>
    </div>
  );
}

// The stored visit itself (not model text), so every number is exactly what was saved.
function CaseCard({ c }: { c: SavedCase }) {
  const f = c.form;
  const meds = (list: typeof f.prescribed) => list.map((m) => [m.name, m.dose, m.frequency].filter(Boolean).join(" · ")).join("، ");
  const rows: [string, string | null][] = [
    ["السن", f.age !== null ? `${f.age} سنة` : null],
    ["حامل", f.pregnant ? "أيوه" : null],
    ["الشكوى", [f.chief_complaint, f.duration].filter(Boolean).join(" · ") || null],
    ["الضغط", f.bp_systolic !== null && f.bp_diastolic !== null ? `${f.bp_systolic} / ${f.bp_diastolic}` : null],
    ["السكر الصايم", f.fasting_glucose !== null ? String(f.fasting_glucose) : null],
    ["أمراض مزمنة", f.chronic_conditions.join("، ") || null],
    ["حساسية", f.allergies.join("، ") || null],
    ["بياخد", meds(f.current_medications) || null],
    ["الروشتة", meds(f.prescribed) || null],
    ["فحوصات", f.tests_ordered.join("، ") || null],
  ];
  return (
    <article className="self-end rounded-2xl border border-line bg-card p-4 shadow-[0_20px_40px_-30px_rgba(60,40,20,0.35)] sm:w-[85%] sm:p-5" style={{ borderInlineEndWidth: 4, borderInlineEndColor: "#ff4f12" }}>
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="font-display text-lg font-medium">{f.name ?? "بدون اسم"}</h4>
        <span className="text-xs text-muted">
          {new Date(c.saved_at).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" })}
          {c.example && " · مثال"}
        </span>
      </header>
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {rows.filter(([, v]) => v).map(([k, v]) => (
          <div key={k} className="flex gap-2">
            <dt className="w-24 shrink-0 text-muted">{k}</dt>
            <dd className="min-w-0 font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-muted hover:text-ink">الكلام زي ما اتقال</summary>
        <p className="mt-2 leading-loose text-muted">{c.transcript}</p>
      </details>
      {!c.example && (
        <button onClick={() => deleteCase(c.id)} className="mt-3 text-xs text-muted hover:text-red-700">امسح الكشف ده</button>
      )}
    </article>
  );
}
