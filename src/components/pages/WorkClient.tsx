"use client";

import Link from "next/link";
import { workCaseStudies } from "@/data/pages";
import type { ProjectSlug } from "@/data/home";
import { ProjectVideo } from "@/components/shared/ProjectVideo";
import { PageShell } from "@/components/shared/PageShell";
import { WorkHero } from "@/components/heroes/WorkHero";

/**
 * Work index: Rathermore hero and type, with the two-up project grid
 * and the letter-roll hover from the projects reference.
 */
function RollingTitle({ title }: { title: string }) {
  return (
    <div className="relative h-[1em] overflow-hidden text-[clamp(1.75rem,2.6vw,2.5rem)] leading-none tracking-[-0.03em]">
      <span
        aria-hidden
        className="absolute top-[0.12em] left-0 block h-[0.72em] w-[0.72em] -translate-x-[140%] text-brand transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0 motion-reduce:transition-none"
      >
        <svg viewBox="0 0 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.6">
          <path d="M4 12h15M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <div className="flex translate-x-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-[1.05em] motion-reduce:transition-none motion-reduce:group-hover:translate-x-0">
        {[...title].map((ch, i) =>
          ch === " " ? (
            <span key={`${ch}-${i}`} className="w-[0.3em] shrink-0" />
          ) : (
            <span key={`${ch}-${i}`} className="block h-[1em] overflow-hidden">
              <span
                className="flex translate-y-0 flex-col transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-[3em] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
                style={{ transitionDelay: `${i * 28}ms` }}
              >
                {Array.from({ length: 4 }, (_, copy) => (
                  <span key={copy} className="block h-[1em] leading-none">
                    {ch}
                  </span>
                ))}
              </span>
            </span>
          ),
        )}
      </div>
    </div>
  );
}

export function WorkClient() {
  return (
    <PageShell>
      <WorkHero />
      <section className="bg-transparent py-16 text-ink md:py-24">
        <div className="wrap-wide grid grid-cols-1 gap-x-6 gap-y-14 md:grid-cols-2 md:gap-x-8 md:gap-y-20">
          {workCaseStudies.map((project) => (
            <Link
              key={project.slug}
              href={`/work/${project.slug}`}
              className="group block"
            >
              <div className="relative aspect-[100/65] overflow-hidden rounded-[24px] bg-ink md:rounded-[28px]">
                <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100">
                  <ProjectVideo
                    slug={project.slug as ProjectSlug}
                    label={`${project.title} website showcase`}
                  />
                </div>
              </div>
              <p className="mt-5 text-[13px] font-semibold tracking-[0.12em] text-brand uppercase">
                {project.services.join(" · ")}
              </p>
              <div className="mt-2 font-bold text-ink">
                <RollingTitle title={project.title} />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
