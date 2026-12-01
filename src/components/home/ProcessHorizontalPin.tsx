"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { process } from "@/data/home";

const HEADER = 64; // SiteHeader mobile height

/**
 * Framer-style process: vertical scroll pins the panel and drives horizontal cards.
 * Uses fixed pinning (not CSS sticky) so it works with overflow-x / Lenis.
 */
export function ProcessHorizontalPin() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let running = true;

    const sync = () => {
      const section = sectionRef.current;
      const pin = pinRef.current;
      const track = trackRef.current;
      if (!section || !pin || !track) return;

      const rect = section.getBoundingClientRect();
      const viewH = window.innerHeight - HEADER;
      const travel = Math.max(section.offsetHeight - window.innerHeight, 1);

      if (rect.top > HEADER) {
        pin.style.position = "absolute";
        pin.style.top = "0";
        pin.style.bottom = "auto";
      } else if (rect.bottom < window.innerHeight) {
        pin.style.position = "absolute";
        pin.style.top = `${section.offsetHeight - viewH}px`;
        pin.style.bottom = "auto";
      } else {
        pin.style.position = "fixed";
        pin.style.top = `${HEADER}px`;
        pin.style.bottom = "auto";
      }

      pin.style.left = "0";
      pin.style.right = "0";
      pin.style.height = `${viewH}px`;

      // Only scrub once the section is actually pinned
      const progress =
        rect.top >= HEADER
          ? 0
          : Math.min(1, Math.max(0, (HEADER - rect.top) / travel));
      const maxX = Math.max(track.scrollWidth - window.innerWidth, 0);
      track.style.transform = `translate3d(${-progress * maxX}px, 0, 0)`;
    };

    const loop = () => {
      if (!running) return;
      sync();
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);

    return () => {
      running = false;
      window.cancelAnimationFrame(raf);
    };
  }, []);

  const runwayVh = 100 + process.steps.length * 85;

  return (
    <section
      ref={sectionRef}
      className="relative bg-black text-white"
      style={{ height: `${runwayVh}vh` }}
    >
      <div
        ref={pinRef}
        className="z-10 flex flex-col justify-center overflow-hidden bg-black py-6"
        style={{ position: "absolute", top: 0, left: 0, right: 0 }}
      >
        <div className="px-5 text-center">
          <h2 className="text-[34px] font-bold leading-[1.05] tracking-[-0.02em]">
            {process.title}
          </h2>
          <p className="mx-auto mt-3 max-w-[320px] text-[14px] font-medium leading-5 text-white/70">
            {process.body}
          </p>
        </div>

        <div className="mt-8 overflow-hidden">
          <div ref={trackRef} className="flex w-max gap-4 will-change-transform" style={{ paddingLeft: 20, paddingRight: 20 }}>
            {process.steps.map((step) => (
              <article
                key={step.n}
                className="relative h-[min(52vh,400px)] w-[min(78vw,300px)] shrink-0 overflow-hidden rounded-[24px] border border-white/15"
              >
                <Image src={step.image} alt="" fill className="object-cover" sizes="300px" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />
                <div className="absolute inset-0 flex flex-col justify-between p-5 text-center">
                  <p className="font-[family-name:var(--font-urbanist)] text-[56px] font-bold leading-none tracking-[-0.04em]">
                    {step.n}
                  </p>
                  <div>
                    <h3 className="text-[22px] font-semibold leading-7">{step.title}</h3>
                    <p className="mx-auto mt-2 max-w-[240px] text-[14px] font-medium leading-5 text-white/90">
                      {step.text}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
