"use client";

import { Fragment, useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/heroes/gsap";

type Token = string | { img: string };

/** The About statement, with small pictures that open up inline as the reading reaches them. */
const TEXT: Token[] = [
  "We’re not just a marketing agency — we’re a growth partner. We help brands find their position",
  { img: "/images/process/discover.webp" },
  "express it clearly",
  { img: "/images/hero/marketing.webp" },
  "and scale it through smart execution",
  { img: "/images/heroes/work-1280.webp" },
  "Every decision is rooted in strategy, driven by data",
  { img: "/images/projects/whispering-forest.webp" },
  "and designed to create real impact.",
];

/**
 * Scroll-read statement: every word starts faint and lights up as the paragraph passes through the
 * screen; the inline picture pills grow open from nothing at the moment the reading reaches them.
 */
export function AboutManifesto() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const items = gsap.utils.toArray<HTMLElement>(".js-am-tok", root.current);
      const tl = gsap.timeline({
        scrollTrigger: { trigger: ".js-am-text", start: "top 78%", end: "bottom 45%", scrub: 0.6 },
      });
      items.forEach((el, i) => {
        if (el.dataset.pill) {
          tl.fromTo(el, { width: 0, opacity: 0 }, { width: "1.9em", opacity: 1, ease: "power2.out", duration: 2 }, i);
          tl.fromTo(el.firstElementChild, { scale: 1.6 }, { scale: 1, ease: "power2.out", duration: 2 }, i);
        } else {
          tl.fromTo(el, { opacity: 0.14 }, { opacity: 1, ease: "none", duration: 1 }, i);
        }
      });
      gsap.from(".js-am-side", {
        y: 30,
        opacity: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.1,
        scrollTrigger: { trigger: root.current, start: "top 88%" },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative px-5 pb-24 pt-14 sm:px-6 md:px-10 md:pb-40 md:pt-20 lg:px-[100px]">
      <div className="grid gap-10 md:grid-cols-[minmax(160px,1fr)_4fr] md:gap-12">
        <div className="flex flex-row items-center justify-between md:flex-col md:items-start md:justify-start md:gap-6">
          <p className="js-am-side font-inter text-[11px] uppercase tracking-[0.2em] text-[var(--rm-text-soft)] md:text-[12px]">
            01 — Who we are
          </p>
          <span className="js-am-side inline-flex items-center gap-2 rounded-full border border-[var(--rm-line)] px-4 py-2 font-inter text-[12px] text-[var(--rm-text)]">
            <span className="size-2 rounded-full bg-[var(--brand)]" /> Growth partner
          </span>
        </div>
        <p className="js-am-text font-sans text-[clamp(26px,4vw,58px)] font-normal leading-[1.15] tracking-[-0.02em] text-[var(--rm-text)]">
          {TEXT.map((tok, i) =>
            typeof tok === "string" ? (
              <Fragment key={i}>
                {tok.split(" ").map((w, j) => (
                  <Fragment key={j}>
                    <span className="js-am-tok">{w}</span>{" "}
                  </Fragment>
                ))}
              </Fragment>
            ) : (
              <Fragment key={i}>
                <span
                  data-pill
                  className="js-am-tok relative mx-[0.08em] inline-block h-[0.78em] w-[1.9em] overflow-hidden rounded-full align-[-0.06em]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tok.img} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
                </span>{" "}
              </Fragment>
            ),
          )}
        </p>
      </div>
    </section>
  );
}
