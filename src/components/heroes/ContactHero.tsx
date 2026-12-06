"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { contactHero } from "@/data/heroes";
import { heroImages } from "@/data/heroImages";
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

function useLondonTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

/** Big round magnetic "start" button with a rotating text ring. */
function OrbitButton({ href, label }: { href: string; label: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      gsap.to("[data-ring]", { rotation: 360, duration: 14, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
      if (!hasFinePointer()) return;
      const xTo = gsap.quickTo(el, "x", { duration: 0.8, ease: "elastic.out(1, 0.45)" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.8, ease: "elastic.out(1, 0.45)" });
      let rect = el.getBoundingClientRect();
      const enter = () => {
        gsap.set(el, { x: 0, y: 0 });
        rect = el.getBoundingClientRect();
      };
      const move = (e: PointerEvent) => {
        xTo((e.clientX - (rect.left + rect.width / 2)) * 0.4);
        yTo((e.clientY - (rect.top + rect.height / 2)) * 0.4);
      };
      const leave = () => {
        xTo(0);
        yTo(0);
      };
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    },
    { scope: ref },
  );
  const ring = `${label} • ${label} • `;
  return (
    <Link
      ref={ref}
      href={href}
      data-orbit
      aria-label={label}
      className="group/orb relative grid h-[132px] w-[132px] shrink-0 place-items-center rounded-full will-change-transform md:h-[168px] md:w-[168px]"
    >
      <svg data-ring viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <path id="contact-orbit" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
        </defs>
        <text className="fill-white/80 text-[15px] font-semibold uppercase tracking-[0.28em]">
          <textPath href="#contact-orbit">{ring}</textPath>
        </text>
      </svg>
      <span className="grid h-[72px] w-[72px] place-items-center rounded-full bg-[#fc5d01] text-white shadow-[0_16px_40px_rgba(252,93,1,0.45)] transition-[transform,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/orb:scale-[1.18] group-hover/orb:bg-[#f3efe8] group-hover/orb:text-ink md:h-[92px] md:w-[92px]">
        <ArrowUpRight className="h-7 w-7 transition-transform duration-500 group-hover/orb:rotate-45" />
      </span>
    </Link>
  );
}

function Band({ outline, phrase }: { outline?: boolean; phrase: string }) {
  return (
    <div className="flex w-max shrink-0" aria-hidden>
      {Array.from({ length: 4 }).map((_, i) => (
        <span
          key={i}
          className={`flex items-center gap-[0.25em] whitespace-nowrap pr-[0.25em] font-[family-name:var(--font-urbanist)] text-[clamp(76px,12.5vw,200px)] font-bold leading-[0.9] tracking-[-0.05em] ${
            outline ? "text-transparent [-webkit-text-stroke:1.5px_rgba(243,239,232,0.55)]" : "text-[#f3efe8]"
          }`}
        >
          {phrase}
          <span className="inline-block h-[0.32em] w-[0.32em] rounded-full bg-brand" />
        </span>
      ))}
    </div>
  );
}

function LondonClock() {
  const time = useLondonTime();
  return <>UK time {time ?? "--:--:--"}</>;
}

/**
 * Contact — "Let's talk": a giant two-way marquee, a cursor-chasing gradient blob over the
 * studio photo, a magnetic orbit button and a live UK clock.
 */
export function ContactHero() {
  const root = useRef<HTMLElement>(null);
  const img = heroImages.contact;
  const phrase = contactHero.marquee;

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      const blob = el.querySelector<HTMLElement>("[data-blob]");
      const bands = gsap.utils.toArray<HTMLElement>("[data-band]", el);
      const loops = bands.map((b, i) =>
        gsap.fromTo(b, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: 26 + i * 6, ease: "none", repeat: -1 }),
      );

      const head = splitMasked(el.querySelector("[data-headline]"), { type: "words", mask: "words" });
      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      tl.from("[data-bands]", { yPercent: 40, autoAlpha: 0, duration: 1.6 })
        .from(loops, { timeScale: 10, duration: 2.2, ease: "power3.out" }, 0)
        .from(blob, { scale: 0, autoAlpha: 0, duration: 1.8 }, 0)
        .from("[data-hero-eyebrow]", { autoAlpha: 0, y: 16, duration: 0.8 }, 0.3)
        .from(head.words, { yPercent: 140, duration: 1, stagger: 0.05 }, "<0.1")
        .from("[data-sub], [data-meta] > *", { autoAlpha: 0, y: 18, duration: 0.9, stagger: 0.06 }, "<0.3")
        .from("[data-cta] > *", { autoAlpha: 0, y: 24, duration: 0.9, stagger: 0.08 }, "<0.1")
        .from("[data-orbit]", { scale: 0, rotation: -90, duration: 1.2, ease: "back.out(1.6)" }, "<0.1");

      // Scroll velocity nudges the marquee
      gsap.to("[data-bands]", {
        xPercent: -8,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.5 },
      });

      const cleanups: Array<() => void> = [];
      if (blob) {
        if (hasFinePointer()) {
          const bx = gsap.quickTo(blob, "x", { duration: 1.4, ease: "power3" });
          const by = gsap.quickTo(blob, "y", { duration: 1.4, ease: "power3" });
          const move = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            bx(e.clientX - r.left - r.width / 2);
            by(e.clientY - r.top - r.height / 2);
          };
          el.addEventListener("pointermove", move);
          cleanups.push(() => el.removeEventListener("pointermove", move));
        } else {
          // Touch: let the blob drift on its own
          gsap.to(blob, { x: "random(-120, 120)", y: "random(-160, 160)", duration: 5, ease: "sine.inOut", repeat: -1, repeatRefresh: true });
        }
        gsap.to(blob, { rotation: 360, duration: 30, ease: "none", repeat: -1 });
      }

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
      data-page-hero="contact"
      aria-labelledby="contact-hero-title"
      className={`relative isolate flex min-h-[max(700px,100svh)] w-full flex-col overflow-hidden bg-ink text-white ${HERO_OFFSET}`}
    >
      <HeroKeyframes />
      <div data-header-ignore className="absolute inset-0 -z-20">
        <Image
          src={img.src}
          alt={img.alt}
          fill
          priority
          sizes="100vw"
          placeholder="blur"
          blurDataURL={img.blurDataURL}
          className="object-cover opacity-45"
          style={{ objectPosition: img.position }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/80 via-[#0a0a0a]/50 to-[#0a0a0a]" />
      </div>
      <div
        data-blob
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 -ml-[min(30vw,300px)] -mt-[min(30vw,300px)] h-[min(60vw,600px)] w-[min(60vw,600px)] rounded-[42%_58%_63%_37%/45%_40%_60%_55%] bg-[conic-gradient(from_90deg,#fc5d01,#ff8a3d,#f3efe8_45%,#fc5d01)] opacity-40 blur-[80px] mix-blend-screen will-change-transform"
      />
      <Grain opacity={0.1} />

      <div className={`${HERO_WRAP} z-[5] pt-32 md:pt-40`}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <HeroEyebrow index="04">{contactHero.eyebrow}</HeroEyebrow>
            <h1
              id="contact-hero-title"
              data-headline
              className="mt-6 max-w-[16ch] font-[family-name:var(--font-urbanist)] text-[clamp(36px,8.4vw,84px)] font-bold leading-[1] tracking-[-0.04em]"
            >
              {contactHero.headline} <span className="text-brand">{contactHero.accent}</span>
            </h1>
            <p data-sub className="mt-5 max-w-[44ch] text-[16px] font-medium leading-[1.6] text-white/70 md:text-[18px]">
              {contactHero.sub}
            </p>
            <div data-cta className="mt-8 flex flex-wrap items-center gap-3">
              <MagneticLink href={contactHero.primaryCta.href}>{contactHero.primaryCta.label}</MagneticLink>
              <MagneticLink href={contactHero.secondaryCta.href} variant="ghost">
                {contactHero.secondaryCta.label}
              </MagneticLink>
            </div>
          </div>
          <OrbitButton href={contactHero.primaryCta.href} label={contactHero.orbit} />
        </div>
      </div>

      {/* Giant marquee */}
      <div data-bands className="relative z-[4] mt-auto flex flex-col gap-1 overflow-hidden py-6 will-change-transform md:py-8">
        <span className="sr-only">{phrase}</span>
        <div data-band className="flex w-max will-change-transform">
          <Band phrase={phrase} />
          <Band phrase={phrase} />
        </div>
        <div data-band className="flex w-max will-change-transform">
          <Band phrase={phrase} outline />
          <Band phrase={phrase} outline />
        </div>
      </div>

      <div data-meta className={`${HERO_WRAP} z-[5] flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-white/10 py-5 text-[12px] font-semibold uppercase tracking-[0.16em] text-white/60 md:text-[13px]`}>
        <span>{contactHero.location}</span>
        <span className="flex items-center gap-2 tabular-nums">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-70 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
          </span>
          <LondonClock />
        </span>
      </div>
    </section>
  );
}
