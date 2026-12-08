"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Orange rule that draws in from the left as the page scrolls.
 * Reads window scroll directly so it still runs on the home screen,
 * where the document's overflow handling leaves Framer's useScroll at 0.
 */
export function ScrollProgressRule() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduce) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 1 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${progress})`;
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduce]);

  if (reduce) return null;
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] origin-left scale-x-0 bg-[#FC5D02]"
    />
  );
}

/** Masked upward typography reveal used for hero titles and editorial headlines. */
export function MaskReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <div className={`-mx-[0.18em] -mt-[0.12em] overflow-hidden px-[0.18em] pb-[0.28em] pt-[0.16em] ${className}`}>
      <motion.div
        initial={reduce ? false : { y: "105%", opacity: 0 }}
        whileInView={{ y: "0%", opacity: 1 }}
        // amount:0 fires for above-the-fold heroes already in view (avoids blank clipped titles).
        viewport={{ once: true, amount: 0, margin: "0px" }}
        transition={{ duration: 0.72, delay, ease: EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Tactile 3D perspective tilt card with pointer-tracking orange spotlight glow. */
export function MagneticTiltCard({
  children,
  className = "",
  glowColor = "rgba(252, 93, 2, 0.14)",
  maxTilt = 4.5,
}: {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  maxTilt?: number;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);

  const rotateX = useSpring(useTransform(my, [0, 1], [maxTilt, -maxTilt]), {
    stiffness: 240,
    damping: 26,
  });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-maxTilt, maxTilt]), {
    stiffness: 240,
    damping: 26,
  });
  const spotlight = useMotionTemplate`radial-gradient(380px circle at ${gx}% ${gy}%, ${glowColor}, transparent 72%)`;

  return (
    <div style={{ perspective: 1100 }} className="h-full">
      <motion.div
        ref={ref}
        onPointerMove={(e) => {
          if (reduce) return;
          const el = ref.current;
          if (!el || e.pointerType === "touch") return;
          const r = el.getBoundingClientRect();
          const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
          const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
          mx.set(px);
          my.set(py);
          gx.set(px * 100);
          gy.set(py * 100);
        }}
        onPointerLeave={() => {
          mx.set(0.5);
          my.set(0.5);
          gx.set(50);
          gy.set(50);
        }}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        className={`group relative overflow-hidden ${className}`}
      >
        {!reduce ? (
          <motion.div
            aria-hidden
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          />
        ) : null}
        {children}
      </motion.div>
    </div>
  );
}

/** Count-up KPI number triggered once when scrolled into view. */
export function AnimatedCounter({
  value,
  prefix = "",
  suffix = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, value, {
      duration: 1.05,
      ease: EASE,
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [inView, reduce, value]);

  const shown = reduce ? value : display;

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {shown}
      {suffix}
    </span>
  );
}

/** Scroll-linked parallax frame for full-bleed editorial & case study imagery. */
export function ParallaxFrame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.07, 1.02, 1.07]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={reduce ? undefined : { y, scale }}
        className="relative h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
