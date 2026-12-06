"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import type { WorkCaseStudy } from "@/data/pages";
import type { ProjectSlug } from "@/data/home";
import { ProjectVideo } from "@/components/shared/ProjectVideo";
import { PageShell } from "@/components/shared/PageShell";
import { AnimatedCounter, MaskReveal } from "@/components/shared/KineticAnimations";
import { Reveal } from "@/components/ui/Reveal";

export function WorkDetailClient({
  project,
  nextProject,
}: {
  project: WorkCaseStudy;
  nextProject: WorkCaseStudy;
}) {
  return (
    <PageShell>
      <section className="wrap pb-10 pt-10 md:pt-16">
        <Link
          href="/work"
          className="inline-flex items-center gap-2 rounded-pill bg-[#EAE0CF] px-4 py-2 text-[13px] font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Projects
        </Link>

        <div className="mt-8">
          <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-brand">
            {project.client} · {project.year}
          </p>
          <MaskReveal className="mt-2">
            <h1 className="max-w-[820px] text-[42px] font-bold leading-[1.03] tracking-[-0.03em] sm:text-[62px] lg:text-[78px]">
              {project.title}
            </h1>
          </MaskReveal>
          <Reveal delay={0.08}>
            <p className="mt-4 max-w-[60ch] text-[17px] font-medium leading-7 text-ash md:text-[19px]">
              {project.summary}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {project.services.map((s) => (
                <span
                  key={s}
                  className="rounded-pill border border-ink/15 bg-white px-4 py-1.5 text-[13px] font-semibold text-ink"
                >
                  {s}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Parallax Hero Frame */}
      <section className="wrap">
        <div className="relative aspect-video w-full overflow-hidden rounded-[24px] bg-black shadow-[0_30px_70px_-30px_rgba(10,10,10,0.5)] md:rounded-[32px]">
          <ProjectVideo
            slug={project.slug as ProjectSlug}
            label={`${project.title} website showcase`}
          />
        </div>
      </section>

      {/* Animated KPI Strip (only when real figures exist) */}
      {project.metrics?.length ? (
      <section className="wrap py-12 md:py-16">
        <div className="grid gap-4 sm:grid-cols-3">
          {project.metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-[24px] bg-[#0A0A0A] p-7 text-center text-white md:p-9"
            >
              <p className="font-[family-name:var(--font-urbanist)] text-[42px] font-bold leading-none text-brand tabular-nums md:text-[56px]">
                <AnimatedCounter
                  value={metric.value}
                  prefix={metric.prefix}
                  suffix={metric.suffix}
                />
              </p>
              <p className="mt-3 text-[14px] font-medium text-white/75">{metric.label}</p>
            </div>
          ))}
        </div>
      </section>
      ) : (
        <div className="h-10 md:h-14" />
      )}

      {/* Editorial Narrative */}
      <section className="wrap pb-16">
        {project.challenge || project.approach ? (
        <div className="grid gap-8 border-t border-ink/10 pt-12 lg:grid-cols-2 lg:gap-12">
          <Reveal>
            <h2 className="text-[28px] font-bold tracking-[-0.02em] md:text-[34px]">
              The Challenge
            </h2>
            <p className="mt-4 max-w-[54ch] text-[16px] font-medium leading-7 text-ash">
              {project.challenge}
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <h2 className="text-[28px] font-bold tracking-[-0.02em] md:text-[34px]">
              Strategy &amp; Execution
            </h2>
            <p className="mt-4 max-w-[54ch] text-[16px] font-medium leading-7 text-ash">
              {project.approach}
            </p>
          </Reveal>
        </div>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <div className="h-full rounded-[24px] bg-[#EAE0CF] p-7 md:p-9">
              <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-ink">
                Scope &amp; Deliverables
              </p>
              <ul className="mt-5 space-y-3.5">
                {project.deliverables.map((d) => (
                  <li key={d} className="flex items-center gap-3 text-[16px] font-semibold">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand text-white">
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </span>
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="flex h-full flex-col justify-between rounded-[24px] bg-brand p-7 text-white md:p-9">
              {project.quote ? (
                <>
                  <p className="text-[20px] font-semibold leading-8 md:text-[24px]">
                    &ldquo;{project.quote.text}&rdquo;
                  </p>
                  <div className="mt-6 border-t border-white/25 pt-4">
                    <p className="text-[16px] font-bold">{project.quote.author}</p>
                    <p className="text-[13px] font-medium text-white/85">{project.quote.role}</p>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-[20px] font-semibold leading-8 md:text-[24px]">
                    See {project.title} live. Everything you see in the film is the real site.
                  </p>
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex h-12 w-fit items-center gap-2 rounded-pill bg-white px-6 text-[15px] font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
                  >
                    Visit live site
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Next Project Banner */}
      <section className="wrap pb-16">
        <Link
          href={`/work/${nextProject.slug}`}
          className="group flex flex-col justify-between gap-6 rounded-[24px] bg-[#0A0A0A] p-7 text-white transition-transform duration-300 hover:-translate-y-1 sm:flex-row sm:items-center md:p-10"
        >
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-brand">
              Next Project
            </p>
            <h3 className="mt-2 text-[30px] font-bold tracking-[-0.02em] md:text-[42px]">
              {nextProject.title}
            </h3>
            <p className="mt-1 text-[14px] font-medium text-white/65">
              {nextProject.year} · {nextProject.services.join(" · ")}
            </p>
          </div>
          <span className="inline-flex h-12 shrink-0 items-center gap-2 self-start rounded-pill bg-white px-6 text-[15px] font-semibold text-ink transition-colors group-hover:bg-brand group-hover:text-white sm:self-center">
            View Project
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </Link>
      </section>
    </PageShell>
  );
}
