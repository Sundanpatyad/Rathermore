"use client";

import { useRef } from "react";
import { values } from "@/data/about";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/components/heroes/gsap";
import { LoopVideo } from "./LoopVideo";

const FILMS: Record<string, string> = {
  collaboration: "value-collaboration",
  innovation: "value-innovation",
  integrity: "value-integrity",
};

/**
 * Our values on a dark stage. Desktop: the section pins and the values slide past sideways, each
 * with its own motion film on a card that swings round in 3D as it crosses the screen; a bar tracks
 * how far along you are. Phone/tablet portrait: the same panels stack, each film opening out of a
 * narrow slot as it scrolls in.
 */
export function AboutValues() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const track = root.current!.querySelector<HTMLElement>(".js-av-track")!;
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
        gsap.fromTo(".js-av-bar", { scaleX: 0 }, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${dist()}`, scrub: true, invalidateOnRefresh: true },
        });
        gsap.utils.toArray<HTMLElement>(".js-av-panel", root.current).forEach((panel) => {
          const card = panel.querySelector(".js-av-card");
          gsap.fromTo(card, { rotateY: -28, rotateZ: 3, scale: 0.86 }, {
            rotateY: 22,
            rotateZ: -2,
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left right", end: "right left", scrub: true },
          });
          gsap.from(panel.querySelectorAll(".js-av-in"), {
            yPercent: 110,
            opacity: 0,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.07,
            scrollTrigger: { trigger: panel, containerAnimation: slide, start: "left 72%" },
          });
        });
      });

      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".js-av-panel", root.current).forEach((panel) => {
          gsap.fromTo(panel.querySelector(".js-av-card"), { clipPath: "inset(18% 22% 18% 22% round 28px)" }, {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            ease: "none",
            scrollTrigger: { trigger: panel, start: "top 92%", end: "top 35%", scrub: true },
          });
          gsap.from(panel.querySelectorAll(".js-av-in"), {
            yPercent: 110,
            opacity: 0,
            duration: 1.1,
            ease: "expo.out",
            stagger: 0.07,
            scrollTrigger: { trigger: panel, start: "top 60%" },
          });
        });
      });

      ScrollTrigger.refresh();
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-[#0a0a0a] text-white lg:h-[100svh]">
      <div className="js-av-track flex flex-col gap-20 px-5 py-24 sm:px-6 md:px-10 lg:h-full lg:w-max lg:flex-row lg:items-center lg:gap-[13vw] lg:py-0 lg:pl-[100px] lg:pr-[12vw]">
        <div className="shrink-0 lg:w-[34vw]">
          <p className="font-inter text-[11px] uppercase tracking-[0.2em] text-white/60 md:text-[12px]">
            (02) What we stand for
          </p>
          <h2 className="mt-6 font-sans text-[clamp(56px,8.5vw,150px)] font-normal leading-[0.95] tracking-[-0.03em]">
            Our <br />
            <span className="pr-[0.08em] italic text-[var(--brand)]">values</span>
          </h2>
          <p className="mt-6 max-w-[34ch] font-inter text-[15px] leading-[1.6] text-white/70 md:text-[17px]">
            {values.body}. Three ideas we hold ourselves to on every project.
          </p>
          <p className="mt-10 hidden items-center gap-3 font-inter text-[12px] uppercase tracking-[0.18em] text-white/50 lg:flex">
            Keep scrolling <span className="inline-block animate-[pulse_2s_ease-in-out_infinite]">→</span>
          </p>
        </div>

        {values.items.map((v, i) => (
          <article
            key={v.id}
            className="js-av-panel flex shrink-0 flex-col gap-8 md:flex-row md:items-center md:gap-10 lg:gap-[3.5vw]"
          >
            <div className="[perspective:1600px] md:w-[46%] lg:w-auto">
              <div className="js-av-card rm-grain relative aspect-[4/5] w-full overflow-hidden rounded-[24px] bg-[#151515] will-change-transform lg:h-[70svh] lg:w-auto">
                <LoopVideo
                  src={`/videos/about/${FILMS[v.id]}.mp4`}
                  poster={`/videos/about/${FILMS[v.id]}-poster.jpg`}
                  className="size-full object-cover"
                />
                <span className="absolute left-4 top-4 z-[3] rounded-full bg-white/10 px-3 py-1.5 font-inter text-[11px] uppercase tracking-[0.16em] text-white backdrop-blur-md">
                  0{i + 1} / 0{values.items.length}
                </span>
              </div>
            </div>
            <div className="md:flex-1 lg:w-[30vw] lg:flex-none">
              <div className="overflow-hidden">
                <p className="js-av-in font-mono text-[14px] text-[var(--brand)]">(0{i + 1})</p>
              </div>
              <div className="mt-3 overflow-hidden pb-[0.22em] -mb-[0.14em]">
                <h3 className="js-av-in font-sans text-[clamp(40px,4.4vw,72px)] font-normal leading-[1.05] tracking-[-0.02em]">
                  {v.title}
                </h3>
              </div>
              <div className="overflow-hidden">
                <p className="js-av-in mt-5 max-w-[42ch] font-inter text-[15px] leading-[1.65] text-white/70 md:text-[17px]">
                  {v.text}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="absolute inset-x-[100px] bottom-10 hidden h-px bg-white/15 lg:block">
        <span className="js-av-bar absolute inset-0 origin-left bg-[var(--brand)]" />
      </div>
    </section>
  );
}
