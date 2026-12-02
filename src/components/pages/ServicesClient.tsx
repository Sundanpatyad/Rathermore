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

      {/* Editorial Hero */}
      <section className="wrap pb-12 pt-12 md:pb-20 md:pt-20">
        <Reveal>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-pill bg-[#EAE0CF] px-4 py-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-ink">
              <span className="h-2 w-2 rounded-full bg-brand" />
              Capabilities &amp; Systems
            </span>
            <span className="text-[13px] font-medium text-muted">UK • US • Global</span>
          </div>
        </Reveal>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <MaskReveal>
              <h1 className="text-[44px] font-bold leading-[1.02] tracking-[-0.03em] sm:text-[60px] lg:text-[78px]">
                End-to-end craft built to move numbers.
              </h1>
            </MaskReveal>
          </div>
          <Reveal delay={0.12}>
            <p className="text-[16px] font-medium leading-7 text-ash md:text-[18px]">
              We don&apos;t bolt tactics onto weak positioning. Strategy, visual identity, web
              engineering, and performance media operate as one integrated system.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex h-12 items-center gap-2 rounded-pill bg-cta px-6 text-[15px] font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
              >
                Book a Discovery Call
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/work"
                className="inline-flex h-12 items-center gap-2 rounded-pill border border-ink/20 bg-white/70 px-6 text-[15px] font-semibold text-ink transition-colors hover:border-ink"
              >
                Explore Case Studies
              </Link>
            </div>
          </Reveal>
        </div>

        {/* Interactive LayoutId Filter Bar */}
        <div className="mt-12 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const on = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`relative h-11 rounded-pill px-5 text-[15px] font-semibold transition-colors ${on ? "text-white" : "bg-white text-ink hover:bg-[#EAE0CF]"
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

      {/* Dark Dotted Services Showcase (matches Home "What we offer" signature look) */}
      <section
        className="relative bg-black py-16 text-white md:py-24"
        style={{
          backgroundImage: `url(${services.dots})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="wrap">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-brand">
                What We Offer
              </p>
              <h2 className="mt-2 text-[36px] font-bold leading-[1.06] tracking-[-0.02em] md:text-[56px]">
                Five Disciplines. One Pod.
              </h2>
            </div>
            <p className="max-w-[380px] text-[15px] font-medium leading-6 text-white/65">
              Hover to inspect depth or expand any discipline for full deliverables and timelines.
            </p>
          </div>

          <motion.div layout className="grid gap-6 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {visible.map((item) => {
                const open = expandedId === item.id;
                return (
                  <motion.div
                    layout
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.96, y: 18 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <MagneticTiltCard className="h-full rounded-[24px] border border-white/15 bg-[#0A0A0A]/95 p-6 md:p-7">
                      <div className="relative z-10 flex h-full flex-col justify-between gap-5">
                        <div>
                          <div className="relative h-[200px] w-full overflow-hidden rounded-[16px] border border-white/10">
                            <Image
                              src={item.image}
                              alt={item.title}
                              fill
                              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                              sizes="(max-width: 768px) 100vw, 560px"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                            <span className="absolute left-4 top-4 rounded-pill bg-black/70 px-3 py-1 text-[12px] font-semibold tracking-wider text-white backdrop-blur-md">
                              {item.number} · {item.category}
                            </span>
                          </div>

                          <div className="mt-5 flex items-start justify-between gap-4">
                            <div>
                              <p className="text-[13px] font-medium italic text-white/55">
                                {item.eyebrow}
                              </p>
                              <h3 className="mt-1 text-[26px] font-bold leading-8 tracking-[-0.02em]">
                                {item.title}
                              </h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => setExpandedId(open ? null : item.id)}
                              aria-expanded={open}
                              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 bg-white/5 text-white transition-colors hover:bg-brand hover:border-brand"
                            >
                              <ChevronDown
                                className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""
                                  }`}
                              />
                            </button>
                          </div>

                          <p className="mt-2 text-[15px] font-semibold text-brand">{item.tagline}</p>
                          <p className="mt-2 text-[15px] font-medium leading-6 text-white/80">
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
                              <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-white/50">
                                Core Deliverables
                              </p>
                              <ul className="mt-2.5 space-y-2">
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
                              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/[0.04] px-4 py-3 text-[13px]">
                                <span className="text-white/65">Timeline: {item.timeline}</span>
                                <span className="font-semibold text-brand">{item.outcome}</span>
                              </div>
                            </motion.div>
                          ) : null}
                        </AnimatePresence>

                        <ul className="flex flex-wrap gap-2 pt-1">
                          {item.tags.map((tag) => (
                            <li
                              key={tag}
                              className="rounded-pill border border-white/25 px-3.5 py-1.5 text-[12px] font-medium text-white/85"
                            >
                              {tag}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </MagneticTiltCard>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* Engagement Model Switcher + 4-Step Process */}
      <section className="wrap py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-brand">
              How We Partner
            </p>
            <h2 className="mt-2 text-[36px] font-bold leading-[1.08] tracking-[-0.02em] md:text-[52px]">
              Built for speed or compounding scale.
            </h2>
            <p className="mt-4 text-[16px] font-medium leading-6 text-muted">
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
                    className={`relative rounded-pill px-5 py-2.5 text-[14px] font-semibold transition-colors ${active ? "text-white" : "text-ink"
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
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-[28px] bg-[#0A0A0A] p-7 text-white md:p-10"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-pill bg-brand px-3.5 py-1 text-[12px] font-semibold uppercase tracking-wider text-white">
                  {activeModel.cadence}
                </span>
                <span className="text-[13px] font-medium text-white/60">{activeModel.ideal}</span>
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

        {/* 4-Step Process Strip */}
        <div className="mt-20">
          <div className="mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <h2 className="text-[32px] font-bold tracking-[-0.02em] md:text-[44px]">
              {process.title}
            </h2>
            <p className="max-w-[420px] text-[15px] font-medium text-muted">{process.body}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {process.steps.map((step, idx) => (
              <Reveal key={step.n} delay={idx * 0.07}>
                <div className="group h-full rounded-[24px] bg-[#EAE0CF] p-6 transition-transform duration-300 hover:-translate-y-1.5">
                  <span className="font-[family-name:var(--font-urbanist)] text-[44px] font-bold leading-none text-brand">
                    {step.n}
                  </span>
                  <h3 className="mt-4 text-[22px] font-bold tracking-[-0.01em]">{step.title}</h3>
                  <p className="mt-2 text-[14px] font-medium leading-5 text-ash">{step.text}</p>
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
