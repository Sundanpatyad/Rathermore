"use client";

import { useRef } from "react";
import { serviceDetails } from "@/data/pages";
import { afterSplash, gsap, hasFinePointer, prefersReducedMotion, splitMasked, useGSAP } from "@/components/heroes/gsap";

const WORDS = ["Strategy", "Identity", "Websites", "Growth", "Content"];

/** Where each floating artwork sits (percent of the hero), its width and its depth for parallax. */
const TILES = [
  { x: 7, y: 16, w: 13, r: -8, d: 1.4 },
  { x: 77, y: 11, w: 12, r: 7, d: 0.9 },
  { x: 83, y: 56, w: 13, r: -5, d: 1.6 },
  { x: 4, y: 60, w: 11, r: 6, d: 0.8 },
  { x: 60, y: 70, w: 9, r: -3, d: 1.2 },
];

/**
 * Services hero: "We do ( … )" with the bracketed word rolling through the disciplines, round a
 * scatter of the service artworks that float, lean towards the pointer and fly out past the
 * edges of the screen as you scroll away.
 */
export function SvHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const box = el.querySelector<HTMLElement>(".js-sh-box")!;
      const words = gsap.utils.toArray<HTMLElement>(".js-sh-word", el);
      const tiles = gsap.utils.toArray<HTMLElement>(".js-sh-tile", el);
      if (prefersReducedMotion()) return;

      const split = splitMasked(".js-sh-line", { type: "chars", mask: "chars" });
      gsap.set(split.chars, { yPercent: 115 });
      gsap.set(".js-sh-paren", { opacity: 0 });
      gsap.set(".js-sh-fade", { opacity: 0, y: 20 });
      gsap.set(tiles, { scale: 0.4, opacity: 0 });
      gsap.set(words, { yPercent: 150 });
      gsap.set(box, { width: 0 });

      // the rolling word: each one rises in while the last leaves upwards, the box resizing to fit
      const roll = gsap.timeline({ paused: true, repeat: -1 });
      WORDS.forEach((_, k) => {
        const cur = words[k];
        const nxt = words[(k + 1) % WORDS.length];
        roll
          .to(cur, { yPercent: -150, duration: 0.9, ease: "expo.inOut" }, k * 2 + 1.4)
          .fromTo(nxt, { yPercent: 150 }, { yPercent: 0, duration: 0.9, ease: "expo.inOut" }, k * 2 + 1.4)
          .to(box, { width: () => nxt.offsetWidth, duration: 0.9, ease: "expo.inOut" }, k * 2 + 1.4);
      });

      const cancel = afterSplash(() => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.to(split.chars, { yPercent: 0, duration: 1.3, stagger: 0.03 }, 0.1)
          .to(tiles, { scale: 1, opacity: 1, duration: 1.8, stagger: 0.08 }, 0)
          .to(".js-sh-paren", { opacity: 1, duration: 0.6 }, 0.5)
          .to(box, { width: () => words[0].offsetWidth, duration: 1.3, ease: "expo.inOut" }, 0.6)
          .to(words[0], { yPercent: 0, duration: 1.1 }, 0.9)
          .from(".js-sh-paren-l", { rotate: -25, duration: 1.3, ease: "expo.inOut" }, 0.6)
          .from(".js-sh-paren-r", { rotate: 25, duration: 1.3, ease: "expo.inOut" }, 0.6)
          .to(".js-sh-fade", { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 1.1)
          .add(() => {
            roll.play(0);
          }, 1.6);
      });

      // a slow idle drift on every artwork
      tiles.forEach((t, k) => {
        gsap.to(t.querySelector(".js-sh-float"), {
          y: k % 2 ? 14 : -14,
          rotate: k % 2 ? 2 : -2,
          duration: 3.2 + k * 0.4,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
      });

      // scrolling away: the artworks fly outwards and grow, the headline sinks back
      const out = gsap.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
      tiles.forEach((t, k) => {
        const tile = TILES[k];
        out.to(
          t,
          { xPercent: (tile.x - 45) * 9, yPercent: (tile.y - 40) * 7, scale: 1.6, rotate: tile.r * 2, ease: "none" },
          0,
        );
      });
      out.to(".js-sh-copy", { scale: 0.86, yPercent: -18, opacity: 0, ease: "none" }, 0);

      // the pointer pulls each artwork by its depth
      let cleanup = () => {};
      if (hasFinePointer()) {
        const movers = tiles.map((t) => {
          const inner = t.querySelector<HTMLElement>(".js-sh-par")!;
          return {
            x: gsap.quickTo(inner, "x", { duration: 1, ease: "power3.out" }),
            y: gsap.quickTo(inner, "y", { duration: 1, ease: "power3.out" }),
          };
        });
        const move = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          movers.forEach((m, k) => {
            m.x(nx * 60 * TILES[k].d);
            m.y(ny * 40 * TILES[k].d);
          });
        };
        window.addEventListener("pointermove", move);
        cleanup = () => window.removeEventListener("pointermove", move);
      }

      return () => {
        cancel();
        roll.kill();
        split.revert();
        cleanup();
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative -mt-16 h-[100svh] min-h-[600px] overflow-hidden sm:-mt-[68px] md:-mt-[72px] lg:-mt-[74px]"
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        {serviceDetails.map((s, k) => {
          const t = TILES[k];
          return (
            <div
              key={s.id}
              className="js-sh-tile absolute will-change-transform"
              style={{ left: `${t.x}%`, top: `${t.y}%`, width: `max(${t.w}vw, 92px)` }}
            >
              <div className="js-sh-par">
                <div className="js-sh-float" style={{ rotate: `${t.r}deg` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={s.image}
                    alt=""
                    className="aspect-[3/4] w-full rounded-[18px] object-cover shadow-[0_30px_60px_rgba(0,0,0,.25)] md:rounded-[24px]"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="js-sh-copy relative z-10 flex h-full flex-col items-center justify-center px-5 text-center text-[var(--rm-text)]">
        <p className="js-sh-fade mb-6 font-inter text-[11px] uppercase tracking-[0.2em] text-[var(--rm-text-soft)] md:text-[12px]">
          (Services)
        </p>
        <h1 className="font-sans text-[clamp(56px,11vw,196px)] font-normal leading-[1] tracking-[-0.03em]">
          <span className="js-sh-line block">We do</span>
          <span className="flex items-baseline justify-center whitespace-nowrap">
            <span className="js-sh-paren js-sh-paren-l inline-block font-light opacity-60">(</span>
            <span className="js-sh-box relative -mb-[0.24em] inline-block h-[1.24em] overflow-hidden pb-[0.24em] align-bottom">
              {WORDS.map((w, k) => (
                <span
                  key={w}
                  className={`js-sh-word ${k ? "absolute left-0 top-0" : "relative"} block w-max whitespace-nowrap px-[0.08em] italic text-[var(--brand)]`}
                >
                  {w}
                </span>
              ))}
            </span>
            <span className="js-sh-paren js-sh-paren-r inline-block font-light opacity-60">)</span>
          </span>
        </h1>
        <div className="js-sh-fade absolute inset-x-0 bottom-8 flex items-center justify-between px-5 font-inter text-[11px] uppercase tracking-[0.2em] text-[var(--rm-text-soft)] sm:px-6 md:bottom-10 md:px-10 md:text-[12px] lg:px-[100px]">
          <span>(05) Disciplines · One team</span>
          <span className="flex items-center gap-3">
            Scroll
            <span className="relative h-8 w-px overflow-hidden bg-[var(--rm-line)]">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[sh-drop_1.6s_ease-in-out_infinite] bg-[var(--brand)]" />
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}
