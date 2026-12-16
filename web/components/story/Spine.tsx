"use client";
import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";

// The thread that runs through the whole story: a thin line on the start side that fills
// in orange as you scroll, so every section visibly continues into the next one.
export function Spine({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 30%", "end 70%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  return (
    <div ref={ref} className="relative">
      <div aria-hidden className="pointer-events-none absolute inset-y-0 start-5 w-px bg-line md:start-12">
        <motion.div style={{ scaleY }} className="absolute inset-0 origin-top bg-accent" />
      </div>
      {children}
    </div>
  );
}

// A dot on the spine that lights up when its section scrolls into view.
export function Node() {
  return (
    <motion.span
      aria-hidden
      className="absolute start-5 top-3 block size-3 translate-x-1/2 rounded-full bg-accent ring-8 ring-accent/15 md:start-12"
      initial={{ scale: 0.4, opacity: 0.3 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ margin: "-35% 0px -35% 0px" }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    />
  );
}

export function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    // `relative` keeps the containing block stable: motion drops the transform when the animation ends,
    // which would otherwise shift any Highlighter SVG drawn mid-animation.
    <motion.div
      className={`relative ${className}`}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-15% 0px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
