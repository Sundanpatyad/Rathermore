"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { gsap, hasFinePointer, prefersReducedMotion, useGSAP } from "@/components/heroes/gsap";

/** Pull the hero up under the fixed SiteHeader (same as the header placeholder height). */
export const HERO_OFFSET = "-mt-16 sm:-mt-[68px] md:-mt-[72px] lg:-mt-[74px]";

/** Shared content gutter for every hero. */
export const HERO_WRAP = "relative mx-auto w-full max-w-[1440px] px-5 sm:px-8 md:px-12 lg:px-[100px]";

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.6 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

/** Film grain over a hero (static texture, no per-frame cost). */
export function Grain({ opacity = 0.09, className = "" }: { opacity?: number; className?: string }) {
  return (
    <div
      aria-hidden
      data-header-ignore
      className={`pointer-events-none absolute inset-0 z-[3] mix-blend-overlay ${className}`}
      style={{ backgroundImage: GRAIN, opacity }}
    />
  );
}

/** "(01) Services" style label shared by every hero. */
export function HeroEyebrow({
  index,
  children,
  tone = "light",
  className = "",
}: {
  index: string;
  children: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <p
      data-hero-eyebrow
      className={`flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.18em] md:text-[13px] ${
        tone === "light" ? "text-white/75" : "text-ink/70"
      } ${className}`}
    >
      <span className="tabular-nums text-brand">({index})</span>
      <span className={`h-px w-8 ${tone === "light" ? "bg-white/40" : "bg-ink/30"}`} aria-hidden />
      {children}
    </p>
  );
}

/**
 * Magnetic pill link: follows the cursor a little on fine pointers, with a fill sweep on hover.
 * Touch and reduced-motion users get a plain, still button.
 */
export function MagneticLink({
  href,
  children,
  variant = "primary",
  tone = "light",
  className = "",
  external = false,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  tone?: "light" | "dark";
  className?: string;
  external?: boolean;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const inner = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      const label = inner.current;
      if (!el || !label || !hasFinePointer() || prefersReducedMotion()) return;
      const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.5)" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.5)" });
      const lx = gsap.quickTo(label, "x", { duration: 0.5, ease: "power3" });
      const ly = gsap.quickTo(label, "y", { duration: 0.5, ease: "power3" });
      let rect = el.getBoundingClientRect();
      const enter = () => {
        gsap.set(el, { x: 0, y: 0 });
        rect = el.getBoundingClientRect();
      };
      const move = (e: PointerEvent) => {
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        xTo(dx * 0.3);
        yTo(dy * 0.4);
        lx(dx * 0.12);
        ly(dy * 0.16);
      };
      const leave = () => {
        xTo(0);
        yTo(0);
        lx(0);
        ly(0);
      };
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    },
    { scope: ref },
  );

  const base =
    "group/mag relative isolate inline-flex h-12 items-center gap-2 overflow-hidden whitespace-nowrap rounded-full px-6 text-[15px] font-semibold will-change-transform md:h-14 md:px-8 md:text-[16px]";
  const look =
    variant === "primary"
      ? `bg-[#fc5d01] text-white shadow-[0_14px_34px_rgba(252,93,1,0.35)] ${tone === "light" ? "hover:text-ink" : "hover:text-white"}`
      : tone === "light"
        ? "border border-white/30 text-white hover:text-ink"
        : "border border-ink/25 text-ink hover:text-white";
  // Hover sweep: cream on dark heroes, ink on light ones — keeps text contrast on hover.
  const sweep = tone === "light" ? "bg-[#f3efe8]" : "bg-ink";

  const content = (
    <>
      <span
        aria-hidden
        className={`absolute inset-0 -z-10 origin-bottom scale-y-0 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/mag:scale-y-100 ${sweep}`}
      />
      <span ref={inner} className="relative inline-flex items-center gap-2 transition-colors duration-300">
        {children}
        {variant === "primary" ? (
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/mag:-translate-y-0.5 group-hover/mag:translate-x-0.5" />
        ) : null}
      </span>
    </>
  );

  return external ? (
    <a ref={ref} href={href} target="_blank" rel="noreferrer" className={`${base} ${look} ${className}`}>
      {content}
    </a>
  ) : (
    <Link ref={ref} href={href} className={`${base} ${look} ${className}`}>
      {content}
    </Link>
  );
}

/** Small animated "scroll" cue at the bottom of a hero. */
export function ScrollCue({ tone = "light", className = "" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <div
      aria-hidden
      data-hero-cue
      className={`pointer-events-none flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] ${
        tone === "light" ? "text-white/55" : "text-ink/55"
      } ${className}`}
    >
      <span className={`relative block h-10 w-px overflow-hidden ${tone === "light" ? "bg-white/15" : "bg-ink/15"}`}>
        <span className="absolute inset-x-0 top-0 h-1/2 animate-[heroCue_1.8s_cubic-bezier(0.65,0,0.35,1)_infinite] bg-brand motion-reduce:animate-none" />
      </span>
      Scroll
    </div>
  );
}

/** Keyframes used by the hero kit (scoped names, injected once). */
export function HeroKeyframes() {
  return (
    <style>{`@keyframes heroCue{0%{transform:translateY(-100%)}100%{transform:translateY(200%)}}`}</style>
  );
}
