"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { people } from "@/data/about";
import { gsap, hasFinePointer, prefersReducedMotion, useGSAP } from "@/components/heroes/gsap";

/**
 * The people: the cards wait as one tilted stack in the middle and are dealt out into a row as the
 * section scrolls in. With a mouse, each card leans toward the pointer and its name scrambles in.
 */
export function AboutPeople() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const cards = gsap.utils.toArray<HTMLElement>(".js-ap-card", root.current);
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        const row = root.current!.querySelector<HTMLElement>(".js-ap-row")!;
        // deal from a stack at the row's centre
        const tl = gsap.timeline({
          scrollTrigger: { trigger: row, start: "top 85%", end: "top 30%", scrub: 0.8 },
        });
        cards.forEach((card, i) => {
          const toCentre = () => row.offsetWidth / 2 - (card.offsetLeft + card.offsetWidth / 2);
          tl.fromTo(
            card,
            { x: toCentre, rotate: (i - (cards.length - 1) / 2) * 7, y: 60 },
            { x: 0, rotate: 0, y: 0, ease: "power3.out", duration: 1 },
            0,
          );
        });
      });
      mm.add("(max-width: 767px)", () => {
        cards.forEach((card) =>
          gsap.from(card, {
            y: 80,
            rotate: 4,
            opacity: 0,
            duration: 1.2,
            ease: "expo.out",
            scrollTrigger: { trigger: card, start: "top 88%" },
          }),
        );
      });

      gsap.from(".js-ap-head", {
        yPercent: 105,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: root.current, start: "top 78%" },
      });

      const offs: (() => void)[] = [];
      if (hasFinePointer()) {
        cards.forEach((card) => {
          const inner = card.querySelector<HTMLElement>(".js-ap-tilt")!;
          const name = card.querySelector<HTMLElement>(".js-ap-name");
          const rx = gsap.quickTo(inner, "rotateX", { duration: 0.6, ease: "power3.out" });
          const ry = gsap.quickTo(inner, "rotateY", { duration: 0.6, ease: "power3.out" });
          const move = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 16);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 16);
          };
          const enter = () => {
            if (name) gsap.to(name, { duration: 0.8, scrambleText: { text: name.dataset.text!, chars: "lowerCase", speed: 0.6 } });
          };
          const leave = () => {
            rx(0);
            ry(0);
          };
          card.addEventListener("pointermove", move);
          card.addEventListener("pointerenter", enter);
          card.addEventListener("pointerleave", leave);
          offs.push(() => {
            card.removeEventListener("pointermove", move);
            card.removeEventListener("pointerenter", enter);
            card.removeEventListener("pointerleave", leave);
          });
        });
      }
      return () => {
        mm.revert();
        offs.forEach((off) => off());
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} className="px-5 py-24 sm:px-6 md:px-10 md:py-40 lg:px-[100px]">
      <div className="mb-12 flex flex-col justify-between gap-6 md:mb-20 md:flex-row md:items-end">
        <div>
          <p className="font-inter text-[11px] uppercase tracking-[0.2em] text-[var(--rm-text-soft)] md:text-[12px]">
            (03) The people
          </p>
          <h2 className="mt-5 font-sans text-[clamp(36px,5vw,86px)] font-normal leading-[1.05] tracking-[-0.025em] text-[var(--rm-text)]">
            <span className="block overflow-hidden pb-[0.2em] -mb-[0.15em]">
              <span className="js-ap-head block">The people</span>
            </span>
            <span className="block overflow-hidden pb-[0.2em] -mb-[0.15em]">
              <span className="js-ap-head block">
                behind the <span className="pr-[0.08em] italic text-[var(--brand)]">work</span>
              </span>
            </span>
          </h2>
        </div>
        <p className="max-w-[34ch] font-inter text-[15px] leading-[1.6] text-[var(--rm-text-soft)] md:text-[16px]">
          {people.body}
        </p>
      </div>

      <div className="js-ap-row grid gap-5 sm:grid-cols-2 md:grid-cols-4 md:gap-6">
        {people.members.map((m, i) => (
          <article key={m.name} className="js-ap-card [perspective:900px]" style={{ zIndex: 10 - i }}>
            <div className="js-ap-tilt will-change-transform [transform-style:preserve-3d]">
              <div className="relative aspect-[3/4] overflow-hidden rounded-[22px] bg-[var(--rm-sand)]">
                <Image
                  src={m.image}
                  alt={`${m.name}, ${m.role}`}
                  fill
                  sizes="(max-width: 639px) 100vw, (max-width: 767px) 50vw, 25vw"
                  className="object-cover object-top transition-transform duration-700 hover:scale-[1.05]"
                />
                <span className="absolute left-3 top-3 rounded-full bg-black/35 px-3 py-1 font-mono text-[11px] text-white backdrop-blur-md">
                  0{i + 1}
                </span>
              </div>
              <h3
                className="js-ap-name mt-4 font-sans text-[22px] font-normal capitalize tracking-[-0.01em] text-[var(--rm-text)] md:text-[26px]"
                data-text={m.name}
              >
                {m.name}
              </h3>
              <p className="font-inter text-[14px] text-[var(--rm-text-soft)]">{m.role}</p>
            </div>
          </article>
        ))}

        <article className="js-ap-card [perspective:900px]" style={{ zIndex: 1 }}>
          <Link
            href="/contact"
            className="js-ap-tilt group flex aspect-[3/4] flex-col justify-between rounded-[22px] bg-[var(--brand)] p-6 text-white will-change-transform [transform-style:preserve-3d] md:p-7"
          >
            <span className="font-inter text-[11px] uppercase tracking-[0.2em] text-white/80">{people.join.eyebrow}</span>
            <span>
              <span className="block font-sans text-[clamp(24px,2.2vw,34px)] font-normal leading-[1.1] tracking-[-0.02em]">
                {people.join.title}
              </span>
              <span className="mt-6 inline-flex items-center gap-3 font-inter text-[13px] font-semibold uppercase tracking-[0.1em]">
                {people.join.cta}
                <span className="grid size-10 place-items-center rounded-full bg-white text-black transition-transform duration-500 group-hover:rotate-45">
                  ↗
                </span>
              </span>
            </span>
          </Link>
        </article>
      </div>
    </section>
  );
}
