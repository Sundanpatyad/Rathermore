"use client";

import { useEffect, useRef } from "react";
import { createVideoMeshRenderer, easeInOutCubic } from "./StatementVideoMesh";

export const STATEMENT_SECTION_H = 2200;

export interface StatementSectionNode {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Lusion-style Hero -> Statement scroll transition with a real-time WebGL subdivided
 * video mesh that curves on open and squeezes smoothly on close with rounded SDF corners.
 */
export function StatementExpandSection({
  node,
  px,
  py,
}: {
  node: StatementSectionNode;
  px: number;
  py: number;
}) {
  const shellRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const topMetaRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const ribbonRef = useRef<SVGPathElement>(null);
  const ribbonSvgRef = useRef<SVGSVGElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const cornersRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const renderer = createVideoMeshRenderer(canvas, video, "/images/fills/statement-wave-h.webp");

    video.play().catch(() => {});

    let raf = 0;
    let running = true;
    let lastTime = performance.now();
    let smoothOffset = -1;
    let prevT = 0;
    let smoothVel = 0;
    let lastPinH = -1;

    const sync = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const shell = shellRef.current;
      const stage = stageRef.current;
      const copy = copyRef.current;
      const topMeta = topMetaRef.current;
      const headline = headlineRef.current;
      const ribbon = ribbonRef.current;
      const ribbonSvg = ribbonSvgRef.current;
      const overlay = overlayRef.current;
      const corners = cornersRef.current;
      const root = document.querySelector<HTMLElement>("[data-frame-root]");
      if (!shell || !stage || !root) return;

      const designW = parseFloat(root.style.width) || 1920;
      const scale = root.getBoundingClientRect().width / designW;
      if (!scale) return;

      const vhDesign = window.innerHeight / scale;
      const pinH = Math.round(Math.min(Math.max(vhDesign, 800), node.h - 400));
      const maxOffset = Math.max(node.h - pinH, 1);
      const shellTopDesign = shell.getBoundingClientRect().top / scale;
      const targetOffset = Math.min(Math.max(-shellTopDesign, 0), maxOffset);

      if (smoothOffset < 0) {
        smoothOffset = targetOffset;
      } else {
        const lerpAlpha = 1 - Math.exp(-26 * dt);
        smoothOffset += (targetOffset - smoothOffset) * lerpAlpha;
        if (Math.abs(targetOffset - smoothOffset) < 0.1) smoothOffset = targetOffset;
      }

      const offset = smoothOffset;
      const p = offset / maxOffset;

      const expandRaw = Math.min(Math.max(p / 0.52, 0), 1);
      const t = easeInOutCubic(expandRaw);

      // Directional scroll velocity (-1 closing squeeze <-> +1 opening wave).
      const instVel = dt > 0.001 ? Math.max(-1.4, Math.min(1.4, ((t - prevT) / dt) * 0.45)) : 0;
      prevT = t;
      smoothVel += (instVel - smoothVel) * (1 - Math.exp(-10 * dt));

      const endX = 96;
      const endY = 28;
      const endW = 1728;
      const endH = Math.max(660, pinH - 56);

      const startX = 96;
      const startW = 800;
      const startH = Math.round(endH * 0.48);
      const startY = endY + endH - startH - 8;

      if (pinH !== lastPinH) {
        lastPinH = pinH;
        stage.style.height = `${pinH}px`;
        if (copy) copy.style.top = `${Math.max(400, startY - 10).toFixed(1)}px`;
        if (overlay) {
          overlay.style.left = `${endX}px`;
          overlay.style.top = `${endY}px`;
          overlay.style.width = `${endW}px`;
          overlay.style.height = `${endH}px`;
        }
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(1920 * Math.min(scale * dpr, 1.5));
        canvas.height = Math.round(pinH * Math.min(scale * dpr, 1.5));
      }

      stage.style.transform = offset > 0.05 ? `translate3d(0, ${offset.toFixed(2)}px, 0)` : "none";
      shell.dataset.statementProgress = p.toFixed(3);

      // Text exits smoothly ahead of the rising video mesh.
      if (topMeta) {
        topMeta.style.transform = `translate3d(0, ${(-offset * 1.25).toFixed(2)}px, 0)`;
        topMeta.style.opacity = `${Math.max(0, 1 - t * 3.0).toFixed(3)}`;
      }
      if (headline) {
        headline.style.transform = `translate3d(0, ${(-offset * 1.4).toFixed(2)}px, 0)`;
        headline.style.opacity = `${Math.max(0, 1 - t * 2.5).toFixed(3)}`;
      }
      if (copy) {
        copy.style.transform = `translate3d(0, ${(-offset * 1.45).toFixed(2)}px, 0)`;
        copy.style.opacity = `${Math.max(0, 1 - t * 2.5).toFixed(3)}`;
        copy.style.pointerEvents = t > 0.35 ? "none" : "auto";
      }

      if (ribbon && ribbonSvg) {
        const dashLen = 2600;
        const draw = Math.min(1, 0.42 + expandRaw * 0.58);
        ribbon.style.strokeDashoffset = `${(dashLen * (1 - draw)).toFixed(1)}`;
        const ribbonFade = 1 - Math.min(Math.max((t - 0.6) / 0.3, 0), 1);
        ribbonSvg.style.opacity = `${(0.92 * ribbonFade).toFixed(3)}`;
      }

      // Render subdivided curved / squeezed video mesh in WebGL.
      renderer.render({
        stageW: 1920,
        stageH: pinH,
        rect: {
          x: startX + (endX - startX) * t,
          y: startY + (endY - startY) * t,
          w: startW + (endW - startW) * t,
          h: startH + (endH - startH) * t,
        },
        t,
        smoothVel,
        radius: 22 + 6 * t,
      });

      if (overlay) {
        const reveal = Math.min(Math.max((t - 0.65) / 0.30, 0), 1);
        const easedReveal = easeInOutCubic(reveal);
        overlay.style.opacity = `${easedReveal.toFixed(3)}`;
        overlay.style.transform = `translate3d(0, ${(20 * (1 - easedReveal)).toFixed(1)}px, 0)`;
        overlay.style.pointerEvents = easedReveal > 0.55 ? "auto" : "none";
      }

      if (corners) {
        const cornerAlpha = Math.min(Math.max((t - 0.80) / 0.18, 0), 1);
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
      renderer.destroy();
    };
  }, [node.h, node.y]);

  return (
    <div
      ref={shellRef}
      data-node-id={node.id}
      data-statement-expand="1"
      style={{
        position: "absolute",
        left: node.x - px,
        top: node.y - py,
        width: node.w,
        height: node.h,
        boxSizing: "border-box",
        overflow: "hidden",
      }}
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
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          opacity: 0,
          pointerEvents: "none",
        }}
      />

      <div
        ref={stageRef}
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: 900,
          willChange: "transform",
        }}
      >
        {/* Single clean sweeping orange arc behind the headline down to the video card */}
        <svg
          ref={ribbonSvgRef}
          viewBox="0 0 1920 900"
          fill="none"
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        >
          <path
            ref={ribbonRef}
            d="M -60 -10 C 260 110, 560 280, 580 560 C 600 840, 1220 820, 2060 440"
            stroke="#FC5D01"
            strokeWidth="30"
            strokeLinecap="round"
            strokeDasharray="2600"
            strokeDashoffset="1500"
            opacity="0.92"
          />
        </svg>

        {/* Top Lusion-style crosshair bar */}
        <div
          ref={topMetaRef}
          style={{
            position: "absolute",
            left: 96,
            right: 96,
            top: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            color: "rgba(10, 10, 10, 0.45)",
            fontFamily: "var(--font-urbanist)",
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            pointerEvents: "none",
            willChange: "transform, opacity",
          }}
        >
          <span>+</span>
          <span>+</span>
          <span>Scroll to explore</span>
          <span>+</span>
          <span>+</span>
        </div>

        {/* Staggered 2-line display headline matching reference */}
        <h2
          ref={headlineRef}
          style={{
            position: "absolute",
            left: 96,
            top: 64,
            width: 1180,
            margin: 0,
            textAlign: "left",
            fontFamily: "var(--font-urbanist)",
            fontSize: 158,
            fontWeight: 500,
            lineHeight: 0.99,
            letterSpacing: "-0.03em",
            color: "#0A0A0A",
            pointerEvents: "none",
            willChange: "transform, opacity",
          }}
        >
          <span style={{ display: "block", paddingLeft: 280 }}>Bold Ideas,</span>
          <span style={{ display: "block" }}>Built to Scale</span>
        </h2>

        {/* Right-side editorial statement + CTA pill */}
        <div
          ref={copyRef}
          style={{
            position: "absolute",
            left: 970,
            top: 440,
            width: 850,
            willChange: "transform, opacity",
          }}
        >
          <p
            style={{
              margin: 0,
              fontFamily: "var(--font-urbanist)",
              fontSize: 30,
              fontWeight: 500,
              lineHeight: 1.34,
              letterSpacing: "-0.015em",
              color: "#0A0A0A",
            }}
          >
            We don’t do generic. Every Brand we touch gets a strategy built from scratch, obsessed with data and executed with precision, until the numbers actually move.
          </p>
          <a
            href="/contact"
            className="rm-statement-pill"
            style={{
              marginTop: 34,
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              height: 50,
              padding: "0 26px",
              borderRadius: 1000,
              backgroundColor: "#FFFFFF",
              border: "1px solid rgba(10, 10, 10, 0.12)",
              color: "#0A0A0A",
              fontFamily: "var(--font-urbanist)",
              fontSize: 15,
              fontWeight: 600,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              textDecoration: "none",
              boxShadow: "0 8px 24px rgba(10, 10, 10, 0.06)",
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 999,
                backgroundColor: "#FC5D01",
                display: "inline-block",
              }}
            />
            Our Approach
          </a>
        </div>

        {/* Full-stage WebGL canvas rendering the curved & squeezed rounded video mesh */}
        <canvas
          ref={canvasRef}
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            filter: "drop-shadow(0 24px 48px rgba(0, 0, 0, 0.22))",
          }}
        />

        {/* Centered showcase overlay revealed once mesh settles full-width */}
        <div
          ref={overlayRef}
          style={{
            position: "absolute",
            left: 96,
            top: 28,
            width: 1728,
            height: 816,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 120px",
            textAlign: "center",
            opacity: 0,
            willChange: "transform, opacity",
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 18px",
              borderRadius: 1000,
              backgroundColor: "rgba(255, 255, 255, 0.14)",
              border: "1px solid rgba(255, 255, 255, 0.35)",
              backdropFilter: "blur(10px)",
              color: "#FFFFFF",
              fontFamily: "var(--font-urbanist)",
              fontSize: 14,
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: 999,
                backgroundColor: "#FC5D01",
              }}
            />
            Built To Move Numbers
          </span>
          <h2
            style={{
              margin: "24px 0 0",
              fontFamily: "var(--font-urbanist)",
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.025em",
              color: "#FFFFFF",
            }}
          >
            We don’t do generic.
          </h2>
          <p
            style={{
              margin: "22px 0 0",
              maxWidth: 880,
              fontFamily: "var(--font-urbanist)",
              fontSize: 28,
              fontWeight: 500,
              lineHeight: 1.38,
              color: "rgba(255, 255, 255, 0.90)",
            }}
          >
            Every Brand we touch gets a strategy built from scratch, obsessed with data and executed with precision, until the numbers actually move.
          </p>
          <a
            href="/contact"
            className="rm-statement-pill"
            style={{
              marginTop: 36,
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              height: 52,
              padding: "0 28px",
              borderRadius: 1000,
              backgroundColor: "#FC5D01",
              color: "#FFFFFF",
              fontFamily: "var(--font-urbanist)",
              fontSize: 16,
              fontWeight: 600,
              textDecoration: "none",
              boxShadow: "0 12px 28px rgba(252, 93, 1, 0.35)",
            }}
          >
            Start your project ↗
          </a>
        </div>

        {/* Full-screen corner "+" crosshair frame */}
        <div
          ref={cornersRef}
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            opacity: 0,
            pointerEvents: "none",
          }}
        >
          {[
            { left: 56, top: 10 },
            { left: 480, top: 10 },
            { right: 480, top: 10 },
            { right: 56, top: 10 },
            { left: 56, bottom: 14 },
            { left: 480, bottom: 14 },
            { right: 480, bottom: 14 },
            { right: 56, bottom: 14 },
          ].map((pos, idx) => (
            <span
              key={idx}
              style={{
                position: "absolute",
                ...pos,
                color: "rgba(10, 10, 10, 0.55)",
                fontFamily: "var(--font-urbanist)",
                fontSize: 16,
                fontWeight: 600,
                lineHeight: 1,
              }}
            >
              +
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
