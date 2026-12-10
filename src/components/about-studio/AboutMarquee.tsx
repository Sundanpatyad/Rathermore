"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/components/heroes/gsap";

const ROWS = [
  ["Brand strategy", "Visual identity", "Web design", "Development"],
  ["Digital marketing", "SEO & growth", "Content", "Paid media"],
];

/**
 * Two straight bands of services sliding in opposite directions. Scrolling speeds them up, then
 * they ease back to cruising.
 */
export function AboutMarquee() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const loops = gsap.utils.toArray<HTMLElement>(".js-mq-track", root.current).map((el, i) =>
        gsap.fromTo(el, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: 34, ease: "none", repeat: -1 }),
      );
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = self.getVelocity();
          const boost = gsap.utils.clamp(1, 6, 1 + Math.abs(v) / 500);
          loops.forEach((l) => {
            gsap.to(l, { timeScale: boost * (self.direction || 1), duration: 0.3, overwrite: true });
            gsap.to(l, { timeScale: self.direction || 1, duration: 1.4, delay: 0.3 });
          });
        },
      });
      return () => st.kill();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="What we do" className="relative overflow-hidden pt-10 md:pt-20">
      <div>
        {ROWS.map((row, r) => (
          <div
            key={r}
            className={`flex w-max ${r ? "bg-[var(--brand)] text-white" : "bg-[#0a0a0a] text-white"} py-3 md:py-5`}
          >
            <div className="js-mq-track flex shrink-0">
              {[0, 1].map((k) => (
                <div key={k} className="js-mq-row flex shrink-0 items-center" aria-hidden={k === 1}>
                  {[...row, ...row].map((w, i) => (
                    <span
                      key={i}
                      className="flex items-center whitespace-nowrap font-sans text-[clamp(30px,5vw,86px)] font-normal leading-[1.15] tracking-[-0.02em]"
                    >
                      <span className="px-[0.35em]">{w}</span>
                      <span className={`text-[0.6em] ${r ? "text-[#0a0a0a]" : "text-[var(--brand)]"}`}>✦</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
