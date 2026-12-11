"use client";

import { useRef } from "react";
import { workCaseStudies } from "@/data/pages";
import { afterSplash, gsap, prefersReducedMotion, ScrollTrigger, splitMasked, useGSAP } from "@/components/heroes/gsap";

const POSTERS = workCaseStudies.map((p) => p.image);
const ROWS = [POSTERS, [...POSTERS.slice(2), ...POSTERS.slice(0, 2)], [...POSTERS.slice(4), ...POSTERS.slice(0, 4)]];

/**
 * Work hero: a tilted wall of the projects streams across the top of the screen, three rows going
 * opposite ways (a flick of the scroll whips them faster), above a big "Selected (work)" with the
 * project count. Scrolling away, the wall leans back and the headline lifts off.
 */
export function WkHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      if (prefersReducedMotion()) return;

      const loops = gsap.utils.toArray<HTMLElement>(".js-wh-row", el).map((row, i) =>
        gsap.fromTo(row, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 46 + i * 8, ease: "none", repeat: -1 }),
      );
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          const boost = gsap.utils.clamp(1, 8, 1 + Math.abs(self.getVelocity()) / 300);
          loops.forEach((l) => {
            gsap.to(l, { timeScale: boost, duration: 0.25, overwrite: true });
            gsap.to(l, { timeScale: 1, duration: 1.6, delay: 0.25 });
          });
        },
      });

      const split = splitMasked(".js-wh-line", { type: "chars", mask: "chars" });
      gsap.set(split.chars, { yPercent: 115 });
      gsap.set(".js-wh-fade", { opacity: 0, y: 20 });
      gsap.set(".js-wh-wall", { opacity: 0, scale: 1.15 });
      gsap.set(".js-wh-word", { width: 0 });
      gsap.set(".js-wh-paren", { opacity: 0 });

      const cancel = afterSplash(() => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .to(".js-wh-wall", { opacity: 1, scale: 1, duration: 2.2, ease: "power3.out" }, 0)
          .to(split.chars, { yPercent: 0, duration: 1.3, stagger: 0.03 }, 0.2)
          .to(".js-wh-paren", { opacity: 1, duration: 0.6 }, 0.6)
          .to(".js-wh-word", { width: (_i, t: HTMLElement) => t.scrollWidth, duration: 1.3, ease: "expo.inOut", clearProps: "width" }, 0.7)
          .from(".js-wh-paren-l", { rotate: -25, duration: 1.3, ease: "expo.inOut" }, 0.7)
          .from(".js-wh-paren-r", { rotate: 25, duration: 1.3, ease: "expo.inOut" }, 0.7)
          .to(".js-wh-fade", { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 1.1);
      });

      gsap
        .timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } })
        .to(".js-wh-tilt", { rotateX: 38, scale: 1.25, yPercent: -12, ease: "none" }, 0)
        .to(".js-wh-copy", { yPercent: -30, opacity: 0, ease: "none" }, 0);

      return () => {
        st.kill();
        cancel();
        split.revert();
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative -mt-16 h-[100svh] min-h-[600px] overflow-hidden text-[var(--rm-text)] sm:-mt-[68px] md:-mt-[72px] lg:-mt-[74px]"
    >
      {/* the wall of work, kept to the top of the screen so it never sits behind the headline */}
      <div
        className="js-wh-wall pointer-events-none absolute inset-x-0 top-0 h-[58%] [mask-image:linear-gradient(180deg,transparent_0%,#000_22%,#000_72%,transparent_100%)] [perspective:1400px] md:h-[60%]"
        aria-hidden
      >
        <div className="js-wh-tilt absolute inset-x-[-10%] top-[16%] flex flex-col gap-3 [transform:rotateX(18deg)_rotateZ(-6deg)] md:gap-4">
          {ROWS.map((row, r) => (
            <div key={r} className="js-wh-row flex w-max gap-3 md:gap-4">
              {[...row, ...row, ...row, ...row].map((src, k) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={k}
                  src={src}
                  alt=""
                  className="aspect-[16/10] w-[42vw] shrink-0 rounded-[12px] object-cover md:w-[20vw] md:rounded-[16px]"
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="js-wh-copy relative z-10 flex h-full flex-col justify-end px-5 pb-8 sm:px-6 md:px-10 md:pb-12 lg:px-[100px]">
        <div className="flex items-end justify-between gap-6">
          <h1 className="font-sans text-[clamp(56px,11vw,196px)] font-normal leading-[0.95] tracking-[-0.03em]">
            <span className="js-wh-line block">Selected</span>
            <span className="flex items-baseline whitespace-nowrap">
              <span className="js-wh-paren js-wh-paren-l inline-block font-light opacity-60">(</span>
              <span className="js-wh-word inline-block overflow-x-clip whitespace-nowrap pl-[0.04em] pr-[0.1em] italic text-[var(--brand)]">
                work
              </span>
              <span className="js-wh-paren js-wh-paren-r inline-block font-light opacity-60">)</span>
            </span>
          </h1>
          <span className="js-wh-fade mb-[2%] font-mono text-[clamp(14px,1.4vw,22px)] text-[var(--rm-text-soft)]">
            ({String(workCaseStudies.length).padStart(2, "0")})
          </span>
        </div>
      </div>
    </section>
  );
}
