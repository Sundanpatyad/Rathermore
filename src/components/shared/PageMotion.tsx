"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { ScrollProgressRule } from "@/components/shared/KineticAnimations";

const COVER_MS = 700;
const REVEAL_MS = 750;
const LAYER_STAGGER_MS = 110;
const ROUTE_TIMEOUT_MS = 4000;
const EASE_IN_OUT = "cubic-bezier(0.76, 0, 0.24, 1)";

const HIDDEN_BELOW = "inset(100% 0% 0% 0%)";
const COVERING = "inset(0% 0% 0% 0%)";
const HIDDEN_ABOVE = "inset(0% 0% 100% 0%)";

/** Tileable white noise; alpha is driven by the noise itself so it reads as grain on dark. */
const PAGE_GRAIN_SVG = encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.4 0 0 0 -0.45'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
);

const PAGE_LABELS: Record<string, string> = {
  "": "Home",
  about: "About",
  contact: "Contact",
  work: "Work",
  services: "Services",
  blog: "Blog",
  career: "Careers",
  "privacy-policy": "Privacy",
  terms: "Terms",
};

function labelForPath(pathname: string) {
  const first = pathname.split("/").filter(Boolean)[0] ?? "";
  if (first in PAGE_LABELS) return PAGE_LABELS[first];
  return first.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Returns the internal route an anchor click should animate to, or null when the
 * browser (or Next's own handling) should take over: modified clicks, new tabs,
 * downloads, other origins, hash jumps on the same page, and same-path links.
 */
function transitionTarget(event: MouseEvent): URL | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;

  const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
  if (!anchor) return null;
  if (anchor.target && anchor.target !== "_self") return null;
  if (anchor.hasAttribute("download")) return null;
  if (anchor.getAttribute("rel")?.split(/\s+/).includes("external")) return null;

  let url: URL;
  try {
    url = new URL(anchor.href, window.location.href);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.origin !== window.location.origin) return null;
  if (url.pathname === window.location.pathname) return null;
  return url;
}

/**
 * Site-wide scroll progress rule plus a clip-path page transition.
 *
 * Internal link clicks are intercepted: a two-layer curtain (brand orange, then ink)
 * wipes up over the page with clip-path, the route changes underneath, and the curtain
 * wipes away to reveal the new page. Browser back/forward, modified clicks and
 * `prefers-reduced-motion` skip the animation and navigate normally.
 */
export function PageMotion({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const rootRef = useRef<HTMLDivElement>(null);
  const accentRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);
  const routeReadyRef = useRef<(() => void) | null>(null);

  // Resolve the pending transition as soon as the new route has committed.
  useEffect(() => {
    routeReadyRef.current?.();
    routeReadyRef.current = null;
  }, [pathname]);

  const run = useCallback(
    async (url: URL) => {
      const root = rootRef.current;
      const accent = accentRef.current;
      const ink = inkRef.current;
      const label = labelRef.current;
      if (!root || !accent || !ink || !label) {
        router.push(url.pathname + url.search + url.hash);
        return;
      }

      busyRef.current = true;
      const animations: Animation[] = [];
      const play = (el: HTMLElement, keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
        const animation = el.animate(keyframes, { fill: "both", ...options });
        animations.push(animation);
        return animation;
      };

      try {
        label.textContent = labelForPath(url.pathname);
        root.style.display = "block";

        // 1) Cover: orange leads, ink follows.
        play(accent, [{ clipPath: HIDDEN_BELOW }, { clipPath: COVERING }], {
          duration: COVER_MS,
          easing: EASE_IN_OUT,
        });
        const inkCover = play(ink, [{ clipPath: HIDDEN_BELOW }, { clipPath: COVERING }], {
          duration: COVER_MS,
          delay: LAYER_STAGGER_MS,
          easing: EASE_IN_OUT,
        });
        play(
          label,
          [
            { opacity: 0, transform: "translate3d(0, 28px, 0)" },
            { opacity: 1, transform: "translate3d(0, 0, 0)" },
          ],
          { duration: 420, delay: COVER_MS * 0.55, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
        await inkCover.finished;

        // 2) Swap the route while the screen is fully covered.
        const routeReady = new Promise<void>((resolve) => {
          routeReadyRef.current = resolve;
          window.setTimeout(resolve, ROUTE_TIMEOUT_MS);
        });
        router.push(url.pathname + url.search + url.hash);
        await routeReady;
        // Give the new page one paint plus a short beat so the reveal never shows a half-built frame.
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => window.setTimeout(resolve, 140))),
        );

        // 3) Reveal: ink leaves first, orange trails behind it.
        play(label, [{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "ease-out" });
        play(ink, [{ clipPath: COVERING }, { clipPath: HIDDEN_ABOVE }], {
          duration: REVEAL_MS,
          easing: EASE_IN_OUT,
        });
        const accentReveal = play(accent, [{ clipPath: COVERING }, { clipPath: HIDDEN_ABOVE }], {
          duration: REVEAL_MS,
          delay: LAYER_STAGGER_MS,
          easing: EASE_IN_OUT,
        });
        await accentReveal.finished;
      } finally {
        for (const animation of animations) animation.cancel();
        root.style.display = "";
        busyRef.current = false;
        routeReadyRef.current = null;
      }
    },
    [router],
  );

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (prefersReducedMotion()) return;
      const url = transitionTarget(event);
      if (!url) return;
      // Prevent in the capture phase so Next's <Link> handler (which checks defaultPrevented)
      // does not navigate on its own; other onClick handlers (e.g. closing the menu) still run.
      event.preventDefault();
      if (busyRef.current) return;
      void run(url);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [run]);

  return (
    <>
      <ScrollProgressRule />
      {children}
      <div
        ref={rootRef}
        aria-hidden
        data-header-ignore=""
        className="fixed inset-0 z-[9990] hidden"
        style={{ pointerEvents: "auto" }}
      >
        <div ref={accentRef} className="absolute inset-0 bg-[#FC5D01]" />
        <div ref={inkRef} className="absolute inset-0 overflow-hidden bg-[#0A0A0A]">
          {/* Faint blueprint grid (same 64px rhythm as the site grid), fading out toward the top */}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(243,239,232,0.085) 1px, transparent 1px), linear-gradient(to bottom, rgba(243,239,232,0.085) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
              backgroundPosition: "center center",
              WebkitMaskImage: "radial-gradient(ellipse 85% 80% at 30% 100%, #000 0%, rgba(0,0,0,0.35) 55%, transparent 100%)",
              maskImage: "radial-gradient(ellipse 85% 80% at 30% 100%, #000 0%, rgba(0,0,0,0.35) 55%, transparent 100%)",
            }}
          />
          {/* Fine film grain */}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              opacity: 0.12,
              mixBlendMode: "screen",
              backgroundImage: `url("data:image/svg+xml;utf8,${PAGE_GRAIN_SVG}")`,
              backgroundSize: "180px 180px",
            }}
          />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden px-6 pb-8 md:px-[100px] md:pb-12">
          <div
            ref={labelRef}
            className="text-[clamp(56px,13vw,220px)] font-bold leading-[0.92] tracking-[-0.045em] text-[#F3EFE8] opacity-0"
          />
        </div>
      </div>
    </>
  );
}
