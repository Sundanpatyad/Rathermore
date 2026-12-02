"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { workCaseStudies } from "@/data/pages";
import { PageShell } from "@/components/shared/PageShell";
import {
  AnimatedCounter,
  MagneticTiltCard,
  MaskReveal,
  ScrollProgressRule,
} from "@/components/shared/KineticAnimations";
import { Reveal } from "@/components/ui/Reveal";

const WORK_FILTERS = [
  "All",
  "Visual Identity",
  "Digital Marketing",
  "Brand Strategy",
  "Media Planning",
] as const;

export function WorkClient() {
  const [activeFilter, setActiveFilter] = useState<(typeof WORK_FILTERS)[number]>("All");

  const filtered =
    activeFilter === "All"
      ? workCaseStudies
      : workCaseStudies.filter((item) => item.category === activeFilter);

  return (
    <PageShell>
      <ScrollProgressRule />

      <section className="wrap pb-12 pt-12 md:pb-16 md:pt-20">
        <Reveal>
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-brand">
            Selected Work
          </p>
        </Reveal>

        <div className="mt-4 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <MaskReveal>
            <h1 className="text-[44px] font-bold leading-[1.02] tracking-[-0.03em] sm:text-[64px] lg:text-[82px]">
              Brands shaped to own their category.
            </h1>
          </MaskReveal>
          <Reveal delay={0.1}>
            <p className="text-[16px] font-medium leading-7 text-ash md:text-[18px]">
              Strategy, visual systems, and performance engines shipped for ambitious teams across
              wellness, SaaS, robotics, and consumer media.
            </p>
          </Reveal>
        </div>

        {/* Animated KPI Strip */}
        <div className="mt-12 grid grid-cols-3 gap-3 md:gap-5">
          {[
            { label: "Years of Craft", value: 10, suffix: "+" },
            { label: "Impressions Delivered", value: 500, suffix: "M+" },
            { label: "Projects Shipped", value: 220, suffix: "+" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-[20px] bg-[#EAE0CF] px-4 py-5 text-center md:px-6 md:py-7"
            >
              <p className="font-[family-name:var(--font-urbanist)] text-[28px] font-bold leading-none tracking-[-0.03em] md:text-[48px]">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-2 text-[12px] font-medium text-ash md:text-[14px]">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Category Filter */}
        <div className="mt-10 flex flex-wrap gap-2">
          {WORK_FILTERS.map((cat) => {
            const on = activeFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveFilter(cat)}
                className={`relative h-11 rounded-pill px-5 text-[14px] font-semibold transition-colors md:text-[15px] ${on ? "text-white" : "bg-white text-ink hover:bg-[#EAE0CF]"
                  }`}
              >
                {on ? (
                  <motion.span
                    layoutId="work-filter-pill"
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

      {/* Case Studies Grid */}
      <section className="wrap pb-20">
        <motion.div layout className="grid gap-8 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, idx) => (
              <motion.article
                layout
                key={project.slug}
                initial={{ opacity: 0, y: 24, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link href={`/work/${project.slug}`} className="block">
                  <MagneticTiltCard
                    maxTilt={4}
                    className="rounded-[28px] bg-[#0A0A0A] text-white shadow-[0_20px_50px_rgba(10,10,10,0.12)]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, 580px"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-black/25 to-transparent" />

                      <div className="absolute left-5 right-5 top-5 flex items-center justify-between">
                        <span className="rounded-pill bg-black/65 px-3.5 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md">
                          {project.year} · {project.category}
                        </span>
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:rotate-12 group-hover:bg-brand group-hover:text-white">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </div>

                    <div className="relative z-10 p-6 md:p-8">
                      <h2 className="text-[30px] font-bold leading-tight tracking-[-0.02em] md:text-[36px]">
                        {project.title}
                      </h2>
                      <p className="mt-2 text-[15px] font-medium leading-6 text-white/75">
                        {project.summary}
                      </p>

                      <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
                        {project.metrics.map((m) => (
                          <div key={m.label}>
                            <p className="font-[family-name:var(--font-urbanist)] text-[22px] font-bold text-brand md:text-[26px]">
                              {m.prefix ?? ""}
                              {m.value}
                              {m.suffix}
                            </p>
                            <p className="mt-0.5 text-[11px] font-medium text-white/55 md:text-[12px]">
                              {m.label}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </MagneticTiltCard>
                </Link>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>
    </PageShell>
  );
}
