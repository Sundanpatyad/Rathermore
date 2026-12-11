"use client";

import Link from "next/link";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { services } from "@/data/home";
import {
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
  splitMasked,
  useGSAP,
} from "@/components/heroes/gsap";

/**
 * "What we do" — a 30 s motion-graphics film, rendered live as a 3D world rather than a video file,
 * so every frame is sharp and it can run forwards or backwards at any speed.
 *
 * A camera flies through seven stages set one behind the other in depth (an intro, one stage per
 * service, a finale) past a field of drifting particles. Each stage builds itself as the camera arrives.
 *
 * How it plays (the reference is contralabs.com's report opener):
 *  · Scroll and the film scrubs with you: the section stays pinned and the scroll position is the
 *    playhead. The framed player opens out to the full screen first.
 *  · Give it one push and let go: after a moment it carries on by itself at normal speed, by scrolling
 *    the page for you, until the end. Scroll again (either way) and you have it back; scrolling up
 *    doesn't restart it until you push forward again. Play/Pause does the same by hand.
 *  · At the end the picture dims and "Let's work together" fills the screen. Scroll on to leave.
 */

// ── world geometry (unscaled px; everything is multiplied by --s, the stage's scale) ─────────────
const SP = 2400; // depth between stages
const P = 1000; // perspective
const FILM = 30; // seconds
const OPEN = 2.5; // the frame opening out, before the film starts (timeline seconds)
const END = 3; // the end card
const TOTAL = OPEN + FILM + END;
const PIN_SCREENS = 12; // scroll length of the whole thing, in screen heights

// arrival time of each stage in the film; the camera holds there for HOLD, then travels for MOVE
const HOLD = 3;
const MOVE = 1.4;
const ARRIVE = Array.from({ length: 7 }, (_, i) => i * (HOLD + MOVE));
const CHAPTERS = [
  "Brand Strategy",
  "Visual Identity",
  "Web Design & Dev",
  "Digital Marketing",
  "SEO & Performance",
];

const px = (n: number) => `calc(var(--s) * ${n}px)`;
/** opacity for the flat leaves inside a deep Pt: the stage's fade × its own reveal */
const LEAF = "calc(var(--o, 1) * var(--r, 1))";
const at = (x: number, y: number, z: number, extra = ""): CSSProperties => ({
  transform: `translate(-50%, -50%) translate3d(${px(x)}, ${px(y)}, ${px(z)}) ${extra}`,
});
const clock = (s: number) => {
  const t = Math.max(0, Math.floor(s));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

type LenisLike = {
  scroll: number;
  scrollTo: (
    target: number,
    o?: {
      duration?: number;
      easing?: (t: number) => number;
      immediate?: boolean;
      force?: boolean;
      onComplete?: () => void;
    },
  ) => void;
  on: (e: string, cb: (d: { deltaY: number }) => void) => void;
  off: (e: string, cb: (d: { deltaY: number }) => void) => void;
};

/**
 * a point in a stage: positioned in 3D, its content free to animate.
 *
 * Opacity below 1 on an element with preserve-3d flattens it (CSS spec), so fading one makes its
 * 3D snap flat and back — a visible blink. So a Pt is flat by default and fades as a whole (the
 * stage's --o); a "deep" Pt keeps real depth for 3D content and its leaves fade instead (see LEAF).
 */
function Pt({
  x,
  y,
  z = 0,
  extra,
  deep = false,
  className = "",
  children,
}: {
  x: number;
  y: number;
  z?: number;
  extra?: string;
  deep?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`absolute left-0 top-0 ${deep ? "[transform-style:preserve-3d]" : ""}`}
      style={{
        ...at(x, y, z, extra),
        opacity: deep ? undefined : "var(--o, 1)",
      }}
    >
      <div
        className={`${deep ? "[transform-style:preserve-3d]" : ""} ${className}`}
      >
        {children}
      </div>
    </div>
  );
}

function Label({ n, children }: { n: string; children: ReactNode }) {
  return (
    <span
      className="inline-flex items-center gap-3 whitespace-nowrap font-inter font-medium uppercase tracking-[0.2em] text-[#F4EFE8]/70"
      style={{ fontSize: px(15) }}
    >
      <span className="text-[var(--brand)]">{n}</span>
      <span className="h-px bg-[#F4EFE8]/40" style={{ width: px(40) }} />
      {children}
    </span>
  );
}

function Headline({
  children,
  size = 96,
}: {
  children: ReactNode;
  size?: number;
}) {
  return (
    <h3
      className="m-0 whitespace-nowrap text-center font-sans font-medium leading-[0.95] tracking-[-0.045em] text-[#F4EFE8]"
      style={{ fontSize: px(size) }}
    >
      {children}
    </h3>
  );
}

function Chip({
  children,
  hot = false,
}: {
  children: ReactNode;
  hot?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border font-inter font-medium ${hot ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-[#F4EFE8]/20 bg-[#F4EFE8]/[0.06] text-[#F4EFE8]"}`}
      style={{ fontSize: px(22), padding: `${px(14)} ${px(26)}` }}
    >
      <span
        className="rounded-full bg-current"
        style={{ width: px(7), height: px(7) }}
      />
      {children}
    </span>
  );
}

function Browser({ img, title }: { img: string; title: string }) {
  return (
    <div
      className="overflow-hidden border border-[#F4EFE8]/15 bg-[#121212] shadow-[0_40px_80px_rgba(0,0,0,0.6)]"
      style={{ width: px(560), height: px(360), borderRadius: px(16) }}
    >
      <div
        className="flex items-center gap-2 border-b border-[#F4EFE8]/10"
        style={{ height: px(34), padding: `0 ${px(14)}` }}
      >
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <span
            key={c}
            className="rounded-full"
            style={{ width: px(10), height: px(10), background: c }}
          />
        ))}
        <span
          className="ml-3 truncate font-inter text-[#F4EFE8]/50"
          style={{ fontSize: px(12) }}
        >
          {title}
        </span>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={img}
        alt=""
        className="block w-full object-cover object-top"
        style={{ height: px(326) }}
      />
    </div>
  );
}

function Phone({
  img,
  handle,
  stat,
}: {
  img: string;
  handle: string;
  stat: string;
}) {
  return (
    <div
      className="relative overflow-hidden border-[#2a2a2a] bg-black shadow-[0_40px_80px_rgba(0,0,0,0.6)]"
      style={{
        width: px(230),
        height: px(470),
        borderRadius: px(38),
        borderWidth: px(7),
        borderStyle: "solid",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={img}
        alt=""
        className="absolute inset-0 size-full object-cover"
      />
      <div
        className="absolute inset-x-0 top-0 flex items-center gap-2 bg-gradient-to-b from-black/70 to-transparent"
        style={{ padding: px(14) }}
      >
        <span
          className="rounded-full bg-[var(--brand)]"
          style={{ width: px(26), height: px(26) }}
        />
        <span
          className="font-inter font-semibold text-white"
          style={{ fontSize: px(13) }}
        >
          {handle}
        </span>
      </div>
      <div
        className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent font-inter font-semibold text-white"
        style={{ padding: px(16), fontSize: px(15) }}
      >
        ♥ {stat}
      </div>
    </div>
  );
}

/** extruded "rm" */
function Mark({
  size,
  layers = 9, // each layer is its own GPU texture: enough for the extrusion, no more
  className = "",
}: {
  size: number;
  layers?: number;
  className?: string;
}) {
  return (
    <div className={`relative [transform-style:preserve-3d] ${className}`}>
      {Array.from({ length: layers }, (_, i) => {
        const t = i / (layers - 1);
        const front = i === layers - 1;
        const shade = Math.round(30 + t * 40);
        return (
          <span
            key={i}
            className="absolute left-0 top-0 block select-none whitespace-nowrap font-black leading-none tracking-[-0.06em]"
            style={{
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: px(size),
              transform: `translate(-50%, -56%) translateZ(${px((t - 0.5) * size * 0.16)})`,
              opacity: LEAF,
            }}
          >
            <span
              style={{
                color: front
                  ? "#F4EFE8"
                  : `color-mix(in srgb, #F4EFE8 ${shade}%, #000)`,
              }}
            >
              r
            </span>
            <span
              style={{
                color: front
                  ? "#fc5d02"
                  : `color-mix(in srgb, #fc5d02 ${shade + 10}%, #000)`,
              }}
            >
              m
            </span>
          </span>
        );
      })}
    </div>
  );
}

const SWATCHES = [
  { c: "#FC5D02", n: "Signal" },
  { c: "#F4EFE8", n: "Paper" },
  { c: "#141414", n: "Ink" },
  { c: "#EAE0CF", n: "Sand" },
  { c: "#FF9A5C", n: "Glow" },
  { c: "#3A2A20", n: "Earth" },
];

const CHIPS: [string, number, number, number][] = [
  ["Research", -560, -150, -250],
  ["Audience", 560, -190, -120],
  ["Positioning", -500, 190, -80],
  ["Brand voice", 560, 170, -360],
  ["Messaging", -180, 270, -620],
  ["Insight", 260, -310, -760],
];

const PHONES: [string, string, number, number, number, string][] = [
  [
    "/images/fills/34a917c439e2997fcfbd56e6143d7efa0e1e6474.webp",
    "12.4k",
    -440,
    120,
    -220,
    "rotateY(20deg)",
  ],
  [
    "/images/fills/37ad3fd2506e0e12635bc939d9c5bae7940043a3.png",
    "38.9k",
    0,
    110,
    -60,
    "",
  ],
  [
    "/images/fills/b98ac1916d37c1d413385fcaaed5cd1a4a1274d5.png",
    "21.7k",
    440,
    120,
    -220,
    "rotateY(-20deg)",
  ],
];

const RESULTS = [
  "rathermore.com — Creative growth agency",
  "competitor-one.com",
  "agency-directory.org",
  "competitor-two.co.uk",
];

export function StudioServices() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const stage = root.querySelector<HTMLElement>(".js-fm-stage");
      const frame = root.querySelector<HTMLElement>(".js-fm-frame");
      const view = root.querySelector<HTMLElement>(".js-fm-view");
      const world = root.querySelector<HTMLElement>(".js-fm-world");
      const canvas = root.querySelector<HTMLCanvasElement>(".js-fm-stars");
      const scenes = gsap.utils.toArray<HTMLElement>(".js-fm-scene", root);
      const bar = root.querySelector<HTMLElement>(".js-fm-bar");
      const time = root.querySelector<HTMLElement>(".js-fm-time");
      const playBtn = root.querySelector<HTMLButtonElement>(".js-fm-play");
      const replayBtn = root.querySelector<HTMLButtonElement>(".js-fm-replay");
      const chapters = gsap.utils.toArray<HTMLElement>(".js-fm-chap", root);
      const ctx2d = canvas?.getContext("2d");
      if (
        !stage ||
        !frame ||
        !view ||
        !world ||
        !canvas ||
        !ctx2d ||
        !bar ||
        !time ||
        !playBtn ||
        !replayBtn
      )
        return;

      const reduce = prefersReducedMotion();

      // ── scale ──────────────────────────────────────────────────────────────
      let s = 1;
      let W = 0;
      let H = 0;
      const resize = () => {
        W = view.clientWidth;
        H = view.clientHeight;
        // phones: a 1150-unit-wide view, so the widest headlines keep a margin as the camera closes in
        s = W < 768 ? W / 1150 : Math.min(W / 1440, H / 900);
        view.style.setProperty("--s", String(s));
        view.style.perspective = `${P * s}px`;
        // setting a canvas's size wipes it, so only when it really changed (not on every resize event)
        // particles and grid lines are soft anyway; 1.5× keeps them crisp at a third less GPU memory
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const cw = Math.round(W * dpr);
        const ch = Math.round(H * dpr);
        if (canvas.width !== cw || canvas.height !== ch) {
          canvas.width = cw;
          canvas.height = ch;
        }
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();

      // ── camera + particles ────────────────────────────────────────────────
      // the camera sits BACK units in front of a stage when it arrives and eases in to NEAR before moving on
      const BACK = 320;
      const NEAR = 60;
      const cam = { z: -BACK, rx: 0, ry: 0, rz: 0, x: 0, y: 0 };
      void NEAR;

      // ── drone path ─────────────────────────────────────────────────────────
      // Like a drone shot it never stops: it glides slowly past each stage (a quarter of its cruising
      // speed, so there's time to read) and surges between them, banking into its turns, rising and
      // dipping. The film's playhead (scroll or autoplay) sets where it is on the path; on top of that it
      // always hovers a little, so the picture is alive even when nothing is scrolling.
      const head = { t: 0 };
      const SEG = HOLD + MOVE;
      const centre = (i: number) => i * SP - 250;
      const glide = (u: number) => {
        // crawls past the stage for the first and last 30 % of the leg, surges through the middle
        const k = Math.min(1, Math.max(0, (u - 0.3) / 0.4));
        return 0.18 * u + 0.82 * k * k * k * (k * (k * 6 - 15) + 10);
      };
      const CRUISE = (0.18 * SP) / SEG; // speed at a stage, units per second
      const pathZ = (t: number) => {
        const last = ARRIVE.length - 1;
        if (t >= ARRIVE[last])
          return centre(last) + CRUISE * (t - ARRIVE[last]);
        const i = Math.max(0, Math.floor(t / SEG));
        return centre(i) + SP * glide((t - ARRIVE[i]) / SEG);
      };
      const pathX = (t: number) =>
        150 * Math.sin(t * 0.42) + 45 * Math.sin(t * 1.17 + 0.6);
      const pathY = (t: number) => {
        const u = (((t % SEG) + SEG) % SEG) / SEG;
        return 45 * Math.sin(t * 0.31 + 1) - 90 * Math.sin(Math.PI * u) ** 2; // lifts between stages
      };
      const t0 = performance.now();
      const fly = () => {
        const t = head.t;
        const idle = reduce ? 0 : (performance.now() - t0) / 1000;
        const dt = 0.05;
        const vx = (pathX(t + dt) - pathX(t - dt)) / (2 * dt); // sideways speed → bank and yaw
        const vy = (pathY(t + dt) - pathY(t - dt)) / (2 * dt);
        cam.z = pathZ(t) + 22 * Math.sin(idle * 0.37);
        cam.x = pathX(t) + 16 * Math.sin(idle * 0.53);
        cam.y = pathY(t) + 10 * Math.sin(idle * 0.71 + 2);
        cam.rz = -vx * 0.045 + 0.55 * Math.sin(idle * 0.41);
        cam.ry = vx * 0.028 + 0.5 * Math.sin(idle * 0.29 + 1);
        cam.rx = -2.5 - vy * 0.03 + 0.4 * Math.sin(idle * 0.47);
        return idle;
      };
      const LEN = 5200;
      const stars = Array.from({ length: 460 }, () => ({
        x: (Math.random() * 2 - 1) * 1700,
        y: (Math.random() * 2 - 1) * 1050,
        z: Math.random() * LEN,
        hot: Math.random() < 0.28,
        r: 0.5 + Math.random() * 1.3,
      }));
      // ── the ground: a grid far below that runs to the horizon ─────────────────
      // Drawn on the same canvas as the particles with the same projection — never as a DOM plane:
      // a 3D ground element is a texture far bigger than the GPU allows on a retina screen, and the
      // browser then drops layers (the film went black or blank for a frame).
      const CELL = 220;
      const GROUND = 560; // how far below the camera's level
      const NEAR_A = 80;
      const FAR_A = 5200;
      const proj = (a: number) => P / (P * 0.25 + a);
      const drawGround = (cx: number, cy: number, camY: number) => {
        const h = (GROUND - camY) * s;
        const fade = (a: number) =>
          Math.min(1, (a - NEAR_A) / 260) *
          Math.max(0, 1 - (a - 1800) / (FAR_A - 1800));
        // across: one line per cell ahead
        ctx2d.lineWidth = 1.25;
        for (
          let zl = Math.ceil((cam.z + NEAR_A) / CELL) * CELL;
          zl < cam.z + FAR_A;
          zl += CELL
        ) {
          const a = zl - cam.z;
          const k = proj(a);
          const al = 0.42 * Math.min(1, fade(a) * 1.4);
          if (al <= 0.003) continue;
          ctx2d.strokeStyle = `rgba(252,93,2,${al.toFixed(3)})`;
          const y = cy + h * k;
          const half = 3400 * s * k;
          ctx2d.beginPath();
          ctx2d.moveTo(cx - half, y);
          ctx2d.lineTo(cx + half, y);
          ctx2d.stroke();
        }
        // along: lines running away to the horizon
        ctx2d.lineWidth = 1;
        const kn = proj(NEAR_A);
        const kf = proj(FAR_A);
        const gx = Math.floor(cam.x / CELL) * CELL;
        for (let j = -15; j <= 15; j++) {
          const dx = (gx + j * CELL - cam.x) * s;
          const x0 = cx + dx * kn;
          const y0 = cy + h * kn;
          const x1 = cx + dx * kf;
          const y1 = cy + h * kf;
          const g = ctx2d.createLinearGradient(x0, y0, x1, y1);
          g.addColorStop(0, "rgba(244,239,232,0)");
          g.addColorStop(0.08, "rgba(244,239,232,0.14)");
          g.addColorStop(0.45, "rgba(244,239,232,0.07)");
          g.addColorStop(1, "rgba(244,239,232,0)");
          ctx2d.strokeStyle = g;
          ctx2d.beginPath();
          ctx2d.moveTo(x0, y0);
          ctx2d.lineTo(x1, y1);
          ctx2d.stroke();
        }
      };
      let prevZ = 0;
      const drawStars = (dz: number, idle: number) => {
        ctx2d.clearRect(0, 0, W, H);
        const cx = W / 2;
        const cy = H / 2;
        ctx2d.save();
        ctx2d.translate(cx, cy);
        ctx2d.rotate((cam.rz * Math.PI) / 180);
        ctx2d.translate(-cx, -cy);
        const flow = idle * 60; // the air keeps moving past
        const camY = cam.y;
        drawGround(cx, cy, camY);
        const streak = Math.min(420, Math.abs(dz) * 6);
        for (const p of stars) {
          const a = (((p.z - cam.z - flow) % LEN) + LEN) % LEN; // distance ahead of the camera
          const k = P / (P * 0.25 + a);
          const sx = cx + (p.x - cam.x) * s * k;
          const sy = cy + (p.y - camY) * s * k;
          if (sx < -40 || sx > W + 40 || sy < -40 || sy > H + 40) continue;
          const alpha = Math.min(1, (LEN - a) / 900) * Math.min(1, k * 0.9);
          const col = p.hot
            ? `rgba(252,93,2,${alpha.toFixed(3)})`
            : `rgba(244,239,232,${(alpha * 0.8).toFixed(3)})`;
          if (streak > 4) {
            const k2 = P / (P * 0.25 + a + streak);
            ctx2d.strokeStyle = col;
            ctx2d.lineWidth = Math.max(0.5, p.r * k * 0.9);
            ctx2d.beginPath();
            ctx2d.moveTo(sx, sy);
            ctx2d.lineTo(
              cx + (p.x - cam.x) * s * k2,
              cy + (p.y - camY) * s * k2,
            );
            ctx2d.stroke();
          } else {
            ctx2d.fillStyle = col;
            ctx2d.beginPath();
            ctx2d.arc(sx, sy, Math.max(0.4, p.r * k * 0.8), 0, Math.PI * 2);
            ctx2d.fill();
          }
        }
        ctx2d.restore();
      };

      const render = () => {
        const idle = fly();
        // rotate about the camera, not the world's far-away origin: move the world to the camera first
        world.style.transform = `rotateZ(${cam.rz}deg) rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) translate3d(${-cam.x * s}px, ${-cam.y * s}px, ${cam.z * s}px)`;
        scenes.forEach((el, i) => {
          const rel = cam.z - i * SP; // > 0: the camera has passed it
          let o = 0;
          if (rel > -1900 && rel < 420)
            o =
              rel < -1150
                ? (rel + 1900) / 750
                : rel < 120
                  ? 1
                  : 1 - (rel - 120) / 300;
          const v = o.toFixed(3);
          if (el.dataset.o !== v) {
            el.dataset.o = v;
            el.style.setProperty("--o", v);
            // an off-screen scene is taken out entirely: hidden 3D content still holds its GPU layers,
            // and with every scene's layers alive at once the browser ran out and dropped frames
            el.style.display = o > 0.001 ? "" : "none";
          }
        });
        drawStars(cam.z - prevZ, idle);
        prevZ = cam.z;
      };

      // ── the film ──────────────────────────────────────────────────────────
      const film = gsap.timeline({ defaults: { ease: "none" } });
      film.to(head, { t: FILM, duration: FILM, ease: "none" }, 0);
      ARRIVE.forEach((t, i) => {
        // each stage builds as the camera arrives
        const deepReveal = scenes[i].querySelectorAll(".js-rd");
        if (i > 0 && deepReveal.length)
          film.fromTo(
            deepReveal,
            { "--r": 0, y: 70 },
            { "--r": 1, y: 0, duration: 0.9, ease: "power3.out" },
            t - 0.7,
          );
        if (i > 0)
          film.from(
            scenes[i].querySelectorAll(".js-r"),
            {
              opacity: 0,
              y: 70,
              duration: 0.9,
              ease: "power3.out",
              stagger: 0.07,
            },
            t - 0.7,
          );
      });
      film.set({}, {}, FILM);

      // 0 — intro
      film.to(
        ".js-s0-orb",
        { scale: 1.35, duration: HOLD, ease: "sine.inOut" },
        0,
      );
      // 1 — strategy: rings turn, chips drift
      film.to(
        ".js-s1-ring",
        { rotateZ: "+=120", duration: HOLD + MOVE * 2, stagger: 0.2 },
        ARRIVE[1] - MOVE,
      );
      film.to(
        ".js-s1-chip",
        {
          y: (i: number) => (i % 2 ? -40 : 40),
          duration: HOLD + 1,
          ease: "sine.inOut",
        },
        ARRIVE[1] - 0.5,
      );
      // 2 — identity: the mark turns, swatches orbit it
      film.fromTo(
        ".js-s2-mark",
        { rotateY: -55 },
        { rotateY: 30, duration: HOLD + MOVE * 2, ease: "sine.inOut" },
        ARRIVE[2] - MOVE,
      );
      film.fromTo(
        ".js-s2-orbit",
        { rotateY: -40 },
        { rotateY: 110, duration: HOLD + MOVE * 2 },
        ARRIVE[2] - MOVE,
      );
      // 3 — web: windows slide in from the sides, the code types
      film.from(
        ".js-s3-l",
        {
          x: -340,
          rotateY: 40,
          transformPerspective: 900,
          duration: 1.2,
          ease: "power3.out",
        },
        ARRIVE[3] - 0.6,
      );
      film.from(
        ".js-s3-r",
        {
          x: 340,
          rotateY: -40,
          transformPerspective: 900,
          duration: 1.2,
          ease: "power3.out",
        },
        ARRIVE[3] - 0.6,
      );
      film.from(
        ".js-s3-code",
        { clipPath: "inset(0 100% 0 0)", duration: 1.4 },
        ARRIVE[3],
      );
      // 4 — marketing: bars grow, numbers count, phones float
      film.from(
        ".js-s4-bar",
        { scaleY: 0, duration: 1, ease: "power3.out", stagger: 0.12 },
        ARRIVE[4] - 0.2,
      );
      const reach = { v: 0 };
      film.to(
        reach,
        {
          v: 248,
          duration: 1.8,
          ease: "power2.out",
          onUpdate: () =>
            root
              .querySelectorAll(".js-s4-count")
              .forEach((n) => (n.textContent = `+${Math.round(reach.v)}%`)),
        },
        ARRIVE[4],
      );
      film.to(
        ".js-s4-phone",
        {
          y: (i: number) => (i === 1 ? -30 : 24),
          duration: HOLD,
          ease: "sine.inOut",
        },
        ARRIVE[4] - 0.4,
      );
      // 5 — SEO: the query types itself, you climb to #1, the score fills
      film.from(
        ".js-s5-type",
        { clipPath: "inset(0 100% 0 0)", duration: 1.3, ease: "steps(28)" },
        ARRIVE[5] - 0.2,
      );
      film.fromTo(
        ".js-s5-win",
        { yPercent: 300 },
        { yPercent: 0, duration: 1.1, ease: "power3.inOut" },
        ARRIVE[5] + 1.2,
      );
      film.fromTo(
        ".js-s5-other",
        { yPercent: -100 },
        { yPercent: 0, duration: 1.1, ease: "power3.inOut" },
        ARRIVE[5] + 1.2,
      );
      film.fromTo(
        ".js-s5-gauge",
        { strokeDashoffset: 314 },
        { strokeDashoffset: 314 * 0.02, duration: 1.6, ease: "power2.out" },
        ARRIVE[5] + 0.4,
      );
      const score = { v: 0 };
      film.to(
        score,
        {
          v: 98,
          duration: 1.6,
          ease: "power2.out",
          onUpdate: () =>
            root
              .querySelectorAll(".js-s5-score")
              .forEach((n) => (n.textContent = String(Math.round(score.v)))),
        },
        ARRIVE[5] + 0.4,
      );
      // 6 — finale: the mark, rings breaking outward
      film.fromTo(
        ".js-s6-mark",
        { rotateY: -30, scale: 0.8 },
        { rotateY: 15, scale: 1, duration: HOLD + MOVE, ease: "sine.inOut" },
        ARRIVE[6] - MOVE,
      );
      film.fromTo(
        ".js-s6-ring",
        { scale: 0.3, opacity: 0.9 },
        {
          scale: 2.6,
          opacity: 0,
          duration: 2.2,
          ease: "power2.out",
          stagger: 0.45,
        },
        ARRIVE[6] - 0.3,
      );

      // ── the whole sequence: open the frame, play the film, the end card ─────
      const master = gsap.timeline({
        defaults: { ease: "none" },
        paused: true,
      });
      // the framed player sits in the space left between the heading and the service list, with a clear
      // gap to each, as wide as a 16:9 picture fits there
      const GAP = 44;
      // measured from layout (offsets), not from the screen, so it's right whatever the intro's own
      // animation is doing at the time; re-measured after fonts load, on every refresh and on resize
      const framed = () => {
        const box = { width: stage.clientWidth, height: stage.clientHeight };
        const head = root.querySelector<HTMLElement>(".js-fm-head");
        const intro = head?.parentElement;
        const list = root.querySelector<HTMLElement>(".js-fm-list");
        const headBottom =
          head && intro
            ? intro.offsetTop + head.offsetTop + head.offsetHeight
            : box.height * 0.3;
        const top = headBottom + GAP;
        const listTop = list && list.offsetParent ? list.offsetTop : box.height;
        const bottom = Math.max(
          box.height - listTop + GAP * 0.75,
          box.height * 0.05,
        );
        const h = Math.max(box.height - top - bottom, 160);
        const w = Math.min(box.width * (box.width < 768 ? 0.9 : 0.66), h * 2.1); // a wide, cinematic frame
        const side = (box.width - w) / 2;
        stage.style.setProperty("--fm-top", `${top}px`);
        stage.style.setProperty("--fm-side", `${side}px`);
        stage.style.setProperty("--fm-h", `${h}px`);
        return `inset(${top}px ${side}px ${bottom}px ${side}px round ${box.width < 768 ? 22 : 28}px)`;
      };
      const frameTween = gsap.fromTo(
        frame,
        { clipPath: framed },
        {
          clipPath: "inset(0px 0px 0px 0px round 0px)",
          duration: OPEN,
          ease: "power2.inOut",
        },
      );
      master.add(frameTween, 0);
      framed();
      // the dressing around the closed player goes as it opens
      master.to(".js-fm-halo", { autoAlpha: 0, duration: 0.9 }, 0);
      // the picture is centred on the closed player's window, and settles to the screen's centre as it opens
      const viewTween = gsap.fromTo(
        view,
        {
          y: () => {
            const top =
              parseFloat(stage.style.getPropertyValue("--fm-top")) || 0;
            const h =
              parseFloat(stage.style.getPropertyValue("--fm-h")) ||
              stage.clientHeight;
            return top + h / 2 - stage.clientHeight / 2;
          },
          scale: () => {
            const h =
              parseFloat(stage.style.getPropertyValue("--fm-h")) ||
              stage.clientHeight;
            return Math.min(1, Math.max(0.6, (h / stage.clientHeight) * 1.25));
          },
        },
        { y: 0, scale: 1, duration: OPEN, ease: "power2.inOut" },
      );
      master.add(viewTween, 0);
      master.fromTo(
        ".js-fm-cursor",
        { autoAlpha: 1 },
        { autoAlpha: 0, duration: 0.15 },
        0,
      );
      master.to(
        ".js-fm-intro",
        { autoAlpha: 0, y: -50, duration: OPEN * 0.55 },
        0,
      );
      master.fromTo(
        ".js-fm-hud",
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.5 },
        OPEN * 0.8,
      );
      master.add(film, OPEN);
      master.to(".js-fm-hud", { autoAlpha: 0, duration: 0.5 }, OPEN + FILM);
      master.fromTo(
        ".js-fm-dim",
        { opacity: 0 },
        { opacity: 1, duration: 1 },
        OPEN + FILM - 0.2,
      );
      master.fromTo(
        ".js-fm-end",
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.01 },
        OPEN + FILM,
      );
      master.fromTo(
        ".js-fm-word",
        { yPercent: 110 },
        { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.18 },
        OPEN + FILM + 0.1,
      );
      master.fromTo(
        ".js-fm-endfade",
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.12,
        },
        OPEN + FILM + 0.8,
      );
      master.set({}, {}, TOTAL);

      const hud = () => {
        const t = Math.min(FILM, Math.max(0, master.time() - OPEN));
        bar.style.transform = `scaleX(${t / FILM})`;
        time.textContent = `${clock(t)} / ${clock(FILM)}`;
        const active = ARRIVE.reduce(
          (a, arr, i) => (t >= arr - MOVE * 0.5 ? i : a),
          0,
        );
        chapters.forEach((c, i) =>
          c.classList.toggle("is-on", i + 1 === active),
        );
      };

      // scroll is the playhead (smoothed a touch)
      const st = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${window.innerHeight * PIN_SCREENS}`,
          pin: true,
          scrub: reduce ? true : 0.7,
          invalidateOnRefresh: true,
        },
      });
      st.to(master, { time: TOTAL, duration: 1, ease: "none" });
      const trig = st.scrollTrigger!;

      // ── autoplay: one push and it carries on ──────────────────────────────────
      const lenis = () =>
        (window as unknown as { __rmLenis?: LenisLike }).__rmLenis;
      let auto = false;
      let userPaused = false;
      let lastInput = 0;
      let dir = 0;
      let lastY = window.scrollY;
      let movedAt = 0; // when the page last moved
      const pxPerSec = () => (trig.end - trig.start) / TOTAL;
      const endY = () => trig.end - 1;

      const syncPlay = () => {
        playBtn.textContent = auto ? "Pause" : "Play";
        playBtn.setAttribute(
          "aria-label",
          auto ? "Pause the film" : "Play the film",
        );
      };
      const startAuto = () => {
        if (auto || reduce) return;
        const y = window.scrollY;
        const target = endY();
        if (y >= target - 2) return;
        const L = lenis();
        if (!L) return;
        auto = true;
        L.scrollTo(target, {
          duration: (target - y) / pxPerSec(),
          easing: (t) => t,
          force: true,
          onComplete: () => {
            auto = false;
            syncPlay();
          },
        });
        syncPlay();
      };
      const stopAuto = () => {
        if (!auto) return;
        auto = false;
        const L = lenis();
        if (L) L.scrollTo(L.scroll, { immediate: true, force: true });
        syncPlay();
      };
      // any input of the user's takes over: stop our scroll first, so theirs starts from here
      const onVirtual = (d: { deltaY: number }) => {
        if (auto) stopAuto();
        lastInput = performance.now();
        if (d.deltaY) dir = Math.sign(d.deltaY);
        if (dir > 0) userPaused = false;
      };
      const onKey = (e: KeyboardEvent) => {
        if (
          ![
            "ArrowDown",
            "ArrowUp",
            "PageDown",
            "PageUp",
            " ",
            "Home",
            "End",
          ].includes(e.key)
        )
          return;
        if (auto) stopAuto();
        lastInput = performance.now();
        dir = ["ArrowUp", "PageUp", "Home"].includes(e.key) ? -1 : 1;
        if (dir > 0) userPaused = false;
      };
      let touchY = 0;
      const onTouchStart = (e: TouchEvent) => {
        touchY = e.touches[0]?.clientY ?? 0;
        if (auto) stopAuto();
        lastInput = performance.now();
      };
      const onTouchMove = (e: TouchEvent) => {
        const y = e.touches[0]?.clientY ?? touchY;
        if (Math.abs(y - touchY) > 2) dir = y < touchY ? 1 : -1;
        if (dir > 0) userPaused = false;
        touchY = y;
        lastInput = performance.now();
      };
      let hooked: LenisLike | undefined;
      const hookLenis = () => {
        const L = lenis();
        if (L && L !== hooked) {
          hooked?.off("virtual-scroll", onVirtual);
          L.on("virtual-scroll", onVirtual);
          hooked = L;
        }
      };
      hookLenis();
      window.addEventListener("keydown", onKey);
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: true });

      const onPlay = () => {
        if (auto) {
          userPaused = true;
          stopAuto();
        } else {
          userPaused = false;
          dir = 1;
          startAuto();
        }
      };
      const onReplay = () => {
        stopAuto();
        const L = lenis();
        const y = trig.start + (trig.end - trig.start) * (OPEN / TOTAL) + 2;
        userPaused = false;
        dir = 1;
        lastInput = performance.now() + 900;
        if (L) L.scrollTo(y, { duration: 1.4, force: true });
        else window.scrollTo(0, y);
      };
      playBtn.addEventListener("click", onPlay);
      // over the closed player the pointer becomes a "Play" disc; a click starts the film
      const cursor = root.querySelector<HTMLElement>(".js-fm-cursor");
      const closed = () => master.time() < 0.05;
      const onFrameClick = () => {
        if (closed()) onPlay();
      };
      frame.addEventListener("click", onFrameClick);
      replayBtn.addEventListener("click", onReplay);

      // ── the way in: built by the scroll as the section rises into view ──────
      const title = root.querySelector<HTMLElement>(".js-fm-title");
      const eyebrow = root.querySelector<HTMLElement>(".js-fm-eyebrow");
      const split =
        !reduce && title
          ? splitMasked(title, { type: "chars", mask: "chars" })
          : null;
      if (!reduce) {
        const eyeText = eyebrow?.textContent ?? "";
        const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+";
        const proxy = { p: 0 };
        const enter = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top 95%",
            end: "top top",
            scrub: 0.9,
          },
        });
        enter.fromTo(
          ".js-fm-rig",
          { yPercent: 24, scale: 0.9, transformOrigin: "50% 60%" },
          {
            yPercent: 0,
            scale: 1,
            duration: 1,
            ease: "power2.out",
          },
          0,
        );
        enter.fromTo(
          ".js-fm-halo",
          { opacity: 0 },
          { opacity: 1, duration: 0.8, ease: "power2.out" },
          0.15,
        );
        if (split) {
          enter.from(
            split.chars,
            {
              yPercent: 120,
              rotation: 10,
              duration: 0.45,
              stagger: 0.035,
              ease: "power3.out",
            },
            0.12,
          );
        }
        enter.fromTo(
          ".js-fm-dot",
          { scale: 0 },
          { scale: 1, duration: 0.2, ease: "back.out(4)" },
          0.6,
        );
        if (eyebrow && eyeText) {
          enter.to(
            proxy,
            {
              p: 1,
              duration: 0.5,
              onUpdate: () => {
                const n = Math.round(proxy.p * eyeText.length);
                const tail = eyeText
                  .slice(n, Math.min(eyeText.length, n + 7))
                  .replace(
                    /\S/g,
                    () => GLYPHS[(Math.random() * GLYPHS.length) | 0],
                  );
                eyebrow.textContent = eyeText.slice(0, n) + tail;
              },
            },
            0.05,
          );
        }
        enter.from(
          ".js-fm-meta",
          { autoAlpha: 0, x: 40, duration: 0.3, ease: "power2.out" },
          0.5,
        );
        enter.from(
          ".js-fm-track",
          { autoAlpha: 0, y: 30, duration: 0.3, ease: "power2.out" },
          0.66,
        );
      }

      // over the closed player the pointer becomes the Play disc
      const curX = cursor
        ? gsap.quickTo(cursor, "x", { duration: 0.45, ease: "power3" })
        : null;
      const curY = cursor
        ? gsap.quickTo(cursor, "y", { duration: 0.45, ease: "power3" })
        : null;
      let shown = false;
      const showCursor = (on: boolean) => {
        if (!cursor || on === shown) return;
        shown = on;
        gsap.to(cursor, {
          scale: on ? 1 : 0,
          duration: on ? 0.5 : 0.3,
          ease: on ? "back.out(1.8)" : "power2.in",
          overwrite: "auto",
        });
        frame.style.cursor = on ? "none" : "";
      };
      const onPointer = (e: PointerEvent) => {
        if (reduce || !running || e.pointerType === "touch") return;
        const box = stage.getBoundingClientRect();
        curX?.(e.clientX - box.left);
        curY?.(e.clientY - box.top);
        const over =
          closed() &&
          (e.target as Node | null) !== null &&
          frame.contains(e.target as Node);
        showCursor(over);
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      // ── per frame ───────────────────────────────────────────────────────────
      let running = false;
      const tick = () => {
        render();
        hud();
        if (shown && !closed()) showCursor(false);
        hookLenis();
        // resting inside the film after a forward push → carry on by itself
        const y = window.scrollY;
        const now = performance.now();
        if (Math.abs(y - lastY) >= 0.5) movedAt = now;
        lastY = y;
        if (
          !auto &&
          !userPaused &&
          !reduce &&
          dir > 0 &&
          trig.isActive &&
          trig.progress > 0.004 &&
          y < endY() - 4 &&
          now - movedAt > 380 &&
          now - lastInput > 420
        ) {
          startAuto();
        }
      };
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !running) {
          gsap.ticker.add(tick);
          running = true;
        } else if (!e.isIntersecting && running) {
          gsap.ticker.remove(tick);
          running = false;
          stopAuto();
        }
      });
      io.observe(stage);
      // only the frame's own tween is re-measured; the rest of the film keeps what it recorded
      const reframe = () => {
        const t = master.time();
        frameTween.invalidate();
        viewTween.invalidate();
        master.time(t > 0.001 ? 0 : 0.002, true).time(t, true);
      };
      const onResize = () => {
        resize();
        reframe();
      };
      window.addEventListener("resize", onResize);
      ScrollTrigger.addEventListener("refresh", reframe);
      document.fonts?.ready.then(reframe);
      render();
      hud();

      return () => {
        io.disconnect();
        if (running) gsap.ticker.remove(tick);
        stopAuto();
        hooked?.off("virtual-scroll", onVirtual);
        window.removeEventListener("keydown", onKey);
        window.removeEventListener("touchstart", onTouchStart);
        window.removeEventListener("touchmove", onTouchMove);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("pointermove", onPointer);
        split?.revert();
        ScrollTrigger.removeEventListener("refresh", reframe);
        playBtn.removeEventListener("click", onPlay);
        frame.removeEventListener("click", onFrameClick);
        replayBtn.removeEventListener("click", onReplay);
        trig.kill();
        st.kill();
        master.kill();
      };
    },
    { scope: rootRef },
  );

  const scene = (i: number, children: ReactNode) => (
    <div
      className="js-fm-scene absolute left-0 top-0 [transform-style:preserve-3d]"
      style={{
        transform: `translateZ(${px(-i * SP)})`,
        display: i ? "none" : undefined,
      }}
    >
      {children}
    </div>
  );

  return (
    <section ref={rootRef} className="relative" aria-label="What we do">
      <div className="js-fm-stage relative h-[100svh] overflow-hidden">
        {/* heading and services, above the framed player before it opens */}
        <div className="js-fm-intro pointer-events-none absolute inset-x-0 top-0 z-10 px-4 pt-[max(13vh,100px)] md:px-[5vw]">
          <div className="js-fm-head flex items-end justify-between gap-6">
            <div>
              <p className="inline-flex items-center gap-2.5 font-inter text-[11px] font-medium uppercase tracking-[0.18em] text-[color-mix(in_srgb,var(--rm-text)_62%,transparent)] md:text-[12px]">
                <span className="size-[6px] rounded-full bg-[var(--brand)]" />
                <span className="js-fm-eyebrow">{services.body}</span>
              </p>
              <h2 className="js-fm-title mt-3 font-sans text-[13vw] font-medium uppercase leading-[0.85] tracking-[-0.055em] text-[var(--rm-text)] md:text-[7.4vw]">
                What we do
                <span className="js-fm-dot inline-block text-[var(--brand)]">
                  .
                </span>
              </h2>
            </div>
            <p className="js-fm-meta hidden items-center gap-3 pb-[0.9vw] font-inter text-[12px] uppercase tracking-[0.16em] text-[color-mix(in_srgb,var(--rm-text)_55%,transparent)] md:flex">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--brand)] opacity-70 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-[var(--brand)]" />
              </span>
              A film · 00:30 · Scroll to play
            </p>
          </div>
        </div>

        {/* services, running along the bottom */}
        <div className="js-fm-intro js-fm-list pointer-events-none absolute inset-x-0 bottom-[4vh] z-10 hidden overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent)] md:block">
          <div className="js-fm-track flex w-max animate-[rathermore-marquee_42s_linear_infinite] motion-reduce:animate-none">
            {[0, 1].map((k) => (
              <ul
                key={k}
                aria-hidden={k === 1 || undefined}
                className="flex shrink-0 items-center gap-10 pr-10 font-inter text-[12px] font-medium uppercase tracking-[0.14em] text-[color-mix(in_srgb,var(--rm-text)_70%,transparent)]"
              >
                {[...services.items, ...services.items].map((it, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-2.5 whitespace-nowrap"
                  >
                    <span className="text-[var(--brand)]">
                      {String((i % services.items.length) + 1).padStart(2, "0")}
                    </span>
                    {it.title}
                    <span className="ml-8 text-[var(--brand)]" aria-hidden>
                      ✦
                    </span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* the pointer over the closed player */}
        <div
          className="js-fm-cursor pointer-events-none absolute left-0 top-0 z-30 hidden md:block"
          style={{ transform: "scale(0)" }}
          aria-hidden
        >
          <div className="grid size-[112px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[var(--brand)] text-[#FCFBF8] shadow-[0_20px_50px_-18px_rgba(252,93,2,0.8)]">
            <span className="flex items-center gap-1.5 font-inter text-[12px] font-semibold uppercase tracking-[0.16em]">
              <svg
                viewBox="0 0 24 24"
                className="size-3 fill-current"
                aria-hidden
              >
                <path d="M7 4.5v15l13-7.5z" />
              </svg>
              Play
            </span>
          </div>
        </div>

        {/* the film — on a rig that rises into place (flat: no 3D here, so nothing can poke through the frame) */}
        <div className="js-fm-rig absolute inset-0">
          <div className="absolute inset-0">
            <div
              className="js-fm-halo pointer-events-none absolute left-1/2 aspect-square w-[62vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(252,93,2,0.30),rgba(252,93,2,0.08)_45%,transparent_68%)] blur-2xl"
              style={{ top: "calc(var(--fm-top, 33%) + var(--fm-h, 55%) / 2)" }}
              aria-hidden
            />
            <div className="js-fm-frame absolute inset-0 isolate overflow-hidden bg-[#060606] [contain:paint]">
              <div
                className="js-fm-view absolute inset-0 overflow-hidden"
                style={{ ["--s" as string]: 1 }}
              >
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_45%,rgba(252,93,2,0.16),transparent_70%)]" />
                <canvas
                  className="js-fm-stars pointer-events-none absolute inset-0 size-full"
                  aria-hidden
                />

                <div
                  className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]"
                  aria-hidden
                >
                  <div className="js-fm-world [transform-style:preserve-3d]">
                    {/* 0 — intro */}
                    {scene(
                      0,
                      <>
                        <Pt x={0} y={0} z={-700}>
                          <div
                            className="js-s0-orb rounded-full bg-[radial-gradient(circle,rgba(252,93,2,0.55),rgba(252,93,2,0.08)_45%,transparent_70%)]"
                            style={{ width: px(1100), height: px(1100) }}
                          />
                        </Pt>
                        <Pt x={0} y={-190}>
                          <Label n="●">A short film by Rathermore</Label>
                        </Pt>
                        <Pt x={0} y={-40}>
                          <Headline size={150}>WE BUILD BRANDS</Headline>
                        </Pt>
                        <Pt x={0} y={110}>
                          <Headline size={150}>
                            THAT MOVE
                            <span className="text-[var(--brand)]">.</span>
                          </Headline>
                        </Pt>
                      </>,
                    )}

                    {/* 1 — strategy */}
                    {scene(
                      1,
                      <>
                        {[0, 1, 2].map((k) => (
                          <Pt
                            key={k}
                            x={0}
                            y={0}
                            z={-500 - k * 120}
                            extra={`rotateX(${68 - k * 8}deg) rotateY(${k * 22 - 22}deg)`}
                          >
                            <div
                              className="js-s1-ring relative rounded-full border border-[var(--brand)]/40"
                              style={{
                                width: px(820 + k * 180),
                                height: px(820 + k * 180),
                              }}
                            >
                              <span
                                className="absolute left-1/2 top-0 block -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--brand)] shadow-[0_0_20px_var(--brand)]"
                                style={{ width: px(12), height: px(12) }}
                              />
                            </div>
                          </Pt>
                        ))}
                        <Pt x={0} y={-250} className="js-r">
                          <Label n="01">Brand Strategy</Label>
                        </Pt>
                        <Pt x={0} y={-40} className="js-r">
                          <Headline size={130}>
                            Find the angle
                            <span className="text-[var(--brand)]">.</span>
                          </Headline>
                        </Pt>
                        {CHIPS.map(([t, x, y, z], k) => (
                          <Pt key={t} x={x} y={y} z={z} className="js-r">
                            <div className="js-s1-chip">
                              <Chip hot={k === 2}>{t}</Chip>
                            </div>
                          </Pt>
                        ))}
                      </>,
                    )}

                    {/* 2 — identity */}
                    {scene(
                      2,
                      <>
                        <Pt x={0} y={-290} className="js-r">
                          <Label n="02">Visual Identity</Label>
                        </Pt>
                        <Pt x={0} y={-30} z={-60} deep className="js-rd">
                          <Mark size={330} className="js-s2-mark" />
                        </Pt>
                        <Pt x={0} y={-30} z={-60} deep>
                          <div className="js-s2-orbit relative [transform-style:preserve-3d]">
                            {SWATCHES.map((w, k) => (
                              <div
                                key={w.n}
                                className="absolute left-0 top-0 flex flex-col justify-end overflow-hidden border border-[#F4EFE8]/15 shadow-[0_30px_60px_rgba(0,0,0,0.5)]"
                                style={{
                                  width: px(130),
                                  height: px(180),
                                  borderRadius: px(14),
                                  background: w.c,
                                  transform: `translate(-50%, -50%) rotateY(${(k / SWATCHES.length) * 360}deg) translateZ(${px(560)})`,
                                  opacity: LEAF,
                                }}
                              >
                                <span
                                  className="bg-black/35 font-inter font-semibold uppercase tracking-[0.12em] text-white"
                                  style={{ fontSize: px(12), padding: px(10) }}
                                >
                                  {w.n}
                                  <br />
                                  <span className="font-normal opacity-70">
                                    {w.c}
                                  </span>
                                </span>
                              </div>
                            ))}
                          </div>
                        </Pt>
                        <Pt x={-560} y={150} z={-120} className="js-r">
                          <div
                            className="grid place-items-center border border-[#F4EFE8]/15 bg-[#F4EFE8]/[0.05] font-sans font-medium text-[#F4EFE8]"
                            style={{
                              width: px(190),
                              height: px(190),
                              fontSize: px(96),
                              borderRadius: px(18),
                            }}
                          >
                            Aa
                          </div>
                        </Pt>
                        <Pt x={0} y={260} className="js-r">
                          <Headline size={84}>
                            Make it unforgettable
                            <span className="text-[var(--brand)]">.</span>
                          </Headline>
                        </Pt>
                      </>,
                    )}

                    {/* 3 — web */}
                    {scene(
                      3,
                      <>
                        <Pt x={0} y={-300} className="js-r">
                          <Label n="03">Web Design & Development</Label>
                        </Pt>
                        <Pt x={0} y={-215} className="js-r">
                          <Headline size={84}>
                            Build what converts
                            <span className="text-[var(--brand)]">.</span>
                          </Headline>
                        </Pt>
                        <Pt x={0} y={-30} z={-900} className="js-r">
                          <div className="opacity-60">
                            <Browser
                              img="/videos/projects/awakening-classes-v3-poster.jpg"
                              title="awakeningclasses.com"
                            />
                          </div>
                        </Pt>
                        <Pt
                          x={-560}
                          y={90}
                          z={-260}
                          extra="rotateY(28deg)"
                          className="js-r"
                        >
                          <div className="js-s3-l">
                            <Browser
                              img="/videos/projects/cake-art-studio-v3-poster.jpg"
                              title="cakeartstudio.co.uk"
                            />
                          </div>
                        </Pt>
                        <Pt
                          x={560}
                          y={90}
                          z={-260}
                          extra="rotateY(-28deg)"
                          className="js-r"
                        >
                          <div className="js-s3-r">
                            <Browser
                              img="/videos/projects/blue-boar-inn-v3-poster.jpg"
                              title="theblueboarinn.co.uk"
                            />
                          </div>
                        </Pt>
                        <Pt x={0} y={120} z={60} className="js-r">
                          <Browser
                            img="/videos/projects/innzo-v3-poster.jpg"
                            title="innzo.app"
                          />
                        </Pt>
                        <Pt x={-610} y={-175} z={60} className="js-r">
                          <pre
                            className="js-s3-code m-0 border border-[#F4EFE8]/15 bg-[#0d0d0d] font-mono text-[#F4EFE8]/80"
                            style={{
                              fontSize: px(15),
                              padding: `${px(14)} ${px(18)}`,
                              borderRadius: px(12),
                            }}
                          >
                            <span className="text-[var(--brand)]">
                              &lt;Site
                            </span>{" "}
                            fast{" "}
                            <span className="text-[var(--brand)]">
                              accessible
                            </span>{" "}
                            converts{" "}
                            <span className="text-[var(--brand)]">/&gt;</span>
                          </pre>
                        </Pt>
                      </>,
                    )}

                    {/* 4 — marketing */}
                    {scene(
                      4,
                      <>
                        <Pt x={0} y={-345} className="js-r">
                          <Label n="04">Digital Marketing</Label>
                        </Pt>
                        <Pt x={0} y={-268} className="js-r">
                          <Headline size={84}>
                            Reach the right people
                            <span className="text-[var(--brand)]">.</span>
                          </Headline>
                        </Pt>
                        <Pt x={0} y={250} z={-520} className="js-r">
                          <div
                            className="flex items-end"
                            style={{ gap: px(22), height: px(320) }}
                          >
                            {[0.25, 0.38, 0.33, 0.52, 0.64, 0.8, 1].map(
                              (h, k) => (
                                <span
                                  key={k}
                                  className="js-s4-bar block origin-bottom bg-gradient-to-t from-[var(--brand)]/30 to-[var(--brand)]"
                                  style={{
                                    width: px(46),
                                    height: px(320 * h),
                                    borderRadius: `${px(10)} ${px(10)} 0 0`,
                                  }}
                                />
                              ),
                            )}
                          </div>
                        </Pt>
                        {PHONES.map(([img, stat, x, y, z, ex]) => (
                          <Pt
                            key={stat}
                            x={x}
                            y={y}
                            z={z}
                            extra={ex}
                            className="js-r"
                          >
                            <div className="js-s4-phone">
                              <Phone
                                img={img}
                                handle="@yourbrand"
                                stat={stat}
                              />
                            </div>
                          </Pt>
                        ))}
                        <Pt x={610} y={-90} z={120} className="js-r">
                          <div
                            className="bg-[var(--brand)] font-sans font-medium text-white shadow-[0_20px_50px_rgba(252,93,2,0.4)]"
                            style={{
                              padding: `${px(16)} ${px(24)}`,
                              borderRadius: px(18),
                            }}
                          >
                            <span
                              className="js-s4-count block leading-none"
                              style={{ fontSize: px(52) }}
                            >
                              +0%
                            </span>
                            <span
                              className="font-inter uppercase tracking-[0.14em] opacity-80"
                              style={{ fontSize: px(12) }}
                            >
                              Reach
                            </span>
                          </div>
                        </Pt>
                        <Pt x={-620} y={-60} z={100} className="js-r">
                          <div
                            className="border border-[#F4EFE8]/20 bg-[#F4EFE8]/[0.06] font-sans font-medium text-[#F4EFE8]"
                            style={{
                              padding: `${px(16)} ${px(24)}`,
                              borderRadius: px(18),
                            }}
                          >
                            <span
                              className="block leading-none"
                              style={{ fontSize: px(52) }}
                            >
                              3.4×
                            </span>
                            <span
                              className="font-inter uppercase tracking-[0.14em] opacity-70"
                              style={{ fontSize: px(12) }}
                            >
                              Return on ad spend
                            </span>
                          </div>
                        </Pt>
                      </>,
                    )}

                    {/* 5 — SEO */}
                    {scene(
                      5,
                      <>
                        <Pt x={0} y={-310} className="js-r">
                          <Label n="05">SEO & Performance</Label>
                        </Pt>
                        <Pt x={0} y={-225} className="js-r">
                          <Headline size={84}>
                            Get found. Stay first
                            <span className="text-[var(--brand)]">.</span>
                          </Headline>
                        </Pt>
                        <Pt x={-90} y={-95} z={40} className="js-r">
                          <div
                            className="flex items-center rounded-full border border-[#F4EFE8]/20 bg-[#F4EFE8]/[0.07] text-[#F4EFE8]"
                            style={{
                              width: px(780),
                              height: px(78),
                              padding: `0 ${px(30)}`,
                              gap: px(18),
                            }}
                          >
                            <span
                              className="text-[#F4EFE8]/60"
                              style={{ fontSize: px(26) }}
                            >
                              ⌕
                            </span>
                            <span
                              className="js-s5-type whitespace-nowrap font-inter"
                              style={{ fontSize: px(24) }}
                            >
                              best creative growth agency near me
                            </span>
                            <span
                              className="animate-pulse bg-[var(--brand)]"
                              style={{ width: px(2), height: px(30) }}
                            />
                          </div>
                        </Pt>
                        <Pt x={-90} y={130} className="js-r">
                          <div
                            className="relative overflow-hidden"
                            style={{ width: px(780), height: px(4 * 78) }}
                          >
                            {RESULTS.map((r, k) => (
                              <div
                                key={r}
                                className={`${k ? "js-s5-other" : "js-s5-win"} flex items-center font-inter`}
                                style={{
                                  height: px(78),
                                  gap: px(18),
                                  padding: `0 ${px(8)}`,
                                }}
                              >
                                <span
                                  className={`grid place-items-center rounded-full font-semibold ${k ? "bg-[#F4EFE8]/10 text-[#F4EFE8]/60" : "bg-[var(--brand)] text-white"}`}
                                  style={{
                                    width: px(42),
                                    height: px(42),
                                    fontSize: px(16),
                                  }}
                                >
                                  {k ? `#${k + 1}` : "#1"}
                                </span>
                                <span
                                  className={`flex-1 truncate ${k ? "bg-[#F4EFE8]/[0.05] text-[#F4EFE8]/55" : "bg-[var(--brand)]/15 text-[#F4EFE8]"}`}
                                  style={{
                                    fontSize: px(20),
                                    padding: `${px(16)} ${px(20)}`,
                                    borderRadius: px(12),
                                  }}
                                >
                                  {r}
                                </span>
                              </div>
                            ))}
                          </div>
                        </Pt>
                        <Pt x={560} y={60} z={-180} className="js-r">
                          <div
                            className="relative grid place-items-center"
                            style={{ width: px(240), height: px(240) }}
                          >
                            <svg
                              viewBox="0 0 120 120"
                              className="absolute inset-0 size-full -rotate-90"
                            >
                              <circle
                                cx="60"
                                cy="60"
                                r="50"
                                fill="none"
                                stroke="rgba(244,239,232,0.12)"
                                strokeWidth="8"
                              />
                              <circle
                                className="js-s5-gauge"
                                cx="60"
                                cy="60"
                                r="50"
                                fill="none"
                                stroke="#fc5d02"
                                strokeWidth="8"
                                strokeLinecap="round"
                                strokeDasharray="314"
                                strokeDashoffset="314"
                              />
                            </svg>
                            <div className="text-center text-[#F4EFE8]">
                              <span
                                className="js-s5-score block font-sans font-medium leading-none"
                                style={{ fontSize: px(80) }}
                              >
                                0
                              </span>
                              <span
                                className="font-inter uppercase tracking-[0.14em] opacity-70"
                                style={{ fontSize: px(12) }}
                              >
                                Performance
                              </span>
                            </div>
                          </div>
                        </Pt>
                      </>,
                    )}

                    {/* 6 — finale */}
                    {scene(
                      6,
                      <>
                        <Pt x={0} y={0} z={-200}>
                          <div
                            className="rounded-full bg-[radial-gradient(circle,rgba(252,93,2,0.5),transparent_65%)]"
                            style={{ width: px(1200), height: px(1200) }}
                          />
                        </Pt>
                        {[0, 1, 2].map((k) => (
                          <Pt key={k} x={0} y={0} z={-200}>
                            <div
                              className="js-s6-ring rounded-full border-2 border-[var(--brand)]"
                              style={{ width: px(520), height: px(520) }}
                            />
                          </Pt>
                        ))}
                        <Pt x={0} y={20} deep className="js-rd">
                          <Mark size={380} layers={10} className="js-s6-mark" />
                        </Pt>
                      </>,
                    )}
                  </div>
                </div>

                {/* grade: vignette, letterbox, grain */}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_85%_at_50%_50%,transparent_55%,rgba(0,0,0,0.65))]" />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[5vh] bg-black" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[5vh] bg-black" />
                <div className="rm-mesh-grain pointer-events-none absolute inset-0 !opacity-[0.07]" />
              </div>

              <div className="js-fm-dim pointer-events-none absolute inset-0 bg-[#060606]/85 opacity-0" />

              {/* player chrome */}
              <div className="js-fm-hud invisible absolute inset-0 text-[#F4EFE8]">
                <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-[max(11vh,88px)] font-inter text-[11px] font-medium uppercase tracking-[0.18em] md:px-[3vw] md:pt-[max(12vh,96px)]">
                  <span className="inline-flex items-center gap-2.5">
                    <span className="size-[7px] animate-pulse rounded-full bg-[var(--brand)]" />
                    What we do — a film by Rathermore
                  </span>
                  <span className="js-fm-time tabular-nums text-[#F4EFE8]/70">
                    00:00 / 00:30
                  </span>
                </div>
                <div className="absolute inset-x-0 bottom-0 px-4 pb-[7vh] md:px-[3vw]">
                  <ol className="mb-4 hidden justify-between font-inter text-[11px] font-medium uppercase tracking-[0.14em] md:flex">
                    {CHAPTERS.map((c, i) => (
                      <li
                        key={c}
                        className="js-fm-chap flex items-center gap-2 text-[#F4EFE8]/40 transition-colors duration-500 [&.is-on]:text-[#F4EFE8]"
                      >
                        <span className="text-[var(--brand)]">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {c}
                      </li>
                    ))}
                  </ol>
                  <div className="flex items-center gap-5">
                    <button
                      type="button"
                      className="js-fm-play min-w-[72px] rounded-full border border-[#F4EFE8]/30 px-4 py-2 font-inter text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F4EFE8] transition-colors hover:border-[#F4EFE8] hover:bg-[#F4EFE8] hover:text-[#0A0A0A]"
                      aria-label="Play the film"
                    >
                      Play
                    </button>
                    <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-[#F4EFE8]/20">
                      <div className="js-fm-bar absolute inset-0 origin-left scale-x-0 bg-[var(--brand)]" />
                    </div>
                    <span className="hidden font-inter text-[11px] uppercase tracking-[0.16em] text-[#F4EFE8]/50 md:inline">
                      Scroll or let it play
                    </span>
                  </div>
                </div>
              </div>

              {/* end card */}
              <div className="js-fm-end invisible absolute inset-0 flex flex-col justify-center px-4 text-[#F4EFE8] md:px-[5vw]">
                <p className="js-fm-endfade inline-flex items-center gap-2.5 font-inter text-[11px] font-medium uppercase tracking-[0.18em] text-[#F4EFE8]/70 md:text-[12px]">
                  <span className="size-[6px] rounded-full bg-[var(--brand)]" />
                  That’s what we do. Now, your turn.
                </p>
                <h2 className="mt-5 font-sans font-medium uppercase leading-[0.84] tracking-[-0.06em]">
                  <span className="block overflow-hidden pb-[0.04em] text-[17vw] md:text-[13.5vw]">
                    <span className="js-fm-word block">Let’s work</span>
                  </span>
                  <span className="block overflow-hidden pb-[0.04em] text-[17vw] md:text-[13.5vw]">
                    <span className="js-fm-word block md:pl-[12vw]">
                      together<span className="text-[var(--brand)]">.</span>
                    </span>
                  </span>
                </h2>
                <div className="mt-8 flex flex-col items-start gap-5 md:mt-12 md:flex-row md:items-center md:justify-between">
                  <p className="js-fm-endfade max-w-[44ch] font-inter text-[15px] leading-[1.55] text-[#F4EFE8]/80 md:text-[17px]">
                    Tell us where you want the brand to be in a year. We’ll come
                    back within 24 hours with how we’d get it there.
                  </p>
                  <div className="js-fm-endfade flex items-center gap-4">
                    <button
                      type="button"
                      className="js-fm-replay rounded-full border border-[#F4EFE8]/30 px-5 py-3 font-inter text-[12px] font-semibold uppercase tracking-[0.14em] text-[#F4EFE8] transition-colors hover:border-[#F4EFE8]"
                    >
                      ↺ Replay
                    </button>
                    <Link
                      href="/contact"
                      className="group inline-flex items-center gap-4 rounded-full bg-[var(--brand)] py-3 pl-7 pr-3 font-inter text-[13px] font-semibold uppercase tracking-[0.08em] text-[#F4EFE8]"
                    >
                      Start a project
                      <span className="grid size-10 place-items-center rounded-full bg-[#F4EFE8] text-[#0A0A0A] transition-transform duration-500 group-hover:rotate-45">
                        ↗
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
