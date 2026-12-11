"use client";

import { useRef, type ReactNode } from "react";
import {
  afterSplash,
  gsap,
  hasFinePointer,
  prefersReducedMotion,
  ScrollTrigger,
  splitMasked,
  useGSAP,
} from "@/components/heroes/gsap";
import { mountLetters, type Letters } from "./marketingLetters";

/** Figma node ids inside the home hero frame. */
const ID = {
  word: "6:1554", // MARKETING (gradient masked by the lettering)
  photo: "7:1673", // red portrait band
  stats: ["6:1561", "6:1564", "6:1567"], // More / One / Zero
  lead: "6:1571", // sub line + email field
  chips: "6:1592", // service pills
  band: "7:1675", // ticker band
  ticker: "7:1677",
};

/**
 * Brings the desktop/tablet home hero (drawn from the Figma frame) to life without adding anything
 * to it.
 *  Load: the letters of MARKETING rise one by one out of the baseline while a hot core of the
 *  gradient sweeps across them; the portrait band lifts like a curtain, the face settling out of a
 *  dark zoom; the stats and the sub line rise line by line out of masks; the email field and pills
 *  come into focus from a blur; the ticker slides up.
 *  After: the gradient's hot core drifts slowly and follows the pointer, the letter under the
 *  pointer lifts with its neighbours like a wave, the face drifts against the pointer.
 *  Scroll: the letters leave upwards at staggered speeds, the portrait band draws in to a rounded
 *  card while the face pushes in, and the ticker runs faster while the page moves.
 */
export function HomeHeroMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    (_ctx, contextSafe) => {
      const el = root.current!;
      const q = (id: string) => el.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
      const word = q(ID.word);
      const photo = q(ID.photo);
      if (!word || !photo || prefersReducedMotion()) return;

      const paint = word.firstElementChild as HTMLElement; // the masked gradient layer
      const img = photo.querySelector<HTMLImageElement>(":scope > img");
      const stats = ID.stats.map(q).filter(Boolean) as HTMLElement[];
      const statLines = stats.flatMap((s) => Array.from(s.children) as HTMLElement[]);
      const lead = q(ID.lead);
      const leadText = lead?.children[0] as HTMLElement | undefined;
      const leadField = lead?.children[1] as HTMLElement | undefined;
      const chips = q(ID.chips);
      const chipItems = chips ? (Array.from(chips.children) as HTMLElement[]) : [];
      const band = q(ID.band);
      const ticker = q(ID.ticker);

      // hide everything until the letters are ready, so nothing flashes in its final state
      gsap.set(word, { autoAlpha: 0 });

      // the face's zoom/drift go to the individual scale/translate properties, leaving the Figma
      // image transform underneath intact
      const pic = { s: 1.45, x: 0, y: 0, sy: 0, ss: 0, b: 0.35 };
      const setPic = () => {
        if (!img) return;
        img.style.scale = String(pic.s + pic.ss);
        img.style.translate = `${pic.x}px ${pic.y + pic.sy}px`;
        img.style.filter = pic.b < 1 ? `brightness(${pic.b})` : "";
      };
      setPic();
      gsap.set(photo, { clipPath: "inset(100% 0% 0% 0% round 0px)" });

      const textSplits = [...statLines, ...(leadText ? [leadText] : [])].map((t) =>
        splitMasked(t, { type: "lines", mask: "lines" }),
      );
      const lines = textSplits.flatMap((s) => s.lines);
      gsap.set(lines, { yPercent: 110 });
      const soft = [...(leadField ? [leadField] : []), ...chipItems];
      gsap.set(soft, { opacity: 0, filter: "blur(12px)", y: 18 });
      if (band) gsap.set(band, { yPercent: 100 });

      let letters: Letters | null = null;
      let disposed = false;
      const kills: (() => void)[] = [];

      const start = contextSafe!((L: Letters | null) => {
        if (disposed) {
          L?.restore();
          return;
        }
        letters = L;
        const paths = L?.paths ?? [];
        const glow = { x: -0.35, y: 0.62, px: 0, py: 0 };
        const setGlow = () => L?.setGlow(glow.x + glow.px, glow.y + glow.py);
        setGlow();
        if (L) gsap.set(paths, { y: 420, transformOrigin: "50% 100%" });
        else gsap.set(word, { clipPath: "inset(0% 100% 0% 0%)" });
        gsap.set(word, { autoAlpha: 1 });

        const cancel = afterSplash(() => {
          const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
          if (L) {
            tl.to(paths, { y: 0, duration: 1.05, stagger: 0.04 }, 0)
              // the hot core sweeps in from the left and comes to rest in its Figma spot
              .to(glow, { x: 0.532, y: 0.639, duration: 1.6, ease: "power3.inOut", onUpdate: setGlow }, 0);
          } else {
            tl.to(word, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut" }, 0);
          }
          tl.to(photo, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.0, ease: "expo.inOut" }, 0.15)
            .to(pic, { s: 1, b: 1, duration: 1.5, ease: "power3.out", onUpdate: setPic }, 0.2)
            .to(lines, { yPercent: 0, duration: 0.8, stagger: 0.03 }, 0.6)
            .to(soft, { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.8, stagger: 0.04, ease: "power3.out" }, 0.7)
            .to(band ?? {}, { yPercent: 0, duration: 0.8 }, 0.75)
            .add(() => {
              // after the entrance: letters may now travel past the word's box (scroll, pointer
              // lift), and the hot core keeps wandering on its own
              if (L) L.svg.style.overflow = "visible";
              drift.play();
            });
        });
        const drift = gsap
          .timeline({ paused: true, repeat: -1, yoyo: true, defaults: { ease: "sine.inOut", onUpdate: setGlow } })
          .to(glow, { x: 0.3, y: 0.45, duration: 6 })
          .to(glow, { x: 0.72, y: 0.8, duration: 7 })
          .to(glow, { x: 0.5, y: 0.6, duration: 5 });
        kills.push(cancel, () => drift.kill());

        // scroll: letters leave at staggered speeds, the band becomes a card, the face pushes in
        const out = gsap.timeline({
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.25 },
        });
        if (L) out.to(paths, { yPercent: (i) => -40 - ((i * 37) % 5) * 14, ease: "none" }, 0);
        else out.to(word, { yPercent: -35, ease: "none" }, 0);
        out
          .fromTo(
            photo,
            { clipPath: "inset(0% 0% 0% 0% round 0px)" },
            { clipPath: "inset(0% 3% 0% 3% round 36px)", ease: "none", immediateRender: false },
            0,
          )
          .to(pic, { ss: 0.14, sy: 120, ease: "none", onUpdate: setPic }, 0)
          .to(lines, { yPercent: -110, ease: "none", stagger: 0.01 }, 0.15);

        // pointer: the hot core leans to it, the letter beneath lifts with a wave, the face drifts
        if (hasFinePointer()) {
          const gx = gsap.quickTo(glow, "px", { duration: 0.8, ease: "power3.out", onUpdate: setGlow });
          const gy = gsap.quickTo(glow, "py", { duration: 0.8, ease: "power3.out", onUpdate: setGlow });
          const ix = gsap.quickTo(pic, "x", { duration: 0.9, ease: "power3.out", onUpdate: setPic });
          const iy = gsap.quickTo(pic, "y", { duration: 0.9, ease: "power3.out", onUpdate: setPic });
          const lift = paths.map((p) => gsap.quickTo(p, "y", { duration: 0.5, ease: "power3.out" }));
          let ready = false;
          const readyCall = gsap.delayedCall(1.8, () => (ready = true));
          // letter centres and the word's box, measured once and again only on resize/scroll,
          // so a pointer move never forces a layout
          let centres: number[] = [];
          let box = { top: 0, bottom: 0, width: 1 };
          const measure = () => {
            const r = word.getBoundingClientRect();
            box = { top: r.top, bottom: r.bottom, width: r.width };
            centres = paths.map((p) => {
              const b = p.getBoundingClientRect();
              return b.left + b.width / 2;
            });
          };
          let dirty = true;
          const markDirty = () => (dirty = true);
          window.addEventListener("resize", markDirty);
          window.addEventListener("scroll", markDirty, { passive: true });
          const move = (e: PointerEvent) => {
            const nx = e.clientX / window.innerWidth - 0.5;
            const ny = e.clientY / window.innerHeight - 0.5;
            gx(nx * 0.25);
            gy(ny * 0.3);
            ix(-nx * 30);
            iy(-ny * 18);
            if (!ready || !L) return;
            if (dirty) {
              measure();
              dirty = false;
            }
            const over = e.clientY > box.top - 60 && e.clientY < box.bottom + 60;
            centres.forEach((c, i) => {
              const k = over ? Math.max(0, 1 - Math.abs(e.clientX - c) / (box.width * 0.16)) : 0;
              lift[i](-k * k * 34);
            });
          };
          window.addEventListener("pointermove", move);
          kills.push(() => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("resize", markDirty);
            window.removeEventListener("scroll", markDirty);
            readyCall.kill();
          });
        }
      });

      mountLetters(paint).then(start);

      // the ticker runs faster while the page is moving
      const tickerAnims = ticker ? ticker.getAnimations({ subtree: true }) : [];
      let slow: gsap.core.Tween | null = null;
      const rate = { r: 1 };
      const applyRate = () => tickerAnims.forEach((a) => (a.playbackRate = rate.r));
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          rate.r = gsap.utils.clamp(1, 6, 1 + Math.abs(self.getVelocity()) / 280);
          applyRate();
          slow?.kill();
          slow = gsap.to(rate, { r: 1, duration: 1.0, delay: 0.1, ease: "power2.out", onUpdate: applyRate });
        },
      });

      return () => {
        disposed = true;
        kills.forEach((k) => k());
        st.kill();
        slow?.kill();
        tickerAnims.forEach((a) => (a.playbackRate = 1));
        textSplits.forEach((s) => s.revert());
        letters?.restore();
        if (img) {
          img.style.scale = "";
          img.style.translate = "";
          img.style.filter = "";
        }
      };
    },
    { scope: root },
  );

  return <div ref={root}>{children}</div>;
}
