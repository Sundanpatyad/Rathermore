"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { createVideoMeshRenderer, easeInOutCubic } from "./StatementVideoMesh";

/**
 * Mobile / small-screen counterpart to StatementExpandSection.
 * Pins via fixed/absolute switching (safe with overflow-x & LocomotiveScroll) and scrubs
 * the shared WebGL subdivided video mesh from compact preview into an immersive showcase.
 */
export function StatementExpandMobile() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const headerGroupRef = useRef<HTMLDivElement>(null);
  const topMetaRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const ribbonSvgRef = useRef<SVGSVGElement>(null);
  const ribbonRef = useRef<SVGPathElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const cornersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const renderer = createVideoMeshRenderer(canvas, video, "/images/fills/statement-wave-h.webp");

    const tryPlay = () => {
      if (video.paused) {
        video.play().catch(() => { });
      }
    };
    tryPlay();
    window.addEventListener("touchstart", tryPlay, { once: true, passive: true });
    window.addEventListener("pointerdown", tryPlay, { once: true, passive: true });

    let raf = 0;
    let running = true;
    let lastTime = performance.now();
    let smoothOffset = -1;
    let prevT = 0;
    let smoothVel = 0;
    let lastW = -1;
    let lastH = -1;

    const sync = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const section = sectionRef.current;
      const stage = stageRef.current;
      const headerGroup = headerGroupRef.current;
      const topMeta = topMetaRef.current;
      const headline = headlineRef.current;
      const copy = copyRef.current;
      const ribbonSvg = ribbonSvgRef.current;
      const ribbon = ribbonRef.current;
      const overlay = overlayRef.current;
      const corners = cornersRef.current;
      if (!section || !stage) return;

      const headerEl = document.querySelector("header");
      const headerH = headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 64;
      const viewW = window.innerWidth;
      const viewH = Math.max(window.innerHeight - headerH, 420);
      const rect = section.getBoundingClientRect();
      const totalH = section.offsetHeight;
      const maxOffset = Math.max(totalH - viewH, 1);

      if (rect.top > headerH) {
        stage.style.position = "absolute";
        stage.style.top = "0";
        stage.style.bottom = "auto";
      } else if (rect.bottom < window.innerHeight) {
        stage.style.position = "absolute";
        stage.style.top = `${totalH - viewH}px`;
        stage.style.bottom = "auto";
      } else {
        stage.style.position = "fixed";
        stage.style.top = `${headerH}px`;
        stage.style.bottom = "auto";
      }

      if (viewW !== lastW || viewH !== lastH) {
        lastW = viewW;
        lastH = viewH;
        stage.style.left = "0";
        stage.style.right = "0";
        stage.style.width = `${viewW}px`;
        stage.style.height = `${viewH}px`;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(viewW * dpr);
        canvas.height = Math.round(viewH * dpr);
      }

      const targetOffset = Math.min(Math.max(headerH - rect.top, 0), maxOffset);
      if (smoothOffset < 0) {
        smoothOffset = targetOffset;
      } else {
        const lerpAlpha = 1 - Math.exp(-26 * dt);
        smoothOffset += (targetOffset - smoothOffset) * lerpAlpha;
        if (Math.abs(targetOffset - smoothOffset) < 0.1) smoothOffset = targetOffset;
      }

      const offset = smoothOffset;
      const p = offset / maxOffset;
      const expandRaw = Math.min(Math.max(p / 0.54, 0), 1);
      const t = easeInOutCubic(expandRaw);

      // Directional scroll velocity (-1 closing squeeze <-> +1 opening wave).
      const instVel = dt > 0.001 ? Math.max(-1.4, Math.min(1.4, ((t - prevT) / dt) * 0.45)) : 0;
      prevT = t;
      smoothVel += (instVel - smoothVel) * (1 - Math.exp(-10 * dt));

      // Compute preview card rect cleanly below the copy block with minimal equal top/bottom spacing.
      const padX = viewW < 400 ? 16 : 22;
      const headerBottom = headerGroup ? headerGroup.offsetTop + headerGroup.offsetHeight : Math.round(viewH * 0.44);
      const gapY = 20;

      const startX = padX;
      const startW = viewW - padX * 2;
      const startY = Math.round(headerBottom + gapY);
      const startH = Math.round(Math.max(200, viewH - startY - gapY));

      const endX = 10;
      const endY = 10;
      const endW = viewW - 20;
      const endH = viewH - 20;

      if (overlay) {
        overlay.style.left = `${endX}px`;
        overlay.style.top = `${endY}px`;
        overlay.style.width = `${endW}px`;
        overlay.style.height = `${endH}px`;
      }

      section.dataset.statementMobileProgress = p.toFixed(3);

      // Text exits smoothly upward ahead of the expanding video mesh.
      const exitDist = offset * 0.85;
      if (topMeta) {
        topMeta.style.transform = `translate3d(0, ${(-exitDist * 0.75).toFixed(2)}px, 0)`;
        topMeta.style.opacity = `${Math.max(0, 1 - t * 3.0).toFixed(3)}`;
      }
      if (headline) {
        headline.style.transform = `translate3d(0, ${(-exitDist * 0.9).toFixed(2)}px, 0)`;
        headline.style.opacity = `${Math.max(0, 1 - t * 2.5).toFixed(3)}`;
      }
      if (copy) {
        copy.style.transform = `translate3d(0, ${(-exitDist).toFixed(2)}px, 0)`;
        copy.style.opacity = `${Math.max(0, 1 - t * 2.4).toFixed(3)}`;
        copy.style.pointerEvents = t > 0.35 ? "none" : "auto";
      }

      if (ribbon && ribbonSvg) {
        const dashLen = 1400;
        const draw = Math.min(1, 0.46 + expandRaw * 0.54);
        ribbon.style.strokeDashoffset = `${(dashLen * (1 - draw)).toFixed(1)}`;
        const ribbonFade = 1 - Math.min(Math.max((t - 0.6) / 0.3, 0), 1);
        ribbonSvg.style.opacity = `${(0.9 * ribbonFade).toFixed(3)}`;
      }

      renderer.render({
        stageW: viewW,
        stageH: viewH,
        rect: {
          x: startX + (endX - startX) * t,
          y: startY + (endY - startY) * t,
          w: startW + (endW - startW) * t,
          h: startH + (endH - startH) * t,
        },
        t,
        smoothVel,
        radius: 16 + 6 * t,
        deformScale: Math.max(0.28, viewW / 1150),
      });

      if (overlay) {
        const reveal = Math.min(Math.max((t - 0.65) / 0.3, 0), 1);
        const easedReveal = easeInOutCubic(reveal);
        overlay.style.opacity = `${easedReveal.toFixed(3)}`;
        overlay.style.transform = `translate3d(0, ${(16 * (1 - easedReveal)).toFixed(1)}px, 0)`;
        overlay.style.pointerEvents = easedReveal > 0.55 ? "auto" : "none";
      }

      if (corners) {
        const cornerAlpha = Math.min(Math.max((t - 0.8) / 0.18, 0), 1);
        corners.style.opacity = `${cornerAlpha.toFixed(3)}`;
      }
    };

    const loop = (now: number) => {
      if (!running) return;
      sync(now);
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);

    return () => {
      running = false;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("touchstart", tryPlay);
      window.removeEventListener("pointerdown", tryPlay);
      renderer.destroy();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      data-statement-mobile="1"
      className="relative overflow-x-clip bg-transparent"
      style={{ height: "235vh", minHeight: 1320 }}
    >
      {/* Hidden looping showreel video feeding the WebGL curved mesh */}
      <video
        ref={videoRef}
        src="/videos/showreel.mp4"
        poster="/images/fills/statement-wave-h.webp"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="pointer-events-none absolute h-px w-px opacity-0"
      />

      <div
        ref={stageRef}
        className="overflow-hidden"
        style={{ position: "absolute", top: 0, left: 0, right: 0, willChange: "transform" }}
      >
        {/* Sweeping orange arc behind headline into preview card */}
        <svg
          ref={ribbonSvgRef}
          viewBox="0 0 400 760"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path
            ref={ribbonRef}
            d="M -20 18 C 90 110, 155 245, 130 430 C 105 600, 265 650, 430 515"
            stroke="#FC5D01"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray="1400"
            strokeDashoffset="760"
            opacity="0.9"
          />
        </svg>

        {/* Flow-measured top meta + headline + statement copy (never overlaps preview card) */}
        <div ref={headerGroupRef} className="relative z-10 px-4 pt-3 sm:px-6 sm:pt-4">
          <div
            ref={topMetaRef}
            className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0A0A0A]/45"
            style={{ willChange: "transform, opacity" }}
          >
            <span>+</span>
            <span>Scroll to explore</span>
            <span>+</span>
          </div>

          <h2
            ref={headlineRef}
            className="mt-3 text-left font-medium text-[#0A0A0A]"
            style={{
              fontSize: "clamp(36px, 10.6vw, 56px)",
              lineHeight: 0.99,
              letterSpacing: "-0.03em",
              willChange: "transform, opacity",
            }}
          >
            <span className="block" style={{ paddingLeft: "clamp(42px, 15vw, 108px)" }}>
              Bold Ideas,
            </span>
            <span className="block">Built to Scale</span>
          </h2>

          <div
            ref={copyRef}
            className="mt-3.5 max-w-[480px]"
            style={{ willChange: "transform, opacity" }}
          >
            <p
              className="font-medium text-[#0A0A0A]"
              style={{
                fontSize: "clamp(14px, 3.85vw, 18px)",
                lineHeight: 1.36,
                letterSpacing: "-0.015em",
              }}
            >
              We don&apos;t do generic. Every Brand we touch gets a strategy built from scratch,
              obsessed with data and executed with precision, until the numbers actually move.
            </p>
            <Link
              href="/contact"
              className="rm-statement-pill mt-3.5 inline-flex h-10 items-center gap-2.5 rounded-full border border-[#0A0A0A]/12 bg-white px-4 text-[12px] font-semibold uppercase tracking-[0.05em] text-[#0A0A0A] shadow-[0_8px_22px_rgba(10,10,10,0.06)]"
            >
              <span className="inline-block h-2 w-2 rounded-full bg-[#FC5D01]" />
              Our Approach
            </Link>
          </div>
        </div>

        {/* Full-stage WebGL canvas rendering the curved & squeezed rounded video mesh */}
        <canvas
          ref={canvasRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          style={{ filter: "drop-shadow(0 18px 34px rgba(0, 0, 0, 0.22))" }}
        />

        {/* Centered showcase overlay revealed once mesh settles full-screen */}
        <div
          ref={overlayRef}
          className="absolute z-20 flex flex-col items-center justify-center px-6 text-center opacity-0"
          style={{ willChange: "transform, opacity" }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur-md">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#FC5D01]" />
            Built To Move Numbers
          </span>
          <h2
            className="mt-4 font-bold text-white"
            style={{
              fontSize: "clamp(28px, 7.8vw, 44px)",
              lineHeight: 1.06,
              letterSpacing: "-0.025em",
            }}
          >
            We don&apos;t do generic.
          </h2>
          <p
            className="mt-3 max-w-[440px] font-medium text-white/90"
            style={{
              fontSize: "clamp(14px, 3.8vw, 18px)",
              lineHeight: 1.4,
            }}
          >
            Every Brand we touch gets a strategy built from scratch, obsessed with data and
            executed with precision, until the numbers actually move.
          </p>
          <Link
            href="/contact"
            className="rm-statement-pill mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-[#FC5D01] px-6 text-[14px] font-semibold text-white shadow-[0_12px_28px_rgba(252,93,1,0.35)]"
          >
            Start your project ↗
          </Link>
        </div>

        {/* Corner "+" crosshair frame */}
        <div
          ref={cornersRef}
          aria-hidden
          className="pointer-events-none absolute inset-0 z-20 opacity-0"
        >
          {[
            { left: 16, top: 14 },
            { right: 16, top: 14 },
            { left: 16, bottom: 14 },
            { right: 16, bottom: 14 },
          ].map((pos, idx) => (
            <span
              key={idx}
              style={{
                position: "absolute",
                ...pos,
                color: "rgba(255, 255, 255, 0.7)",
                fontSize: 14,
                fontWeight: 600,
                lineHeight: 1,
              }}
            >
              +
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
