"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { services } from "@/data/home";

/**
 * Mobile What We Offer: black dotted heading ("Services / What we offer") enters first
 * cleanly pinned in place, then service cards scroll smoothly upward over the backdrop
 * and exit directly into the next section (matching desktop OfferPinSection behavior).
 */
export function ServicesOfferPin() {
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
      if (!section || !pin) return;

      const headerEl = document.querySelector("header");
      const headerH = headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 64;
      const rect = section.getBoundingClientRect();
      const viewH = Math.max(window.innerHeight - headerH, 420);

      if (track && track.style.paddingTop !== `${viewH}px`) {
        track.style.paddingTop = `${viewH}px`;
      }

      if (rect.top > headerH) {
        pin.style.position = "absolute";
        pin.style.top = "0";
      } else if (rect.bottom < window.innerHeight) {
        pin.style.position = "absolute";
        pin.style.top = `${Math.max(section.offsetHeight - viewH, 0)}px`;
      } else {
        pin.style.position = "fixed";
        pin.style.top = `${headerH}px`;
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

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative z-20 bg-black text-white"
    >
      {/* Pinned black dotted title canvas — visible first on entry */}
      <div
        ref={pinRef}
        className="z-[1] overflow-hidden bg-black"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "calc(100dvh - 64px)",
          backgroundImage: `url(${services.dots})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="flex h-full flex-col items-center justify-center px-5 text-center">
          <p className="text-[13px] font-medium tracking-wide text-white/60">
            {services.mobileEyebrow}
          </p>
          <h2 className="mt-2 text-[36px] font-bold leading-[1.05] tracking-[-0.02em] sm:text-[42px] md:text-[56px]">
            {services.mobileTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-[300px] text-[14px] font-medium leading-5 text-white/60 md:max-w-[440px] md:text-[16px] md:leading-6">
            {services.body}
          </p>
        </div>
      </div>

      {/* Natural-height card track starting strictly below 1 pinned viewport so heading enters cleanly first */}
      <div
        ref={trackRef}
        className="relative z-10 mx-auto flex max-w-[960px] flex-col items-center gap-8 px-5 pb-16 pt-[calc(100dvh-64px)] md:grid md:grid-cols-2 md:items-stretch md:gap-6 md:px-8 md:pb-24"
      >
        {services.items.map((item) => (
          <article
            key={item.title}
            className="flex w-full max-w-[420px] flex-col overflow-hidden rounded-[20px] border border-white/85 bg-black shadow-[0_18px_40px_rgba(0,0,0,0.55)] md:max-w-none md:last:odd:col-span-2 md:last:odd:mx-auto md:last:odd:w-[calc(50%-12px)]"
          >
            <div className="relative h-[200px] w-full shrink-0">
              <Image src={item.image} alt="" fill className="object-cover" sizes="(max-width: 767px) 420px, 460px" />
            </div>
            <div className="flex flex-col gap-3 px-5 py-5">
              <div>
                <h3 className="text-[22px] font-semibold leading-7 tracking-[-0.02em]">
                  {item.title}
                </h3>
                <p className="mt-1 text-[13px] font-medium italic text-white/55">{item.eyebrow}</p>
              </div>
              <p className="text-[14px] font-medium leading-5 text-white/90">{item.body}</p>
              <ul className="flex flex-wrap gap-2 pt-1">
                {item.tags.map((tag) => (
                  <li key={tag}>
                    <span className="inline-flex min-h-8 items-center rounded-full border border-white/65 px-3 text-[12px] font-medium">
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
