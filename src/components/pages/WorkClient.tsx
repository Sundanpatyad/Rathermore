"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { workCaseStudies } from "@/data/pages";
import type { ProjectSlug } from "@/data/home";
import { ProjectVideo } from "@/components/shared/ProjectVideo";
import { PageShell } from "@/components/shared/PageShell";
import { Reveal } from "@/components/ui/Reveal";

const HERO_PREVIEWS = workCaseStudies;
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
      className="relative mx-auto w-full max-w-[460px] [perspective:1200px] lg:ml-auto lg:mr-0 lg:max-w-[520px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative aspect-[4/3] w-full">
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[78%] h-24 w-[78%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(252,93,2,0.22),transparent_70%)] blur-2xl"
        />

        {HERO_PREVIEWS.map((project, i) => {
          const n = HERO_PREVIEWS.length;
          const d = (((i - active) % n) + n) % n;
          const offset = d > n / 2 ? d - n : d;
          const abs = Math.abs(offset);
          const order = 10 - abs;
          const x = offset === 0 ? 0 : offset > 0 ? 22 : -22;
          const y = offset === 0 ? 0 : Math.min(abs, 2) * 8;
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
                sizes="(max-width: 1024px) 80vw, 520px"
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
              <p className="mt-1 truncate font-[family-name:var(--font-urbanist)] text-[22px] font-bold tracking-[-0.02em] text-white">
                {featured.title}
              </p>
            </div>
            <Link
              href={`/work/${featured.slug}`}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-ink transition hover:bg-[#FC5D02] hover:text-white"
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

/**
 * PSQUARE-style work folds: sticky copy left, looping project video right.
 */
function WorkVideoFold({
  project,
  index,
}: {
  project: (typeof workCaseStudies)[number];
  index: number;
}) {
  return (
    <article className="relative min-h-[100svh] bg-black text-white md:grid md:min-h-[100svh] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      {/* Copy — sticky on desktop while the fold scrolls */}
      <div className="relative z-10 flex flex-col justify-between px-6 py-10 sm:px-8 md:sticky md:top-0 md:h-[100svh] md:px-10 md:py-16 lg:px-14 lg:py-20">
        <div>
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.55, delay: 0.05, ease: EASE }}
            className="max-w-[12ch] text-[40px] font-bold leading-[1.02] tracking-[-0.035em] sm:text-[52px] lg:text-[64px]"
          >
            {project.title}
          </motion.h2>
        </div>

        <div className="mt-10 max-w-[38ch] md:mt-0">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.5, delay: 0.12, ease: EASE }}
            className="text-[15px] font-medium leading-6 text-white/65 sm:text-[16px] sm:leading-7"
          >
            {project.summary}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.45, delay: 0.18, ease: EASE }}
            className="mt-7"
          >
            <Link
              href={`/work/${project.slug}`}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-semibold text-ink transition-colors hover:bg-[#FC5D02] hover:text-white"
            >
              Explore
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Video stage */}
      <div className="relative min-h-[58svh] overflow-hidden bg-black md:min-h-[100svh]">
        <ProjectVideo
          slug={project.slug as ProjectSlug}
          label={`${project.title} website showcase`}
        />
        {/* Soft edge so type stays readable if video spills */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-black/70 to-transparent md:w-32"
        />
        <span className="sr-only">Project {index + 1}</span>
      </div>
    </article>
  );
}

export function WorkClient() {
  return (
    <PageShell>
      <section className="wrap pb-16 pt-12 md:pb-20 md:pt-20">
        <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <h1 className="max-w-[14ch] pb-1 text-[44px] font-bold leading-[1.12] tracking-[-0.03em] text-ink sm:text-[64px] lg:text-[76px]">
              Brands shaped to own their category.
            </h1>

            <Reveal delay={0.08}>
              <p className="mt-5 max-w-[48ch] text-[16px] font-medium leading-7 text-ash md:text-[18px]">
                Different businesses, different challenges, no borrowed answers. A selection of work
                that reflects our curiosity, versatility and commitment to getting the details right.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.15}>
            <WorkHeroPreview />
          </Reveal>
        </div>
      </section>

      {/* Full-bleed video folds — reference: PSQUARE work section */}
      <section className="bg-black" aria-label="Selected work">
        {workCaseStudies.map((project, index) => (
          <WorkVideoFold key={project.slug} project={project} index={index} />
        ))}
      </section>
    </PageShell>
  );
}
