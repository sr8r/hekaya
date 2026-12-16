"use client";
import { useMemo, useState } from "react";
import type { Medication, PatientForm, Warning } from "@/lib/schema";
import { validate } from "@/lib/validate";

// The doctor's review sheet: one document, every field editable in place, validation re-runs on each edit.
export function FormView({ form, onChange, transcript, original }: { form: PatientForm; onChange: (f: PatientForm) => void; transcript?: string; original?: PatientForm }) {
  const warnings = useMemo(() => validate(form, { transcript, original }), [form, transcript, original]);
  const forField = (prefix: string) => warnings.filter((w) => w.field === prefix || w.field.startsWith(prefix + "["));
  const set = <K extends keyof PatientForm>(k: K, v: PatientForm[K]) => onChange({ ...form, [k]: v });

  const llmNotes = warnings.filter((w) => w.field === "llm");
  const errors = warnings.filter((w) => w.level === "error").length;
  const fieldWarnings = warnings.filter((w) => w.field !== "llm").length;
  const initial = form.name?.trim().replace(/^ال/, "").charAt(0) || "؟";
  const today = new Date().toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });

  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-card shadow-[0_40px_80px_-50px_rgba(60,40,20,0.35)]">
      {/* status strip */}
      <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 text-sm sm:px-8 ${errors ? "bg-red-50 text-red-900" : fieldWarnings ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-900"}`}>
        <span className={`size-2 rounded-full ${errors ? "bg-red-500" : fieldWarnings ? "bg-amber-500" : "bg-emerald-500"}`} />
        <span className="font-medium">
          {errors ? `فيه ${errors} حاجة لازم تتراجع قبل الحفظ` : fieldWarnings ? "فيه ملاحظات، بصّ عليها" : "كله تمام، راجع وإحفظ"}
        </span>
        {llmNotes.length > 0 && <Notes notes={llmNotes} />}
      </div>

      {/* patient header */}
      <header className="flex flex-col gap-5 border-b border-line px-5 py-6 sm:flex-row sm:items-center sm:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent font-display text-2xl font-semibold text-white">{initial}</div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted">ورقة الكشف · {today}</p>
            <input
              aria-label="الاسم"
              className="w-full min-w-0 border-b border-transparent bg-transparent font-display text-2xl font-semibold outline-none transition placeholder:text-muted/50 hover:border-line focus:border-accent sm:text-3xl"
              value={form.name ?? ""}
              placeholder="اسم المريض"
              onChange={(e) => set("name", e.target.value || null)}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Chip label="السن" warnings={forField("age")}>
            <input
              aria-label="السن"
              inputMode="numeric"
              dir="ltr"
              className="w-10 bg-transparent text-center font-semibold outline-none"
              value={form.age ?? ""}
              placeholder="—"
              onChange={(e) => set("age", toNum(e.target.value))}
            />
            <span className="text-muted">سنة</span>
          </Chip>
          <Segmented
            value={form.gender}
            options={[["male", "ذكر"], ["female", "أنثى"]]}
            onChange={(v) => onChange({ ...form, gender: v as PatientForm["gender"], pregnant: v === "male" ? null : form.pregnant })}
          />
          {(form.gender === "female" || form.pregnant) && (
            <button
              type="button"
              onClick={() => set("pregnant", form.pregnant ? false : true)}
              className={`rounded-full px-3.5 py-2 text-sm transition ${form.pregnant ? "bg-pink-100 text-pink-900 ring-1 ring-pink-300" : "bg-paper text-muted hover:text-ink"} ${forField("pregnant").length ? "ring-2 ring-red-400" : ""}`}
            >
              {form.pregnant ? "🤰 حامل" : "حامل؟"}
            </button>
          )}
        </div>
      </header>
      <FieldWarnings warnings={forField("pregnant")} className="px-5 pt-3 sm:px-8" />

      <div className="flex flex-col divide-y divide-line">
        {/* complaint */}
        <Block n="01" title="الشكوى">
          <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
            <Line label="بيشتكي من" value={form.chief_complaint} onChange={(v) => set("chief_complaint", v)} big />
            <Line label="من إمتى" value={form.duration} onChange={(v) => set("duration", v)} big />
          </div>
        </Block>

        {/* vitals */}
        <Block n="02" title="القياسات">
          <div className="grid gap-3 sm:grid-cols-2">
            <Tile label="الضغط" unit="mmHg" warnings={[...forField("bp_systolic"), ...forField("bp_diastolic")]}>
              <BigNum aria="الانقباضي" value={form.bp_systolic} onChange={(v) => set("bp_systolic", v)} />
              <span className="text-3xl text-muted/60">/</span>
              <BigNum aria="الانبساطي" value={form.bp_diastolic} onChange={(v) => set("bp_diastolic", v)} />
            </Tile>
            <Tile label="السكر الصايم" unit="mg/dL" warnings={forField("fasting_glucose")}>
              <BigNum aria="السكر الصايم" value={form.fasting_glucose} onChange={(v) => set("fasting_glucose", v)} wide />
            </Tile>
          </div>
        </Block>

        {/* history */}
        <Block n="03" title="التاريخ المرضي">
          <div className="grid gap-5 sm:grid-cols-2">
            <Tags label="أمراض مزمنة" value={form.chronic_conditions} onChange={(v) => set("chronic_conditions", v)} />
            <Tags label="حساسية" value={form.allergies} onChange={(v) => set("allergies", v)} tone="red" empty="مفيش حساسية متقالت" />
          </div>
        </Block>

        {/* medications */}
        <Block n="04" title="أدوية بياخدها">
          <Meds meds={form.current_medications} onChange={(v) => set("current_medications", v)} warnings={(i) => forField(`current_medications[${i}]`)} />
        </Block>
        <Block n="05" title="الروشتة" accent>
          <Meds meds={form.prescribed} onChange={(v) => set("prescribed", v)} warnings={(i) => forField(`prescribed[${i}]`)} rx />
        </Block>

        {/* tests */}
        <Block n="06" title="فحوصات وأشعة">
          <Tags label="مطلوب" value={form.tests_ordered} onChange={(v) => set("tests_ordered", v)} empty="مفيش فحوصات" />
        </Block>
      </div>
    </article>
  );
}

const toNum = (s: string) => {
  const n = s.trim();
  return n === "" || isNaN(Number(n)) ? null : Number(n);
};

function Notes({ notes }: { notes: Warning[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full sm:w-auto sm:flex-1">
      <button type="button" onClick={() => setOpen(!open)} className="text-sm underline decoration-current/30 underline-offset-4">
        {open ? "اخفي" : "شوف"} ملاحظات الموديل ({notes.length})
      </button>
      {open && (
        <ul className="mt-2 flex flex-col gap-1">
          {notes.map((w, i) => <li key={i} className="before:me-2 before:content-['•']">{w.message}</li>)}
        </ul>
      )}
    </div>
  );
}

function Block({ n, title, accent, children }: { n: string; title: string; accent?: boolean; children: React.ReactNode }) {
  return (
    <section className="px-5 py-6 sm:px-8">
      <h3 className="mb-4 flex items-center gap-2 text-sm text-muted">
        <span className={`font-display ${accent ? "text-accent" : ""}`}>{n}</span>
        <span className="h-px w-4 bg-line" />
        <span className={`font-display text-base ${accent ? "text-accent" : "text-ink"}`}>{title}</span>
      </h3>
      {children}
    </section>
  );
}

function FieldWarnings({ warnings, className = "" }: { warnings: Warning[]; className?: string }) {
  if (!warnings.length) return null;
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {warnings.map((w, i) => (
        <p key={i} className={`text-xs leading-relaxed ${w.level === "error" ? "text-red-700" : "text-amber-800"}`}>
          {w.level === "error" ? "⛔" : "⚠️"} {w.message}
        </p>
      ))}
    </div>
  );
}

const ring = (warnings: Warning[]) =>
  warnings.some((w) => w.level === "error") ? "ring-2 ring-red-400 bg-red-50/60" : warnings.length ? "ring-2 ring-amber-400 bg-amber-50/60" : "";

function Chip({ label, warnings, children }: { label: string; warnings: Warning[]; children: React.ReactNode }) {
  return (
    <div className="flex flex-col">
      <label className={`flex items-center gap-1.5 rounded-full bg-paper px-3.5 py-2 text-sm ${ring(warnings)}`}>
        <span className="sr-only">{label}</span>
        {children}
      </label>
      <FieldWarnings warnings={warnings} className="mt-1 max-w-56" />
    </div>
  );
}

function Segmented({ value, options, onChange }: { value: string | null; options: [string, string][]; onChange: (v: string | null) => void }) {
  return (
    <div className="flex rounded-full bg-paper p-1 text-sm">
      {options.map(([v, l]) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(value === v ? null : v)}
          className={`rounded-full px-3.5 py-1.5 transition ${value === v ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

function Line({ label, value, onChange, big }: { label: string; value: string | null; onChange: (v: string | null) => void; big?: boolean }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs text-muted">{label}</span>
      <input
        className={`w-full min-w-0 border-b border-line bg-transparent pb-1.5 outline-none transition placeholder:text-muted/50 focus:border-accent ${big ? "text-lg font-medium" : ""}`}
        value={value ?? ""}
        placeholder="مش مذكور"
        onChange={(e) => onChange(e.target.value || null)}
      />
    </label>
  );
}

function Tile({ label, unit, warnings, children }: { label: string; unit: string; warnings: Warning[]; children: React.ReactNode }) {
  return (
    <div className={`flex flex-col gap-2 rounded-2xl bg-paper/70 p-4 ${ring(warnings)}`}>
      <div className="flex items-baseline justify-between text-xs text-muted">
        <span>{label}</span>
        <span dir="ltr">{unit}</span>
      </div>
      <div dir="ltr" className="flex items-baseline justify-end gap-1">{children}</div>
      <FieldWarnings warnings={warnings} />
    </div>
  );
}

function BigNum({ aria, value, onChange, wide }: { aria: string; value: number | null; onChange: (v: number | null) => void; wide?: boolean }) {
  return (
    <input
      aria-label={aria}
      inputMode="numeric"
      className={`${wide ? "w-28" : "w-20"} rounded-lg bg-transparent text-center font-display text-4xl font-semibold tabular-nums outline-none transition placeholder:text-muted/40 hover:bg-card focus:bg-card`}
      value={value ?? ""}
      placeholder="—"
      onChange={(e) => onChange(toNum(e.target.value))}
    />
  );
}

function Tags({ label, value, onChange, tone, empty = "مفيش" }: { label: string; value: string[]; onChange: (v: string[]) => void; tone?: "red"; empty?: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const parts = draft.split(/[,،]/).map((s) => s.trim()).filter(Boolean);
    if (parts.length) onChange([...value, ...parts.filter((p) => !value.includes(p))]);
    setDraft("");
  };
  const chip = tone === "red" ? "bg-red-50 text-red-900 ring-1 ring-red-200" : "bg-paper text-ink ring-1 ring-line";
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs text-muted">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        {value.length === 0 && !draft && <span className="text-sm text-muted/70">{empty}</span>}
        {value.map((t) => (
          <span key={t} dir="auto" className={`flex items-center gap-1.5 rounded-full py-1.5 ps-3 pe-2 text-sm ${chip}`}>
            {t}
            <button type="button" aria-label={`شيل ${t}`} className="grid size-5 place-items-center rounded-full text-xs opacity-50 hover:bg-black/5 hover:opacity-100" onClick={() => onChange(value.filter((x) => x !== t))}>✕</button>
          </span>
        ))}
        <input
          dir="auto"
          className="min-w-24 flex-1 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted/50"
          value={draft}
          placeholder="+ ضيف"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); }
            if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={add}
        />
      </div>
    </div>
  );
}

function Meds({ meds, onChange, warnings, rx }: { meds: Medication[]; onChange: (m: Medication[]) => void; warnings: (i: number) => Warning[]; rx?: boolean }) {
  const update = (i: number, patch: Partial<Medication>) => onChange(meds.map((m, j) => (j === i ? { ...m, ...patch } : m)));
  const cell = "w-full min-w-0 rounded-lg bg-transparent px-2 py-1.5 outline-none transition placeholder:text-muted/50 hover:bg-card focus:bg-card focus:ring-1 focus:ring-accent";
  return (
    <div className="flex flex-col gap-2">
      {meds.length === 0 && <p className="text-sm text-muted/70">مفيش</p>}
      {meds.length > 0 && (
        <div dir="ltr" className="hidden grid-cols-[2rem_2fr_1fr_1.6fr_2rem] gap-2 px-2 text-xs text-muted sm:grid">
          <span />
          <span>Drug</span>
          <span>Dose</span>
          <span>Frequency</span>
          <span />
        </div>
      )}
      {meds.map((m, i) => {
        const w = warnings(i);
        return (
          <div key={i} className={`rounded-2xl bg-paper/70 p-2 ${ring(w)}`}>
            <div dir="ltr" className="grid grid-cols-[2rem_1fr_2rem] items-center gap-x-2 gap-y-1 sm:grid-cols-[2rem_2fr_1fr_1.6fr_2rem]">
              <span className={`grid size-8 place-items-center rounded-full text-sm font-semibold ${rx ? "bg-accent text-white" : "bg-card text-muted"}`}>{rx ? "℞" : i + 1}</span>
              <input aria-label="اسم الدوا" className={`${cell} font-semibold`} value={m.name} placeholder="Drug name" onChange={(e) => update(i, { name: e.target.value })} />
              <input aria-label="الجرعة" className={`${cell} col-start-2 sm:col-start-auto`} value={m.dose ?? ""} placeholder="dose" onChange={(e) => update(i, { dose: e.target.value || null })} />
              <input aria-label="بياخده إزاي" dir="auto" className={`${cell} col-start-2 sm:col-start-auto`} value={m.frequency ?? ""} placeholder="frequency" onChange={(e) => update(i, { frequency: e.target.value || null })} />
              <button type="button" aria-label="شيل الدوا" className="col-start-3 row-start-1 grid size-8 place-items-center rounded-full text-muted hover:bg-red-50 hover:text-red-700 sm:col-start-auto sm:row-start-auto" onClick={() => onChange(meds.filter((_, j) => j !== i))}>✕</button>
            </div>
            <FieldWarnings warnings={w} className="px-2 pb-1 pt-2" />
          </div>
        );
      })}
      <button
        type="button"
        className="mt-1 self-start rounded-full border border-dashed border-ink/20 px-4 py-2 text-sm text-muted transition hover:border-accent hover:text-accent"
        onClick={() => onChange([...meds, { name: "", dose: null, frequency: null }])}
      >
        + ضيف دوا
      </button>
    </div>
  );
}
