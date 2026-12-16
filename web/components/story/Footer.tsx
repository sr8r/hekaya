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
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-start">
          <p>نسخة تجريبية، مش جهاز طبي. استخدم حالات مألّفة بس، متدخلش بيانات مريض حقيقي.</p>
          <a
            href="https://github.com/sr8r?tab=repositories&q=&type=public&language=&sort="
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 hover:text-ink"
          >
            صُنع بكل <span className="text-accent transition group-hover:scale-125">♥</span> بواسطة
            <span className="font-semibold text-ink underline decoration-accent/40 underline-offset-4 group-hover:decoration-accent">سرور</span>
            <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-current opacity-70 group-hover:opacity-100">
              <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.4-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
