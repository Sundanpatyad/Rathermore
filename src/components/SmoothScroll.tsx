"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import LocomotiveScroll from "locomotive-scroll";
import "locomotive-scroll/locomotive-scroll.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Locomotive Scroll v5 (Lenis) — softer lerp, anchored hash links,
 * and resize sync so layout shifts don’t feel jumpy.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const locoRef = useRef<LocomotiveScroll | null>(null);

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // One clock for everything: Lenis is stepped by GSAP's ticker (first, before any animation reads
    // the scroll), so pinned and scrubbed sections move in the same frame as the page and never shake.
    gsap.registerPlugin(ScrollTrigger);
    gsap.ticker.lagSmoothing(0);
    // a phone's address bar showing/hiding mustn't re-measure (and briefly un-pin) every pinned section
    ScrollTrigger.config({ ignoreMobileResize: true });
    const locomotiveScroll = new LocomotiveScroll({
      initCustomTicker: (render: () => void) => gsap.ticker.add(render, false, true),
      destroyCustomTicker: (render: () => void) => gsap.ticker.remove(render),
      lenisOptions: reduce
        ? {
            lerp: 1,
            duration: 0,
            smoothWheel: false,
          }
        : {
            lerp: 0.055,
            duration: 1.45,
            smoothWheel: true,
            wheelMultiplier: 0.85,
            touchMultiplier: 1.55,
            syncTouch: true,
            easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          },
    });
    locoRef.current = locomotiveScroll;

    // Lenis owns the scroll. Without this, a fast flick jumps past
    // ScrollTrigger's start line and card effects never fire.
    const lenis = (
      locomotiveScroll as unknown as {
        lenisInstance?: { on: (e: string, cb: () => void) => void; off: (e: string, cb: () => void) => void };
      }
    ).lenisInstance;
    const syncScroll = () => ScrollTrigger.update();
    lenis?.on("scroll", syncScroll);
    // shared with sections that drive the scroll themselves (the home "what we do" film's autoplay)
    (window as unknown as { __rmLenis?: unknown }).__rmLenis = lenis;
    requestAnimationFrame(() => ScrollTrigger.refresh());

    const onAnchorClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const id = href.slice(1);
      const el = document.getElementById(id) || document.querySelector(`[data-node-id="${id}"]`);
      if (!el) return;
      event.preventDefault();
      locomotiveScroll.scrollTo(el as HTMLElement, {
        offset: -72,
        duration: reduce ? 0 : 1.35,
      });
    };

    const onLoadResize = () => locomotiveScroll.resize();
    document.addEventListener("click", onAnchorClick);
    window.addEventListener("load", onLoadResize);
    window.addEventListener("resize", onLoadResize);

    return () => {
      lenis?.off("scroll", syncScroll);
      document.removeEventListener("click", onAnchorClick);
      window.removeEventListener("load", onLoadResize);
      window.removeEventListener("resize", onLoadResize);
      locomotiveScroll.destroy();
      locoRef.current = null;
      delete (window as unknown as { __rmLenis?: unknown }).__rmLenis;
    };
  }, []);

  useEffect(() => {
    const loco = locoRef.current;
    if (!loco) return;
    // New route: settle layout, then ease to top.
    requestAnimationFrame(() => {
      loco.resize();
      loco.scrollTo(0, { duration: 0 });
    });
  }, [pathname]);

  return <>{children}</>;
}
