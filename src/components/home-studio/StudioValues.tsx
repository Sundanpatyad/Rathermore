"use client";

import { useRef } from "react";
import { values } from "@/data/about";
import {
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from "@/components/heroes/gsap";
import { createRope, flowPath, smoothPath, toPath } from "./rope";

/**
 * "Our values" as a hand of playing cards, choreographed after the reference studio's
 * "area of expertise" deck (measured at 1440×900):
 *  1. the cards wait as one face-down deck in the centre;
 *  2. as the section scrolls in they fan out like a hand (outer cards ±13.5°, inner ±4.5°)
 *     while tipping a little further onto their backs;
 *  3. the stage pins; the fan straightens and spreads to the full width, and each card flips
 *     over on Y — left first — overshooting by ~18° before settling face-up;
 *  4. face-up, they float gently while the stage stays pinned, then the section scrolls on.
 * Everything is scrubbed, so scrolling back gathers them into the deck again.
 * Cards are playing-card faces: title + big initial top-left/right, the value's text in the
 * middle, and the same header upside-down at the bottom. Content comes from the About page data.
 */

const CARD_W = "max(21vw, 240px)";

/** The About page's three values plus a fourth, so the home deck is a full four-card hand. */
const VALUE_CARDS = [
  ...values.items,
  {
    id: "results",
    title: "Results",
    text: "Good-looking work isn't the finish line. We set clear goals, measure what matters and keep refining until the numbers move, because growth is the point of everything we make.",
  },
];

function CardHeader({
  title,
  letter,
  flipped = false,
}: {
  title: string;
  letter: string;
  flipped?: boolean;
}) {
  return (
    <div
      className={`flex items-start justify-between ${flipped ? "rotate-180" : ""}`}
    >
      <p className="font-sans text-[max(1.62vw,18px)] font-medium uppercase leading-[1.15] tracking-[-0.01em]">
        {title}
      </p>
      <span className="font-mono text-[max(3.25vw,36px)] font-bold leading-none tracking-[-0.06em]">
        {letter}
      </span>
    </div>
  );
}

function ValueCard({ title, text }: { title: string; text: string }) {
  const letter = title.charAt(0);
  return (
    <div
      className="js-vc absolute left-0 top-0 [transform-style:preserve-3d] will-change-transform"
      style={{ width: CARD_W, aspectRatio: "302 / 422" }}
    >
      <div className="js-vc-float relative size-full [transform-style:preserve-3d]">
        {/* Front */}
        <div className="absolute inset-0 flex flex-col justify-between rounded-[max(0.87vw,10px)] bg-[#FCFBF8] px-[max(2.03vw,22px)] py-[max(1.35vw,16px)] text-[#141414] shadow-[0_1px_0_rgba(0,0,0,0.04),0_24px_50px_-28px_rgba(0,0,0,0.45)] ring-1 ring-black/[0.06] [backface-visibility:hidden]">
          <CardHeader title={title} letter={letter} />
          <p className="font-inter text-[max(0.92vw,12.5px)] leading-[1.55] text-[#141414]/70">
            {text}
          </p>
          <CardHeader title={title} letter={letter} flipped />
        </div>
        {/* Back: Rathermore pattern on white, brand-orange line art */}
        <div className="absolute inset-0 overflow-hidden rounded-[max(0.87vw,10px)] bg-[#FCFBF8] p-[max(0.7vw,8px)] ring-1 ring-black/[0.06] [backface-visibility:hidden] [transform:rotateY(180deg)]">
          <div
            className="relative size-full rounded-[max(0.5vw,6px)] border border-[var(--brand)]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, color-mix(in srgb, var(--brand) 35%, transparent) 0 1px, transparent 1px 12px), repeating-linear-gradient(-45deg, color-mix(in srgb, var(--brand) 35%, transparent) 0 1px, transparent 1px 12px)",
            }}
          >
            <div className="absolute inset-[12%] rounded-[max(0.4vw,5px)] border border-[var(--brand)] bg-[#FCFBF8]" />
            <div className="absolute left-1/2 top-1/2 grid aspect-square w-[44%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[var(--brand)] bg-[#FCFBF8]">
              <span className="font-sans text-[max(2.6vw,28px)] font-bold lowercase leading-none tracking-[-0.06em] text-[var(--brand)]">
                rm
              </span>
            </div>
            <span className="absolute left-[16%] top-[15%] font-mono text-[max(1.2vw,13px)] font-bold text-[var(--brand)]">
              {letter}
            </span>
            <span className="absolute bottom-[15%] right-[16%] rotate-180 font-mono text-[max(1.2vw,13px)] font-bold text-[var(--brand)]">
              {letter}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StudioValues() {
  const rootRef = useRef<HTMLElement>(null);
  const items = VALUE_CARDS;

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const stage = root.querySelector<HTMLElement>(".js-vc-stage");
      const deck = root.querySelector<HTMLElement>(".js-vc-deck");
      const cards = gsap.utils.toArray<HTMLElement>(".js-vc", root);
      const floats = gsap.utils.toArray<HTMLElement>(".js-vc-float", root);
      const hidden = gsap.utils.toArray<HTMLElement>(".js-vl-hide", root);
      const reveal = () =>
        hidden.forEach((el) => (el.style.visibility = "visible"));
      if (!stage || !deck || !cards.length) return reveal();

      const n = cards.length;
      const mid = (n - 1) / 2;
      // Fan angles as in the reference: outer ±13.5°, inner ±4.5° (scaled for any card count).
      const fanAngle = (i: number) =>
        mid === 0 ? 0 : ((i - mid) / mid) * 13.5;
      const cardW = () => cards[0].offsetWidth;
      const deckW = () => deck.offsetWidth;
      const centerX = () => (deckW() - cardW()) / 2;
      const finalX = (i: number) =>
        n === 1 ? centerX() : (i / (n - 1)) * (deckW() - cardW());
      // Fan spread: each card ~0.85 card-widths from its neighbour, around the centre.
      const fanX = (i: number) => centerX() + (i - mid) * cardW() * 0.85;

      if (prefersReducedMotion()) {
        reveal();
        cards.forEach((c, i) => gsap.set(c, { x: finalX(i), rotateY: 0 }));
        return;
      }

      // ── heading: letters rise in once, as on the other sections ──
      const chars = gsap.utils.toArray<HTMLElement>(".js-vl-char", root);
      const fades = gsap.utils.toArray<HTMLElement>(".js-vl-fade", root);
      gsap.set(chars, { yPercent: 110, opacity: 0 });
      gsap.set(fades, { y: 24, opacity: 0 });
      reveal();
      const head = gsap.timeline({
        paused: true,
        scrollTrigger: {
          trigger: root,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });
      chars.forEach((c, i) =>
        head.to(
          c,
          { yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.out" },
          i * 0.04,
        ),
      );
      head.to(
        fades,
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.08 },
        0.35,
      );

      const mm = gsap.matchMedia();

      // ── desktop: the deck → fan → flip choreography, pinned ──
      mm.add("(min-width: 768px)", () => {
        gsap.set(cards, {
          x: centerX,
          y: 0,
          rotateZ: 0,
          rotateY: 180,
          transformOrigin: "50% 50%",
        });
        const PIN = () => window.innerHeight * 1.45;

        ScrollTrigger.create({
          trigger: stage,
          start: "top top",
          end: () => `+=${PIN()}`,
          pin: true,
          invalidateOnRefresh: true,
        });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: stage,
            start: "top 75%",
            end: () => `+=${window.innerHeight * 0.75 + PIN()}`,
            scrub: 1.2,
            invalidateOnRefresh: true,
          },
        });
        // 1 → 2 · fan out like a hand, tipping a little further onto their backs.
        cards.forEach((c, i) => {
          tl.to(
            c,
            {
              x: () => fanX(i),
              rotateZ: fanAngle(i),
              rotateY: 180 + 12 + i * 2,
              duration: 0.34,
              ease: "power2.inOut",
            },
            0,
          );
        });
        // 3 · straighten and spread to full width; flip each card face-up, left first, with overshoot.
        cards.forEach((c, i) => {
          tl.to(
            c,
            { x: () => finalX(i), duration: 0.42, ease: "power3.out" },
            0.3,
          );
          tl.to(c, { rotateZ: 0, duration: 0.3, ease: "power2.inOut" }, 0.38);
          tl.to(
            c,
            { rotateY: 0, duration: 0.3, ease: "back.out(1.7)" },
            0.4 + i * 0.07,
          );
        });
        tl.to({}, { duration: 0.22 }); // face-up hold before the stage releases

        // ── the rope from the section above, passing behind the hand ──
        // It swings in from the right, bends round in a loop under the cards and slides out to the
        // left: the head leads, the tail follows it off screen. Drawn in WebGL (see rope.ts).
        const ropeCanvas = root.querySelector<HTMLCanvasElement>(".js-vc-rope");
        const ropePath = root.querySelector<SVGPathElement>(
          ".js-vc-rope-path path",
        );
        const rope = ropeCanvas && ropePath ? createRope(ropeCanvas) : null;
        const layoutRope = () => {
          if (!rope || !ropePath) return;
          const w = stage.clientWidth;
          const h = stage.clientHeight;
          // Laid out on a 1440×900 stage and scaled: in from the right, one big loop under the hand,
          // out to the left. Steered by curvature, so every turn is gradual (tightest ≈ 180px).
          const k = w / 1440;
          const oy = (h - 900 * k) / 2;
          const pts = flowPath({
            start: [1440 + 300, 0.14 * 900],
            heading: 158,
            length: 4600,
            // the loop, then a gentle second bend so it leaves through the left edge (mirroring
            // how it came in from the right) instead of running off into the bottom-left corner
            bends: [
              { at: 1600, width: 2300, turn: 360 },
              { at: 2950, width: 1100, turn: 30 },
            ],
          }).map(([x, y]) => {
            // nudged right and drawn in a little so the whole loop sits inside the stage
            const fx = 720 + (x + 180 - 720) * 0.9;
            const fy = 450 + (y - 450) * 0.9;
            return [fx * k, fy * k + oy] as [number, number];
          });
          ropePath.setAttribute("d", toPath(pts));
          rope.setPath(ropePath, Math.max(7, w * 0.0115));
        };
        const band = (v: number, a: number, b: number) =>
          Math.min(1, Math.max(0, (v - a) / (b - a)));
        const drawRope = () => {
          if (!rope) return;
          const p = tl.progress();
          // head crosses during the fan-out and flip; the tail follows it out over the hold
          rope.render(
            band(p, 0.04, 0.62),
            0,
            stage.clientWidth,
            stage.clientHeight,
            band(p, 0.5, 1),
          );
        };
        layoutRope();
        tl.eventCallback("onUpdate", drawRope);
        const onResize = () => {
          layoutRope();
          drawRope();
        };
        window.addEventListener("resize", onResize);
        drawRope();

        // 4 · gentle float on the inner layer so it never fights the scrubbed transform.
        const bobs = floats.map((f, i) =>
          gsap.to(f, {
            y: i % 2 ? 6 : -6,
            duration: 2.4 + i * 0.35,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            delay: i * 0.3,
          }),
        );
        return () => {
          bobs.forEach((b) => b.kill());
          window.removeEventListener("resize", onResize);
          rope?.destroy();
        };
      });

      // ── phones: no pin; each card flips face-up as it scrolls into view ──
      mm.add("(max-width: 767px)", () => {
        cards.forEach((c) => {
          gsap.set(c, { x: 0, rotateZ: 0, rotateY: 180 });
          gsap.to(c, {
            rotateY: 0,
            ease: "back.out(1.5)",
            scrollTrigger: {
              trigger: c,
              start: "top 85%",
              end: "top 45%",
              scrub: 0.8,
            },
          });
        });

        // The rope winds down behind the stacked cards, side to side in long even curves, drawn as
        // you scroll, and slips out of the left edge after the last card. The stage is several
        // screens tall, so the canvas is only one screen and rides down with the scroll.
        const ropeCanvas =
          root.querySelector<HTMLCanvasElement>(".js-vc-rope-m");
        const ropePath = root.querySelector<SVGPathElement>(
          ".js-vc-rope-path path",
        );
        const rope = ropeCanvas && ropePath ? createRope(ropeCanvas) : null;
        if (!rope || !ropeCanvas || !ropePath) return;
        const layoutRope = () => {
          const w = stage.clientWidth;
          const h = stage.clientHeight;
          const turns = Math.max(2, Math.round(h / 520));
          const pts: [number, number][] = [
            [w * 1.25, -0.02 * h],
            [w * 0.86, 0.04 * h],
          ];
          for (let i = 0; i < turns; i++) {
            pts.push([
              w * (i % 2 ? 0.86 : 0.14),
              (0.1 + (0.82 * (i + 0.5)) / turns) * h,
            ]);
          }
          // leaves through the left edge, clear of the bottom of the stage (the canvas stops there)
          pts.push([w * 0.5, 0.94 * h], [-0.3 * w, 0.965 * h]);
          ropePath.setAttribute("d", smoothPath(pts, Math.max(40, w * 0.12)));
          rope.setPath(ropePath, Math.max(7, w * 0.02));
        };
        const draw = { p: 0 };
        const drawRope = () => {
          const rh = stage.offsetHeight;
          const h = Math.min(window.innerHeight, rh);
          const top = Math.min(
            Math.max(-stage.getBoundingClientRect().top, 0),
            rh - h,
          );
          ropeCanvas.style.height = `${h}px`;
          ropeCanvas.style.transform = `translate3d(0, ${top}px, 0)`;
          rope.render(draw.p, top, stage.clientWidth, h);
        };
        layoutRope();
        gsap.to(draw, {
          p: 1,
          ease: "none",
          onUpdate: drawRope,
          scrollTrigger: {
            trigger: stage,
            start: "top 80%",
            end: "bottom 60%",
            scrub: 1,
            invalidateOnRefresh: true,
            onRefresh: () => {
              layoutRope();
              drawRope();
            },
          },
        });
        // the canvas window also has to follow the scroll when the rope itself isn't changing
        ScrollTrigger.create({
          trigger: stage,
          start: "top bottom",
          end: "bottom top",
          onUpdate: drawRope,
        });
        drawRope();
        return () => rope.destroy();
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <section
      ref={rootRef}
      className="relative text-ink"
      aria-label={values.title}
    >
      <div
        style={{ visibility: "hidden" }}
        className="js-vl-hide px-4 pb-10 pt-24 md:px-[5vw] md:pb-0 md:pt-[9vw]"
      >
        {/* Header: big two-line title; statement + mini letter tiles on the right */}
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <h2
            aria-label={values.title}
            className="font-sans text-[clamp(64px,10vw,190px)] font-normal uppercase leading-[0.9] tracking-[-0.04em]"
          >
            {["Our", "values"].map((line, li) => (
              <span
                key={li}
                className="-mb-[0.08em] block overflow-hidden pb-[0.08em]"
                aria-hidden
              >
                {Array.from(line).map((ch, ci) => (
                  <span
                    key={ci}
                    className="js-vl-char inline-block will-change-transform"
                  >
                    {ch}
                  </span>
                ))}
              </span>
            ))}
          </h2>
          <div className="md:mb-[1vw] md:w-[24vw]">
            <p className="js-vl-fade font-inter text-[12px] font-medium uppercase leading-[1.6] tracking-[0.08em] text-ink/70 md:text-[max(0.85vw,12px)]">
              {values.body}.
            </p>
            <div className="js-vl-fade mt-5 flex gap-2">
              {items.map((v) => (
                <span
                  key={v.id}
                  className="grid h-[52px] w-[38px] place-items-center rounded-[6px] border border-current font-mono text-[16px] font-bold uppercase"
                >
                  {v.title.charAt(0)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stage: pinned on desktop while the deck fans out and flips */}
      <div className="js-vc-stage relative px-4 md:h-[100svh] md:px-[5vw]">
        {/* the rope passing behind the hand (desktop) */}
        <canvas
          className="js-vc-rope pointer-events-none absolute inset-0 hidden size-full md:block"
          aria-hidden
        />
        <canvas
          className="js-vc-rope-m pointer-events-none absolute left-0 top-0 block w-full md:hidden"
          aria-hidden
        />
        <svg
          className="js-vc-rope-path absolute size-0 overflow-hidden"
          aria-hidden
        >
          <path />
        </svg>
        <div className="js-vc-deck relative flex flex-col items-center gap-6 pb-20 [perspective:1950px] md:block md:h-full md:pb-0">
          <div className="relative w-full md:absolute md:inset-x-0 md:top-[max(14vh,110px)]">
            {items.map((v) => (
              <div
                key={v.id}
                className="relative mx-auto mb-6 md:static md:mb-0"
                style={{ width: CARD_W, aspectRatio: "302 / 422" }}
              >
                <ValueCard title={v.title} text={v.text} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
