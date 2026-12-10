"use client";

import { useRef } from "react";
import { aboutHero } from "@/data/about";
import {
  afterSplash,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  splitMasked,
  useGSAP,
} from "@/components/heroes/gsap";

/** The ring's cards, in order; each becomes one strip, top to bottom, labelled with a service. */
const CARDS = [
  { src: "/images/process/discover.webp", label: "Brand strategy" },
  { src: "/videos/projects/awakening-classes-v3-poster.jpg", label: "Web design" },
  { src: "/images/hero/portrait.webp", label: "Campaigns" },
  { src: "/videos/projects/cake-art-studio-v3-poster.jpg", label: "Development" },
  { src: "/images/projects/emus-portrait.webp", label: "Visual identity" },
  { src: "/videos/projects/innzo-v3-poster.jpg", label: "Product design" },
  { src: "/images/projects/whispering-forest.webp", label: "Content" },
  { src: "/images/hero/motion.webp", label: "Motion" },
  { src: "/videos/projects/blue-boar-inn-v3-poster.jpg", label: "Hospitality" },
  { src: "/images/hero/marketing.webp", label: "Social" },
  { src: "/images/projects/terrace.webp", label: "SEO & growth" },
  { src: "/images/projects/enigmatic-landscape.webp", label: "Paid media" },
];
const N = CARDS.length;
const STEP = 360 / N;
const PILLS = ["Strategy", "Identity", "Digital", "Content", "Growth", "Web"];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const inOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const out3 = (k: number) => 1 - Math.pow(1 - k, 3);
/** angle folded into (-180, 180] */
const fold = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

/**
 * About hero, as one pinned scene drawn live in CSS 3D:
 *  1. A ring of twelve work cards turns behind the headline (with a counter-turning ring of
 *     service pills). Scrolling flicks it — the faster you scroll, the faster it spins.
 *  2. As the scroll carries on, the ring whips round once more and stops, the headline lifts away,
 *     and the cards leave the ring one by one, unwinding to face you and stretching into
 *     full-width horizontal strips stacked down the screen, each with its service label.
 *  3. The pin lets go and, while the hero scrolls up and the next section rises in, the strips
 *     slide off sideways, alternately left and right, and the dark stage fades away.
 * Scrolling back plays it all in reverse.
 */
export function AboutIntro() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const cards = gsap.utils.toArray<HTMLElement>(".js-ai-card", el);
      const shades = cards.map((c) => c.querySelector<HTMLElement>(".js-ai-shade")!);
      const labels = cards.map((c) => c.querySelector<HTMLElement>(".js-ai-label")!);
      const tilt = el.querySelector<HTMLElement>(".js-ai-tilt")!;
      const pillRing = el.querySelector<HTMLElement>(".js-ai-pills")!;
      const pills = gsap.utils.toArray<HTMLElement>(".js-ai-pill", el);
      const copy = el.querySelector<HTMLElement>(".js-ai-copy")!;
      const bg = el.querySelector<HTMLElement>(".js-ai-bg")!;
      const word = el.querySelector<HTMLElement>(".js-ai-word")!;
      const reduce = prefersReducedMotion();

      const state = { p: 0, ps: 0, q: 0, qs: 0, spin: 0, boost: 0, enter: reduce ? 1 : 0 };

      const draw = () => {
        const W = el.clientWidth;
        const H = el.clientHeight;
        const desk = W >= 768;
        const p = state.ps;
        const q = state.qs; // exit, while the section scrolls away
        const enter = state.enter;

        const R = (desk ? Math.min(W * 0.34, 620) : W * 0.6) * lerp(0.35, 1, enter);
        const cw = desk ? Math.min(W * 0.34, 620) * 0.4 : W * 0.6 * 0.5;
        const ch = cw * 1.36;
        const pad = H * (desk ? 0.09 : 0.12);
        const gap = desk ? 8 : 5;
        const sh = (H - pad * 2 - gap * (N - 1)) / N;
        const sw = W - (desk ? 80 : 24);

        const g = inOut(seg(p, 0.3, 0.6)); // ring → flat
        tilt.style.transform = `rotateX(${lerp(-10, 0, g)}deg) rotateZ(${lerp(-5, 0, g)}deg)`;
        const whip = inOut(seg(p, 0, 0.34)) * 480; // the extra turn the scroll gives
        const intro = (1 - out3(enter)) * -220;

        for (let i = 0; i < N; i++) {
          const a = i * STEP + state.spin + whip + intro;
          const rad = (a * Math.PI) / 180;
          const k = inOut(seg(p, 0.36 + i * 0.035, 0.56 + i * 0.035)); // one by one
          // slide away as the page moves on — bottom strips first, since the top ones are already
          // leaving over the top of the screen
          const j = N - 1 - i;
          const ex = inOut(seg(q, j * 0.022, 0.3 + j * 0.022));
          const x = lerp(Math.sin(rad) * R, 0, k) + (i % 2 ? 1 : -1) * ex * W * 1.15;
          const y = lerp(0, -H / 2 + pad + sh / 2 + i * (sh + gap), k);
          const z = lerp(Math.cos(rad) * R - R * 0.55, 0, k);
          const rot = lerp(a, a - fold(a), k);
          const w = lerp(cw, sw, k);
          const h = lerp(ch, sh, k);
          const c = cards[i];
          c.style.width = `${w}px`;
          c.style.height = `${h}px`;
          c.style.borderRadius = `${lerp(18, desk ? 10 : 6, k)}px`;
          c.style.transform = `translate3d(${x - w / 2}px,${y - h / 2}px,${z}px) rotateY(${rot}deg)`;
          c.style.opacity = String(enter);
          const facing = Math.cos(rad);
          shades[i].style.opacity = String(lerp(0.08 + 0.82 * Math.pow((1 - facing) / 2, 0.8), 0.42, k));
          labels[i].style.opacity = String(seg(k, 0.6, 1) * (1 - ex));
        }

        // the pill ring turns the other way and drops out as the scene starts
        const pr = R + (desk ? 110 : 50);
        pillRing.style.transform = `translateY(${R * 0.36}px) rotateX(-10deg) rotateZ(-5deg)`;
        pillRing.style.opacity = String(enter * (1 - seg(p, 0.05, 0.22)));
        pills.forEach((pl, i) => {
          const b = i * 60 - (state.spin + whip) * 0.8;
          pl.style.transform = `rotateY(${b}deg) translateZ(${pr}px) translate(-50%,-50%)`;
          pl.style.opacity = String(clamp01(0.15 + Math.cos((b * Math.PI) / 180)));
        });

        const lift = seg(p, 0, 0.26);
        copy.style.opacity = String(1 - lift);
        copy.style.transform = `translateY(${-lift * 80}px)`;
        bg.style.opacity = String(1 - inOut(seg(q, 0.1, 0.55)));
      };

      if (reduce) {
        draw();
        const onResize = () => draw();
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
      }

      const split = splitMasked(".js-ai-line", { type: "chars", mask: "chars" });
      gsap.set(split.chars, { yPercent: 115 });
      gsap.set(".js-ai-fade", { y: 24, opacity: 0 });
      gsap.set(".js-ai-paren", { opacity: 0 });
      gsap.set(word, { width: 0 });

      const cancel = afterSplash(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.to(state, { enter: 1, duration: 2.4, ease: "power3.out" }, 0)
          .to(split.chars, { yPercent: 0, duration: 1.3, stagger: 0.028 }, 0.15)
          .to(".js-ai-paren", { opacity: 1, duration: 0.6 }, 0.55)
          .to(word, { width: () => word.scrollWidth, duration: 1.4, ease: "expo.inOut", clearProps: "width" }, 0.75)
          .from(".js-ai-paren-l", { rotate: -25, duration: 1.4, ease: "expo.inOut" }, 0.75)
          .from(".js-ai-paren-r", { rotate: 25, duration: 1.4, ease: "expo.inOut" }, 0.75)
          .to(".js-ai-fade", { y: 0, opacity: 1, duration: 1.1, stagger: 0.08 }, 1.2);
      });

      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: () => `+=${Math.round(window.innerHeight * 2.4)}`,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          state.p = self.progress;
          // a flick of the wheel spins the ring harder
          state.boost = Math.max(state.boost, Math.min(720, Math.abs(self.getVelocity()) * 0.35));
        },
      });

      // once unpinned, the strips fly off while the hero scrolls up and the next section rises in
      const exit = ScrollTrigger.create({
        start: () => st.end,
        end: () => st.end + window.innerHeight * 0.85,
        onUpdate: (self) => {
          state.q = self.progress;
        },
      });

      let lastPs = -1;
      const tick = (_t: number, dtMs: number) => {
        const dt = Math.min(0.05, dtMs / 1000);
        const ease = 1 - Math.exp(-dt * 7);
        state.ps += (state.p - state.ps) * ease;
        state.qs += (state.q - state.qs) * ease;
        if (Math.abs(state.p - state.ps) < 1e-4) state.ps = state.p;
        if (Math.abs(state.q - state.qs) < 1e-4) state.qs = state.q;
        // the ring idles and takes flicks only while it is still a ring; it holds still while the
        // cards unwind, so their target angle never jumps
        const free = 1 - seg(state.ps, 0.24, 0.33);
        state.spin += dt * (12 + state.boost) * free;
        state.boost *= Math.exp(-dt * 2.2);
        // redraw while the ring turns or the scene is moving; once the strips have gone, rest
        const key = state.ps + state.qs * 2;
        if (state.ps < 0.34 || state.enter < 1 || key !== lastPs) draw();
        lastPs = key;
      };
      gsap.ticker.add(tick);
      draw();

      return () => {
        gsap.ticker.remove(tick);
        st.kill();
        exit.kill();
        cancel();
        split.revert();
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative -mt-16 h-[100svh] min-h-[560px] overflow-hidden text-[#141414] [[data-theme=dark]_&]:text-white sm:-mt-[68px] md:-mt-[72px] lg:-mt-[74px]"
    >
      <div className="js-ai-bg rm-grain absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_55%,#ffe2cc_0%,#f8eee4_45%,#f4efe8_75%)] [[data-theme=dark]_&]:bg-[radial-gradient(ellipse_70%_60%_at_50%_55%,#2b1105_0%,#120804_45%,#0a0a0a_75%)]">
        <div className="absolute left-1/2 top-[55%] h-[52%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(252,93,2,.28),transparent)] blur-2xl [[data-theme=dark]_&]:bg-[radial-gradient(closest-side,rgba(252,93,2,.45),transparent)]" />
      </div>

      {/* the 3D stage: every card is placed by the draw loop */}
      <div className="pointer-events-none absolute inset-0 [perspective:1800px]" aria-hidden>
        <div className="js-ai-tilt absolute left-1/2 top-1/2 [transform-style:preserve-3d]">
          {CARDS.map((c) => (
            <div
              key={c.src}
              className="js-ai-card absolute left-0 top-0 overflow-hidden opacity-0 shadow-[0_30px_60px_rgba(60,30,10,.22)] [[data-theme=dark]_&]:shadow-[0_30px_60px_rgba(0,0,0,.45)] will-change-transform"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.src} alt="" className="absolute inset-0 size-full object-cover" decoding="async" />
              <div className="js-ai-shade absolute inset-0 hidden [[data-theme=dark]_&]:block [[data-theme=dark]_&]:bg-[#0a0a0a]" />
              <div className="js-ai-label absolute inset-0 flex items-center justify-between px-3 font-inter text-[10px] uppercase tracking-[0.18em] text-white opacity-0 md:px-5 md:text-[12px]">
                <span className="rounded-full bg-[#0a0a0a]/65 px-3 py-1 backdrop-blur-sm">{c.label}</span>
                <span className="rounded-full bg-[#0a0a0a]/65 px-2.5 py-1 font-mono text-white/80 backdrop-blur-sm">{String(CARDS.indexOf(c) + 1).padStart(2, "0")}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="js-ai-pills absolute left-1/2 top-1/2 [transform-style:preserve-3d]">
          {PILLS.map((w) => (
            <span
              key={w}
              className="js-ai-pill absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap rounded-full border border-[#141414]/15 bg-white/70 px-4 py-2 font-sans text-[14px] text-[#141414] [[data-theme=dark]_&]:border-white/25 [[data-theme=dark]_&]:bg-white/[0.07] [[data-theme=dark]_&]:text-white [backface-visibility:hidden] md:px-5 md:py-2.5 md:text-[18px]"
            >
              <span className="size-2 rounded-full bg-[var(--brand)] shadow-[0_0_12px_var(--brand)]" />
              {w}
            </span>
          ))}
        </div>
      </div>

      <div className="js-ai-copy relative z-10 flex h-full flex-col justify-end px-5 pb-8 sm:px-6 md:px-10 md:pb-12 lg:px-[100px]">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[60%] hidden [[data-theme=dark]_&]:block [[data-theme=dark]_&]:bg-[linear-gradient(0deg,rgba(10,10,10,.85),transparent)]" />
        <p className="js-ai-fade mb-4 font-inter text-[11px] uppercase tracking-[0.2em] text-[#141414]/60 [[data-theme=dark]_&]:text-white/70 md:mb-6 md:text-[12px]">
          (About Rathermore) — UK studio, since 2019
        </p>
        <h1 className="font-sans text-[clamp(44px,8.6vw,156px)] font-normal leading-[1] tracking-[-0.025em]">
          <span className="js-ai-line block">Not just</span>
          <span className="block whitespace-nowrap">
            <span className="js-ai-line">another </span>
            <span className="inline-flex items-baseline">
              <span className="js-ai-paren js-ai-paren-l inline-block font-light text-[#141414]/60 [[data-theme=dark]_&]:text-white/80">(</span>
              <span className="js-ai-word inline-block overflow-x-clip whitespace-nowrap pl-[0.04em] pr-[0.1em] italic text-[var(--brand)]">
                agency
              </span>
              <span className="js-ai-paren js-ai-paren-r inline-block font-light text-[#141414]/60 [[data-theme=dark]_&]:text-white/80">)</span>
            </span>
          </span>
        </h1>
        <div className="mt-6 flex items-end justify-between gap-6 md:mt-10">
          <p className="js-ai-fade max-w-[46ch] font-inter text-[14px] leading-[1.55] text-[#141414]/75 [[data-theme=dark]_&]:text-white/80 md:text-[17px]">
            {aboutHero.sub}
          </p>
          <ScrollBadge />
        </div>
      </div>
    </section>
  );
}

/** A slowly spinning ring of text round an arrow, inviting the scroll. */
function ScrollBadge() {
  return (
    <div className="js-ai-fade relative hidden size-[112px] shrink-0 sm:block md:size-[132px]" aria-hidden>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full animate-[rathermore-spin_14s_linear_infinite]">
        <defs>
          <path id="ai-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text className="fill-[#141414]/75 [[data-theme=dark]_&]:fill-white/80 font-inter text-[9.6px] uppercase tracking-[0.32em]">
          <textPath href="#ai-circle">Scroll to explore • Rather more •</textPath>
        </text>
      </svg>
      <span className="absolute inset-0 m-auto grid size-11 place-items-center rounded-full bg-[var(--brand)] text-[18px] text-white">
        ↓
      </span>
    </div>
  );
}
