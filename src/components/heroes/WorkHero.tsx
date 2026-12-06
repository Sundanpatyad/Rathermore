"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { workCaseStudies } from "@/data/pages";
import { projectMedia } from "@/data/home";
import { workHero } from "@/data/heroes";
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
} from "@/components/heroes/HeroKit";

type Card = { slug: string; title: string; category: string; poster: string };

const CARDS: Card[] = workCaseStudies.flatMap((p): Card[] => {
  const media = (projectMedia as Record<string, { poster: string } | undefined>)[p.slug];
  return media ? [{ slug: p.slug, title: p.title, category: p.category, poster: media.poster }] : [];
});

function Row({ cards, dir }: { cards: Card[]; dir: 1 | -1 }) {
  // Two identical halves → seamless xPercent loop.
  const doubled = [...cards, ...cards, ...cards, ...cards];
  return (
    <div data-row={dir} className="flex w-max gap-4 will-change-transform md:gap-6">
      {doubled.map((c, i) => (
        <Link
          key={`${c.slug}-${i}`}
          href={`/work/${c.slug}`}
          data-card
          aria-hidden={i >= cards.length}
          tabIndex={i >= cards.length ? -1 : undefined}
          className="group/card relative block aspect-[16/10] w-[clamp(220px,30vw,440px)] shrink-0 overflow-hidden rounded-[18px] bg-[#1a1a1a] ring-1 ring-white/10 [transform-style:preserve-3d] md:rounded-[24px]"
        >
          <Image
            src={c.poster}
            alt={i < cards.length ? `${c.title} website` : ""}
            fill
            sizes="(min-width: 768px) 30vw, 60vw"
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/card:scale-[1.06]"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/0 to-black/0" />
          <span className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3 md:inset-x-5 md:bottom-4">
            <span className="min-w-0">
              <span className="block truncate text-[16px] font-bold tracking-[-0.01em] text-white md:text-[20px]">{c.title}</span>
              <span className="block truncate text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60 md:text-[12px]">
                {c.category}
              </span>
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}

/**
 * Work — "Moving wall": two tilted, endless rows of real project posters drift in opposite
 * directions; the headline scales back as you scroll and a cursor "View" bubble rides the cards.
 */
export function WorkHero() {
  const root = useRef<HTMLElement>(null);
  const bubble = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      if (prefersReducedMotion()) return;
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]", el);
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]", el);

      // Endless marquee per row (content is 4× the set; move by one quarter → seamless)
      const loops = rows.map((row) => {
        const dir = Number(row.dataset.row) as 1 | -1;
        gsap.set(row, { xPercent: dir === 1 ? -10 : -35 });
        return gsap.to(row, {
          xPercent: dir === 1 ? -35 : -10,
          duration: 38,
          ease: "none",
          repeat: -1,
        });
      });

      const split = splitMasked(el.querySelector("[data-headline]"), { type: "words,chars", mask: "chars" });
      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      tl.from("[data-hero-eyebrow]", { autoAlpha: 0, y: 16, duration: 0.8 })
        .from(split.chars, { yPercent: 140, duration: 1.1, stagger: 0.018 }, "<0.1")
        .from("[data-sub]", { autoAlpha: 0, y: 20, duration: 0.9 }, "<0.4")
        .from("[data-cta] > *", { autoAlpha: 0, y: 24, stagger: 0.08, duration: 0.9 }, "<0.1")
        .from("[data-wall]", { yPercent: 30, autoAlpha: 0, rotate: -14, duration: 1.6 }, 0.2)
        .from(loops, { timeScale: 8, duration: 2, ease: "power3.out" }, 0.2);

      // Scroll: headline recedes, wall flattens and drifts
      gsap.to("[data-head]", {
        scale: 0.82,
        yPercent: -18,
        autoAlpha: 0.15,
        ease: "none",
        transformOrigin: "left top",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 },
      });
      gsap.to("[data-wall]", {
        rotate: -2,
        yPercent: -12,
        scale: 1.06,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 },
      });

      // Hover: slow the row, tilt the card, show the bubble
      const cleanups: Array<() => void> = [];
      if (hasFinePointer() && bubble.current) {
        const b = bubble.current;
        const bx = gsap.quickTo(b, "x", { duration: 0.45, ease: "power3" });
        const by = gsap.quickTo(b, "y", { duration: 0.45, ease: "power3" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          bx(e.clientX - r.left);
          by(e.clientY - r.top);
        };
        el.addEventListener("pointermove", move);
        cleanups.push(() => el.removeEventListener("pointermove", move));

        cards.forEach((card) => {
          const rx = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3" });
          const ry = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3" });
          const enter = () => {
            gsap.to(loops, { timeScale: 0.15, duration: 0.6, overwrite: true });
            gsap.to(b, { scale: 1, autoAlpha: 1, duration: 0.35, ease: "back.out(2)", overwrite: "auto" });
          };
          const over = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            ry(((e.clientX - r.left) / r.width - 0.5) * 14);
            rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
          };
          const leave = () => {
            rx(0);
            ry(0);
            gsap.to(loops, { timeScale: 1, duration: 0.8, overwrite: true });
            gsap.to(b, { scale: 0, autoAlpha: 0, duration: 0.3, overwrite: "auto" });
          };
          card.addEventListener("pointerenter", enter);
          card.addEventListener("pointermove", over);
          card.addEventListener("pointerleave", leave);
          cleanups.push(() => {
            card.removeEventListener("pointerenter", enter);
            card.removeEventListener("pointermove", over);
            card.removeEventListener("pointerleave", leave);
          });
        });
      }

      // Pause the marquee when the hero is off-screen
      const io = new IntersectionObserver(([entry]) => {
        loops.forEach((l) => (entry.isIntersecting ? l.resume() : l.pause()));
      });
      io.observe(el);

      const cancel = afterSplash(() => tl.play());
      return () => {
        cancel();
        io.disconnect();
        cleanups.forEach((f) => f());
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-page-hero="work"
      aria-labelledby="work-hero-title"
      className={`relative isolate flex min-h-[max(680px,100svh)] w-full flex-col overflow-hidden bg-ink text-white ${HERO_OFFSET}`}
    >
      <HeroKeyframes />
      <div aria-hidden className="absolute -right-40 top-10 -z-10 h-[620px] w-[620px] rounded-full bg-[radial-gradient(closest-side,rgba(252,93,1,0.28),transparent)] blur-3xl" />
      <Grain />

      <div data-head className={`${HERO_WRAP} z-[5] pt-32 will-change-transform md:pt-40`}>
        <HeroEyebrow index="02">{workHero.eyebrow}</HeroEyebrow>
        <h1
          id="work-hero-title"
          data-headline
          className="mt-6 max-w-[15ch] font-[family-name:var(--font-urbanist)] text-[clamp(44px,11.5vw,132px)] font-bold leading-[0.95] tracking-[-0.045em]"
        >
          {workHero.headline} <span className="text-brand">{workHero.accent}</span>
        </h1>
        <div className="mt-6 flex flex-col gap-6 md:mt-8 md:flex-row md:items-end md:justify-between">
          <p data-sub className="max-w-[44ch] text-[16px] font-medium leading-[1.6] text-white/70 md:text-[18px]">
            {workHero.sub}
          </p>
          <div data-cta className="flex flex-wrap gap-3">
            <MagneticLink href={workHero.primaryCta.href}>{workHero.primaryCta.label}</MagneticLink>
            <MagneticLink href={workHero.secondaryCta.href} variant="ghost">
              {workHero.secondaryCta.label}
            </MagneticLink>
          </div>
        </div>
      </div>

      {/* Tilted moving wall of real projects */}
      <div className="relative z-[4] mt-auto pb-10 pt-12 md:pb-14 md:pt-16 [perspective:1400px]">
        <div
          data-wall
          className="flex origin-center flex-col gap-4 will-change-transform md:gap-6"
          style={{ transform: "rotate(-6deg)" }}
        >
          <Row cards={CARDS} dir={1} />
          <Row cards={[...CARDS].reverse()} dir={-1} />
        </div>
      </div>

      {/* Cursor bubble */}
      <div
        ref={bubble}
        aria-hidden
        className="pointer-events-none invisible absolute left-0 top-0 z-[6] -ml-12 -mt-12 grid h-24 w-24 scale-0 place-items-center rounded-full bg-[#fc5d01] text-[14px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_18px_40px_rgba(252,93,1,0.45)]"
      >
        View
      </div>
    </section>
  );
}
