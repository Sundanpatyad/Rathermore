"use client";

import { useEffect, useRef, useCallback, useState, ReactNode } from "react";
import { cn } from "@/lib/utils";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Point {
  x: number;
  y: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  opacity: number;
  born: number;
}

interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CELL_SIZE = 55;
const INFLUENCE_RADIUS = 260;
const MAX_WARP = 24;
const DOT_SPACING = 28;
const LERP_SPEED = 0.1;

const NODE_BASE_RADIUS = 1.6;
const NODE_ACTIVE_RADIUS = 3.2;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function lerpN(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function lerpColor(base: RgbaColor, active: RgbaColor, t: number): string {
  const r = Math.round(lerpN(base.r, active.r, t));
  const g = Math.round(lerpN(base.g, active.g, t));
  const b = Math.round(lerpN(base.b, active.b, t));
  const a = lerpN(base.a, active.a, t);
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function KineticGrid({
  children,
  className,
  globalColor = "light",
}: {
  children?: ReactNode;
  className?: string;
  globalColor?: "light" | "default" | "monochrome";
}) {
  const [scheme, setScheme] = useState<"light" | "dark">("light");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const read = () => setScheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);
  const dotsCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const mouseRef = useRef<Point>({ x: -9999, y: -9999 });
  const targetMouseRef = useRef<Point>({ x: -9999, y: -9999 });
  const ripplesRef = useRef<Ripple[]>([]);
  const rafRef = useRef<number>(0);
  const sizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const dirtyRef = useRef<boolean>(true);

  // ── Warp ────────────────────────────────────────────────────────────────────

  const getWarpedPoint = useCallback(
    (
      gx: number,
      gy: number,
      col: number,
      row: number,
      mouse: Point,
      ripples: Ripple[],
      cols: number,
      rows: number,
    ): { pt: Point; proximity: number } => {
      const edgeMargin = 1.5;
      const colPin = Math.min(col / edgeMargin, (cols - 1 - col) / edgeMargin, 1);
      const rowPin = Math.min(row / edgeMargin, (rows - 1 - row) / edgeMargin, 1);
      const pinFactor = colPin * colPin * rowPin * rowPin;

      const dx = gx - mouse.x;
      const dy = gy - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const proximity = Math.max(0, 1 - dist / INFLUENCE_RADIUS) * pinFactor;

      let rx = 0;
      let ry = 0;
      for (const r of ripples) {
        const rdx = gx - r.x;
        const rdy = gy - r.y;
        const rdist = Math.sqrt(rdx * rdx + rdy * rdy);
        const waveWidth = 55;
        const diff = rdist - r.radius;
        if (Math.abs(diff) < waveWidth) {
          const strength = (1 - Math.abs(diff) / waveWidth) * r.opacity * 18 * pinFactor;
          const angle = Math.atan2(rdy, rdx);
          const sign = diff < 0 ? -1 : 1;
          rx += Math.cos(angle) * strength * sign * -1;
          ry += Math.sin(angle) * strength * sign * -1;
        }
      }

      if (dist < INFLUENCE_RADIUS && dist > 0 && pinFactor > 0) {
        const t = dist / INFLUENCE_RADIUS;
        const eased = t < 0.01 ? 0 : (1 - t) * (1 - t) * Math.min(1, dist / 60);
        const warpAmt = eased * MAX_WARP * pinFactor;
        const angle = Math.atan2(dy, dx);
        return {
          pt: {
            x: gx - Math.cos(angle) * warpAmt + rx,
            y: gy - Math.sin(angle) * warpAmt + ry,
          },
          proximity,
        };
      }

      return { pt: { x: gx + rx, y: gy + ry }, proximity };
    },
    [],
  );

  // ── Draw ────────────────────────────────────────────────────────────────────

  const draw = useCallback(
    (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { w: W, h: H } = sizeRef.current;
      if (!W || !H) return;

      const mouse = mouseRef.current;
      const ripples = ripplesRef.current;

      const lightTheme = {
        bg: scheme === "dark" ? "#090909" : "#FFFFFF",
        dotColor: scheme === "dark" ? "rgba(243,239,232,0.08)" : "rgba(10,10,10,0.055)",
        lineBase:
          scheme === "dark"
            ? { r: 243, g: 239, b: 232, a: 0.08 }
            : { r: 10, g: 10, b: 10, a: 0.055 },
        lineActive: { r: 252, g: 93, b: 1, a: 0.55 },
        nodeBase:
          scheme === "dark"
            ? { r: 243, g: 239, b: 232, a: 0.22 }
            : { r: 10, g: 10, b: 10, a: 0.14 },
        nodeActive: { r: 252, g: 93, b: 1, a: 0.95 },
        glow: "252,93,2",
        ripple: "252,93,2",
      };
      const theme = {
        light: lightTheme,
        default: {
          bg: "#161618",
          dotColor: "rgba(255,255,255,0.05)",
          lineBase: { r: 255, g: 255, b: 255, a: 0.13 },
          lineActive: { r: 74, g: 158, b: 255, a: 0.9 },
          nodeBase: { r: 255, g: 255, b: 255, a: 0.2 },
          nodeActive: { r: 74, g: 158, b: 255, a: 1.0 },
          glow: "74,158,255",
          ripple: "100,180,255",
        },
        monochrome: {
          bg: "#000000",
          dotColor: "rgba(255,255,255,0.05)",
          lineBase: { r: 255, g: 255, b: 255, a: 0.13 },
          lineActive: { r: 255, g: 255, b: 255, a: 0.9 },
          nodeBase: { r: 255, g: 255, b: 255, a: 0.2 },
          nodeActive: { r: 255, g: 255, b: 255, a: 1.0 },
          glow: "255,255,255",
          ripple: "255,255,255",
        },
      }[globalColor ?? "light"];

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, W, H);

      // Blit pre-rendered static micro-dot layer in one drawImage call.
      if (dotsCanvasRef.current) {
        ctx.drawImage(dotsCanvasRef.current, 0, 0, W, H);
      }

      // Update ripples.
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        const age = (now - r.born) / 1000;
        r.radius = Math.max(0, age * 400);
        r.opacity = Math.max(0, 1 - age * 1.2);
        if (r.opacity <= 0) ripples.splice(i, 1);
      }

      const cols = Math.max(2, Math.ceil(W / CELL_SIZE)) + 1;
      const rows = Math.max(2, Math.ceil(H / CELL_SIZE)) + 1;
      const cellW = W / (cols - 1);
      const cellH = H / (rows - 1);

      const pts: Point[][] = [];
      const prox: number[][] = [];

      for (let row = 0; row < rows; row++) {
        pts[row] = [];
        prox[row] = [];
        for (let col = 0; col < cols; col++) {
          const { pt, proximity } = getWarpedPoint(
            col * cellW,
            row * cellH,
            col,
            row,
            mouse,
            ripples,
            cols,
            rows,
          );
          pts[row][col] = pt;
          prox[row][col] = proximity;
        }
      }

      // Batch all idle grid segments into 1 path, and stroke only nearby warped segments individually.
      ctx.lineCap = "butt";
      ctx.beginPath();
      const activeSegs: Array<{ p1: Point; p2: Point; t: number }> = [];

      const queueSeg = (p1: Point, p2: Point, pr1: number, pr2: number) => {
        const avg = (pr1 + pr2) / 2;
        if (avg < 0.01) {
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
        } else {
          activeSegs.push({ p1, p2, t: avg * avg * (3 - 2 * avg) });
        }
      };

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols - 1; col++) {
          queueSeg(pts[row][col], pts[row][col + 1], prox[row][col], prox[row][col + 1]);
        }
      }
      for (let col = 0; col < cols; col++) {
        for (let row = 0; row < rows - 1; row++) {
          queueSeg(pts[row][col], pts[row + 1][col], prox[row][col], prox[row + 1][col]);
        }
      }

      ctx.strokeStyle = `rgba(${theme.lineBase.r},${theme.lineBase.g},${theme.lineBase.b},${theme.lineBase.a})`;
      ctx.lineWidth = 0.8;
      ctx.stroke();

      for (const seg of activeSegs) {
        ctx.beginPath();
        ctx.moveTo(seg.p1.x, seg.p1.y);
        ctx.lineTo(seg.p2.x, seg.p2.y);
        ctx.strokeStyle = lerpColor(theme.lineBase, theme.lineActive, seg.t);
        ctx.lineWidth = lerpN(0.8, 1.5, seg.t);
        ctx.stroke();
      }

      // Batch idle intersection nodes into 1 fill(), draw active glow nodes individually.
      ctx.beginPath();
      const activeNodes: Array<{ p: Point; t: number }> = [];
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const pr = prox[row][col];
          const p = pts[row][col];
          if (pr < 0.01) {
            ctx.moveTo(p.x + NODE_BASE_RADIUS, p.y);
            ctx.arc(p.x, p.y, NODE_BASE_RADIUS, 0, Math.PI * 2);
          } else {
            activeNodes.push({ p, t: pr * pr * (3 - 2 * pr) });
          }
        }
      }
      ctx.fillStyle = `rgba(${theme.nodeBase.r},${theme.nodeBase.g},${theme.nodeBase.b},${theme.nodeBase.a})`;
      ctx.fill();

      for (const { p, t } of activeNodes) {
        const r = lerpN(NODE_BASE_RADIUS, NODE_ACTIVE_RADIUS, t);
        if (t > 0.3) {
          const glowR = r + lerpN(0, 6, (t - 0.3) / 0.7);
          const grd = ctx.createRadialGradient(p.x, p.y, r * 0.5, p.x, p.y, glowR);
          grd.addColorStop(0, `rgba(${theme.glow},${(t * 0.3).toFixed(3)})`);
          grd.addColorStop(1, `rgba(${theme.glow},0)`);
          ctx.beginPath();
          ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
          ctx.fillStyle = grd;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = lerpColor(theme.nodeBase, theme.nodeActive, t);
        ctx.fill();
      }

      for (const r of ripples) {
        const safeRadius = Math.max(0, r.radius);
        ctx.beginPath();
        ctx.arc(r.x, r.y, safeRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${theme.ripple},${(r.opacity * 0.28).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    },
    [getWarpedPoint, globalColor, scheme],
  );

  // ── Animation loop ──────────────────────────────────────────────────────────

  const animate = useCallback(
    (now: number) => {
      const m = mouseRef.current;
      const t = targetMouseRef.current;
      const dx = t.x - m.x;
      const dy = t.y - m.y;

      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
        m.x = lerpN(m.x, t.x, LERP_SPEED);
        m.y = lerpN(m.y, t.y, LERP_SPEED);
        dirtyRef.current = true;
      } else if (m.x !== t.x || m.y !== t.y) {
        m.x = t.x;
        m.y = t.y;
        dirtyRef.current = true;
      }

      if (ripplesRef.current.length > 0 || dirtyRef.current) {
        dirtyRef.current = false;
        draw(now);
      }

      rafRef.current = requestAnimationFrame(animate);
    },
    [draw],
  );

  // ── Setup ───────────────────────────────────────────────────────────────────

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rebuildDotsLayer = (w: number, h: number, dpr: number) => {
      const dotCanvas = dotsCanvasRef.current || document.createElement("canvas");
      dotsCanvasRef.current = dotCanvas;
      dotCanvas.width = Math.round(w * dpr);
      dotCanvas.height = Math.round(h * dpr);
      const dctx = dotCanvas.getContext("2d");
      if (!dctx) return;
      dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dctx.fillStyle =
        scheme === "dark"
          ? "rgba(243,239,232,0.08)"
          : globalColor === "light"
            ? "rgba(10,10,10,0.055)"
            : "rgba(255,255,255,0.05)";
      dctx.beginPath();
      for (let x = DOT_SPACING / 2; x < w; x += DOT_SPACING) {
        for (let y = DOT_SPACING / 2; y < h; y += DOT_SPACING) {
          dctx.moveTo(x + 0.75, y);
          dctx.arc(x, y, 0.75, 0, Math.PI * 2);
        }
      }
      dctx.fill();
    };

    const setSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w, h };
      rebuildDotsLayer(w, h, dpr);
      dirtyRef.current = true;
    };

    setSize();
    window.addEventListener("resize", setSize);

    const onPointerMove = (e: PointerEvent) => {
      targetMouseRef.current = { x: e.clientX, y: e.clientY };
      dirtyRef.current = true;
    };

    const onClick = (e: MouseEvent) => {
      ripplesRef.current.push({
        x: e.clientX,
        y: e.clientY,
        radius: 0,
        opacity: 1,
        born: performance.now(),
      });
      dirtyRef.current = true;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("click", onClick);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", setSize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("click", onClick);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [animate, globalColor, scheme]);

  // ── Render ──────────────────────────────────────────────────────────────────

  const bgClass =
    globalColor === "monochrome"
      ? "bg-[#000000]"
      : globalColor === "default"
        ? "bg-[#161618]"
        : "bg-[var(--rm-page)]";

  return (
    <div className={cn("relative min-h-screen w-full overflow-x-clip", bgClass, className)}>
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />

      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}
