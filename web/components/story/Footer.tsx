import { HeroWave } from "./HeroVisual";

// The closing: logo, the slogan, and who supervises the project.
export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line">
      <div className="relative flex flex-col items-center px-5 pb-16 pt-24 text-center md:px-12 md:pt-32">
        <HeroWave />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="حكاية" width={673} height={249} className="relative w-[min(78vw,420px)] mix-blend-multiply" />
        <p className="relative mt-10 font-display text-[clamp(2rem,6vw,4.5rem)] font-semibold leading-tight">
          حكاية <span className="text-accent">قبل أي حكاية</span>
        </p>
        <div className="relative mt-8 flex items-center gap-4 text-muted">
          <span className="h-px w-10 bg-line" />
          <p className="text-lg">
            تحت إشراف <span className="font-display font-semibold text-ink">د. زينب حسن</span>
          </p>
          <span className="h-px w-10 bg-line" />
        </div>
      </div>
      <div className="border-t border-line px-5 py-6 text-xs leading-loose text-muted md:px-12">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-2 sm:flex-row">
          <p>نسخة تجريبية، مش جهاز طبي.</p>
          <p>استخدم حالات مألّفة بس، متدخلش بيانات مريض حقيقي.</p>
        </div>
      </div>
    </footer>
  );
}
