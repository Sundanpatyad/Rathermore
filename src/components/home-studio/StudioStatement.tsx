"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  useGSAP,
} from "@/components/heroes/gsap";
import { createRope, smoothPath } from "./rope";

/**
 * Statement → reel, measured against the reference choreography at 1440×900:
 * - heading 10vw / line-height 1.1, line one indented 15.33vw
 * - words rise (line one) / drop (line two) with expo.out, 0.13s stagger; ~0.5s later
 *   line one's words slide right into the indent
 * - a thick brand ribbon draws in from the left edge and loops around the thumbnail
 * - the 16:9 thumbnail (5vw, 40.35vw wide) warps into the pinned 90vw frame: every edge point
 *   travels on its own delay (right side first, bottom last), so the sheet bends as it grows;
 *   starts when the thumb is 29% down the viewport and completes over 58% of a viewport of scroll
 * - brand duotone on the small card fades to full colour as it opens; corner crosses spin in
 * Everything is scroll-scrubbed, so scrolling back up collapses the frame into the thumbnail.
 */

const REEL = {
  desktop: {
    mp4: "/videos/rathermore-hero-real-projects-1080p30.mp4",
    webm: "/videos/rathermore-hero-real-projects-1080p30.webm",
    poster: "/videos/rathermore-hero-real-projects-poster.jpg",
  },
  mobile: {
    mp4: "/videos/rathermore-hero-real-projects-mobile-1080p30.mp4",
    webm: "/videos/rathermore-hero-real-projects-mobile-1080p30.webm",
    poster: "/videos/rathermore-hero-real-projects-mobile-poster.jpg",
  },
};

const BODY =
  "We bring strategy, identity, campaigns and growth systems under one roof. Every brand we take on gets a plan built from scratch, run on data and carried out with care, until the numbers actually move.";

const LINE_1 = ["Rather", "more,"];
const LINE_2 = ["never", "generic."];

type Rect = { x: number; y: number; w: number; h: number };
type Pt = [number, number];

/** Warp shape, fitted to the reference frames (see the per-point comment in `update`). */
const WARP_Y_LEAD = 0.6; // top edge finishes its vertical travel at 60% progress
const WARP_X_DELAY = 0.12; // bottom points start their horizontal travel this much later
const WARP_LEFT_BOW = 0.055; // left edge bows inward by this share of the frame width mid-way
const WARP_SAG = 0.05; // bottom edge sags by this share of the frame height mid-way

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Rounded-rect outline with a fixed number of points per side and per corner, so two outlines map 1:1. */
const EDGE_PTS = 18;
const ARC_PTS = 6;
function outline(r: Rect, radius: number): Pt[] {
  const rad = Math.min(radius, r.w / 2, r.h / 2);
  const pts: Pt[] = [];
  const edge = (ax: number, ay: number, bx: number, by: number) => {
    for (let i = 0; i < EDGE_PTS; i++) {
      const t = i / EDGE_PTS;
      pts.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
    }
  };
  const arc = (cx: number, cy: number, from: number) => {
    for (let i = 0; i < ARC_PTS; i++) {
      const a = from + (Math.PI / 2) * (i / ARC_PTS);
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
  };
  const { x, y, w, h } = r;
  edge(x + rad, y, x + w - rad, y); // top
  arc(x + w - rad, y + rad, -Math.PI / 2); // top-right
  edge(x + w, y + rad, x + w, y + h - rad); // right
  arc(x + w - rad, y + h - rad, 0); // bottom-right
  edge(x + w - rad, y + h, x + rad, y + h); // bottom
  arc(x + rad, y + h - rad, Math.PI / 2); // bottom-left
  edge(x, y + h - rad, x, y + rad); // left
  arc(x + rad, y + rad, Math.PI); // top-left
  return pts;
}

/** Ribbon path through the section, laid out on a 1440-wide reference and scaled to the live width. */
function ribbonPath(k: number, thumb: Rect, w: number) {
  // Reference-space point (1440-wide layout), a point relative to the live thumbnail, and a mixed one.
  const R = (x: number, y: number): Pt => [x * k, y * k];
  const T = (fx: number, fy: number): Pt => [
    thumb.x + thumb.w * fx,
    thumb.y + thumb.h * fy,
  ];
  const X = (x: number, fy: number): Pt => [x * k, thumb.y + thumb.h * fy];
  // A loose ellipse around the card, so the ring has no tight corners.
  const E = (deg: number): Pt => {
    const a = (deg * Math.PI) / 180;
    return T(0.5 + 0.66 * Math.cos(a), 0.5 + 0.9 * Math.sin(a));
  };
  // Phones: the card fills the width, so a ring round it would leave the screen. Instead the rope
  // slips in from the left just above the card, arcs over it, hugs its right edge, swings wide
  // underneath, tucks in behind it and leaves to the right below — all in big, even bends.
  if (w < 768) {
    const S = (fx: number, fy: number): Pt => [w * fx, thumb.y + thumb.h * fy];
    return smoothPath(
      [
        S(-0.25, -0.2),
        S(0.3, -0.16),
        S(0.78, -0.1),
        S(0.99, 0.3),
        S(0.95, 0.95),
        S(0.55, 1.28),
        S(0.12, 1.15),
        S(0.03, 0.6),
        S(0.35, 0.3),
        S(0.8, 0.85),
        S(1.0, 1.5),
        S(1.3, 1.75),
      ],
      Math.max(36, 0.11 * w),
    );
  }
  const pts: Pt[] = [
    R(-150, -10), // off the top-left corner, above the heading…
    R(362, 232), // …diving down-right straight through the "R" of line one (behind the glyph)…
    E(-45), // …and joining the ring at its top-right, already heading clockwise (one continuous curve)…
    E(10), // …down its right side…
    E(70),
    E(130), // …under it…
    E(185), // …up its left side…
    E(225),
    T(0.45, 0.12), // …then behind the card…
    T(1.1, 0.78),
    X(1250, 0.98), // …and out past the right edge in a long, low wave
    X(1600, 0.85),
  ];
  // smoothed along its length so no bend is tighter than ~a tenth of the layout width
  return smoothPath(pts, Math.max(60, 120 * k));
}

export function StudioStatement() {
  const rootRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [reel, setReel] = useState(REEL.desktop);

  useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches) setReel(REEL.mobile);
  }, []);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const reduce = prefersReducedMotion();
      const q = gsap.utils.selector(root);
      const thumb = q(".js-thumb")[0] as HTMLElement;
      const frame = q(".js-frame")[0] as HTMLElement;
      const container = q(".js-frame-container")[0] as HTMLElement;
      const card = q(".js-card")[0] as HTMLElement;
      const media = q(".js-card-media")[0] as HTMLElement;
      const tint = q(".js-card-tint")[0] as HTMLElement;
      const video = q(".js-card-video")[0] as HTMLVideoElement;
      const svg = root.querySelector<SVGSVGElement>(".js-ribbon");
      const ribbonPaths = Array.from(
        root.querySelectorAll<SVGPathElement>(".js-ribbon path"),
      );
      if (!thumb || !frame || !container || !card) return;
      // The rope itself: a lit 3D tube in WebGL. The SVG strokes stay only as the fallback.
      const ropeCanvas = root.querySelector<HTMLCanvasElement>(".js-rope");
      const rope = ropeCanvas ? createRope(ropeCanvas) : null;
      if (rope && svg) svg.style.visibility = "hidden";
      if (!rope && ropeCanvas) ropeCanvas.style.display = "none";

      // ── 1 · heading reveal + line-one slide ──────────────────────────────
      const l1 = q(".js-w1") as HTMLElement[];
      const l2 = q(".js-w2") as HTMLElement[];
      const indent = () =>
        parseFloat(
          getComputedStyle(q(".js-line1")[0] as HTMLElement).paddingLeft,
        ) || 0;
      if (!reduce) {
        gsap.set(l1, { yPercent: 100, x: () => -indent() });
        gsap.set(l2, { yPercent: -100 });
        const words = [...l1, ...l2];
        const tl = gsap.timeline({
          paused: true,
          scrollTrigger: {
            trigger: q(".js-title")[0],
            start: "top 98%",
            once: true,
            onEnter: () => tl.play(),
          },
        });
        words.forEach((w, i) =>
          tl.to(w, { yPercent: 0, duration: 1.05, ease: "expo.out" }, i * 0.13),
        );
        tl.to(
          l1,
          { x: 0, duration: 0.7, ease: "power3.inOut", stagger: 0.07 },
          0.5,
        );

        // Slow parallax on the whole heading block.
        gsap.to(q(".js-title-inner")[0], {
          y: () => -0.05 * (root.offsetHeight + window.innerHeight),
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
      }

      // ── 2 · pin the target frame (the card snaps onto it) ────────────────
      const frameTop = () =>
        (window.innerHeight - frame.offsetHeight) / 2 +
        Math.min(48, window.innerWidth * 0.033);
      ScrollTrigger.create({
        trigger: frame,
        start: () => `top ${frameTop()}px`,
        endTrigger: container,
        end: () => `bottom ${frameTop() + frame.offsetHeight}px`,
        pin: true,
        pinSpacing: false,
        invalidateOnRefresh: true,
      });

      // ── 3 · ribbon geometry + draw-on ─────────────────────────────────────
      let ribbonLen = 1;
      const layoutRibbon = () => {
        if (!svg) return;
        const sr = root.getBoundingClientRect();
        const tr = thumb.getBoundingClientRect();
        const w = root.clientWidth;
        svg.setAttribute("viewBox", `0 0 ${w} ${root.offsetHeight}`);
        const d = ribbonPath(
          w / 1440,
          {
            x: tr.left - sr.left,
            y: tr.top - sr.top,
            w: tr.width,
            h: tr.height,
          },
          w,
        );
        ribbonPaths.forEach((p) => p.setAttribute("d", d));
        ribbonLen = ribbonPaths[0]?.getTotalLength() || 1;
        if (rope && ribbonPaths[0])
          rope.setPath(ribbonPaths[0], Math.max(7, w * 0.0115));
        ribbonPaths.forEach((p) => {
          p.style.strokeDasharray = `${ribbonLen} ${ribbonLen}`;
        });
      };
      layoutRibbon();
      // Draws over a long stretch of scroll (heading half-way up → thumbnail 40% down the viewport),
      // with scrub smoothing so it trails the scroll instead of snapping to it.
      const ribbonDraw = { p: 0 };
      // The canvas is only a viewport tall: it rides down the section with the scroll and draws the
      // slice of the rope that is on screen.
      const drawRope = () => {
        if (!rope || !ropeCanvas) return;
        const rh = root.offsetHeight;
        const h = Math.min(window.innerHeight, rh);
        const top = Math.min(
          Math.max(-root.getBoundingClientRect().top, 0),
          rh - h,
        );
        ropeCanvas.style.height = `${h}px`;
        ropeCanvas.style.transform = `translate3d(0, ${top}px, 0)`;
        rope.render(ribbonDraw.p, top, root.clientWidth, h);
      };
      const applyRibbon = () => {
        if (rope) return drawRope();
        const off = ribbonLen * (1 - ribbonDraw.p);
        ribbonPaths.forEach((p) => (p.style.strokeDashoffset = String(off)));
      };
      const thumbTopInRoot = () =>
        thumb.getBoundingClientRect().top - root.getBoundingClientRect().top;
      gsap.to(ribbonDraw, {
        p: 1,
        ease: "none",
        onUpdate: applyRibbon,
        scrollTrigger: {
          trigger: root,
          start: () => `top ${window.innerHeight * 0.55}px`,
          // done by the time the thumbnail starts opening (it warps from 29% down the viewport), so the
          // rope has already looped the card and swept out past the right edge before the card grows
          end: () => `top ${window.innerHeight * 0.4 - thumbTopInRoot()}px`,
          scrub: reduce ? true : 1.6,
          invalidateOnRefresh: true,
          onRefresh: () => {
            layoutRibbon();
            applyRibbon();
          },
        },
      });
      applyRibbon();

      // ── 4 · thumbnail → frame warp, every frame while on screen ──────────
      const crosses = q(".js-cross");
      gsap.set(crosses, { scale: 0, rotate: 0 });
      let crossesOn = false;
      let lastKey = "";

      const update = () => {
        drawRope();
        const vh = window.innerHeight;
        const sr = root.getBoundingClientRect();
        const tr = thumb.getBoundingClientRect();
        const fr = frame.getBoundingClientRect();
        const p = clamp01((0.29 * vh - tr.top) / (0.58 * vh));

        const from: Rect = {
          x: tr.left - sr.left,
          y: tr.top - sr.top,
          w: tr.width,
          h: tr.height,
        };
        const to: Rect = {
          x: fr.left - sr.left,
          y: fr.top - sr.top,
          w: fr.width,
          h: fr.height,
        };
        const key = `${p.toFixed(4)}|${from.y.toFixed(1)}|${to.y.toFixed(1)}|${to.w}`;
        if (key === lastKey) return;
        lastKey = key;

        const r0 = Math.max(10, tr.width * 0.024);
        const r1 = Math.max(14, fr.width * 0.014);
        const a = outline(from, r0);
        const b = outline(to, r1);

        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        const pts: Pt[] = a.map((pa, i) => {
          const pb = b[i];
          // Measured on the reference at ~60% progress: the top edge has already landed, the bottom
          // is ~70% there, the right side ~73% (top) / ~58% (bottom) across, the left edge bows ~5% in
          // and the bottom edge sags. So x and y run on separate per-point curves.
          const nx = clamp01((pb[0] - to.x) / to.w);
          const ny = clamp01((pb[1] - to.y) / to.h);
          let tx = p;
          let ty = p;
          if (!reduce) {
            ty = easeInOutCubic(
              clamp01(p / (WARP_Y_LEAD + (1 - WARP_Y_LEAD) * ny)),
            );
            tx = easeInOutCubic(
              clamp01((p - WARP_X_DELAY * ny) / (1 - WARP_X_DELAY)),
            );
          }
          const bow = reduce
            ? 0
            : Math.sin(Math.PI * tx) * WARP_LEFT_BOW * to.w * (1 - nx);
          const sag = reduce
            ? 0
            : Math.sin(Math.PI * ty) *
              WARP_SAG *
              to.h *
              Math.sin(Math.PI * nx) *
              ny;
          const x = pa[0] + (pb[0] - pa[0]) * tx + bow;
          const y = pa[1] + (pb[1] - pa[1]) * ty + sag;
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          return [x, y];
        });

        const bw = Math.max(1, maxX - minX);
        const bh = Math.max(1, maxY - minY);
        card.style.transform = `translate3d(${minX}px, ${minY}px, 0)`;
        card.style.width = `${bw}px`;
        card.style.height = `${bh}px`;
        card.style.clipPath = `polygon(${pts.map(([x, y]) => `${(x - minX).toFixed(1)}px ${(y - minY).toFixed(1)}px`).join(",")})`;

        // Duotone on the small card, full colour once it opens up.
        const c = clamp01(p / 0.6);
        if (tint) tint.style.opacity = String(1 - c);
        if (media)
          media.style.filter = `grayscale(${(1 - c).toFixed(3)}) contrast(${(1 + 0.15 * (1 - c)).toFixed(3)})`;

        if (p >= 0.995 && !crossesOn) {
          crossesOn = true;
          gsap.to(crosses, {
            scale: 1,
            rotate: 180,
            duration: 0.6,
            ease: "power3.out",
            stagger: 0.04,
            overwrite: true,
          });
        } else if (p < 0.98 && crossesOn) {
          crossesOn = false;
          gsap.to(crosses, {
            scale: 0,
            rotate: 0,
            duration: 0.4,
            ease: "power2.in",
            overwrite: true,
          });
        }
      };

      // React does not always reflect `muted` to the DOM; autoplay is refused without it.
      if (video) {
        video.muted = true;
        video.defaultMuted = true;
      }
      let active = false;
      const io = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting && !active) {
            active = true;
            gsap.ticker.add(update);
            video?.play().catch(() => {});
          } else if (!e.isIntersecting && active) {
            active = false;
            gsap.ticker.remove(update);
            video?.pause();
          }
        },
        { rootMargin: "200px 0px" },
      );
      io.observe(root);
      update();
      const onResize = () => {
        lastKey = "";
        update();
      };
      window.addEventListener("resize", onResize);

      return () => {
        io.disconnect();
        gsap.ticker.remove(update);
        window.removeEventListener("resize", onResize);
        rope?.destroy();
      };
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className="relative isolate">
      {/* Ribbon: a shaded tube that draws in from the left and wraps the thumbnail (behind the copy) */}
      <canvas
        className="js-rope pointer-events-none absolute left-0 top-0 -z-10 w-full"
        aria-hidden
      />
      <svg
        className="js-ribbon pointer-events-none absolute inset-0 -z-10 h-full w-full overflow-visible"
        aria-hidden
      >
        <path
          fill="none"
          stroke="#C94A02"
          strokeLinecap="round"
          style={{ strokeWidth: "max(1.9vw, 12px)" }}
        />
        <path
          fill="none"
          stroke="var(--brand)"
          strokeLinecap="round"
          style={{ strokeWidth: "max(1.55vw, 10px)" }}
        />
        <path
          fill="none"
          stroke="#FF9F66"
          strokeOpacity="0.55"
          strokeLinecap="round"
          style={{
            strokeWidth: "max(0.45vw, 3px)",
            transform: "translate(-0.25vw, -0.35vw)",
          }}
        />
      </svg>

      <div className="relative px-[5vw] pt-[22vw] md:pt-[13.47vw]">
        {/* Heading */}
        <h2 className="js-title font-sans text-[max(13vw,52px)] font-normal leading-[1.1] tracking-[-0.02em] text-[var(--rm-text)] md:-ml-[0.28vw] md:text-[10vw]">
          <span className="js-title-inner block">
            <span className="js-line1 block overflow-hidden pl-[15.33vw] pb-[0.14em] -mb-[0.14em]">
              {LINE_1.map((w, i) => (
                <span
                  key={w}
                  className="js-w1 inline-block will-change-transform"
                >
                  {w}
                  {i < LINE_1.length - 1 ? " " : ""}
                </span>
              ))}
            </span>
            <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em]">
              {LINE_2.map((w, i) => (
                <span
                  key={w}
                  className="js-w2 inline-block will-change-transform"
                >
                  {w}
                  {i < LINE_2.length - 1 ? " " : ""}
                </span>
              ))}
            </span>
          </span>
        </h2>

        {/* Copy (right) + thumbnail (left) */}
        <div className="relative mt-[10vw] md:mt-[5.97vw]">
          <div className="md:ml-[45.97vw] md:w-[44vw]">
            <p className="font-inter text-[17px] leading-[1.5] text-[var(--rm-text)] md:text-[max(1.39vw,16px)]">
              {BODY}
            </p>
            <Link
              href="/about"
              className="group mt-[max(2.2vw,24px)] inline-flex h-[49px] items-center gap-3 rounded-full bg-[var(--rm-text)] pl-6 pr-7 font-inter text-[13px] font-medium uppercase tracking-[0.04em] text-[var(--rm-page)]"
            >
              <span className="size-[7px] rounded-full bg-[var(--brand)] transition-transform duration-300 group-hover:scale-[1.8]" />
              Our approach
            </Link>
          </div>
          <div
            className="js-thumb pointer-events-none mt-[9vw] aspect-[581/327] w-full md:absolute md:left-0 md:top-[4.8vw] md:mt-0 md:w-[40.35vw]"
            aria-hidden
          />
        </div>

        {/* Target frame: pinned while the card fills it; holds for one viewport */}
        <div className="js-frame-container relative mt-[6vw] h-[calc(min(48px,3.3vw)+min(144vw,72svh)+100svh)] md:-mt-[2.4vw] md:h-[calc(min(48px,3.3vw)+min(45vw,100svh-160px)+100svh)]">
          <div className="js-frame pointer-events-none relative z-[3] mt-[min(48px,3.3vw)] h-[min(144vw,72svh)] w-full md:h-[min(45vw,calc(100svh-160px))]">
            {/* Corner crosses */}
            {(["top", "bottom"] as const).map((row) => (
              <div
                key={row}
                className={`absolute inset-x-0 hidden justify-between md:flex ${row === "top" ? "-top-[2vw]" : "-bottom-[2vw]"}`}
              >
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="js-cross relative block size-[14px] -translate-x-1/2 first:translate-x-0 last:translate-x-0"
                  >
                    <span className="absolute left-1/2 top-0 h-full w-[1.5px] -translate-x-1/2 bg-[var(--rm-text)]" />
                    <span className="absolute left-0 top-1/2 h-[1.5px] w-full -translate-y-1/2 bg-[var(--rm-text)]" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* The card: drawn on top, positioned + warped every frame between thumb and frame */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Play the Rathermore showreel"
        className="js-card absolute left-0 top-0 z-[2] block overflow-hidden bg-black will-change-[transform,clip-path]"
        style={{ width: 0, height: 0 }}
      >
        <span className="js-card-media absolute inset-0 block">
          <video
            key={reel.mp4}
            className="js-card-video absolute inset-0 h-full w-full object-contain md:object-cover"
            poster={reel.poster}
            muted
            loop
            playsInline
            autoPlay
            preload="metadata"
            aria-hidden
          >
            <source src={reel.webm} type="video/webm" />
            <source src={reel.mp4} type="video/mp4" />
          </video>
        </span>
        {/* Duotone: screen lifts the greyscale video's shadows to brand orange, highlights stay light */}
        <span className="js-card-tint pointer-events-none absolute inset-0 block bg-[var(--brand)] mix-blend-screen" />
      </button>

      {open ? (
        <ReelModal
          src={reel.mp4}
          poster={reel.poster}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </section>
  );
}

function ReelModal({
  src,
  poster,
  onClose,
}: {
  src: string;
  poster: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[200] grid place-items-center bg-black/90 p-4 md:p-10"
      role="dialog"
      aria-modal="true"
      aria-label="Rathermore showreel"
      onClick={onClose}
      data-lenis-prevent
    >
      <video
        className="max-h-full w-full max-w-[1600px] rounded-[16px]"
        src={src}
        poster={poster}
        controls
        autoPlay
        playsInline
        onClick={(e) => e.stopPropagation()}
      />
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 rounded-full bg-white px-5 py-2 font-inter text-[12px] font-semibold uppercase tracking-[0.1em] text-black md:right-8 md:top-8"
      >
        Close
      </button>
    </div>,
    document.body,
  );
}
