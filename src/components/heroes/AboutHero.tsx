"use client";

import { TextLink } from "@/components/ui/Button";
import { Split } from "@/components/ui/Reveal";

/**
 * About hero — exact from rathermore-v3 `/about`.
 */
export function AboutHero() {
  return (
    <>
      <section className="relative -mt-16 flex min-h-[100svh] items-end bg-ink pt-28 pb-16 text-cream sm:-mt-[68px] md:-mt-[72px] md:pb-20 lg:-mt-[74px]">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-10 right-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(252,93,1,0.38),transparent_66%)] blur-2xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 left-0 h-[280px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(255,76,57,0.16),transparent_70%)] blur-2xl"
        />
        <div className="wrap relative grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[12px] tracking-[0.18em] text-muted-2 uppercase">About</p>
            <h1 className="display mt-5 text-[clamp(2.7rem,5.2vw,4.8rem)] text-balance text-cream">
              <Split text="A growth partner, not another agency." />
            </h1>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <p className="text-[16px] leading-relaxed text-muted-2 md:text-[17px]">
              We help brands find a position, say it clearly, and scale it. Strategy first. Then the work.
            </p>
            <div className="mt-6">
              <TextLink href="#team">Meet the team</TextLink>
            </div>
          </div>
        </div>
      </section>
      <div id="about-content" aria-hidden className="h-0 scroll-mt-24" />
    </>
  );
}
