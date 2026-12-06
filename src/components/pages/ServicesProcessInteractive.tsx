"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { homeProcess } from "@/data/home";

const EASE = [0.22, 1, 0.36, 1] as const;
const AUTO_MS = 4200;

/**
 * Interactive process — step rail + morphing stage (image + copy).
 * Replaces the static 4-card strip on /services.
 */
export function ServicesProcessInteractive() {
  const reduce = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const step = homeProcess.steps[active] ?? homeProcess.steps[0];
  const stepCount = homeProcess.steps.length;
  // Progress along the segment between first ↔ last circle centers (not past 04).
  const progress = stepCount <= 1 ? 0 : (active / (stepCount - 1)) * 100;

  // Land on step 01 whenever the section enters view (refresh / scroll back).
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let seen = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!seen) {
            seen = true;
            setActive(0);
          }
          setInView(true);
        } else {
          seen = false;
          setInView(false);
          setActive(0);
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || paused || !inView) return;
    const id = window.setInterval(() => {
      setActive((i) => (i + 1) % homeProcess.steps.length);
    }, AUTO_MS);
    return () => window.clearInterval(id);
  }, [reduce, paused, inView]);

  return (
    <div
      ref={rootRef}
      className="mt-20"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="mb-10 flex flex-col justify-between gap-3 md:flex-row md:items-start">
        <h2 className="text-[32px] font-bold tracking-[-0.02em] md:text-[44px]">
          {homeProcess.title}
        </h2>
        <p className="max-w-[420px] text-[15px] font-medium text-muted md:pt-2">
          {homeProcess.body}
        </p>
      </div>

      {/* Step rail — circles centered; track runs only from 01 center → 04 center */}
      <div className="relative mb-8">
        <div className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-[22px] hidden h-[2px] bg-ink/10 md:block" />
        <motion.div
          className="pointer-events-none absolute left-[12.5%] top-[22px] hidden h-[2px] origin-left bg-brand md:block"
          style={{ width: "75%" }}
          initial={false}
          animate={{ scaleX: progress / 100 }}
          transition={{ duration: 0.55, ease: EASE }}
        />
        <div className="relative grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {homeProcess.steps.map((item, idx) => {
            const on = idx === active;
            return (
              <button
                key={item.n}
                type="button"
                onClick={() => setActive(idx)}
                className="group flex flex-col items-center text-center"
              >
                <span
                  className={`relative z-[1] mb-3 grid h-11 w-11 place-items-center rounded-full border text-[13px] font-bold transition-colors duration-300 ${
                    on
                      ? "border-brand bg-brand text-white"
                      : "border-ink/15 bg-cream text-ink group-hover:border-brand/50"
                  }`}
                >
                  {item.n}
                </span>
                <span
                  className={`text-[18px] font-bold tracking-[-0.02em] transition-colors md:text-[20px] ${
                    on ? "text-ink" : "text-ink/45 group-hover:text-ink/75"
                  }`}
                >
                  {item.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Morphing stage */}
      <div className="relative overflow-hidden rounded-[28px] bg-[#0A0A0A] text-white">
        <div className="grid md:grid-cols-[1.05fr_0.95fr]">
          <div className="relative min-h-[260px] md:min-h-[420px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step.n}
                className="absolute inset-0"
                initial={reduce ? false : { opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? undefined : { opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.55, ease: EASE }}
              >
                <Image
                  src={step.image}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 55vw"
                  priority={active === 0}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent md:bg-gradient-to-r md:from-transparent md:via-black/20 md:to-[#0A0A0A]" />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="relative flex flex-col justify-center px-6 py-8 md:px-10 md:py-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={step.n}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <p className="font-[family-name:var(--font-urbanist)] text-[56px] font-bold leading-none tracking-[-0.04em] text-brand md:text-[72px]">
                  {step.n}
                </p>
                <h3 className="mt-4 text-[28px] font-bold tracking-[-0.02em] md:text-[36px]">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-[380px] text-[15px] font-medium leading-6 text-white/75 md:text-[16px] md:leading-7">
                  {step.text}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Auto-progress tick */}
            {!reduce ? (
              <div className="mt-8 h-[2px] w-full overflow-hidden rounded-full bg-white/15">
                <motion.div
                  key={`${step.n}-${paused}`}
                  className="h-full bg-brand"
                  initial={{ width: "0%" }}
                  animate={{ width: paused ? "0%" : "100%" }}
                  transition={
                    paused
                      ? { duration: 0.2 }
                      : { duration: AUTO_MS / 1000, ease: "linear" }
                  }
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
