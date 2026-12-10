"use client";

import { useRef } from "react";
import { aboutHero } from "@/data/about";
import { afterSplash, gsap, prefersReducedMotion, splitMasked, useGSAP } from "@/components/heroes/gsap";
import { LoopVideo } from "./LoopVideo";

/**
 * About hero: the turning ring of work plays full-bleed behind a two-line headline. On load the
 * letters rise out of their masks and the brackets pull open to reveal "agency". Scrolling away,
 * the film shrinks into a rounded frame and the headline lifts off faster than the page.
 */
export function AboutIntro() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const word = el.querySelector<HTMLElement>(".js-ai-word")!;
      if (prefersReducedMotion()) return;

      const split = splitMasked(".js-ai-line", { type: "chars", mask: "chars" });
      gsap.set(split.chars, { yPercent: 115 });
      gsap.set(".js-ai-fade", { y: 24, opacity: 0 });
      gsap.set(".js-ai-paren", { opacity: 0 });
      gsap.set(word, { width: 0 });
      gsap.set(".js-ai-media", { scale: 1.18, opacity: 0 });

      const cancel = afterSplash(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.to(".js-ai-media", { scale: 1, opacity: 1, duration: 2.2, ease: "power3.out" }, 0)
          .to(split.chars, { yPercent: 0, duration: 1.3, stagger: 0.028 }, 0.15)
          .to(".js-ai-paren", { opacity: 1, duration: 0.6 }, 0.55)
          .to(word, { width: () => word.scrollWidth, duration: 1.4, ease: "expo.inOut", clearProps: "width" }, 0.75)
          .from(".js-ai-paren-l", { rotate: -25, duration: 1.4, ease: "expo.inOut" }, 0.75)
          .from(".js-ai-paren-r", { rotate: 25, duration: 1.4, ease: "expo.inOut" }, 0.75)
          .to(".js-ai-fade", { y: 0, opacity: 1, duration: 1.1, stagger: 0.08 }, 1.2);
      });

      // scroll away: the film becomes a frame, the words lift off
      const out = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
      out
        .fromTo(
          ".js-ai-clip",
          { clipPath: "inset(0% 0% 0% 0% round 0px)" },
          { clipPath: "inset(10% 5% 6% 5% round 36px)", ease: "none" },
          0,
        )
        .to(".js-ai-copy", { yPercent: -40, opacity: 0, ease: "none" }, 0)
        .to(".js-ai-video", { scale: 1.12, ease: "none" }, 0);

      return () => {
        cancel();
        split.revert();
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative -mt-16 h-[100svh] min-h-[560px] overflow-hidden bg-[var(--rm-page)] text-white sm:-mt-[68px] md:-mt-[72px] lg:-mt-[74px]"
    >
      <div className="js-ai-clip absolute inset-0 overflow-hidden bg-[#0a0a0a]">
        <div className="js-ai-media rm-grain absolute inset-0">
          <LoopVideo
            eager
            src="/videos/about/about-ring.mp4"
            poster="/videos/about/about-ring-poster.jpg"
            className="js-ai-video size-full object-cover object-[50%_40%]"
          />
          <div className="absolute inset-0 z-[1] bg-[linear-gradient(180deg,rgba(10,10,10,.55)_0%,rgba(10,10,10,0)_30%,rgba(10,10,10,0)_45%,rgba(10,10,10,.85)_100%)]" />
        </div>
      </div>

      <div className="js-ai-copy relative z-10 flex h-full flex-col justify-end px-5 pb-8 sm:px-6 md:px-10 md:pb-12 lg:px-[100px]">
        <p className="js-ai-fade mb-4 font-inter text-[11px] uppercase tracking-[0.2em] text-white/70 md:mb-6 md:text-[12px]">
          (About Rathermore) — UK studio, since 2019
        </p>
        <h1 className="font-sans text-[clamp(44px,8.6vw,156px)] font-normal leading-[1] tracking-[-0.025em]">
          <span className="js-ai-line block">Not just</span>
          <span className="block whitespace-nowrap">
            <span className="js-ai-line">another </span>
            <span className="inline-flex items-baseline">
              <span className="js-ai-paren js-ai-paren-l inline-block font-light text-white/80">(</span>
              <span className="js-ai-word inline-block overflow-x-clip whitespace-nowrap pl-[0.04em] pr-[0.1em] italic text-[var(--brand)]">
                agency
              </span>
              <span className="js-ai-paren js-ai-paren-r inline-block font-light text-white/80">)</span>
            </span>
          </span>
        </h1>
        <div className="mt-6 flex items-end justify-between gap-6 md:mt-10">
          <p className="js-ai-fade max-w-[46ch] font-inter text-[14px] leading-[1.55] text-white/80 md:text-[17px]">
            {aboutHero.sub}
          </p>
          <ScrollBadge />
        </div>
      </div>
    </section>
  );
}

/** A slowly spinning ring of text round an arrow, inviting the scroll. */
function ScrollBadge() {
  return (
    <div className="js-ai-fade relative hidden size-[112px] shrink-0 sm:block md:size-[132px]" aria-hidden>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full animate-[rathermore-spin_14s_linear_infinite]">
        <defs>
          <path id="ai-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text className="fill-white/80 font-inter text-[9.6px] uppercase tracking-[0.32em]">
          <textPath href="#ai-circle">Scroll to explore • Rather more •</textPath>
        </text>
      </svg>
      <span className="absolute inset-0 m-auto grid size-11 place-items-center rounded-full bg-[var(--brand)] text-[18px] text-white">
        ↓
      </span>
    </div>
  );
}
