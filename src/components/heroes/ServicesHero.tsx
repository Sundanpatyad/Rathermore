"use client";

import { useRef } from "react";
import Image from "next/image";
import { heroImages } from "@/data/heroImages";
import { servicesHero } from "@/data/heroes";
import {
  afterSplash,
  gsap,
  hasFinePointer,
  prefersReducedMotion,
  splitMasked,
  useGSAP,
} from "@/components/heroes/gsap";
import {
  Grain,
  HERO_OFFSET,
  HERO_WRAP,
  HeroEyebrow,
  HeroKeyframes,
  MagneticLink,
  ScrollCue,
} from "@/components/heroes/HeroKit";

/** Desktop chip positions (% of the stage) and parallax depth. */
const CHIP_LAYOUT = [
  { left: "58%", top: "16%", depth: 0.9 },
  { left: "76%", top: "30%", depth: 0.5 },
  { left: "62%", top: "50%", depth: 1.2 },
  { left: "80%", top: "62%", depth: 0.7 },
  { left: "66%", top: "76%", depth: 1 },
];

/**
 * Services — "Kinetic spotlight": a cursor spotlight reveals the studio photo through a mask,
 * a giant rotating word cycles through what we make, and service chips float in 3D depth.
 */
export function ServicesHero() {
  const root = useRef<HTMLElement>(null);
  const img = heroImages.services;
  const words = servicesHero.rotating;

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const reduce = prefersReducedMotion();
      const spot = el.querySelector<HTMLElement>("[data-spot]");
      const wordEls = gsap.utils.toArray<HTMLElement>("[data-rot-word]", el);
      const chips = gsap.utils.toArray<HTMLElement>("[data-chip]", el);
      const r0 = el.getBoundingClientRect();
      const fine = hasFinePointer();
      spot?.style.setProperty("--mx", String(r0.width * (fine ? 0.72 : 0.7)));
      spot?.style.setProperty("--my", String(r0.height * (fine ? 0.36 : 0.22)));

      if (reduce) {
        gsap.set(wordEls.slice(1), { autoAlpha: 0 });
        spot?.style.setProperty("--r", "520");
        return;
      }

      // --- split text
      const lead = splitMasked(el.querySelector("[data-lead]"), { type: "words", mask: "words" });
      const tail = splitMasked(el.querySelector("[data-tail]"), { type: "words", mask: "words" });
      const splits = wordEls.map((w) => splitMasked(w, { type: "chars", mask: "chars" }));
      splits.forEach((s, i) => {
        if (i > 0) gsap.set(s.chars, { yPercent: 140 });
      });

      // --- intro
      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      tl.from("[data-hero-eyebrow]", { autoAlpha: 0, x: -24, duration: 0.8 })
        .from(lead.words, { yPercent: 140, duration: 1, stagger: 0.06 }, "<0.1")
        .from(splits[0].chars, { yPercent: 140, rotate: 8, duration: 1.2, stagger: 0.035 }, "<0.15")
        .from(tail.words, { yPercent: 140, duration: 1, stagger: 0.05 }, "<0.35")
        .from("[data-sub]", { autoAlpha: 0, y: 20, duration: 0.9 }, "<0.2")
        .from("[data-cta] > *", { autoAlpha: 0, y: 24, duration: 0.9, stagger: 0.08 }, "<0.1")
        .from(chips, { scale: 0, autoAlpha: 0, duration: 1, ease: "back.out(1.8)", stagger: { each: 0.08, from: "random" } }, "<")
        .fromTo(spot, { "--r": 0 }, { "--r": 300, duration: 1.6, ease: "power3.out" }, 0.3)
        .from("[data-hero-cue]", { autoAlpha: 0, duration: 0.6 }, "<0.6");

      // --- rotating word loop
      const loop = gsap.timeline({ repeat: -1, paused: true });
      splits.forEach((s, i) => {
        const next = splits[(i + 1) % splits.length];
        loop
          .to(s.chars, { yPercent: -140, duration: 0.6, ease: "power3.in", stagger: 0.025 }, "+=1.6")
          .fromTo(next.chars, { yPercent: 140 }, { yPercent: 0, duration: 0.8, ease: "expo.out", stagger: 0.03 }, "<0.25");
      });
      tl.call(() => {
        loop.play();
      });

      // --- floating chips (idle)
      chips.forEach((c, i) => {
        gsap.to(c.firstElementChild, {
          y: i % 2 ? 10 : -10,
          rotate: i % 2 ? 2 : -2,
          duration: 2.4 + i * 0.3,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      });

      // --- cursor: spotlight + chip parallax (fine pointers only)
      let cleanupPointer = () => {};
      if (fine && spot) {
        const mx = gsap.quickTo(spot, "--mx", { duration: 0.7, ease: "power3" });
        const my = gsap.quickTo(spot, "--my", { duration: 0.7, ease: "power3" });
        const chipTo = chips.map((c, i) => ({
          x: gsap.quickTo(c, "x", { duration: 1, ease: "power3" }),
          y: gsap.quickTo(c, "y", { duration: 1, ease: "power3" }),
          d: CHIP_LAYOUT[i]?.depth ?? 1,
        }));
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          const x = e.clientX - r.left;
          const y = e.clientY - r.top;
          mx(x);
          my(y);
          const nx = x / r.width - 0.5;
          const ny = y / r.height - 0.5;
          chipTo.forEach((c) => {
            c.x(nx * -60 * c.d);
            c.y(ny * -40 * c.d);
          });
        };
        el.addEventListener("pointermove", move);
        cleanupPointer = () => el.removeEventListener("pointermove", move);
      }

      const cancel = afterSplash(() => tl.play());
      return () => {
        cancel();
        cleanupPointer();
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-page-hero="services"
      aria-labelledby="services-hero-title"
      className={`relative isolate flex min-h-[max(640px,92svh)] w-full flex-col overflow-hidden bg-ink text-white lg:min-h-[max(720px,100svh)] ${HERO_OFFSET}`}
    >
      <HeroKeyframes />
      {/* Base: dim, desaturated photo */}
      <div data-header-ignore className="absolute inset-0 -z-20">
        <Image
          src={img.src}
          alt=""
          fill
          priority
          sizes="100vw"
          placeholder="blur"
          blurDataURL={img.blurDataURL}
          className="object-cover opacity-[0.22] grayscale"
          style={{ objectPosition: img.position }}
        />
      </div>
      {/* Spotlight: full-colour photo revealed around the cursor */}
      <div
        data-spot
        data-header-ignore
        aria-hidden
        className="absolute inset-0 -z-10 [--mx:1000] [--my:320] [--r:300]"
        style={{
          WebkitMaskImage:
            "radial-gradient(circle calc(var(--r) * 1px) at calc(var(--mx) * 1px) calc(var(--my) * 1px), #000 0%, rgba(0,0,0,0.85) 35%, transparent 100%)",
          maskImage:
            "radial-gradient(circle calc(var(--r) * 1px) at calc(var(--mx) * 1px) calc(var(--my) * 1px), #000 0%, rgba(0,0,0,0.85) 35%, transparent 100%)",
        }}
      >
        <Image
          src={img.src}
          alt={img.alt}
          fill
          sizes="100vw"
          className="object-cover"
          style={{ objectPosition: img.position }}
        />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/70 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
      <div aria-hidden className="absolute -bottom-40 -left-40 -z-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(252,93,1,0.35),transparent)] blur-3xl" />
      <Grain />

      {/* Floating service chips (desktop stage) */}
      <ul aria-label="Our services" className="pointer-events-none absolute inset-0 z-[4] hidden lg:block">
        {servicesHero.chips.map((chip, i) => (
          <li
            key={chip}
            data-chip
            className="absolute will-change-transform"
            style={{ left: CHIP_LAYOUT[i].left, top: CHIP_LAYOUT[i].top }}
          >
            <span className="pointer-events-auto inline-flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.06] px-5 py-3 text-[15px] font-semibold text-white/90 shadow-[0_20px_50px_rgba(0,0,0,0.35)] backdrop-blur-md transition-[background-color,color,transform] duration-300 hover:scale-110 hover:bg-[#fc5d01] hover:text-white">
              <span className="text-[11px] tabular-nums text-brand">0{i + 1}</span>
              {chip}
            </span>
          </li>
        ))}
      </ul>

      <div className={`${HERO_WRAP} z-[5] flex flex-1 flex-col justify-end pb-10 pt-32 md:pb-14 md:pt-40 lg:justify-center lg:pb-16`}>
        <HeroEyebrow index="01">{servicesHero.eyebrow}</HeroEyebrow>
        <h1 id="services-hero-title" className="mt-6 font-[family-name:var(--font-urbanist)] font-bold tracking-[-0.04em]">
          <span data-lead className="block text-[clamp(26px,6.4vw,64px)] leading-[1.05] text-white/85">
            {servicesHero.lead}
          </span>
          <span className="relative mt-1 grid leading-[0.92]" aria-live="off">
            {words.map((w, i) => (
              <span
                key={w}
                data-rot-word
                aria-hidden={i > 0}
                className="col-start-1 row-start-1 block whitespace-nowrap pb-[0.08em] text-[clamp(60px,17.5vw,236px)] text-brand"
              >
                {w}
              </span>
            ))}
          </span>
          <span data-tail className="mt-1 block text-[clamp(26px,6.4vw,64px)] leading-[1.05]">
            {servicesHero.tail}
          </span>
        </h1>
        <p data-sub className="mt-6 max-w-[46ch] text-[16px] font-medium leading-[1.6] text-white/70 md:text-[18px]">
          {servicesHero.sub}
        </p>
        <div data-cta className="mt-8 flex flex-wrap items-center gap-3">
          <MagneticLink href={servicesHero.primaryCta.href}>{servicesHero.primaryCta.label}</MagneticLink>
          <MagneticLink href={servicesHero.secondaryCta.href} variant="ghost">
            {servicesHero.secondaryCta.label}
          </MagneticLink>
        </div>
        {/* Chips in flow on phone/tablet */}
        <ul aria-label="Our services" className="mt-8 flex flex-wrap gap-2 lg:hidden">
          {servicesHero.chips.map((chip, i) => (
            <li key={chip} data-chip>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[13px] font-semibold text-white/85 backdrop-blur-md">
                <span className="text-[10px] tabular-nums text-brand">0{i + 1}</span>
                {chip}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <ScrollCue className={`${HERO_WRAP} z-[5] hidden pb-8 md:flex`} />
    </section>
  );
}
