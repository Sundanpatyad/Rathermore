"use client";

import Link from "next/link";
import { useRef } from "react";
import { workCaseStudies } from "@/data/pages";
import type { ProjectSlug } from "@/data/home";
import { ProjectVideo } from "@/components/shared/ProjectVideo";
import { gsap, prefersReducedMotion, splitMasked, useGSAP } from "@/components/heroes/gsap";

/**
 * The projects as a reel. Tablet and up: the section pins and the films slide past sideways; each
 * one grows and straightens as it nears the middle, leans with the speed of the scroll, and its
 * title rises in. Phone: the films stack and open out of a narrow window as they arrive.
 */
export function WkReel() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const el = root.current!;
      const mm = gsap.matchMedia();
      const splits = gsap.utils
        .toArray<HTMLElement>(".js-wr-title", el)
        .map((t) => splitMasked(t, { type: "chars", mask: "chars" }));

      mm.add("(min-width: 768px)", () => {
        const track = el.querySelector<HTMLElement>(".js-wr-track")!;
        const dist = () => track.scrollWidth - window.innerWidth;
        const skew = gsap.quickTo(".js-wr-lean", "skewX", { duration: 0.6, ease: "power3.out" });
        const settle = gsap.delayedCall(0.12, () => skew(0)).pause();
        const slide = gsap.to(track, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              skew(gsap.utils.clamp(-8, 8, -self.getVelocity() / 260));
              settle.restart(true);
            },
          },
        });
        gsap.fromTo(".js-wr-bar", { scaleX: 0 }, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: () => `+=${dist()}`, scrub: true, invalidateOnRefresh: true },
        });
        gsap.utils.toArray<HTMLElement>(".js-wr-panel", el).forEach((panel, i) => {
          gsap.fromTo(
            panel.querySelector(".js-wr-frame"),
            { scale: 0.78, rotateY: -14, clipPath: "inset(10% 6% 10% 6% round 40px)" },
            {
              scale: 1,
              rotateY: 0,
              clipPath: "inset(0% 0% 0% 0% round 24px)",
              ease: "none",
              scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left right", end: "center center", scrub: true },
            },
          );
          gsap.from(splits[i].chars, {
            yPercent: 115,
            duration: 1,
            ease: "expo.out",
            stagger: 0.025,
            scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left 70%", toggleActions: "play none none reverse" },
          });
        });
      });

      mm.add("(max-width: 767px)", () => {
        gsap.utils.toArray<HTMLElement>(".js-wr-panel", el).forEach((panel, i) => {
          gsap.fromTo(
            panel.querySelector(".js-wr-frame"),
            { clipPath: "inset(18% 18% 18% 18% round 30px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 18px)",
              ease: "none",
              scrollTrigger: { trigger: panel, start: "top 92%", end: "top 35%", scrub: true },
            },
          );
          gsap.from(splits[i].chars, {
            yPercent: 115,
            duration: 1,
            ease: "expo.out",
            stagger: 0.025,
            scrollTrigger: { trigger: panel, start: "top 70%" },
          });
        });
      });

      return () => {
        mm.revert();
        splits.forEach((s) => s.revert());
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="Projects" className="relative overflow-hidden text-[var(--rm-text)] md:h-[100svh]">
      <div className="js-wr-track flex flex-col gap-16 px-5 py-20 sm:px-6 md:h-full md:w-max md:flex-row md:items-center md:gap-[5vw] md:px-10 md:py-0 lg:px-[100px]">
        {workCaseStudies.map((p, i) => (
          <Link
            key={p.slug}
            href={`/work/${p.slug}`}
            className="js-wr-panel group block md:w-[64vw] md:shrink-0 lg:w-[56vw]"
          >
            <div className="js-wr-lean [perspective:1200px]">
              <div className="js-wr-frame relative aspect-[16/10] overflow-hidden rounded-[18px] bg-[#0a0a0a] md:rounded-[24px]">
                <div className="absolute inset-0 transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]">
                  <ProjectVideo slug={p.slug as ProjectSlug} label={`${p.title} website showcase`} />
                </div>
                <span className="absolute right-4 top-4 grid size-12 scale-75 place-items-center rounded-full bg-white text-[18px] text-black opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100 md:right-6 md:top-6 md:size-16">
                  ↗
                </span>
              </div>
            </div>
            <div className="mt-5 flex items-end justify-between gap-6 md:mt-7">
              <h2 className="js-wr-title font-sans text-[clamp(34px,4vw,72px)] font-normal leading-[1] tracking-[-0.03em] transition-colors duration-500 group-hover:text-[var(--brand)]">
                {p.title}
              </h2>
              <span className="shrink-0 pb-1 font-mono text-[12px] text-[var(--rm-text-soft)] md:text-[13px]">
                {String(i + 1).padStart(2, "0")} / {String(workCaseStudies.length).padStart(2, "0")}
              </span>
            </div>
            <p className="mt-2 font-inter text-[12px] uppercase tracking-[0.16em] text-[var(--rm-text-soft)] md:text-[13px]">
              {p.category} · {p.year}
            </p>
          </Link>
        ))}
        <div className="hidden md:block md:w-[2vw] md:shrink-0" />
      </div>
      <div className="absolute inset-x-5 bottom-8 hidden h-px bg-[var(--rm-line)] md:inset-x-10 md:block lg:inset-x-[100px]">
        <div className="js-wr-bar h-full origin-left bg-[var(--brand)]" />
      </div>
    </section>
  );
}
