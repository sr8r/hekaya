"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

// Orange voice bars behind the hero, echoing the logo. Pure CSS animation (cheap), heights from a
// fixed curve so server and client render the same thing.
export function HeroWave() {
  const bars = Array.from({ length: 72 }, (_, i) => {
    const x = i / 71;
    const env = Math.sin(Math.PI * x) ** 1.4; // tall in the middle, short at the edges
    const h = 0.12 + 0.88 * env * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)));
    return { h: Math.round(h * 1000) / 10, delay: ((i * 137) % 100) / 100, dur: 0.9 + ((i * 53) % 70) / 100 };
  });
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 flex h-[70%] -translate-y-1/2 items-center justify-between gap-[3px] px-2 opacity-[0.16] [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)] md:gap-[5px]">
      {bars.map((b, i) => (
        <span
          key={i}
          className="hero-bar w-full max-w-[6px] rounded-full bg-accent"
          style={{ height: `${b.h}%`, animationDelay: `-${b.delay * 2}s`, animationDuration: `${b.dur}s` }}
        />
      ))}
    </div>
  );
}

// A tiny live demo: the dictation types itself word by word, and each fact lands in its field
// the moment it is said. Loops.
const WORDS = "محمود، 45 سنة، جاي بصداع من أسبوع. ضغطه 140 على 90، وبياخد كونكور 5 مجم الصبح.".split(" ");
const FACTS: { at: number; label: string; value: string; ltr?: boolean }[] = [
  { at: 0, label: "الاسم", value: "محمود" },
  { at: 2, label: "السن", value: "45", ltr: true },
  { at: 6, label: "الشكوى", value: "صداع · من أسبوع" },
  { at: 10, label: "الضغط", value: "140 / 90", ltr: true },
  { at: 15, label: "بياخد", value: "Concor 5 mg", ltr: true },
];

export function HeroLiveCard() {
  const [n, setN] = useState(0); // words shown
  useEffect(() => {
    const t = setTimeout(() => setN((v) => (v >= WORDS.length + 12 ? 0 : v + 1)), n === 0 ? 900 : 230);
    return () => clearTimeout(t);
  }, [n]);
  const shown = WORDS.slice(0, Math.min(n, WORDS.length));
  const listening = n > 0 && n < WORDS.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotate: -2 }}
      animate={{ opacity: 1, y: 0, rotate: -2 }}
      transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-md rounded-[28px] border border-line bg-card/90 p-5 shadow-[0_50px_100px_-40px_rgba(90,50,20,0.45)] backdrop-blur-sm sm:p-6"
    >
      {/* mic header */}
      <div className="mb-4 flex items-center gap-3">
        <span className="relative grid size-10 place-items-center rounded-full bg-accent text-white">
          {listening && <span className="absolute inset-0 animate-ping rounded-full bg-accent/50" />}
          <svg viewBox="0 0 24 24" className="relative size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <rect x="9" y="3" width="6" height="12" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
        </span>
        <div className="flex-1">
          <p className="text-sm font-medium">{listening ? "بيسمع…" : n === 0 ? "جاهز" : "اتملت ✓"}</p>
          <div className="mt-1 flex h-3 items-center gap-[2px]">
            {Array.from({ length: 28 }, (_, i) => (
              <span
                key={i}
                className={`w-[3px] rounded-full bg-accent/70 ${listening ? "hero-bar" : ""}`}
                style={{ height: listening ? `${30 + ((i * 37) % 70)}%` : "20%", animationDelay: `-${(i % 7) * 0.13}s`, animationDuration: `${0.6 + (i % 5) * 0.12}s` }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* transcript: the full sentence sits invisibly underneath to reserve its height, so the
          card never grows while words appear (growing would shift the page on mobile). */}
      <div className="grid font-display text-lg leading-relaxed">
        <p aria-hidden className="invisible col-start-1 row-start-1">{WORDS.join(" ")}</p>
        <p className="col-start-1 row-start-1">
          {shown.map((w, i) => (
            <motion.span key={`${i}-${w}`} initial={{ opacity: 0, filter: "blur(4px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 0.25 }}>
              {w}{" "}
            </motion.span>
          ))}
          {listening && <span className="inline-block h-5 w-0.5 translate-y-1 animate-pulse bg-accent" />}
        </p>
      </div>

      {/* fields: one fixed slot per fact; only the content inside fades in and out */}
      <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4 pb-3">
        {FACTS.map((f) => {
          const on = n > f.at && n <= WORDS.length + 11;
          return (
            <div key={f.label} className="relative h-9">
              <AnimatePresence>
                {on && (
                  <motion.div
                    initial={{ opacity: 0, x: -30, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.2 } }}
                    transition={{ type: "spring", stiffness: 320, damping: 26 }}
                    className="absolute inset-0 flex items-center justify-between rounded-xl bg-paper px-3 text-sm"
                  >
                    <span className="text-muted">{f.label}</span>
                    <span className="font-semibold" dir={f.ltr ? "ltr" : undefined}>{f.value}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
