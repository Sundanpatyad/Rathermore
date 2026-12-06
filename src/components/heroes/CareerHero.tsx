"use client";

import { useRef } from "react";
import Image from "next/image";
import { careerHero } from "@/data/heroes";
import { heroImages } from "@/data/heroImages";
import {
  afterSplash,
  Draggable,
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
} from "@/components/heroes/HeroKit";

/** Resting spots for the chips inside the playground (% of its box) + tilt. */
const SPOTS = [
  { l: 6, t: 10, r: -8 },
  { l: 48, t: 6, r: 6 },
  { l: 14, t: 32, r: 4 },
  { l: 56, t: 28, r: -5 },
  { l: 4, t: 56, r: 7 },
  { l: 44, t: 52, r: -3 },
  { l: 22, t: 76, r: -6 },
  { l: 60, t: 74, r: 5 },
];

const TONES = [
  "bg-[#fc5d01] text-white",
  "bg-[#f3efe8] text-ink",
  "bg-white/10 text-white ring-1 ring-white/25 backdrop-blur-md",
  "bg-ink text-white ring-1 ring-white/25",
];

/**
 * Career — "Playground": our perks and teams are physical stickers you can throw around,
 * dropped in with a bounce beside a rotating "We're hiring" badge.
 */
export function CareerHero() {
  const root = useRef<HTMLElement>(null);
  const img = heroImages.career;

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const reduce = prefersReducedMotion();
      const stage = el.querySelector<HTMLElement>("[data-stage]");
      const chips = gsap.utils.toArray<HTMLElement>("[data-sticker]", el);

      // Keep every sticker fully inside the playground on narrow screens.
      if (stage) {
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        chips.forEach((c) => {
          const maxL = w - c.offsetWidth - 12;
          const maxT = h - c.offsetHeight - 40;
          if (c.offsetLeft > maxL) c.style.left = `${Math.max(12, maxL)}px`;
          if (c.offsetTop > maxT) c.style.top = `${Math.max(12, maxT)}px`;
        });
      }

      // Draggable works for mouse + touch; reduced motion keeps it but without throw.
      const drags = stage
        ? Draggable.create(chips, {
            type: "x,y",
            bounds: stage,
            inertia: !reduce,
            edgeResistance: 0.75,
            zIndexBoost: true,
            onPress() {
              gsap.to(this.target, { scale: 1.08, rotation: "+=4", duration: 0.25, overwrite: "auto" });
            },
            onRelease() {
              gsap.to(this.target, { scale: 1, duration: 0.5, ease: "elastic.out(1, 0.4)", overwrite: "auto" });
            },
          })
        : [];

      if (reduce) return () => drags.forEach((d) => d.kill());

      gsap.to("[data-badge]", { rotation: 360, duration: 16, ease: "none", repeat: -1, transformOrigin: "50% 50%" });

      const head = splitMasked(gsap.utils.toArray<HTMLElement>("[data-line]", el), { type: "chars", mask: "chars" });
      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      tl.from("[data-hero-eyebrow]", { autoAlpha: 0, y: 16, duration: 0.8 })
        .from(head.chars, { yPercent: 140, rotate: 6, duration: 1.1, stagger: 0.025 }, "<0.1")
        .from("[data-sub]", { autoAlpha: 0, y: 20, duration: 0.9 }, "<0.4")
        .from("[data-cta] > *", { autoAlpha: 0, y: 24, stagger: 0.08, duration: 0.9 }, "<0.1")
        .from("[data-stage-img]", { clipPath: "inset(50% 50% 50% 50% round 32px)", duration: 1.4, ease: "expo.inOut" }, 0.2)
        .from(chips, {
          y: () => -(stage?.offsetHeight ?? 400) - 80,
          rotation: () => gsap.utils.random(-50, 50),
          duration: 1.3,
          ease: "bounce.out",
          stagger: { each: 0.09, from: "random" },
        }, "<0.6")
        .from("[data-badge-wrap]", { scale: 0, rotation: -120, duration: 1.2, ease: "back.out(1.7)" }, "<0.3")
        .from("[data-hint]", { autoAlpha: 0, y: 10, duration: 0.6 }, "<0.8");

      // Idle wobble so the stickers feel alive (only while not dragging)
      chips.forEach((c, i) => {
        gsap.to(c.firstElementChild, { rotation: i % 2 ? 3 : -3, duration: 1.8 + (i % 3) * 0.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
      });

      // Cursor nudges stickers a touch on fine pointers
      const cleanups: Array<() => void> = [];
      if (hasFinePointer() && stage) {
        const move = (e: PointerEvent) => {
          const r = stage.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          gsap.to("[data-stage-img]", { x: nx * -18, y: ny * -12, duration: 1.2, ease: "power3", overwrite: "auto" });
        };
        stage.addEventListener("pointermove", move);
        cleanups.push(() => stage.removeEventListener("pointermove", move));
      }

      const cancel = afterSplash(() => tl.play());
      return () => {
        cancel();
        drags.forEach((d) => d.kill());
        cleanups.forEach((f) => f());
      };
    },
    { scope: root },
  );

  const stickers = careerHero.stickers;
  const badge = `${careerHero.badge} • ${careerHero.badge} • `;

  return (
    <section
      ref={root}
      data-page-hero="career"
      aria-labelledby="career-hero-title"
      className={`relative isolate w-full overflow-hidden bg-ink text-white ${HERO_OFFSET}`}
    >
      <HeroKeyframes />
      <div aria-hidden className="absolute -left-40 top-1/3 -z-10 h-[560px] w-[560px] rounded-full bg-[radial-gradient(closest-side,rgba(252,93,1,0.3),transparent)] blur-3xl" />
      <Grain />

      <div className={`${HERO_WRAP} z-[5] grid min-h-[max(680px,100svh)] items-center gap-10 pb-12 pt-32 md:pb-16 md:pt-40 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14`}>
        <div className="min-w-0">
          <HeroEyebrow index="05">{careerHero.eyebrow}</HeroEyebrow>
          <h1
            id="career-hero-title"
            className="mt-6 font-[family-name:var(--font-urbanist)] text-[clamp(48px,12.5vw,132px)] font-bold leading-[0.92] tracking-[-0.045em]"
          >
            {careerHero.headline.map((line, i) => (
              <span key={line} data-line className={`block pb-[0.06em] ${i === careerHero.headline.length - 1 ? "text-brand" : ""}`}>
                {line}
              </span>
            ))}
          </h1>
          <p data-sub className="mt-6 max-w-[42ch] text-[16px] font-medium leading-[1.6] text-white/70 md:text-[18px]">
            {careerHero.sub}
          </p>
          <div data-cta className="mt-8 flex flex-wrap items-center gap-3">
            <MagneticLink href={careerHero.primaryCta.href}>{careerHero.primaryCta.label}</MagneticLink>
            <MagneticLink href={careerHero.secondaryCta.href} variant="ghost">
              {careerHero.secondaryCta.label}
            </MagneticLink>
          </div>
        </div>

        {/* Playground */}
        <div className="relative min-w-0">
          <div
            data-stage
            className="relative h-[420px] w-full touch-pan-y overflow-hidden rounded-[28px] md:h-[500px] lg:h-[min(560px,64svh)] lg:rounded-[36px]"
          >
            <div data-stage-img data-header-ignore className="absolute inset-[-24px] will-change-transform" style={{ clipPath: "inset(0% 0% 0% 0% round 32px)" }}>
              <Image
                src={img.src}
                alt={img.alt}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                placeholder="blur"
                blurDataURL={img.blurDataURL}
                className="object-cover"
                style={{ objectPosition: img.position }}
              />
              <div className="absolute inset-0 bg-[#0a0a0a]/55" />
            </div>
            <ul aria-label="Perks and teams">
              {stickers.map((label, i) => {
                const s = SPOTS[i % SPOTS.length];
                return (
                  <li
                    key={label}
                    data-sticker
                    className="absolute cursor-grab touch-none select-none active:cursor-grabbing"
                    style={{ left: `${s.l}%`, top: `${s.t}%` }}
                  >
                    <span
                      className={`block whitespace-nowrap rounded-full px-4 py-2.5 text-[13px] font-bold shadow-[0_14px_30px_rgba(0,0,0,0.35)] md:px-5 md:py-3 md:text-[15px] ${TONES[i % TONES.length]}`}
                      style={{ transform: `rotate(${s.r}deg)` }}
                    >
                      {label}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p data-hint className="pointer-events-none absolute bottom-4 left-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">
              {careerHero.hint}
            </p>
          </div>
          {/* Rotating badge */}
          <div data-badge-wrap className="absolute -right-2 -top-10 grid h-[112px] w-[112px] place-items-center md:-right-6 md:-top-14 md:h-[140px] md:w-[140px]">
            <svg data-badge viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden>
              <circle cx="100" cy="100" r="98" className="fill-[#f3efe8]" />
              <defs>
                <path id="career-badge" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
              </defs>
              <text className="fill-ink text-[17px] font-bold uppercase tracking-[0.24em]">
                <textPath href="#career-badge">{badge}</textPath>
              </text>
            </svg>
            <span className="relative grid h-10 w-10 place-items-center rounded-full bg-[#fc5d01] text-[18px] md:h-12 md:w-12" aria-hidden>
              ✦
            </span>
            <span className="sr-only">{careerHero.badge}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
