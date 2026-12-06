"use client";

import { useRef } from "react";
import Image from "next/image";
import { aboutHero as about } from "@/data/about";
import { aboutHeroStats } from "@/data/heroes";
import { heroImages } from "@/data/heroImages";
import {
  afterSplash,
  gsap,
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

/** The photo is cut into four tiles that start as one image and drift apart in 3D on scroll. */
const TILES = [
  { pos: "0% 0%", to: { xPercent: -62, yPercent: -48, rotationY: 18, rotation: -6, z: -120 } },
  { pos: "100% 0%", to: { xPercent: 64, yPercent: -40, rotationY: -16, rotation: 5, z: -60 } },
  { pos: "0% 100%", to: { xPercent: -58, yPercent: 52, rotationY: 14, rotation: 4, z: -40 } },
  { pos: "100% 100%", to: { xPercent: 60, yPercent: 46, rotationY: -20, rotation: -5, z: -140 } },
];

/**
 * About — "Split collage": the team photo assembles from four tiles, then on scroll the tiles
 * split apart in 3D while our statement reveals word by word and the page's own stats count up.
 */
export function AboutHero() {
  const root = useRef<HTMLElement>(null);
  const img = heroImages.about;
  const lines = about.headline;

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;

      const tiles = gsap.utils.toArray<HTMLElement>("[data-tile]", el);
      const head = splitMasked(gsap.utils.toArray<HTMLElement>("[data-line]", el), {
        type: "chars",
        mask: "chars",
      });
      const statement = splitMasked(el.querySelector("[data-statement]"), { type: "words" });

      // --- intro: tiles fly in and lock into one photo, headline rises
      const intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      intro
        .from(tiles, {
          xPercent: (i) => (i % 2 ? 40 : -40),
          yPercent: (i) => (i < 2 ? -40 : 40),
          rotation: (i) => (i % 2 ? 8 : -8),
          autoAlpha: 0,
          duration: 1.6,
          stagger: 0.08,
        })
        .from("[data-hero-eyebrow]", { autoAlpha: 0, y: 16, duration: 0.8 }, "<0.4")
        .from(head.chars, { yPercent: 140, duration: 1.1, stagger: 0.022 }, "<0.1")
        .from("[data-sub]", { autoAlpha: 0, y: 20, duration: 0.9 }, "<0.5")
        .from("[data-cta] > *", { autoAlpha: 0, y: 24, stagger: 0.08, duration: 0.9 }, "<0.1")
        .from("[data-hero-cue]", { autoAlpha: 0, duration: 0.6 }, "<0.4");

      // --- scroll story (sticky stage inside a tall section)
      gsap.set(statement.words, { opacity: 0.12 });
      const story = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.8 },
      });
      story
        .to("[data-intro]", { autoAlpha: 0, yPercent: -30, duration: 0.25 }, 0)
        .to("[data-shade]", { opacity: 0.86, duration: 0.3 }, 0)
        .from("[data-story]", { autoAlpha: 0, duration: 0.15 }, 0.15);
      tiles.forEach((t, i) => {
        story.to(t, { ...TILES[i].to, scale: 0.5, duration: 0.6 }, 0.02 * i);
      });
      story
        .to(statement.words, { opacity: 1, duration: 0.5, stagger: { amount: 0.5 } }, 0.25)
        .from("[data-stat]", { autoAlpha: 0, y: 30, duration: 0.15, stagger: 0.05 }, 0.8);

      // Stats count up once when they appear (only numbers already used on the About page)
      const counters = gsap.utils.toArray<HTMLElement>("[data-count]", el);
      counters.forEach((c) => {
        const end = Number(c.dataset.count);
        const obj = { v: 0 };
        gsap.to(obj, {
          v: end,
          duration: 1.4,
          ease: "power2.out",
          onUpdate: () => {
            c.textContent = String(Math.round(obj.v));
          },
          scrollTrigger: { trigger: c, start: "top 85%", once: true },
        });
      });

      const cancel = afterSplash(() => intro.play());
      return () => cancel();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-page-hero="about"
      aria-labelledby="about-hero-title"
      className={`relative isolate w-full bg-ink text-white motion-safe:h-[230svh] motion-reduce:h-auto ${HERO_OFFSET}`}
    >
      <HeroKeyframes />
      <div className="sticky top-0 h-[100svh] min-h-[600px] w-full overflow-hidden motion-reduce:relative motion-reduce:h-auto motion-reduce:min-h-[100svh]">
        {/* 3D collage */}
        <div data-header-ignore className="absolute inset-0 -z-10 [perspective:1600px]">
          <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 [transform-style:preserve-3d]">
            {TILES.map((t, i) => (
              <div
                key={t.pos}
                data-tile
                className="relative overflow-hidden will-change-transform"
                style={{ transformOrigin: i % 2 ? "0% 50%" : "100% 50%" }}
              >
                <div className="absolute h-[200%] w-[200%]" style={{ left: i % 2 ? "-100%" : 0, top: i > 1 ? "-100%" : 0 }}>
                  <Image
                    src={img.src}
                    alt={i === 0 ? img.alt : ""}
                    fill
                    priority={i === 0}
                    sizes="100vw"
                    placeholder="blur"
                    blurDataURL={img.blurDataURL}
                    className="object-cover"
                    style={{ objectPosition: img.position }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div data-shade className="absolute inset-0 bg-[#0a0a0a] opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/90 via-[#0a0a0a]/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
        </div>
        <Grain />

        {/* Intro copy */}
        <div data-intro className={`${HERO_WRAP} z-[5] flex h-full flex-col justify-end pb-12 pt-32 md:pb-16 motion-reduce:h-auto motion-reduce:min-h-[100svh]`}>
          <HeroEyebrow index="03">{about.label}</HeroEyebrow>
          <h1
            id="about-hero-title"
            className="mt-6 font-[family-name:var(--font-urbanist)] text-[clamp(44px,11.5vw,148px)] font-bold leading-[0.95] tracking-[-0.045em]"
          >
            {lines.map((line, i) => {
              const accent = i === lines.length - 1 ? about.accent : "";
              const at = accent ? line.indexOf(accent) : -1;
              return (
                <span key={line} data-line className="block pb-[0.06em]">
                  {at >= 0 ? (
                    <>
                      {line.slice(0, at)}
                      <span className="text-brand">{accent}</span>
                      {line.slice(at + accent.length)}
                    </>
                  ) : (
                    line
                  )}
                </span>
              );
            })}
          </h1>
          <p data-sub className="mt-6 max-w-[48ch] text-[16px] font-medium leading-[1.6] text-white/75 md:text-[19px]">
            {about.sub}
          </p>
          <div data-cta className="mt-8 flex flex-wrap items-center gap-3">
            <MagneticLink href={about.primaryCta.href}>{about.primaryCta.label}</MagneticLink>
            <MagneticLink href={about.secondaryCta.href} variant="ghost">
              {about.secondaryCta.label}
            </MagneticLink>
          </div>
          <ScrollCue className="mt-10 hidden md:flex" />
        </div>

        {/* Statement revealed on scroll */}
        <div data-story className={`${HERO_WRAP} pointer-events-none absolute inset-x-0 top-1/2 z-[5] -translate-y-1/2 motion-reduce:pointer-events-auto motion-reduce:relative motion-reduce:top-0 motion-reduce:translate-y-0 motion-reduce:pb-16`}>
          <p
            data-statement
            className="mx-auto max-w-[22ch] text-center font-[family-name:var(--font-urbanist)] text-[clamp(26px,5.4vw,64px)] font-bold leading-[1.12] tracking-[-0.03em] md:max-w-[26ch]"
          >
            {about.body}
          </p>
          <ul className="mx-auto mt-10 grid max-w-[860px] grid-cols-2 gap-x-6 gap-y-6 md:mt-14 md:grid-cols-4">
            {aboutHeroStats.map((s) => (
              <li key={s.sub} data-stat className="text-center">
                <span className="block font-[family-name:var(--font-urbanist)] text-[34px] font-bold leading-none text-brand md:text-[48px]">
                  {s.count !== undefined ? (
                    <>
                      <span data-count={s.count}>{s.count}</span>
                      {s.suffix}
                    </>
                  ) : (
                    s.label
                  )}
                </span>
                <span className="mt-2 block text-[12px] font-semibold uppercase tracking-[0.12em] text-white/60 md:text-[13px]">
                  {s.sub}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
