"use client";
import { useState, useSyncExternalStore } from "react";
import FolderFloat from "@/components/rb/FolderFloat";

// Chapter 01: the details the patient said, floating out of the file before anyone writes them down.
const NOTES = ["حساسية من البنسلين", "الضغط 140 على 90", "كونكور 5 مجم الصبح", "حامل في الشهر السادس"];

// Phones have no hover, so open the folder on tap there.
const media = (query: string) => (cb: () => void) => {
  const mq = window.matchMedia(query);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const useMedia = (query: string) =>
  useSyncExternalStore(media(query), () => window.matchMedia(query).matches, () => false);

export function LostPapers() {
  const [picked, setPicked] = useState<string | null>(null);
  const touch = useMedia("(hover: none)");
  const narrow = useMedia("(max-width: 640px)"); // smaller spread so papers stay on screen
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex h-[360px] w-full items-center justify-center overflow-hidden rounded-3xl bg-[#0b0b0d] sm:h-[400px]">
        <FolderFloat
          items={NOTES}
          label="ملف المريض"
          sublabel="4 حاجات اتقالت"
          key={`${touch}-${narrow}`}
          trigger={touch ? "click" : "hover"}
          closeOnSelect
          physics
          drift={0.5}
          onSelect={(value) => setPicked(value)}
          folderColor="#303034"
          frontColor="#414145"
          paperColor="#f5f5f5"
          itemColor="#f5f5f5"
          itemTextColor="#18181b"
          labelColor="#f5f5f5"
          width={narrow ? 160 : 200}
          height={narrow ? 118 : 148}
          radius={14}
          spread={narrow ? 100 : 180}
          lift={26}
          tilt={8}
          flapAngle={34}
          restAngle={16}
          openDuration={520}
          stagger={45}
          bounce={0.3}
        />
      </div>
      <p className="min-h-7 text-center text-sm text-muted">
        {picked ? (
          <>«{picked}»: اتقالت في الكشف، بس <span className="text-accent">اتكتبت في الفورم؟</span></>
        ) : (
          "عدّي على الملف (أو دوس عليه) وشوف الورق بيطير."
        )}
      </p>
    </div>
  );
}
