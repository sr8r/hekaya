"use client";
import { useRef, useState } from "react";
import VoicePill, { type VoicePillStopReason } from "@/components/rb/VoicePill";

// Tap the pill to record (tap again to finish), or hold it and release. Slide left to cancel.
// VoicePill draws the waveform; MediaRecorder here captures the actual audio.
const DISCARD: VoicePillStopReason[] = ["cancel", "escape", "blur", "mic-denied", "unmount", "disabled"];

export function Recorder({ onAudio, disabled, children }: { onAudio: (f: File) => void; disabled: boolean; children?: React.ReactNode }) {
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const keep = useRef(true);

  async function start() {
    setError(null);
    keep.current = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunks.current = [];
      mr.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (!keep.current || chunks.current.length === 0) return;
        const type = mr.mimeType || "audio/webm";
        const ext = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
        onAudio(new File(chunks.current, `recording.${ext}`, { type }));
      };
      mr.start();
      rec.current = mr;
      setRecording(true);
    } catch {
      setError("مقدرتش أفتح المايك. اسمح للمتصفح يستخدمه، أو ارفع ملف.");
    }
  }

  function stop(reason: VoicePillStopReason, duration: number) {
    keep.current = !DISCARD.includes(reason) && duration > 800;
    if (reason === "mic-denied") setError("مقدرتش أفتح المايك. اسمح للمتصفح يستخدمه، أو ارفع ملف.");
    if (rec.current?.state === "recording") rec.current.stop();
    rec.current = null;
    setRecording(false);
  }

  return (
    <div className="relative overflow-hidden rounded-3xl bg-[#0e0d0c] p-6 text-white sm:p-8">
      {/* warm glow that wakes up while recording */}
      <div
        aria-hidden
        className={`pointer-events-none absolute -bottom-24 -start-16 size-72 rounded-full bg-accent blur-3xl transition-opacity duration-500 ${recording ? "opacity-40" : "opacity-15"}`}
      />
      <div className="relative flex flex-col gap-5">
        <div className="flex items-baseline justify-between gap-4">
          <p className="font-display text-2xl font-medium sm:text-3xl">
            {recording ? <>بسمعك<span className="animate-pulse text-accent">…</span></> : "احكي الكشف"}
          </p>
          {recording && <span className="flex items-center gap-2 text-xs text-white/60"><span className="size-2 animate-pulse rounded-full bg-accent" /> بيسجّل</span>}
        </div>

        {/* Composer bar. LTR inside: the pill sits at the right end and grows left (time + waveform);
            slide left to cancel. */}
        <div
          dir="ltr"
          className={`relative flex h-[68px] items-center justify-end rounded-full pe-2 ps-6 ring-1 transition-colors duration-300 ${recording ? "bg-white/[0.09] ring-accent/40" : "bg-white/[0.05] ring-white/10"}`}
        >
          <span
            dir="rtl"
            className={`pointer-events-none absolute right-20 text-white/40 transition-opacity duration-200 ${recording ? "opacity-0" : "opacity-100"}`}
          >
            دوس على المايك واحكي…
          </span>
          <VoicePill
            accentColor="#ffffff"
            iconColor="#ffffff"
            background="#ff4f12"
            size={44}
            shape="pill"
            reach={10}
            showTime
            waveform
            slideToCancel
            cancelDistance={64}
            attack={40}
            release={240}
            sensitivity={1}
            floor={0.1}
            openDuration={220}
            pressScale={0.94}
            mode="auto"
            holdAfter={300}
            reactive="mic"
            disabled={disabled}
            ariaLabel="سجّل الكشف"
            onStart={() => start()}
            onStop={({ reason, duration }) => stop(reason, duration)}
          />
        </div>

        <p className="text-xs leading-relaxed text-white/45">
          {recording
            ? "دوس تاني لما تخلّص، أو اسحب شمال للإلغاء."
            : "دوسة تبدأ ودوسة تخلّص، أو اضغط باستمرار وسيب لما تخلّص."}
        </p>
      </div>

      <div className="relative mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/10 pt-5 text-sm">
        <label className={`cursor-pointer text-white/70 underline decoration-white/20 underline-offset-4 ${disabled || recording ? "pointer-events-none opacity-40" : "hover:text-white"}`}>
          ارفع ملف صوت بدل كده
          <input
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) onAudio(f); e.target.value = ""; }}
          />
        </label>
        {children}
      </div>
      {error && <p className="relative mt-4 text-sm text-red-300">{error}</p>}
    </div>
  );
}
