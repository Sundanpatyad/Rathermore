"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { services } from "@/data/home";

const HEADER = 64;

/**
 * Framer-style offer pin: dotted panel stays fixed full-screen; only cards rise.
 * JS-fixed pin (not CSS sticky) for overflow-x / Lenis compatibility.
 */
export function ServicesOfferPin() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let running = true;

    const sync = () => {
      const section = sectionRef.current;
      const pin = pinRef.current;
      if (!section || !pin) return;

      const rect = section.getBoundingClientRect();
      const viewH = window.innerHeight - HEADER;

      if (rect.top > HEADER) {
        pin.style.position = "absolute";
        pin.style.top = "0";
      } else if (rect.bottom < window.innerHeight) {
        pin.style.position = "absolute";
        pin.style.top = `${Math.max(section.offsetHeight - viewH, 0)}px`;
      } else {
        pin.style.position = "fixed";
        pin.style.top = `${HEADER}px`;
      }

      pin.style.left = "0";
      pin.style.right = "0";
      pin.style.height = `${viewH}px`;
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

  const runwayVh = 100 + services.items.length * 70;

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative bg-black text-white"
      style={{ height: `${runwayVh}vh` }}
    >
      <div
        ref={pinRef}
        className="z-[1] overflow-hidden bg-black"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: `calc(100dvh - ${HEADER}px)`,
          backgroundImage: `url(${services.dots})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="flex h-full flex-col items-center justify-center px-5 text-center">
          <p className="text-[13px] font-medium tracking-wide text-white/60">{services.mobileEyebrow}</p>
          <h2 className="mt-2 text-[34px] font-bold leading-[1.05] tracking-[-0.02em]">
            {services.mobileTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-[300px] text-[14px] font-medium leading-5 text-white/55">
            {services.body}
          </p>
        </div>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 px-5 pb-16 pt-[min(42vh,320px)]">
        {services.items.map((item) => (
          <article
            key={item.title}
            className="flex w-full max-w-[420px] flex-col overflow-hidden rounded-[20px] border border-white/85 bg-black"
          >
            <div className="relative h-[200px] w-full shrink-0">
              <Image src={item.image} alt="" fill className="object-cover" sizes="420px" />
            </div>
            <div className="flex flex-col gap-3 px-5 py-5">
              <div>
                <h3 className="text-[22px] font-semibold leading-7 tracking-[-0.02em]">{item.title}</h3>
                <p className="mt-1 text-[13px] font-medium italic text-white/55">{item.eyebrow}</p>
              </div>
              <p className="text-[14px] font-medium leading-5 text-white/90">{item.body}</p>
              <ul className="flex flex-col gap-2 pt-1">
                {item.tags.map((tag) => (
                  <li key={tag}>
                    <span className="inline-flex min-h-9 items-center rounded-full border border-white/70 px-3.5 text-[12px] font-medium">
                      {tag}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
