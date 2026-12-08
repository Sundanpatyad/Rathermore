"use client";

import { useState } from "react";
import { PageShell } from "@/components/shared/PageShell";
import { PageHero } from "@/components/shared/PageHero";
import { Reveal } from "@/components/ui/Reveal";

export function LegalClient({
  hero,
  updated,
  sections,
}: {
  hero: "terms" | "privacy";
  updated: string;
  sections: readonly { id: string; title: string; body: string }[];
}) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");

  return (
    <PageShell showCta={false}>
      <PageHero page={hero} compact meta={<>Last updated: {updated}</>} />
      <section className="wrap pb-20 pt-12 md:pt-16">
        <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-2 rounded-[20px] bg-[#EAE0CF] p-5">
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-muted">
                Contents
              </p>
              {sections.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  onClick={() => setActiveId(s.id)}
                  className={`block rounded-xl px-3 py-2 text-[14px] font-semibold transition-colors ${activeId === s.id ? "bg-ink text-white" : "text-ash hover:bg-white/70"
                    }`}
                >
                  {s.title}
                </a>
              ))}
            </div>
          </aside>

          <div className="space-y-6">
            {sections.map((section, idx) => (
              <Reveal key={section.id} delay={idx * 0.04}>
                <article
                  id={section.id}
                  className="scroll-mt-28 rounded-[24px] bg-white p-7 md:p-9"
                >
                  <h2 className="text-[22px] font-bold tracking-[-0.01em] md:text-[26px]">
                    {section.title}
                  </h2>
                  <p className="mt-3 text-[16px] font-medium leading-7 text-ash">{section.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
