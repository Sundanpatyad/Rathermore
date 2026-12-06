"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Check, ChevronDown } from "lucide-react";
import { serviceDetails } from "@/data/pages";
import { services } from "@/data/home";
import { PageShell } from "@/components/shared/PageShell";
import {
  MagneticTiltCard,
  MaskReveal
} from "@/components/shared/KineticAnimations";
import { Reveal } from "@/components/ui/Reveal";
import { Faq } from "@/components/sections/Faq";
import { ServicesProcessInteractive } from "@/components/pages/ServicesProcessInteractive";
import { ServicesPartnerInteractive } from "@/components/pages/ServicesPartnerInteractive";

export function ServicesClient() {
  const [expandedId, setExpandedId] = useState<string | null>(serviceDetails[0].id);

  return (
    <PageShell>
      {/* Editorial Hero */}
      <section className="wrap pb-12 pt-12 md:pb-20 md:pt-20">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div>
            <MaskReveal>
              <h1 className="text-[44px] font-bold leading-[1.02] tracking-[-0.03em] sm:text-[60px] lg:text-[78px]">
                End-to-end craft built to move numbers.
              </h1>
            </MaskReveal>
          </div>
          <Reveal delay={0.12}>
            <p className="text-[16px] font-medium leading-7 text-ash md:text-[18px]">
              We connect the disciplines that shape how brands are understood, experienced and
              chosen. From the thinking behind the identity to every interaction that follows, each
              piece works towards something greater.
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
              {serviceDetails.map((item) => {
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

      <section className="wrap py-16 md:py-24">
        <ServicesPartnerInteractive />
        <ServicesProcessInteractive />
      </section>

      <Faq />
    </PageShell>
  );
}
