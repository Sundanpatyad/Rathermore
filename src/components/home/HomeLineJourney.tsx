"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Orange strokes that live in the page, not on the viewport.
 * They scroll with their section the way Lusion's line does:
 * the depth curve draws through the cards and runs off the screen,
 * the FAQ curve draws in from the left and runs off the right.
 */
export function HomeLineJourney() {
  const [root, setRoot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const find = () => document.querySelector<HTMLElement>("[data-frame-root]");
    const existing = find();
    if (existing) {
      setRoot(existing);
      return;
    }
    const id = window.setInterval(() => {
      const next = find();
      if (!next) return;
      setRoot(next);
      window.clearInterval(id);
    }, 200);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!root) return;
    let raf = 0;
    const tick = () => {
      const svg = document.querySelector<SVGSVGElement>("[data-home-line]");
      const depthPath = svg?.querySelector<SVGPathElement>('[data-line="depth"]') ?? null;
      const faqPath = svg?.querySelector<SVGPathElement>('[data-line="faq"]') ?? null;
      if (!svg || !depthPath || !faqPath) {
        raf = requestAnimationFrame(tick);
        return;
      }
      try {

      const rootBox = root.getBoundingClientRect();
      const designW = parseFloat(root.style.width) || 1920;
      const designH = parseFloat(root.style.height) || rootBox.height;
      const scale = rootBox.width / designW || 1;
      svg.setAttribute("viewBox", `0 0 ${designW} ${designH}`);

      const toDesign = (el: HTMLElement) => {
        const r = el.getBoundingClientRect();
        return {
          x: (r.left - rootBox.left) / scale,
          y: (r.top - rootBox.top) / scale,
          w: r.width / scale,
          h: r.height / scale,
          top: r.top,
          bottom: r.bottom,
        };
      };
      const clamp = (n: number) => Math.min(1, Math.max(0, n));
      const vh = window.innerHeight;

      const depthEl = document.querySelector<HTMLElement>("[data-brand-grid-3d]");
      const faqEl = document.querySelector<HTMLElement>("[data-faq-interactive]");
      const contactEl = document.querySelector<HTMLElement>("[data-contact-form]");

      if (depthEl) {
        const d = toDesign(depthEl);
        // Both ends sit past the screen so the stroke is cut by the edges, not parked on the cards.
        depthPath.setAttribute(
          "d",
          `M ${designW + 520} ${d.y + d.h * 0.02} C ${designW * 0.7} ${d.y - 80}, ${designW * 0.28} ${d.y + d.h * 0.7}, ${-560} ${d.y + d.h * 1.05}`,
        );
        const len = depthPath.getTotalLength();
        // 0 as the section enters the bottom of the view, 1 as it leaves the top — the full stroke is done by then.
        const travel = vh + (d.bottom - d.top);
        const p = clamp((vh - d.top) / travel);
        depthPath.style.strokeDasharray = `${len}`;
        depthPath.style.strokeDashoffset = `${(len * (1 - p)).toFixed(1)}`;
      }

      if (faqEl) {
        const f = toDesign(faqEl);
        const c = contactEl ? toDesign(contactEl) : null;
        const endY = c ? c.y + c.h * 0.35 : f.y + f.h * 0.8;
        faqPath.setAttribute(
          "d",
          `M ${-160} ${f.y + f.h * 0.22} C ${designW * 0.28} ${f.y - 40}, ${designW * 0.62} ${f.y + f.h * 0.85}, ${designW + 260} ${endY}`,
        );
        const len = faqPath.getTotalLength();
        const blockBottom = c ? c.bottom : f.bottom;
        const travel = vh + (blockBottom - f.top);
        const p = clamp((vh - f.top) / travel);
        const windowLen = len * 0.62;
        faqPath.style.strokeDasharray = `${windowLen} ${len}`;
        faqPath.style.strokeDashoffset = `${(len - p * (len + windowLen)).toFixed(1)}`;
      }
      } catch {
        /* keep the last good stroke if a frame measures mid-layout */
      }

      raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", tick, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", tick);
    };
  }, [root]);

  if (!root) return null;

  return createPortal(
    <svg
      data-home-line="1"
      aria-hidden
      fill="none"
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 4,
        overflow: "visible",
      }}
    >
      <path data-line="depth" d="" stroke="#FC5D02" strokeWidth="46" strokeLinecap="round" />
      <path data-line="faq" d="" stroke="#FC5D02" strokeWidth="46" strokeLinecap="round" />
    </svg>,
    root,
  );
}
