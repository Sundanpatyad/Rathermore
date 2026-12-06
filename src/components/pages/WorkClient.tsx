"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { workCaseStudies } from "@/data/pages";
import { PageShell } from "@/components/shared/PageShell";
import {
  AnimatedCounter,
  MagneticTiltCard,
  MaskReveal,
} from "@/components/shared/KineticAnimations";
import { Reveal } from "@/components/ui/Reveal";

const HERO_PREVIEWS = workCaseStudies.slice(0, 3);
const EASE = [0.22, 1, 0.36, 1] as const;

function WorkHeroPreview() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const featured = HERO_PREVIEWS[active] ?? HERO_PREVIEWS[0];

  useEffect(() => {
    if (paused || reduce) return;
    const id = window.setInterval(
      () => setActive((i) => (i + 1) % HERO_PREVIEWS.length),
      3200,
    );
    return () => window.clearInterval(id);
  }, [paused, reduce]);

  return (
    <div
      className="relative mx-auto w-full max-w-[360px] [perspective:1200px] lg:ml-auto lg:mr-0 lg:max-w-[400px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Aspect box reserves full height in layout so the stack can't spill into the grid below */}
      <div className="relative aspect-[4/5] w-full">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[78%] h-24 w-[78%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(252,93,1,0.22),transparent_70%)] blur-2xl"
        />

        {HERO_PREVIEWS.map((project, i) => {
          const offset = i - active;
          const abs = Math.abs(offset);
          const order = offset === 0 ? 3 : offset === 1 || offset === -2 ? 2 : 1;
          const x = offset === 0 ? 0 : offset > 0 ? 22 : -22;
          const y = offset === 0 ? 0 : abs * 8;
          const rot = offset === 0 ? -2 : offset > 0 ? 6 : -8;
          const scale = offset === 0 ? 1 : 0.92;
          const opacity = abs > 1 ? 0.4 : offset === 0 ? 1 : 0.75;

          return (
            <motion.button
              key={project.slug}
              type="button"
              aria-label={`Preview ${project.title}`}
              aria-current={offset === 0}
              onClick={() => {
                setPaused(true);
                setActive(i);
              }}
              className="absolute inset-0 overflow-hidden rounded-[22px] border-0 bg-transparent p-0 shadow-[0_24px_50px_rgba(10,10,10,0.18)] outline-none focus-visible:ring-2 focus-visible:ring-brand"
              style={{ zIndex: order }}
              initial={false}
              animate={{
                x,
                y,
                rotate: reduce ? 0 : rot,
                scale,
                opacity,
              }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 260, damping: 28 }
              }
            >
              <Image
                src={project.image}
                alt=""
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 80vw, 400px"
                priority={i === 0}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            </motion.button>
          );
        })}

        <AnimatePresence mode="wait">
          <motion.div
            key={featured.slug}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="absolute inset-x-0 bottom-5 z-10 flex items-end justify-between gap-3 px-5"
          >
            <div className="min-w-0 text-left">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/60">
                {featured.year} · {featured.category}
              </p>
              <p className="mt-1 truncate font-[family-name:var(--font-urbanist)] text-[22px] font-bold tracking-[-0.02em] text-white">
                {featured.title}
              </p>
            </div>
            <Link
              href={`/work/${featured.slug}`}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-ink transition hover:bg-brand hover:text-white"
              aria-label={`Open ${featured.title}`}
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function WorkClient() {
  return (
    <PageShell>
      <section className="wrap pb-16 pt-12 md:pb-20 md:pt-20">
        <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <Reveal>
              <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-brand">
                Selected Work
              </p>
            </Reveal>

            <MaskReveal>
              <h1 className="mt-4 max-w-[14ch] pb-1 text-[44px] font-bold leading-[1.12] tracking-[-0.03em] sm:text-[64px] lg:text-[76px]">
                Brands shaped to own their category.
              </h1>
            </MaskReveal>

            <Reveal delay={0.08}>
              <p className="mt-5 max-w-[48ch] text-[16px] font-medium leading-7 text-ash md:text-[18px]">
                Different businesses, different challenges, no borrowed answers. A selection of work
                that reflects our curiosity, versatility and commitment to getting the details right.
              </p>
            </Reveal>

            {/* Typographic proof line — no cards */}
            <Reveal delay={0.12}>
              <ul className="mt-10 flex flex-wrap items-end gap-x-10 gap-y-6 border-y border-ink/10 py-6 md:gap-x-12 md:py-7">
                {[
                  { label: "Years of craft", value: 10, suffix: "+" },
                  { label: "Impressions delivered", value: 500, suffix: "M+" },
                  { label: "Projects shipped", value: 220, suffix: "+" },
                ].map((stat) => (
                  <li key={stat.label}>
                    <p className="font-[family-name:var(--font-urbanist)] text-[36px] font-bold leading-none tracking-[-0.04em] md:text-[44px]">
                      <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                    </p>
                    <p className="mt-2 text-[12px] font-medium uppercase tracking-[0.1em] text-ash md:text-[13px]">
                      {stat.label}
                    </p>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={0.15}>
            <WorkHeroPreview />
          </Reveal>
        </div>
      </section>

      {/* Case Studies Grid */}
      <section className="wrap pb-20">
        <motion.div layout className="grid gap-8 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {workCaseStudies.map((project, idx) => (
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
