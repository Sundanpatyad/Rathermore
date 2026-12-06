"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { workCaseStudies } from "@/data/pages";
import type { ProjectSlug } from "@/data/home";
import { ProjectVideo } from "@/components/shared/ProjectVideo";
import { PageShell } from "@/components/shared/PageShell";
import { PageHero } from "@/components/shared/PageHero";

const EASE = [0.22, 1, 0.36, 1] as const;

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
      <PageHero page="work" />

      {/* Full-bleed video folds — reference: PSQUARE work section */}
      <section className="bg-black" aria-label="Selected work">
        {workCaseStudies.map((project, index) => (
          <WorkVideoFold key={project.slug} project={project} index={index} />
        ))}
      </section>
    </PageShell>
  );
}
