"use client";

import Link from "next/link";
import { useRef } from "react";
import { serviceDetails } from "@/data/pages";
import { gsap, prefersReducedMotion, ScrollTrigger, splitMasked, useGSAP } from "@/components/heroes/gsap";

/** Each card's own colours; they hold in light and dark mode alike. */
const SKINS = [
  { bg: "bg-[#111111]", fg: "text-[#f3efe8]", soft: "text-white/55", line: "border-white/20" },
  { bg: "bg-[var(--brand)]", fg: "text-white", soft: "text-white/75", line: "border-white/35" },
  { bg: "bg-[#ece4d8]", fg: "text-[#141414]", soft: "text-[#141414]/55", line: "border-[#141414]/20" },
  { bg: "bg-[#1a1512]", fg: "text-[#f3efe8]", soft: "text-white/55", line: "border-white/20" },
  { bg: "bg-[#f7f3ee]", fg: "text-[#141414]", soft: "text-[#141414]/55", line: "border-[#141414]/20" },
];

/**
 * The five disciplines as full-screen cards that stack: each one pins, and as the next slides up
 * over it, it sinks back, tips away and dims. On arrival a card's title rises letter by letter and
 * its artwork opens out of a small window and drifts against the scroll.
 */
export function SvStack() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const el = root.current!;
      const cards = gsap.utils.toArray<HTMLElement>(".js-ss-card", el);
      const splits: ReturnType<typeof splitMasked>[] = [];

      cards.forEach((card, i) => {
        const inner = card.querySelector<HTMLElement>(".js-ss-inner")!;
        const last = i === cards.length - 1;
        if (!last) {
          ScrollTrigger.create({
            trigger: card,
            start: "top top",
            endTrigger: cards[cards.length - 1],
            end: "top top",
            pin: true,
            pinSpacing: false,
          });
          gsap
            .timeline({ scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top top", scrub: true } })
            .to(inner, { scale: 0.88, rotateX: 10, yPercent: -4, ease: "none" }, 0)
            .to(card.querySelector(".js-ss-dim"), { opacity: 0.65, ease: "none" }, 0);
        }

        gsap.fromTo(
          card.querySelector(".js-ss-img"),
          { clipPath: "inset(22% 22% 22% 22% round 28px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 20px)",
            ease: "none",
            scrollTrigger: { trigger: card, start: "top 90%", end: "top 10%", scrub: true },
          },
        );
        gsap.fromTo(
          card.querySelector(".js-ss-pic"),
          { yPercent: -10, scale: 1.25 },
          { yPercent: 10, scale: 1.1, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } },
        );

        const split = splitMasked(card.querySelector(".js-ss-title")!, { type: "chars,words", mask: "chars" });
        splits.push(split);
        const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 55%", toggleActions: "play none none reverse" } });
        tl.from(split.chars, { yPercent: 115, duration: 1.1, ease: "expo.out", stagger: 0.022 })
          .from(card.querySelectorAll(".js-ss-fade"), { y: 26, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.07 }, 0.2)
          .from(card.querySelector(".js-ss-num"), { yPercent: 40, opacity: 0, duration: 1.4, ease: "expo.out" }, 0);
      });

      return () => splits.forEach((s) => s.revert());
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="What we do" className="relative">
      {serviceDetails.map((s, i) => {
        const skin = SKINS[i % SKINS.length];
        return (
          <div key={s.id} className="js-ss-card relative flex h-[100svh] items-center justify-center px-3 py-3 [perspective:1400px] md:px-6 md:py-6">
            <article
              className={`js-ss-inner relative grid h-full w-full max-w-[1720px] origin-top grid-rows-[46%_1fr] overflow-hidden rounded-[22px] ${skin.bg} ${skin.fg} will-change-transform md:grid-cols-[1.15fr_1fr] md:grid-rows-1 md:rounded-[32px]`}
            >
              <div className="relative order-2 flex flex-col justify-between p-6 md:order-1 md:p-12 lg:p-16">
                <div className="flex items-start justify-between">
                  <span className={`js-ss-fade font-inter text-[11px] uppercase tracking-[0.2em] ${skin.soft} md:text-[12px]`}>
                    ({s.number}) {s.category}
                  </span>
                  <span
                    className="js-ss-num font-sans text-[clamp(64px,10vw,180px)] font-normal leading-[0.8] tracking-[-0.04em] text-transparent [-webkit-text-stroke:1.5px_currentColor] opacity-60"
                    aria-hidden
                  >
                    {s.number}
                  </span>
                </div>
                <div>
                  <h2 className="js-ss-title font-sans text-[clamp(40px,5.6vw,104px)] font-normal leading-[1] tracking-[-0.03em]">
                    {s.title}
                  </h2>
                  <p className={`js-ss-fade mt-4 max-w-[34ch] font-inter text-[15px] leading-[1.5] md:mt-6 md:text-[18px] ${skin.soft}`}>
                    {s.tagline}
                  </p>
                  <ul className="mt-6 flex flex-wrap gap-2 md:mt-10">
                    {s.tags.map((t) => (
                      <li
                        key={t}
                        className={`js-ss-fade rounded-full border px-4 py-2 font-inter text-[12px] md:text-[13px] ${skin.line}`}
                      >
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="relative order-1 p-3 md:order-2 md:p-5">
                <div className="js-ss-img relative size-full overflow-hidden rounded-[18px] md:rounded-[22px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.image} alt="" className="js-ss-pic absolute inset-0 size-full object-cover" loading="lazy" />
                  <Link
                    href="/contact"
                    className="group absolute bottom-4 right-4 grid size-14 place-items-center rounded-full bg-white text-[20px] text-black transition-transform duration-500 hover:scale-110 md:bottom-6 md:right-6 md:size-16"
                    aria-label={`Talk to us about ${s.title}`}
                  >
                    <span className="transition-transform duration-500 group-hover:rotate-45">↗</span>
                  </Link>
                </div>
              </div>
              <div className="js-ss-dim pointer-events-none absolute inset-0 bg-black opacity-0" />
            </article>
          </div>
        );
      })}
    </section>
  );
}
