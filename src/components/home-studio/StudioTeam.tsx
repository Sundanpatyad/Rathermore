"use client";

import Link from "next/link";
import { useRef } from "react";
import { people } from "@/data/about";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/components/heroes/gsap";

/**
 * "Meet our team" — a full-screen card helix around a 3D "rm" mark, rebuilt from the 6G Studio home
 * page's own scene parameters (read from its bundle) and rendered with CSS 3D:
 *
 *  · Camera: 30° vertical field of view; the stage is 7.65 world units tall, the camera 14.27 units
 *    away, nudged by the pointer (0.96 / 0.576 units) and always looking at the centre.
 *  · Helix: cards on a 3.9-unit radius, four strands 90° apart; card k sits at angle
 *    k·11.25° + strand·90° − turn·45° and height (scroll − k)·0.6, so the cards rise in a slow screw.
 *    Each card is 2.11 units² at its photo's aspect, faces outward, has a small fixed tumble and fades
 *    out at the ends of the column, where it is recycled.
 *  · Motion: the helix always drifts at 0.5 cards/s. Scrolling pushes it (boost = Δ·0.012·0.45,
 *    capped at ±6.3, easing back at 1.4/s), and whatever goes faster than the drift also whirls the
 *    ring round the mark. The section stays pinned while you scroll, then lets the page move on.
 *  · The mark: bobs and sways on slow sines, turns toward the pointer (0.528 rad across the screen)
 *    and can be grabbed and turned with the mouse. It is one-sided: it never turns past ±66°, so its
 *    back never shows, and on release it settles back to face the viewer.
 *  · The helix is laid on its side: its axis runs across the full width of the screen, so the cards
 *    roll round the mark from one edge to the other and are never cut off at the top or bottom.
 */

type Item =
  | { kind: "person"; name: string; role: string; image: string; aspect: number }
  | { kind: "group"; image: string; aspect: number }
  | { kind: "join"; aspect: number };

const ITEMS: Item[] = [
  ...people.members.map((m) => ({ kind: "person" as const, ...m, aspect: 3 / 4 })),
  { kind: "group", image: "/images/about/team-group.png", aspect: 885 / 525 },
  { kind: "join", aspect: 3 / 4 },
];

// Scene constants (world units / radians), as in the reference.
const VIEW_H = 2 * 14.27 * Math.tan((15 * Math.PI) / 180); // 7.65 units visible top to bottom
const DIST = 14.27;
const RADIUS = 3.9; // depth of the ring
const RADIUS_Y = 2.5; // its height on screen, kept inside the frame so no card is cut off top or bottom
const SLOT_A = (Math.PI * 2) / 8 / 4; // 11.25°
const TURN_A = (Math.PI * 2) / 8; // 45°
const AREA = 1.3 * 1.625;
const SLOTS = 22;
const BASE = 0.5; // cards per second
const PUSH = 0.012 * 0.45;
const BOOST_MAX = 14 * 0.45;
const LEAK = 0.085 / ((Math.PI / 4) * BASE);

const damp = (a: number, b: number, rate: number, dt: number) => a + (b - a) * (1 - Math.exp(-rate * dt));
const wrap = (a: number, n: number) => ((a % n) + n) % n;
const smooth = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const sizeOf = (aspect: number) => [Math.sqrt(AREA * aspect), Math.sqrt(AREA / aspect)] as const;

function Face({ item, back = false }: { item: Item; back?: boolean }) {
  const cls = `absolute inset-0 overflow-hidden rounded-[calc(var(--u)*0.035)] [backface-visibility:hidden] ${back ? "[transform:rotateX(180deg)]" : ""}`;
  if (item.kind === "join") {
    return (
      <Link href="/contact" draggable={false} className={`${cls} flex flex-col justify-between bg-[var(--brand)] p-[calc(var(--u)*0.11)] text-white`}>
        <span className="font-inter text-[calc(var(--u)*0.075)] font-medium uppercase tracking-[0.16em] text-white/80">
          {people.join.eyebrow}
        </span>
        <span className="font-sans text-[calc(var(--u)*0.42)] font-medium leading-[0.9] tracking-[-0.04em]">You?</span>
        <span className="font-inter text-[calc(var(--u)*0.075)] font-semibold uppercase tracking-[0.14em]">Get in touch ↗</span>
        {back ? <span className="absolute inset-0 bg-black/15" /> : null}
      </Link>
    );
  }
  const label = item.kind === "person" ? item.name : "The whole crew";
  const sub = item.kind === "person" ? item.role : "Strategy · Design · Growth";
  return (
    <div className={`${cls} bg-[#e9e6e1]`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.image} alt={back ? "" : label} draggable={false} className="size-full select-none object-cover" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-[calc(var(--u)*0.09)] text-white">
        <p className="font-sans text-[calc(var(--u)*0.13)] font-medium capitalize leading-tight">{label}</p>
        <p className="mt-[calc(var(--u)*0.02)] font-inter text-[calc(var(--u)*0.065)] font-medium uppercase tracking-[0.14em] text-white/70">
          {sub}
        </p>
      </div>
      {back ? <span className="absolute inset-0 bg-black/15" /> : null}
    </div>
  );
}

/**
 * The "rm" of the Rathermore wordmark, extruded in depth: many thin layers, shaded darker toward the
 * back. Outlines come from public/svgs/rathermore-logo_132-7736.svg, so the r runs into the m as it
 * does in the logo.
 */
const LOGO_LAYERS = 36;
const MARK_M =
  "M31.4996 30.0151 L31.4996 30.3035 C31.4996 30.4464 31.3829 30.5628 31.2398 30.5628 L20.2746 30.5628 C20.1315 30.5628 20.0148 30.4463 20.0148 30.3021 C20.0148 29.226 20.0148 30.7182 20.0246 24.6579 L20.0134 11.3642 C20.1537 8.5643 19.3272 4.8269 15.7374 5.8143 C13.7619 6.2137 12.5032 8.5075 11.4447 10.0315 C11.4141 10.0745 11.3988 10.1244 11.3988 10.1771 C11.3988 14.6717 11.4127 25.5094 11.3849 29.9249 L11.3849 30.3035 C11.3849 30.4464 11.2682 30.5628 11.1251 30.5628 L0.2613 30.5628 C0.1182 30.5628 0.0015 30.4477 0.0015 30.3049 C-0.0082 26.1168 0.0307 14.1475 0.0446 9.273 C0.0446 9.0566 0.2961 8.9346 0.4642 9.0705 C3.0301 11.1312 6.4767 10.908 8.7412 8.5366 C8.7468 8.531 8.7523 8.5255 8.7565 8.5199 C8.9135 8.3286 11.6211 5.0211 11.6211 5.0211 C16.1722 -1.1986 28.0557 -2.4301 30.755 5.8726 C30.8217 6.0792 31.1009 6.1125 31.219 5.9294 C35.4825 -0.7382 49.2582 -2.1999 51.2337 6.9654 C52.227 11.5709 51.674 14.9047 51.674 25.5455 C51.674 27.5494 51.6866 29.8473 51.674 30.04 C51.674 30.047 51.674 30.0511 51.674 30.0567 L51.674 30.3035 C51.674 30.4464 51.5574 30.5628 51.4143 30.5628 L40.5796 30.5628 C40.4352 30.5628 40.3185 30.445 40.3199 30.3021 C40.3199 29.7585 40.3282 29.8389 40.3199 29.7335 C40.2712 29.1428 40.3199 28.889 40.3199 26.6355 C40.3199 23.9631 40.1615 13.7398 40.2948 11.2269 C40.5769 6.6062 37.9373 4.2653 34.5823 6.6034 C33.9099 7.0721 33.332 7.6629 32.8486 8.3258 C32.3859 8.9609 31.8997 9.861 31.7761 10.0967 C31.7552 10.1355 31.7455 10.1771 31.7455 10.2201 C31.7775 12.7774 31.4996 25.5968 31.4996 27.738 L31.4996 30.0151 Z";
const MARK_R =
  "M0 31.643 L0 26.2401 L0.0195 7.9387 C0.0195 5.6589 0 4.4787 0 3.4386 L0 2.4096 L11.6126 2.4096 C11.6126 3.7437 11.5306 4.39 11.6126 5.4217 L11.6126 8.5739 C13.7645 4.2166 17.0959 -0.0672 22.2805 0.0008 C24.1435 0.0244 26.0315 0.7247 27.0637 2.3306 C28.8683 5.1388 27.918 9.0842 25.059 10.8094 C23.1849 11.9424 20.7635 11.5929 19.22 10.1659 L17.696 8.7556 C17 8.1121 16.1429 7.8569 15.201 8.2341 C12.8198 9.1882 11.5251 13.0047 11.5195 15.444 L11.6126 27.6671 C11.6112 28.5366 11.6126 29.2993 11.6126 30.1051 L11.6126 32.4002 L0 32.4002";
function Mark() {
  return (
    <div className="js-tm-mark absolute left-0 top-0 [transform-style:preserve-3d]" aria-hidden>
      {Array.from({ length: LOGO_LAYERS }, (_, i) => {
        const t = i / (LOGO_LAYERS - 1); // 0 back … 1 front
        const face = i === LOGO_LAYERS - 1;
        const z = (t - 0.5) * 0.5; // units
        const shade = 52 + t * 18;
        return (
          <svg
            key={i}
            viewBox="0 0 70.16 32.4"
            className="absolute left-0 top-0 block max-w-none select-none overflow-visible"
            style={{
              width: "min(calc(var(--u) * 4.1), 78vw)",
              aspectRatio: "70.16 / 32.4",
              fill: face ? "var(--brand)" : `color-mix(in srgb, var(--brand) ${shade}%, #000)`,
              transform: `translate(-50%, -50%) translateZ(calc(var(--u) * ${z.toFixed(4)}))`,
            }}
          >
            <path d={MARK_M} transform="translate(18.4834 1.8369)" />
            <path d={MARK_R} />
          </svg>
        );
      })}
    </div>
  );
}

export function StudioTeam() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const stage = root.querySelector<HTMLElement>(".js-tm-stage");
      const world = root.querySelector<HTMLElement>(".js-tm-world");
      const markWrap = root.querySelector<HTMLElement>(".js-tm-markwrap");
      const slots = gsap.utils.toArray<HTMLElement>(".js-tm-slot", root);
      if (!stage || !world || !markWrap || !slots.length) return;

      // per-slot state, as the reference keeps it: the card it shows, its strand and a fixed tumble
      const seeds = slots.map(() => Array.from({ length: 5 }, () => Math.random() * Math.PI * 2));
      const shown = slots.map(() => -999);
      const faces = slots.map((el) => Array.from(el.querySelectorAll<HTMLElement>(".js-tm-item")));

      let u = 100; // px per world unit
      let spacing = 0.6; // world units between cards along the (horizontal) axis
      const resize = () => {
        u = stage.clientHeight / VIEW_H;
        // spread the column across the full width: cards start to fade just past the screen's edges
        const halfW = (VIEW_H * (stage.clientWidth / stage.clientHeight)) / 2;
        spacing = Math.max(0.45, (halfW * 1.08) / (SLOTS / 2 - 1.6));
        stage.style.setProperty("--u", `${u}px`);
        stage.style.perspective = `${DIST * u}px`;
      };
      resize();

      const s = {
        scroll: 0,
        turn: 0,
        speed: BASE,
        boost: 0,
        time: 0,
        ptr: { x: 0, y: 0 },
        ptrS: { x: 0, y: 0 },
        inside: false,
        grabbing: false,
        yaw: 0,
        pitch: 0,
        spin: 0,
        lastX: 0,
        lastY: 0,
        lastT: 0,
      };
      const base = prefersReducedMotion() ? 0 : BASE;

      const placeCards = () => {
        slots.forEach((el, k) => {
          const n = wrap(k - s.scroll + SLOTS / 2, SLOTS) - SLOTS / 2;
          const p = Math.round(s.scroll + n);
          if (p !== shown[k]) {
            shown[k] = p;
            const idx = wrap(p, ITEMS.length);
            faces[k].forEach((f, j) => (f.style.display = j === idx ? "" : "none"));
            const [w, h] = sizeOf(ITEMS[idx].aspect);
            el.style.width = `calc(var(--u) * ${w.toFixed(4)})`;
            el.style.height = `calc(var(--u) * ${h.toFixed(4)})`;
          }
          const strand = wrap(p, 4);
          const a = n * SLOT_A + strand * (Math.PI / 2) + SLOT_A * s.scroll - TURN_A * s.turn;
          // horizontal helix: the axis runs left↔right across the whole screen and the cards roll
          // round it, each facing outward, travelling from right to left
          const x = n * spacing;
          const y = Math.sin(a) * RADIUS_Y;
          const z = Math.cos(a) * RADIUS;
          const tilt = Math.atan2(Math.sin(a) * RADIUS_Y, Math.cos(a) * RADIUS) * 0.85;
          const tx = (seeds[k][3] / Math.PI - 1) * 0.105;
          const ty = (seeds[k][4] / Math.PI - 1) * 0.07;
          const fade = smooth(Math.abs(n), SLOTS / 2 - 1.6, SLOTS / 2 - 0.3);
          // lens at the left/right edges: cards turn a little toward the centre as they leave
          const xn = Math.max(-1, Math.min(1, (x * u) / (stage.clientWidth / 2)));
          const lens = -Math.sign(xn) * Math.abs(xn) ** 3 * 0.55;
          el.style.transform = `translate(-50%, -50%) translate3d(${x * u}px, ${-y * u}px, ${z * u}px) rotateY(${lens}rad) rotateX(${tilt + tx}rad) rotateZ(${ty}rad)`;
          el.style.opacity = String(1 - fade);
        });
      };

      const placeMark = () => {
        const t = s.time;
        // one-sided: however it's turned or dragged, the mark never shows its back (limit ±1.15 rad)
        const rawY = Math.sin(t * 0.31) * 0.22 + s.ptrS.x * 0.528 + s.yaw;
        const ry = 1.15 * Math.tanh(rawY / 1.15);
        const rx = Math.sin(t * 0.47) * 0.05 - s.ptrS.y * 0.24 + s.pitch;
        const rz = Math.sin(t * 0.53) * 0.06;
        markWrap.style.transform = `translate3d(0, ${-Math.sin(t * 0.9) * 0.12 * u}px, 0) rotateY(${ry}rad) rotateX(${-rx}rad) rotateZ(${rz}rad)`;
        // camera nudged by the pointer, looking at the centre: the same as turning the world the other way
        const cy = Math.atan2(s.ptrS.x * 0.96, DIST);
        const cx = Math.atan2(s.ptrS.y * 0.576, DIST);
        world.style.transform = `rotateX(${-cx}rad) rotateY(${-cy}rad)`;
      };

      const tick = (_time: number, deltaMs: number) => {
        const dt = Math.min(deltaMs / 1000, 1 / 20);
        s.time += dt;
        s.boost = damp(s.boost, 0, 1.4, dt);
        s.speed = damp(s.speed, base + s.boost, 5, dt);
        const step = s.speed * dt;
        const drift = Math.min(Math.max(step, 0), base * dt);
        s.scroll += step;
        s.turn += step - drift * (1 - LEAK);
        s.ptrS.x = damp(s.ptrS.x, s.inside ? s.ptr.x : 0, 3, dt);
        s.ptrS.y = damp(s.ptrS.y, s.inside ? s.ptr.y : 0, 3, dt);
        if (!s.grabbing) {
          // let go: a little carry, then it settles back to face the viewer
          s.yaw += s.spin * dt;
          s.spin *= Math.exp(-6 * dt);
          s.yaw = damp(s.yaw, 0, 2.4, dt);
          s.pitch = damp(s.pitch, 0, 2.4, dt);
        }
        placeCards();
        placeMark();
      };

      // Scroll pushes the helix (the reference's wheel push), taken from the page's own scroll so it
      // works with smooth scrolling and touch alike. The stage stays pinned while it plays.
      let lastY = 0;
      const pin = ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: () => `+=${window.innerHeight * 2.2}`,
        pin: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const y = self.scroll();
          const d = y - lastY;
          lastY = y;
          if (Math.abs(d) < 400) s.boost = Math.max(-BOOST_MAX, Math.min(BOOST_MAX, s.boost + Math.max(-120, Math.min(120, d)) * PUSH));
        },
        onToggle: (self) => (lastY = self.scroll()),
      });

      // Pointer: the camera follows it; grabbing anywhere on the stage spins the mark.
      const onMove = (e: PointerEvent) => {
        const r = stage.getBoundingClientRect();
        s.inside = e.clientY >= r.top && e.clientY <= r.bottom;
        s.ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
        s.ptr.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
        if (!s.grabbing) return;
        const now = performance.now() / 1000;
        const dx = e.clientX - s.lastX;
        const dy = e.clientY - s.lastY;
        const dtp = Math.max(1 / 240, now - s.lastT);
        s.yaw = Math.max(-1.6, Math.min(1.6, s.yaw + dx * 0.011));
        s.pitch = Math.max(-0.5, Math.min(0.5, s.pitch + dy * 0.004));
        s.spin += ((dx * 0.011) / dtp - s.spin) * Math.min(1, dtp * 18);
        s.lastX = e.clientX;
        s.lastY = e.clientY;
        s.lastT = now;
      };
      const onDown = (e: PointerEvent) => {
        if (e.button > 0) return;
        if ((e.target as HTMLElement).closest("a")) return;
        s.grabbing = true;
        s.spin = 0;
        s.lastX = e.clientX;
        s.lastY = e.clientY;
        s.lastT = performance.now() / 1000;
        stage.classList.add("is-grabbing");
      };
      const onUp = () => {
        if (!s.grabbing) return;
        s.grabbing = false;
        s.spin = Math.max(-4, Math.min(4, s.spin));
        stage.classList.remove("is-grabbing");
      };
      const onLeave = () => (s.inside = false);
      window.addEventListener("pointermove", onMove, { passive: true });
      stage.addEventListener("pointerdown", onDown);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      document.addEventListener("pointerleave", onLeave);
      window.addEventListener("resize", resize);

      // Run only while the section is on screen.
      let running = false;
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !running) {
          gsap.ticker.add(tick);
          running = true;
        } else if (!e.isIntersecting && running) {
          gsap.ticker.remove(tick);
          running = false;
        }
      });
      io.observe(stage);
      tick(0, 0);
      stage.style.visibility = "visible";

      // the big heading rises out of its mask as the section comes in
      const big = gsap.utils.toArray<HTMLElement>(".js-tm-big", root);
      const bigTl = prefersReducedMotion()
        ? null
        : gsap.from(big, {
            yPercent: 105,
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.12,
            scrollTrigger: { trigger: root, start: "top 85%", toggleActions: "play none none reverse" },
          });
      const fades = gsap.utils.toArray<HTMLElement>(".js-tm-fade", root);
      const fadeTl = prefersReducedMotion()
        ? null
        : gsap.from(fades, {
            autoAlpha: 0,
            y: 16,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.1,
            delay: 0.2,
            scrollTrigger: { trigger: root, start: "top 85%", toggleActions: "play none none reverse" },
          });

      return () => {
        io.disconnect();
        if (running) gsap.ticker.remove(tick);
        pin.kill();
        bigTl?.scrollTrigger?.kill();
        bigTl?.kill();
        fadeTl?.scrollTrigger?.kill();
        fadeTl?.kill();
        window.removeEventListener("pointermove", onMove);
        stage.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        document.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("resize", resize);
      };
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className="relative" aria-label="Meet our team">
      {/* heading: sits in the empty space under the values cards and scrolls in with the page, before
          the helix pins */}
      <div className="js-tm-intro relative z-10 flex flex-col justify-end px-4 pb-8 pt-16 md:-mt-[36vh] md:h-[36vh] md:px-[5vw] md:pb-[4vh] md:pt-0">
        <p className="inline-flex items-center gap-2.5 font-inter text-[11px] font-medium uppercase tracking-[0.18em] text-[color-mix(in_srgb,var(--rm-text)_62%,transparent)] md:text-[12px]">
          <span className="size-[6px] rounded-full bg-[var(--brand)]" />
          <span className="js-tm-fade">The people behind the work</span>
        </p>
        <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="m-0 font-sans whitespace-nowrap text-[13vw] font-medium uppercase leading-[0.85] tracking-[-0.055em] text-[var(--rm-text)] md:text-[7.4vw]">
            <span className="block overflow-hidden pb-[0.05em]">
              <span className="js-tm-big block">
                Meet our team<span className="text-[var(--brand)]">.</span>
              </span>
            </span>
          </h2>
          <p className="js-tm-fade max-w-[300px] font-inter text-[13px] leading-[1.6] text-[color-mix(in_srgb,var(--rm-text)_60%,transparent)] md:mb-[1.2vw] md:text-right">
            {people.body}
          </p>
        </div>
      </div>

      <div
        className="js-tm-stage relative h-[100svh] cursor-grab touch-pan-y select-none overflow-hidden [&.is-grabbing]:cursor-grabbing"
        style={{ visibility: "hidden", ["--u" as string]: "117px" }}
      >
        {/* 3D scene */}
        <div className="absolute left-1/2 top-1/2 [transform-style:preserve-3d]">
          <div className="js-tm-world [transform-style:preserve-3d]">
            <div className="js-tm-markwrap [transform-style:preserve-3d]">
              <Mark />
            </div>
            {Array.from({ length: SLOTS }, (_, k) => (
              <div key={k} className="js-tm-slot absolute left-0 top-0 [transform-style:preserve-3d] will-change-transform">
                {ITEMS.map((item, j) => (
                  <div key={j} className="js-tm-item absolute inset-0 [transform-style:preserve-3d]" style={{ display: "none" }}>
                    <Face item={item} />
                    <Face item={item} back />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-center justify-center px-4 pb-[max(4vh,24px)] font-inter text-[10px] uppercase tracking-[0.14em] md:justify-between md:text-[11px] md:tracking-[0.16em] text-[color-mix(in_srgb,var(--rm-text)_50%,transparent)] md:px-[5vw]">
          <span>Drag the mark to spin it</span>
          <span className="hidden md:inline">Scroll to explore</span>
        </div>
      </div>
    </section>
  );
}
