"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/components/heroes/gsap";

const PHRASE = "Let’s build something rather more";

/** Closing CTA: a marquee that speeds up and flips with scroll velocity. */
export function StudioCta() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const loop = gsap.to(".js-cta-track", { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
      const st = ScrollTrigger.create({
        trigger: rootRef.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 300);
          gsap.to(loop, { timeScale: (self.direction || 1) * (1 + Math.abs(v)), duration: 0.4, overwrite: true });
          gsap.to(loop, { timeScale: self.direction || 1, duration: 1.2, delay: 0.4 });
        },
      });
      gsap.from(".js-cta-fade", {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: rootRef.current, start: "top 75%" },
      });
      return () => st.kill();
    },
    { scope: rootRef },
  );

  const items = Array.from({ length: 4 }, (_, i) => i);

  return (
    <section ref={rootRef} className="overflow-hidden py-24 md:py-36">
      <div className="px-4 md:px-6">
        <p className="js-cta-fade font-inter text-[12px] uppercase tracking-[0.14em] text-[var(--rm-text-soft)]">
          Got a brand that deserves more?
        </p>
      </div>

      <div className="mt-8 flex w-max md:mt-12" aria-hidden>
        <div className="js-cta-track flex shrink-0">
          {[...items, ...items].map((i, k) => (
            <span
              key={k}
              className="flex shrink-0 items-center whitespace-nowrap pr-[4vw] font-sans text-[clamp(64px,12vw,240px)] font-medium leading-[1] tracking-[-0.05em] text-[var(--rm-text)]"
            >
              {PHRASE}
              <span className="ml-[4vw] inline-block size-[0.42em] rounded-full bg-[var(--brand)]" />
            </span>
          ))}
        </div>
      </div>
      <h2 className="sr-only">{PHRASE}</h2>

      <div className="mt-10 flex flex-col items-start gap-6 px-4 md:mt-16 md:flex-row md:items-center md:justify-between md:px-6">
        <p className="js-cta-fade max-w-[44ch] font-inter text-[16px] leading-[1.55] text-[var(--rm-text)] md:text-[18px]">
          Tell us where you want the brand to be in a year. We will come back within 24 hours with how we would get
          it there.
        </p>
        <Link
          href="/contact"
          className="js-cta-fade group inline-flex items-center gap-4 rounded-full bg-[var(--brand)] py-3 pl-8 pr-3 font-inter text-[14px] font-semibold uppercase tracking-[0.08em] text-white"
        >
          Let’s talk
          <span className="grid size-11 place-items-center rounded-full bg-white text-black transition-transform duration-500 group-hover:rotate-45">
            ↗
          </span>
        </Link>
      </div>
    </section>
  );
}
