"use client";

import Image from "next/image";
import { TextLink } from "@/components/ui/Button";
import { FloatImage } from "@/components/ui/FloatImage";
import { Split } from "@/components/ui/Reveal";
import { servicePage } from "@/data/services";

/**
 * Services hero — exact from rathermore-v3 `/services`.
 * Dark stage so cream type reads on the light KineticGrid shell.
 */
export function ServicesHero() {
  return (
    <>
      <section className="relative -mt-16 bg-ink pt-32 pb-16 text-cream sm:-mt-[68px] md:-mt-[72px] md:pt-40 md:pb-24 lg:-mt-[74px]">
        <div
          aria-hidden
          className="pointer-events-none absolute top-0 right-0 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(252,93,1,0.3),transparent_68%)] blur-2xl"
        />
        <div className="wrap relative grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[12px] tracking-[0.18em] text-muted uppercase">{servicePage.eyebrow}</p>
            <h1 className="display mt-4 text-[clamp(3.4rem,8vw,6.2rem)] text-cream">
              <Split text={servicePage.title} />
            </h1>
            <p className="mt-6 max-w-md text-[16px] leading-relaxed text-muted-2 md:text-[17px]">
              {servicePage.sub}
            </p>
          </div>
          <FloatImage className="relative mx-auto aspect-square w-full max-w-sm lg:col-span-5">
            <Image
              src={servicePage.image}
              alt=""
              fill
              priority
              sizes="40vw"
              className="rm-spin object-contain"
            />
          </FloatImage>
        </div>
      </section>

      <section className="bg-ink pb-8 text-cream">
        <div className="wrap">
          <h2 className="display max-w-[14ch] text-[clamp(2.2rem,4.4vw,4rem)] text-cream">
            {servicePage.intro}
          </h2>
          <div className="mt-12 border-t border-white/10">
            {servicePage.blocks.map((block) => (
              <article
                key={block.n}
                className="grid gap-4 border-b border-white/10 py-10 md:grid-cols-12 md:py-12"
              >
                <p className="font-num text-sm text-brand md:col-span-2">{block.n}</p>
                <h3 className="display text-[clamp(1.7rem,2.5vw,2.3rem)] text-cream md:col-span-4">
                  {block.title}
                </h3>
                <div className="md:col-span-6">
                  <p className="text-[15px] leading-relaxed text-muted-2">{block.text}</p>
                  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-cream/85">
                    {block.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-8">
            <TextLink href="/work">See it in the work</TextLink>
          </div>
          <ul className="mt-12 flex flex-wrap gap-2">
            {servicePage.chips.map((chip) => (
              <li
                key={chip}
                className="rounded-full px-4 py-2 text-sm text-cream ring-1 ring-white/15"
              >
                {chip}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <div id="services-content" aria-hidden className="h-0 scroll-mt-24" />
    </>
  );
}
