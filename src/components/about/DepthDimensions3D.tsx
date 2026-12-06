"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { brandCards } from "@/data/brand-cards";
import { BRAND_CARD_ICONS } from "@/components/about/BrandCardPeekModal";

/**
 * Magnetic 3D capability mosaic — 6×2 icon grid with per-tile tilt + hover reveal.
 * Keeps the original Figma rhythm, modernizes the interaction.
 */
function TiltTile({
  index,
  title,
  body,
  icon,
  active,
  onActivate,
}: {
  index: number;
  title: string;
  body: string;
  icon: string;
  active: boolean;
  onActivate: () => void;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLButtonElement>(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 180, damping: 18 });
  const sy = useSpring(my, { stiffness: 180, damping: 18 });
  const rotateX = useTransform(sy, [0, 1], [12, -12]);
  const rotateY = useTransform(sx, [0, 1], [-14, 14]);
  const glareX = useTransform(sx, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(sy, [0, 1], ["0%", "100%"]);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.22), transparent 42%)`;

  const onMove = (e: ReactMouseEvent) => {
    if (reduce) return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };

  const onLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={title}
      aria-pressed={active}
      onMouseEnter={() => {
        onActivate();
      }}
      onFocus={onActivate}
      onClick={onActivate}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="relative aspect-square w-full border-0 bg-transparent p-0 [perspective:900px]"
      style={{ zIndex: active ? 8 : 1 }}
    >
      <motion.div
        className="relative h-full w-full overflow-hidden rounded-[18px]"
        style={{
          rotateX: reduce ? 0 : rotateX,
          rotateY: reduce ? 0 : rotateY,
          transformStyle: "preserve-3d",
        }}
        animate={{
          y: active ? -6 : 0,
          scale: active ? 1.03 : 1,
        }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
      >
        <div
          className={`absolute inset-0 bg-[#111] transition-[box-shadow] duration-300 ${
            active
              ? "shadow-[0_22px_50px_rgba(252,93,2,0.28),0_0_0_1px_rgba(252,93,2,0.45)]"
              : "shadow-[0_12px_28px_rgba(10,10,10,0.14)]"
          }`}
        />

        {/* Depth layers */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(145deg, rgba(255,255,255,0.07) 0%, transparent 42%, rgba(0,0,0,0.35) 100%)",
            transform: "translateZ(1px)",
          }}
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 mix-blend-overlay"
          style={{ background: glare, transform: "translateZ(2px)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
            backgroundSize: "16px 16px",
            transform: "translateZ(1px)",
          }}
        />

        {/* Icon — front state */}
        <motion.div
          className="absolute inset-0 grid place-items-center"
          style={{ transform: "translateZ(28px)" }}
          animate={{
            opacity: active ? 0 : 1,
            scale: active ? 0.7 : 1,
            y: active ? -18 : 0,
          }}
          transition={{ duration: 0.28 }}
        >
          <Image
            src={icon}
            alt=""
            width={64}
            height={64}
            className="h-12 w-12 object-contain drop-shadow-[0_8px_16px_rgba(252,93,2,0.35)] md:h-14 md:w-14"
          />
        </motion.div>

        {/* Reveal — hover/active */}
        <motion.div
          className="absolute inset-0 flex flex-col justify-end p-4 text-left md:p-5"
          style={{ transform: "translateZ(36px)" }}
          animate={{
            opacity: active ? 1 : 0,
            y: active ? 0 : 14,
          }}
          transition={{ duration: 0.28 }}
        >
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_10%,rgba(0,0,0,0.88)_70%)]" />
          <Image
            src={icon}
            alt=""
            width={32}
            height={32}
            className="relative mb-3 h-7 w-7 object-contain opacity-90 md:h-8 md:w-8"
          />
          <p className="relative font-[family-name:var(--font-urbanist)] text-[14px] font-bold leading-5 tracking-[-0.02em] text-white md:text-[16px] md:leading-5">
            {title}
          </p>
          <p className="relative mt-2 line-clamp-4 text-[11px] font-medium leading-[1.4] text-white/70 md:text-[12px]">
            {body}
          </p>
        </motion.div>

        <span className="pointer-events-none absolute bottom-3 left-3 font-[family-name:var(--font-urbanist)] text-[11px] font-semibold tracking-[0.08em] text-white/20 md:text-[12px]">
          {String(index + 1).padStart(2, "0")}
        </span>
      </motion.div>
    </motion.button>
  );
}

export function DepthDimensions3D({
  showHeader = false,
  className = "",
  style,
}: {
  showHeader?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || reduce) return;
    const id = window.setInterval(
      () => setActive((i) => (i + 1) % brandCards.length),
      2400,
    );
    return () => window.clearInterval(id);
  }, [paused, reduce]);

  return (
    <div
      className={`flex h-full w-full flex-col justify-center ${className}`.trim()}
      style={style}
      onMouseLeave={() => setPaused(false)}
    >
      {showHeader ? (
        <div className="mb-8 text-center md:mb-10">
          <p className="font-[family-name:var(--font-urbanist)] text-[13px] font-medium text-muted">
            What we do
          </p>
          <h2 className="mt-2 text-balance font-[family-name:var(--font-urbanist)] text-[34px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[48px]">
            Depth in Every Dimension
          </h2>
        </div>
      ) : null}

      <div
        className="relative mx-auto w-full max-w-[1520px]"
        onMouseEnter={() => setPaused(true)}
      >
        {/* Soft 3D floor glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[58%] h-[55%] w-[90%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(252,93,2,0.16),transparent_70%)] blur-2xl"
        />

        <div className="relative grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-3.5 md:grid-cols-6 md:gap-4">
          {brandCards.map((card, i) => (
            <TiltTile
              key={card.title}
              index={i}
              title={card.title}
              body={card.body}
              icon={BRAND_CARD_ICONS[i] ?? BRAND_CARD_ICONS[0]}
              active={active === i}
              onActivate={() => {
                setPaused(true);
                setActive(i);
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
