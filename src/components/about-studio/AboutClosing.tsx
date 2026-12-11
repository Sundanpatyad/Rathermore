"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, hasFinePointer, prefersReducedMotion, useGSAP } from "@/components/heroes/gsap";
import { LoopVideo } from "./LoopVideo";

/**
 * Closing call: rolling drums of work inside a frame that widens to the screen edges as it arrives,
 * "Let's make it (move)" with brackets that pull apart, and a magnetic button.
 */
export function AboutClosing({ eyebrow = "(04) Got a brand that deserves more?" }: { eyebrow?: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        ".js-ac-frame",
        { clipPath: "inset(12% 8% 12% 8% round 40px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top 90%", end: "top 10%", scrub: true },
        },
      );
      const tl = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 45%" } });
      tl.from(".js-ac-line", { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.1 })
        .from(".js-ac-l", { x: "0.9em", rotate: -20, duration: 1.3, ease: "expo.inOut" }, 0.3)
        .from(".js-ac-r", { x: "-0.9em", rotate: 20, duration: 1.3, ease: "expo.inOut" }, 0.3)
        .from(".js-ac-word", { width: 0, duration: 1.3, ease: "expo.inOut", clearProps: "width" }, 0.3)
        .from(".js-ac-fade", { y: 24, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, 0.6);

      if (hasFinePointer()) {
        const btn = root.current!.querySelector<HTMLElement>(".js-ac-btn")!;
        const x = gsap.quickTo(btn, "x", { duration: 0.6, ease: "power3.out" });
        const y = gsap.quickTo(btn, "y", { duration: 0.6, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const r = btn.getBoundingClientRect();
          x((e.clientX - (r.left + r.width / 2)) * 0.35);
          y((e.clientY - (r.top + r.height / 2)) * 0.35);
        };
        const leave = () => {
          x(0);
          y(0);
        };
        btn.addEventListener("pointermove", move);
        btn.addEventListener("pointerleave", leave);
        return () => {
          btn.removeEventListener("pointermove", move);
          btn.removeEventListener("pointerleave", leave);
        };
      }
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-[100svh] min-h-[620px] overflow-hidden text-white">
      <div className="js-ac-frame rm-grain absolute inset-0 overflow-hidden bg-[#0a0a0a]">
        <LoopVideo
          src="/videos/about/about-roll.mp4"
          poster="/videos/about/about-roll-poster.jpg"
          className="size-full object-cover"
        />
        <div className="absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,rgba(10,10,10,.35),rgba(10,10,10,.8))]" />
      </div>

      <div className="relative z-10 flex h-full flex-col items-center justify-center px-5 text-center">
        <p className="js-ac-fade font-inter text-[11px] uppercase tracking-[0.2em] text-white/70 md:text-[12px]">
          {eyebrow}
        </p>
        <h2 className="mt-6 font-sans text-[clamp(48px,10vw,172px)] font-normal leading-[1] tracking-[-0.025em]">
          <span className="block overflow-hidden pb-[0.22em] -mb-[0.14em]">
            <span className="js-ac-line block">Let’s make it</span>
          </span>
          <span className="block overflow-hidden px-[0.1em] pb-[0.22em] -mb-[0.14em]">
            <span className="js-ac-line inline-flex items-baseline">
              <span className="js-ac-l inline-block font-light text-white/70">(</span>
              <span className="js-ac-word inline-block overflow-x-clip whitespace-nowrap pl-[0.04em] pr-[0.1em] italic text-[var(--brand)]">move</span>
              <span className="js-ac-r inline-block font-light text-white/70">)</span>
            </span>
          </span>
        </h2>
        <p className="js-ac-fade mt-6 max-w-[44ch] font-inter text-[15px] leading-[1.6] text-white/75 md:text-[17px]">
          Tell us where you want the brand to be in a year. We’ll come back within 24 hours with how we’d get it there.
        </p>
        <div className="js-ac-fade mt-10">
          <Link
            href="/contact"
            className="js-ac-btn group inline-flex items-center gap-4 rounded-full bg-[var(--brand)] py-3 pl-8 pr-3 font-inter text-[14px] font-semibold uppercase tracking-[0.08em] text-white shadow-[0_20px_60px_rgba(252,93,2,.35)]"
          >
            Start your project
            <span className="grid size-11 place-items-center rounded-full bg-white text-black transition-transform duration-500 group-hover:rotate-45">
              ↗
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
