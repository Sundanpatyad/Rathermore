"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, ChevronDown } from "lucide-react";
import { engagementModels, serviceDetails } from "@/data/pages";
import { process, services } from "@/data/home";
import { PageShell } from "@/components/shared/PageShell";
import {
  MagneticTiltCard,
  MaskReveal,
  ScrollProgressRule,
} from "@/components/shared/KineticAnimations";
import { Reveal } from "@/components/ui/Reveal";
import { Faq } from "@/components/sections/Faq";

const CATEGORIES = ["All", "Strategy", "Creative", "Performance", "Engineering"] as const;

export function ServicesClient() {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("All");
  const [expandedId, setExpandedId] = useState<string | null>(serviceDetails[0].id);
  const [model, setModel] = useState<keyof typeof engagementModels>("sprint");

  const visible =
    filter === "All" ? serviceDetails : serviceDetails.filter((s) => s.category === filter);
  const activeModel = engagementModels[model];

  return (
    <PageShell>
      <ScrollProgressRule />

      {/* Editorial Hero — clean vertical stack within 1200px .wrap */}
      <section className="wrap pb-12 pt-14 md:pb-16 md:pt-20">
        <Reveal>
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-brand">
            Capabilities
          </p>
        </Reveal>

        <MaskReveal className="mt-3">
          <h1 className="max-w-[920px] text-[42px] font-bold leading-[1.03] tracking-[-0.03em] sm:text-[60px] lg:text-[76px]">
            End-to-end craft built to move numbers.
          </h1>
        </MaskReveal>

        <Reveal delay={0.1}>
          <p className="mt-5 max-w-[58ch] text-[16px] font-medium leading-7 text-ash md:text-[18px]">
            Strategy, visual identity, web engineering, and performance media operate as one
            integrated system, so every channel compounds instead of competing.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              className="inline-flex h-12 items-center gap-2 rounded-pill bg-cta px-6 text-[15px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
            >
              Contact Us
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/work"
              className="inline-flex h-12 items-center rounded-pill border border-ink/20 bg-white px-6 text-[15px] font-semibold text-ink transition-colors hover:border-ink"
            >
              Selected Work
            </Link>
          </div>
        </Reveal>

        {/* Filter Bar */}
        <div className="mt-12 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-8">
          {CATEGORIES.map((cat) => {
            const on = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`relative h-11 rounded-pill px-5 text-[14px] font-semibold transition-colors md:text-[15px] ${
                  on ? "text-white" : "bg-white text-ink hover:bg-[#EAE0CF]"
                }`}
              >
                {on ? (
                  <motion.span
                    layoutId="service-filter-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-pill bg-ink"
                  />
                ) : null}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Dark Dotted Services Showcase */}
      <section
        className="relative bg-black py-16 text-white md:py-24"
        style={{
          backgroundImage: `url(${services.dots})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="wrap">
          <div className="mb-12 max-w-[640px]">
            <h2 className="text-[36px] font-bold leading-[1.06] tracking-[-0.02em] md:text-[54px]">
              Five Disciplines. One Pod.
            </h2>
            <p className="mt-3 text-[16px] font-medium leading-6 text-white/65">
              Expand any discipline below to inspect deliverables, timeline, and typical commercial
              outcomes.
            </p>
          </div>

          <motion.div layout className="grid gap-6 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {visible.map((item, idx) => {
                const open = expandedId === item.id;
                const spanFull = visible.length % 2 === 1 && idx === 0;
                return (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.97, y: 16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className={spanFull ? "md:col-span-2" : undefined}
                  >
                    <MagneticTiltCard className="h-full rounded-[24px] border border-white/15 bg-[#0A0A0A]/95 p-6 md:p-8">
                      <div
                        className={`relative z-10 grid h-full gap-6 ${
                          spanFull ? "lg:grid-cols-[0.95fr_1.05fr] lg:items-center" : ""
                        }`}
                      >
                        <div
                          className={`relative w-full overflow-hidden rounded-[16px] border border-white/10 ${
                            spanFull ? "h-[240px] lg:h-[300px]" : "h-[210px]"
                          }`}
                        >
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            sizes={spanFull ? "(max-width: 768px) 100vw, 560px" : "560px"}
                          />
                        </div>

                        <div className="flex h-full flex-col justify-between gap-5">
                          <div>
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="text-[13px] font-semibold text-white/55">
                                  {item.number} / {item.category}
                                </p>
                                <h3 className="mt-1 text-[26px] font-bold leading-8 tracking-[-0.02em] md:text-[30px]">
                                  {item.title}
                                </h3>
                              </div>
                              <button
                                type="button"
                                onClick={() => setExpandedId(open ? null : item.id)}
                                aria-expanded={open}
                                aria-label={`Toggle ${item.title} deliverables`}
                                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 bg-white/5 text-white transition-colors hover:border-brand hover:bg-brand"
                              >
                                <ChevronDown
                                  className={`h-4 w-4 transition-transform duration-300 ${
                                    open ? "rotate-180" : ""
                                  }`}
                                />
                              </button>
                            </div>

                            <p className="mt-2 text-[15px] font-semibold text-brand">
                              {item.tagline}
                            </p>
                            <p className="mt-2.5 text-[15px] font-medium leading-6 text-white/80">
                              {item.body}
                            </p>
                          </div>

                          <AnimatePresence initial={false}>
                            {open ? (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                                className="overflow-hidden border-t border-white/10 pt-4"
                              >
                                <ul className="space-y-2">
                                  {item.deliverables.map((del) => (
                                    <li
                                      key={del}
                                      className="flex items-center gap-2.5 text-[14px] text-white/90"
                                    >
                                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/20 text-brand">
                                        <Check className="h-3 w-3" strokeWidth={2.5} />
                                      </span>
                                      {del}
                                    </li>
                                  ))}
                                </ul>
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/[0.05] px-4 py-3 text-[13px]">
                                  <span className="text-white/70">Timeline: {item.timeline}</span>
                                  <span className="font-semibold text-brand">{item.outcome}</span>
                                </div>
                              </motion.div>
                            ) : null}
                          </AnimatePresence>

                          <ul className="flex flex-wrap gap-2 pt-1">
                            {item.tags.map((tag) => (
                              <li
                                key={tag}
                                className="rounded-pill border border-white/20 px-3.5 py-1.5 text-[12px] font-medium text-white/85"
                              >
                                {tag}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </MagneticTiltCard>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Engagement Model + Process */}
      <section className="wrap py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <h2 className="text-[34px] font-bold leading-[1.08] tracking-[-0.02em] md:text-[50px]">
              Built for speed or compounding scale.
            </h2>
            <p className="mt-4 max-w-[46ch] text-[16px] font-medium leading-6 text-ash">
              Choose a focused sprint to ship a high-stakes launch, or embed our senior pod for
              ongoing experimentation and creative velocity.
            </p>

            <div className="mt-7 inline-flex rounded-pill bg-[#EAE0CF] p-1.5">
              {(["sprint", "retainer"] as const).map((key) => {
                const active = model === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setModel(key)}
                    className={`relative rounded-pill px-5 py-2.5 text-[14px] font-semibold transition-colors ${
                      active ? "text-white" : "text-ink"
                    }`}
                  >
                    {active ? (
                      <motion.span
                        layoutId="engagement-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className="absolute inset-0 rounded-pill bg-ink"
                      />
                    ) : null}
                    <span className="relative z-10">{engagementModels[key].label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={model}
              initial={{ opacity: 0, y: 12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.99 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-[24px] bg-[#0A0A0A] p-7 text-white md:p-10"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-pill bg-brand px-3.5 py-1 text-[12px] font-semibold text-white">
                  {activeModel.cadence}
                </span>
                <span className="text-[13px] font-medium text-white/65">{activeModel.ideal}</span>
              </div>
              <h3 className="mt-5 text-[28px] font-bold tracking-[-0.02em] md:text-[34px]">
                {activeModel.label}
              </h3>
              <p className="mt-3 text-[16px] font-medium leading-6 text-white/80">
                {activeModel.summary}
              </p>
              <ul className="mt-6 space-y-3 border-t border-white/10 pt-6">
                {activeModel.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-3 text-[15px] font-medium">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand text-white">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <Link
                  href="/contact"
                  className="inline-flex h-12 items-center gap-2 rounded-pill bg-white px-6 text-[15px] font-semibold text-ink transition-transform duration-200 hover:-translate-y-0.5"
                >
                  Start a {activeModel.label}
                  <ArrowUpRight className="h-4 w-4 text-brand" />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 4-Step Process */}
        <div className="mt-20 border-t border-ink/10 pt-16">
          <div className="mb-10 max-w-[540px]">
            <h2 className="text-[32px] font-bold tracking-[-0.02em] md:text-[44px]">
              {process.title}
            </h2>
            <p className="mt-2 text-[16px] font-medium text-ash">{process.body}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {process.steps.map((step, idx) => (
              <Reveal key={step.n} delay={idx * 0.06}>
                <div className="flex h-full flex-col justify-between rounded-[24px] bg-[#EAE0CF] p-6 transition-transform duration-300 hover:-translate-y-1">
                  <div>
                    <span className="font-[family-name:var(--font-urbanist)] text-[42px] font-bold leading-none text-brand tabular-nums">
                      {step.n}
                    </span>
                    <h3 className="mt-4 text-[22px] font-bold tracking-[-0.01em]">{step.title}</h3>
                  </div>
                  <p className="mt-2 text-[14px] font-medium leading-6 text-ash">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Faq />
    </PageShell>
  );
}
