"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/heroes/gsap";

const STATS = [
  { value: "2019", label: "Founded in the UK, working worldwide" },
  { value: "50+", label: "Brands moved forward across industries" },
  { value: "360°", label: "Integrated marketing, under one roof" },
  { value: "100%", label: "Commitment to craft, every brief" },
];

const DIGITS = Array.from({ length: 20 }, (_, i) => i % 10);

/** One odometer wheel: two runs of 0–9 stacked, rolled up to land on the target digit. */
function Wheel({ digit }: { digit: number }) {
  return (
    <span className="relative inline-block h-[1em] overflow-hidden align-top leading-[1em]">
      {/* sized by the digit it lands on, so a "1" doesn't leave a gap */}
      <span className="invisible">{digit}</span>
      <span className="js-an-wheel absolute left-1/2 top-0 block -translate-x-1/2 text-center" data-digit={digit}>
        {DIGITS.map((d, i) => (
          <span key={i} className="block h-[1em] leading-[1em]">
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * The studio in numbers: each figure rolls in like an odometer, wheel by wheel, as its column comes
 * into view, while a hairline draws across the top of the column.
 */
export function AboutNumbers() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>(".js-an-stat", root.current).forEach((stat, s) => {
        const wheels = stat.querySelectorAll<HTMLElement>(".js-an-wheel");
        const tl = gsap.timeline({ scrollTrigger: { trigger: stat, start: "top 85%" }, delay: s * 0.08 });
        tl.from(stat.querySelector(".js-an-rule"), { scaleX: 0, duration: 1.2, ease: "expo.inOut" }, 0);
        wheels.forEach((w, i) => {
          const d = Number(w.dataset.digit);
          // land on the second run so every wheel visibly spins
          tl.fromTo(w, { yPercent: 0 }, { yPercent: -((10 + d) / 20) * 100, duration: 1.8 + i * 0.25, ease: "expo.out" }, 0.1);
        });
        tl.from(stat.querySelectorAll(".js-an-fade"), { y: 20, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.06 }, 0.3);
      });
      gsap.from(".js-an-head", {
        yPercent: 100,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: root.current, start: "top 80%" },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="px-5 py-24 sm:px-6 md:px-10 md:py-36 lg:px-[100px]">
      <div className="mb-14 flex flex-col justify-between gap-6 md:mb-24 md:flex-row md:items-end">
        <h2 className="font-sans text-[clamp(34px,4vw,58px)] font-normal leading-[1.15] tracking-[-0.02em] text-[var(--rm-text)]">
          <span className="block overflow-hidden pb-[0.2em] -mb-[0.2em]">
            <span className="js-an-head block">Small studio.</span>
          </span>
          <span className="block overflow-hidden pb-[0.2em] -mb-[0.2em]">
            <span className="js-an-head block">
              Rather <span className="pr-[0.08em] italic text-[var(--brand)]">more</span> output.
            </span>
          </span>
        </h2>
        <p className="max-w-[36ch] font-inter text-[15px] leading-[1.6] text-[var(--rm-text-soft)] md:text-[16px]">
          Strategists, designers and marketers in one team — so the thinking and the making never drift apart.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-4 md:gap-x-8">
        {STATS.map((s) => (
          <div key={s.value} className="js-an-stat relative pt-6 md:pt-8">
            <span className="js-an-rule absolute left-0 top-0 h-px w-full origin-left bg-[var(--rm-line)]" />
            <p
              className="flex font-sans text-[clamp(48px,7vw,115px)] font-normal leading-none tracking-[-0.03em] text-[var(--rm-text)]"
              aria-label={s.value}
            >
              {s.value.split("").map((ch, i) =>
                /\d/.test(ch) ? (
                  <Wheel key={i} digit={Number(ch)} />
                ) : (
                  <span key={i} className="js-an-fade inline-block text-[var(--brand)]">
                    {ch}
                  </span>
                ),
              )}
            </p>
            <p className="js-an-fade mt-4 max-w-[22ch] font-inter text-[13px] leading-[1.5] text-[var(--rm-text-soft)] md:text-[15px]">
              {s.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
