"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import LocomotiveScroll from "locomotive-scroll";
import "locomotive-scroll/locomotive-scroll.css";

/**
 * Locomotive Scroll v5 smooth scrolling — powered by Lenis under the hood
 * so native window.scrollY stays in sync for sticky/pin sections.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const locoRef = useRef<LocomotiveScroll | null>(null);

  useEffect(() => {
    const locomotiveScroll = new LocomotiveScroll({
      lenisOptions: {
        lerp: 0.08,
        duration: 1.2,
        smoothWheel: true,
        touchMultiplier: 1.4,
      },
    });
    locoRef.current = locomotiveScroll;

    return () => {
      locomotiveScroll.destroy();
      locoRef.current = null;
    };
  }, []);

  useEffect(() => {
    locoRef.current?.resize();
  }, [pathname]);

  return <>{children}</>;
}
