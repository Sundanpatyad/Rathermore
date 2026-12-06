"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { engagementModels } from "@/data/pages";

const EASE = [0.22, 1, 0.36, 1] as const;
const MODELS = ["sprint", "retainer"] as const;

/**
 * Modern partner picker — expandable model rails + morphing detail stage.
 * Replaces the static pill toggle + single black card on /services.
 */
export function ServicesPartnerInteractive() {
  const reduce = useReducedMotion();
  const [model, setModel] = useState<(typeof MODELS)[number]>("sprint");
  const active = engagementModels[model];

  return (
    <div>
      <div className="mb-2 flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div className="max-w-[720px]">
          <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-brand">
            How We Partner
          </p>
          <h2 className="mt-2 text-[36px] font-bold leading-[1.08] tracking-[-0.02em] md:text-[52px]">
            Built for speed or
            <br />
            compounding scale.
          </h2>
        </div>
        {/* Offset matches eyebrow + gap so the copy lines up with the H2, not the label. */}
        <p className="max-w-[380px] text-[15px] font-medium leading-6 text-muted md:mt-[calc(13px*1.2+0.5rem)] md:text-[16px]">
          Choose a focused sprint to ship a high-stakes launch, or embed our senior pod for ongoing
          experimentation and creative velocity.
        </p>
      </div>

      <div className="mt-10 grid overflow-hidden rounded-[28px] bg-[#0A0A0A] text-white lg:grid-cols-[0.85fr_1.15fr]">
        {/* Model rails */}
        <div className="flex flex-col border-b border-white/10 lg:border-b-0 lg:border-r">
          {MODELS.map((key, idx) => {
            const item = engagementModels[key];
            const on = model === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setModel(key)}
                onMouseEnter={() => setModel(key)}
                className={`relative flex flex-1 flex-col items-start px-6 py-7 text-left transition-colors md:px-8 md:py-9 ${
                  idx === 0 ? "border-b border-white/10" : ""
                } ${on ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"}`}
              >
                {on ? (
                  <motion.span
                    layoutId="partner-rail-glow"
                    className="absolute inset-y-3 left-0 w-[3px] rounded-full bg-brand"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                ) : null}
                <span
                  className={`text-[12px] font-semibold uppercase tracking-[0.14em] ${
                    on ? "text-brand" : "text-white/40"
                  }`}
                >
                  {item.cadence}
                </span>
                <span
                  className={`mt-2 font-[family-name:var(--font-urbanist)] text-[28px] font-bold tracking-[-0.03em] md:text-[34px] ${
                    on ? "text-white" : "text-white/45"
                  }`}
                >
                  {item.label}
                </span>
                <span className={`mt-2 text-[14px] font-medium leading-5 ${on ? "text-white/70" : "text-white/35"}`}>
                  {item.ideal}
                </span>
              </button>
            );
          })}
        </div>

        {/* Detail stage */}
        <div className="relative min-h-[360px] overflow-hidden px-6 py-8 md:px-10 md:py-11">
          <motion.div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-brand/25 blur-3xl"
            animate={reduce ? undefined : { opacity: [0.35, 0.55, 0.35], scale: [1, 1.08, 1] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={model}
              initial={reduce ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? undefined : { opacity: 0, x: -18 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="relative"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-pill bg-brand px-3.5 py-1 text-[12px] font-semibold uppercase tracking-wider">
                  {active.cadence}
                </span>
                <span className="text-[13px] font-medium text-white/55">{active.ideal}</span>
              </div>

              <h3 className="mt-5 text-[30px] font-bold tracking-[-0.02em] md:text-[40px]">
                {active.label}
              </h3>
              <p className="mt-3 max-w-[440px] text-[16px] font-medium leading-7 text-white/75">
                {active.summary}
              </p>

              <ul className="mt-7 space-y-3 border-t border-white/10 pt-6">
                {active.highlights.map((h, i) => (
                  <motion.li
                    key={h}
                    initial={reduce ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.08 + i * 0.06, ease: EASE }}
                    className="flex items-center gap-3 text-[15px] font-medium"
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand text-white">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </span>
                    {h}
                  </motion.li>
                ))}
              </ul>

              <div className="mt-9">
                <Link
                  href="/contact"
                  className="group inline-flex h-12 items-center gap-2 rounded-pill bg-white px-6 text-[15px] font-semibold text-ink transition-transform duration-200 hover:-translate-y-0.5"
                >
                  Start a {active.label}
                  <ArrowUpRight className="h-4 w-4 text-brand transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
