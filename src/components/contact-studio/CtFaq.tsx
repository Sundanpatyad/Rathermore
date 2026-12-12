"use client";

import { useRef, useState } from "react";
import { faqContent } from "@/data/faq";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/heroes/gsap";

/** The questions people tend to ask before they send a brief, drawn from each FAQ tab. */
const ITEMS: { q: string; a: string }[] = faqContent.tabs
  .flatMap((t): { q: string; a: string }[] => t.items.slice(0, 2))
  .slice(0, 6);

/**
 * "Before you ask": a quiet accordion with hairline rules; each answer opens by height and the
 * plus turns into a cross.
 */
export function CtFaq() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".js-cf-in", {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.06,
        scrollTrigger: { trigger: root.current, start: "top 75%" },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="border-t border-[var(--rm-line)] px-5 py-20 sm:px-6 md:px-10 md:py-28 lg:px-[100px]">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-24">
        <div className="js-cf-in">
          <p className="font-inter text-[11px] uppercase tracking-[0.2em] text-[var(--rm-text-soft)] md:text-[12px]">
            04 — Before you ask
          </p>
          <h2 className="mt-4 font-sans text-[clamp(34px,4.4vw,72px)] leading-[1] tracking-[-0.03em]">
            Good <span className="italic text-[var(--brand)]">questions</span>
          </h2>
        </div>

        <ul className="border-t border-[var(--rm-line)]">
          {ITEMS.map((it, k) => {
            const on = open === k;
            return (
              <li key={it.q} className="js-cf-in border-b border-[var(--rm-line)]">
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`cf-a-${k}`}
                  onClick={() => setOpen(on ? null : k)}
                  className="flex w-full items-center justify-between gap-6 py-6 text-left md:py-7"
                >
                  <span className="text-[18px] font-medium leading-[1.3] md:text-[22px]">{it.q}</span>
                  <span
                    aria-hidden
                    className={`relative size-9 shrink-0 rounded-full border transition-[transform,background-color,border-color] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
                      on ? "rotate-45 border-[var(--brand)] bg-[var(--brand)] text-white" : "border-[var(--rm-line)]"
                    }`}
                  >
                    <span className="absolute left-1/2 top-1/2 h-px w-3.5 -translate-x-1/2 -translate-y-1/2 bg-current" />
                    <span className="absolute left-1/2 top-1/2 h-3.5 w-px -translate-x-1/2 -translate-y-1/2 bg-current" />
                  </span>
                </button>
                <div
                  id={`cf-a-${k}`}
                  role="region"
                  className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
                    on ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[620px] pb-7 text-[15px] leading-[1.65] text-[var(--rm-text-soft)] md:text-[16px]">{it.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
