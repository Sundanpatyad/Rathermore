"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, ScrambleTextPlugin, Draggable, InertiaPlugin);
}

export { gsap, ScrollTrigger, SplitText, Draggable, useGSAP };

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const hasFinePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/**
 * Run `cb` once the global splash curtain is opening (hard loads), or right away
 * on client-side navigations. Returns a cancel function.
 */
export function afterSplash(cb: () => void): () => void {
  if (typeof document === "undefined") return () => {};
  if (!document.querySelector("[data-preloader]")) {
    cb();
    return () => {};
  }
  let fired = false;
  const fire = () => {
    if (fired) return;
    fired = true;
    mo.disconnect();
    window.clearTimeout(t);
    cb();
  };
  const mo = new MutationObserver(() => {
    if (!document.querySelector("[data-preloader]")) fire();
  });
  mo.observe(document.body, { childList: true, subtree: true });
  // The curtain starts opening ~0.6s in; start the hero as it opens.
  const t = window.setTimeout(fire, 700);
  return () => {
    fired = true;
    mo.disconnect();
    window.clearTimeout(t);
  };
}

/**
 * SplitText with masks that never clip ascenders/descenders (g, y, p, j) or side overhangs:
 * each mask gets breathing room via padding, cancelled out by an equal negative margin.
 */
export function splitMasked(
  target: Parameters<typeof SplitText.create>[0],
  vars: Parameters<typeof SplitText.create>[1],
) {
  const split = SplitText.create(target, vars);
  if (split.masks.length) {
    gsap.set(split.masks, {
      // Generous top room: tight display leading puts i-dots and t/f/l ascenders above the line box.
      paddingTop: "0.34em",
      paddingBottom: "0.26em",
      marginTop: "-0.34em",
      marginBottom: "-0.26em",
      // Italic glyphs lean past their advance width on both sides.
      paddingLeft: "0.16em",
      paddingRight: "0.16em",
      marginLeft: "-0.16em",
      marginRight: "-0.16em",
    });
  }
  return split;
}
