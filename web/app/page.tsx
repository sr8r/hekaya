import { Highlighter } from "@/components/ui/highlighter";
import { Spine, Node, Reveal } from "@/components/story/Spine";
import { StoryToForm } from "@/components/story/StoryToForm";
import { Demo } from "@/components/Demo";
import { Ask } from "@/components/Ask";
import { Footer } from "@/components/story/Footer";
import { LostPapers } from "@/components/story/LostPapers";
import { HeroLiveCard, HeroWave } from "@/components/story/HeroVisual";

const ACCENT = "#ff4f12";

function Chapter({ n, title, id, children }: { n: string; title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="relative scroll-mt-20 py-20 ps-12 pe-5 sm:py-28 md:ps-28 md:pe-12">
      <Node />
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="mb-5 font-display text-sm tracking-[0.2em] text-muted">
            <span className="text-accent">{n}</span> — {title}
          </p>
        </Reveal>
        {children}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main>
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line/70 bg-paper/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-12">
          <a href="#top" aria-label="حكاية" className="block">
            {/* white logo background melts into the paper with multiply */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="حكاية" width={664} height={253} className="h-14 w-auto mix-blend-multiply" />
          </a>
          <a href="#try" className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition hover:bg-accent">جرّب بنفسك ←</a>
        </div>
      </header>

      {/* Hero */}
      {/* Mobile: content-sized, top-aligned, no viewport units, so the browser bar hiding/showing while
          scrolling never resizes or re-centres it. Large screens: full-height and centred. */}
      <section id="top" className="relative flex flex-col justify-start overflow-hidden px-5 pb-16 pt-28 md:px-12 lg:min-h-svh lg:justify-center">
        {/* <HeroWave /> */}
        <div aria-hidden className="pointer-events-none absolute -inset-e-32 top-24 size-[32rem] rounded-full bg-accent/15 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-40 -inset-s-40 size-[28rem] rounded-full bg-[#ffc4ad]/40 blur-3xl" />

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 lg:grid-cols-[1.25fr_1fr]">
          <div>
            <h1 className="font-display text-[clamp(2.75rem,10vw,5rem)] font-semibold leading-[1.1] tracking-tight lg:text-[clamp(3.5rem,5.6vw,6rem)]">
              <span className="block">الدكتور{" "}
                <Highlighter action="highlight" color="#ffc4ad" padding={6} animationDuration={900} delay={300}>يحكي</Highlighter>،
              </span>
              <span className="block">والفورم</span>
              <span className="block">
                <Highlighter action="underline" color={ACCENT} strokeWidth={4} animationDuration={900} delay={1200}>تكتب نفسها</Highlighter>
                <span className="text-accent">.</span>
              </span>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-loose text-muted sm:text-xl">
              احكي الكشف زي ما بتحكيه لزميلك. اسم المريض والقياسات والأدوية بتنزل كلها في مكانها، وإنت تراجع وتوقّع.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a href="#try" className="group flex items-center gap-3 rounded-full bg-accent py-2 pe-2 ps-6 font-medium text-white shadow-[0_20px_40px_-15px_rgba(255,79,18,0.6)] transition hover:scale-[1.03]">
                جرّب دلوقتي
                <span className="grid size-10 place-items-center rounded-full bg-white/20 transition group-hover:-translate-x-1">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
                </span>
              </a>
              <a href="#story" className="text-sm text-muted hover:text-ink">أو انزل واعرف الحكاية ↓</a>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <HeroLiveCard />
          </div>
        </div>
        <div aria-hidden className="absolute bottom-0 start-5 h-24 w-px bg-gradient-to-b from-transparent to-line md:start-12" />
      </section>

      <Spine>
        {/* 01: the problem */}
        <Chapter n="01" title="المشكلة" id="story">
          <Reveal>
            <h2 className="max-w-4xl font-display text-[clamp(2rem,5.5vw,4.5rem)] font-medium leading-[1.25]">
              عين الدكتور على{" "}
              <Highlighter action="strike-through" color={ACCENT} strokeWidth={3} isView delay={200}>الورقة</Highlighter>،
              مش على{" "}
              <Highlighter action="circle" color={ACCENT} strokeWidth={2} padding={10} isView delay={800}>المريض</Highlighter>.
            </h2>
          </Reveal>
          <div className="mt-14 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="flex flex-col gap-6 text-lg leading-loose text-muted">
              <Reveal delay={0.1}>
                <p>المريض بيحكي، والدكتور بيسمع، وبعدين بيكتب نفس الكلام تاني في الفورم: خانة خانة، ورقم رقم.</p>
              </Reveal>
              <Reveal delay={0.2}>
                <p>
                  وفي النص، <span className="text-ink">حاجات بتقع</span>: حساسية اتقالت في الأول واتنست، جرعة اتكتبت من الذاكرة، أو رقم اتبدّل.
                </p>
              </Reveal>
              <Reveal delay={0.3}>
                <p className="font-display text-2xl text-ink">الكلام كله اتقال خلاص. ليه يتكتب مرتين؟</p>
              </Reveal>
            </div>
            <Reveal delay={0.15}>
              <LostPapers />
            </Reveal>
          </div>
        </Chapter>

        {/* 02: the story becomes a form */}
        <Chapter n="02" title="الحكاية">
          <Reveal>
            <h2 className="mb-14 max-w-4xl font-display text-[clamp(2rem,5.5vw,4.5rem)] font-medium leading-[1.25]">
              اتكلم زي ما{" "}
              <Highlighter action="underline" color={ACCENT} strokeWidth={3} isView delay={300}>بتتكلم</Highlighter>.
              <br />
              كل كلمة هتروح{" "}
              <Highlighter action="highlight" color="#ffc4ad" isView delay={700}>مكانها</Highlighter>.
            </h2>
          </Reveal>
          <StoryToForm />
        </Chapter>

        {/* 03: how it works */}
        <Chapter n="03" title="إزاي">
          <Reveal>
            <h2 className="mb-14 max-w-4xl font-display text-[clamp(2rem,5.5vw,4.5rem)] font-medium leading-[1.25]">
              تلات خطوات، في <Highlighter action="box" color={ACCENT} strokeWidth={2} padding={6} isView delay={300}>ثواني</Highlighter>.
            </h2>
          </Reveal>
          <ol className="grid gap-4 md:grid-cols-3">
            {[
              { k: "يسمع", t: "صوتك بيتحول لنص", d: "موديل تفريغ صوت بيفهم المصري، ومتعرّف على أسماء الأدوية اللي بتتقال في العيادة." },
              { k: "يفهم", t: "النص بيتحول لفورم", d: "موديل لغة بيطلّع الاسم والسن والضغط والأدوية، ومش بيملا أي حاجة متقالتش." },
              { k: "يراجع", t: "كل رقم بيتشيّك", d: "قواعد مكتوبة بالكود بتفحص الجرعات والقياسات قبل ما توصلك، مش الموديل." },
            ].map((s, i) => (
              <Reveal key={s.k} delay={i * 0.12}>
                <li className="group relative h-full overflow-hidden rounded-2xl border border-line bg-card p-6 transition hover:border-accent/60 sm:p-7">
                  <span className="font-display text-6xl font-semibold text-paper-2 transition group-hover:text-accent/20">0{i + 1}</span>
                  <h3 className="mt-4 font-display text-2xl font-medium">{s.k}</h3>
                  <p className="mt-1 text-accent">{s.t}</p>
                  <p className="mt-4 leading-loose text-muted">{s.d}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </Chapter>

        {/* 04: numbers are never guessed */}
        <Chapter n="04" title="الأمان">
          <Reveal>
            <h2 className="mb-14 max-w-4xl font-display text-[clamp(2rem,5.5vw,4.5rem)] font-medium leading-[1.25]">
              الأرقام{" "}
              <Highlighter action="highlight" color="#ffc4ad" isView delay={300}>مبتتخمّنش</Highlighter>.
            </h2>
          </Reveal>
          <div className="grid gap-5 md:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-2xl border border-line bg-card p-6 sm:p-7">
                <p className="text-sm text-muted">الصوت اتسمع غلط:</p>
                <p className="mt-3 font-display text-2xl sm:text-3xl">
                  كونكور{" "}
                  <Highlighter action="crossed-off" color={ACCENT} strokeWidth={2.5} isView delay={600}>50 مل</Highlighter>
                </p>
                <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm leading-loose text-red-900">
                  ⛔ الجرعة 50 برا المعتاد لـ Concor (1.25 لـ 20 مجم)، والدوا ده أقراص مش شراب. <b>راجعها.</b>
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="h-full rounded-2xl border border-line bg-card p-6 sm:p-7">
                <p className="text-sm text-muted">الدكتور قال «خمسة وأربعين سنة»، والموديل كتب:</p>
                <p className="mt-3 font-display text-2xl sm:text-3xl">
                  السن{" "}
                  <Highlighter action="circle" color={ACCENT} strokeWidth={2} padding={8} isView delay={900}>55</Highlighter>
                </p>
                <p className="mt-5 rounded-xl bg-red-50 p-4 text-sm leading-loose text-red-900">
                  ⛔ الرقم 55 متقالش في الكلام خالص. <b>راجعه.</b>
                </p>
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.2}>
            <p className="mt-10 max-w-2xl text-lg leading-loose text-muted">
              كل حقل بيتعدّل بإيدك، والتحذير بيختفي أول ما تصلّحه. <span className="text-ink">القرار الأخير دايماً للدكتور.</span>
            </p>
          </Reveal>
        </Chapter>

        {/* 05: the live demo */}
        <Chapter n="05" title="دورك" id="try">
          <Reveal>
            <h2 className="mb-4 max-w-4xl font-display text-[clamp(2.25rem,6.5vw,5.5rem)] font-semibold leading-[1.15]">
              <Highlighter action="underline" color={ACCENT} strokeWidth={4} isView delay={300}>احكي</Highlighter>
              <span className="text-accent">.</span>
            </h2>
            <p className="mb-10 max-w-2xl text-lg leading-loose text-muted">
              دوس سجّل واحكي حالة مألّفة: اسم، سن، شكوى، ضغط، أدوية. وبعدين شوف الفورم.
            </p>
          </Reveal>
          <Demo />
        </Chapter>

        {/* 06: ask about saved visits, where the thread ends */}
        <Chapter n="06" title="اسأل" id="ask">
          <Reveal>
            <h2 className="mb-4 max-w-4xl font-display text-[clamp(2.25rem,6.5vw,5.5rem)] font-semibold leading-[1.15]">
              اسأل عن أي{" "}
              <Highlighter action="highlight" color="#ffc4ad" isView delay={300}>كشف</Highlighter>
              <span className="text-accent">.</span>
            </h2>
            <p className="mb-10 max-w-2xl text-lg leading-loose text-muted">
              «هاتلي كشف أحمد»، «مين عنده حساسية؟». الكشف بيرجعلك زي ما اتحفظ بالظبط، والكشوفات متخزنة على جهازك بس.
            </p>
          </Reveal>
          <Ask />
        </Chapter>
      </Spine>

      <Footer />
    </main>
  );
}
