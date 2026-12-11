"use client";

import { useRef } from "react";
import { homeProcess } from "@/data/home";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/heroes/gsap";

const LINES = ["Questions before answers.", "Direction, not decoration.", "Ideas, made real.", "Measure. Learn. Sharpen."];

/**
 * How we work, in four steps. Desktop: the section pins and the steps slide past sideways; each
 * picture straightens and settles as it reaches the middle, the giant step word drifts slower than
 * its panel, and a bar fills as you go. Phone and tablet: the steps stack and rise in.
 */
export function SvProcess() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const track = root.current!.querySelector<HTMLElement>(".js-sp-track")!;
        const dist = () => track.scrollWidth - window.innerWidth;
        const slide = gsap.to(track, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });
        gsap.fromTo(".js-sp-bar", { scaleX: 0 }, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${dist()}`, scrub: true, invalidateOnRefresh: true },
        });
        gsap.utils.toArray<HTMLElement>(".js-sp-panel", root.current).forEach((panel) => {
          gsap.fromTo(
            panel.querySelector(".js-sp-pic"),
            { rotate: -9, scale: 0.78, clipPath: "inset(14% 14% 14% 14% round 200px)" },
            {
              rotate: 0,
              scale: 1,
              clipPath: "inset(0% 0% 0% 0% round 24px)",
              ease: "none",
              scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left right", end: "center center", scrub: true },
            },
          );
          gsap.fromTo(
            panel.querySelector(".js-sp-word"),
            { xPercent: 30 },
            {
              xPercent: -30,
              ease: "none",
              scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left right", end: "right left", scrub: true },
            },
          );
        });
      });

      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".js-sp-panel", root.current).forEach((panel) => {
          gsap.from(panel.querySelectorAll(".js-sp-in"), {
            y: 40,
            opacity: 0,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.08,
            scrollTrigger: { trigger: panel, start: "top 80%" },
          });
          gsap.fromTo(
            panel.querySelector(".js-sp-pic"),
            { clipPath: "inset(20% 20% 20% 20% round 200px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 20px)",
              ease: "none",
              scrollTrigger: { trigger: panel, start: "top 90%", end: "top 30%", scrub: true },
            },
          );
        });
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden text-[var(--rm-text)] lg:h-[100svh]">
      <div className="js-sp-track flex flex-col gap-20 px-5 py-24 sm:px-6 md:px-10 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-[8vw] lg:px-[100px] lg:py-0">
        <div className="lg:w-[34vw] lg:shrink-0">
          <p className="font-inter text-[11px] uppercase tracking-[0.2em] text-[var(--rm-text-soft)] md:text-[12px]">(02) Process</p>
          <h2 className="mt-5 font-sans text-[clamp(52px,7.5vw,136px)] font-normal leading-[1] tracking-[-0.03em]">
            How we
            <br />
            <span className="font-light opacity-60">(</span>
            <span className="pr-[0.08em] italic text-[var(--brand)]">work</span>
            <span className="font-light opacity-60">)</span>
          </h2>
        </div>

        {homeProcess.steps.map((step, i) => (
          <article
            key={step.n}
            className="js-sp-panel relative grid gap-6 lg:h-[72svh] lg:w-[52vw] lg:shrink-0 lg:grid-cols-[1fr_0.9fr] lg:items-end lg:gap-10"
          >
            <span
              className="js-sp-word pointer-events-none absolute -top-[0.35em] left-0 hidden select-none font-sans text-[16vw] font-normal leading-none tracking-[-0.05em] text-transparent opacity-30 [-webkit-text-stroke:1px_var(--rm-text)] lg:block"
              aria-hidden
            >
              {step.title}
            </span>
            <div className="js-sp-pic js-sp-in relative aspect-[4/5] overflow-hidden rounded-[20px] lg:aspect-auto lg:h-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={step.image} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
            </div>
            <div className="relative pb-2">
              <span className="js-sp-in font-mono text-[13px] text-[var(--brand)]">{step.n} / 04</span>
              <h3 className="js-sp-in mt-3 font-sans text-[clamp(40px,4.4vw,80px)] font-normal leading-[1] tracking-[-0.03em]">
                {step.title}
              </h3>
              <p className="js-sp-in mt-4 font-inter text-[16px] leading-[1.5] text-[var(--rm-text-soft)] md:text-[18px]">{LINES[i]}</p>
            </div>
          </article>
        ))}
        <div className="hidden lg:block lg:w-[6vw] lg:shrink-0" />
      </div>
      <div className="absolute inset-x-5 bottom-8 hidden h-px bg-[var(--rm-line)] md:inset-x-10 lg:inset-x-[100px] lg:block">
        <div className="js-sp-bar h-full origin-left bg-[var(--brand)]" />
      </div>
    </section>
  );
}
