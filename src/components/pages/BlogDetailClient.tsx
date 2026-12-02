"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { BlogArticle } from "@/data/pages";
import { PageShell } from "@/components/shared/PageShell";
import {
  MaskReveal,
  ParallaxFrame,
  ScrollProgressRule,
} from "@/components/shared/KineticAnimations";
import { Reveal } from "@/components/ui/Reveal";

export function BlogDetailClient({
  article,
  nextArticle,
}: {
  article: BlogArticle;
  nextArticle: BlogArticle;
}) {
  return (
    <PageShell>
      <ScrollProgressRule />

      <article className="wrap pb-16 pt-10 md:pt-16">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 rounded-pill bg-[#EAE0CF] px-4 py-2 text-[13px] font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Articles
        </Link>

        <div className="mx-auto mt-8 max-w-[780px]">
          <div className="flex flex-wrap items-center gap-3 text-[13px] font-semibold">
            <span className="rounded-pill bg-brand px-3 py-1 text-white">{article.category}</span>
            <span className="text-ash">
              {article.date} · {article.readTime}
            </span>
          </div>

          <MaskReveal className="mt-4">
            <h1 className="text-[36px] font-bold leading-[1.06] tracking-[-0.03em] sm:text-[52px] md:text-[60px]">
              {article.title}
            </h1>
          </MaskReveal>

          <p className="mt-5 max-w-[65ch] text-[18px] font-medium leading-7 text-ash">
            {article.excerpt}
          </p>

          <div className="mt-6 flex items-center gap-3 border-t border-ink/10 pt-5">
            <Image
              src={article.author.avatar}
              alt={article.author.name}
              width={44}
              height={44}
              className="h-11 w-11 rounded-full object-cover"
            />
            <div>
              <p className="text-[15px] font-bold">{article.author.name}</p>
              <p className="text-[13px] font-medium text-ash">{article.author.role}</p>
            </div>
          </div>
        </div>

        <ParallaxFrame className="mx-auto mt-10 aspect-[16/9] max-w-[960px] rounded-[24px] bg-ink">
          <Image
            src={article.image}
            alt={article.title}
            fill
            priority
            className="object-cover"
            sizes="960px"
          />
        </ParallaxFrame>

        <div className="mx-auto mt-12 max-w-[720px] space-y-10">
          {article.sections.map((section, idx) => (
            <Reveal key={section.heading} delay={idx * 0.05}>
              <h2 className="text-[26px] font-bold tracking-[-0.02em] md:text-[32px]">
                {section.heading}
              </h2>
              <p className="mt-3 max-w-[65ch] text-[17px] font-medium leading-8 text-ash">
                {section.body}
              </p>
            </Reveal>
          ))}
        </div>

        <div className="mx-auto mt-14 max-w-[780px]">
          <Link
            href={`/blog/${nextArticle.slug}`}
            className="group flex items-center justify-between gap-4 rounded-[24px] bg-[#0A0A0A] p-7 text-white transition-transform duration-300 hover:-translate-y-1 md:p-8"
          >
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-widest text-brand">
                Next Article
              </p>
              <h3 className="mt-1.5 text-[22px] font-bold md:text-[26px]">{nextArticle.title}</h3>
            </div>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-ink transition-colors group-hover:bg-brand group-hover:text-white">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </article>
    </PageShell>
  );
}
