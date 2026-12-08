"use client";

import { Split } from "@/components/ui/Reveal";
import { TextLink } from "@/components/ui/Button";

/**
 * Blog hero — same v3 display language as Services / About.
 */
export function BlogHero() {
  return (
    <>
      <section className="relative -mt-16 flex min-h-[88svh] items-end bg-ink pt-28 pb-16 text-cream sm:-mt-[68px] md:-mt-[72px] md:pb-20 lg:-mt-[74px]">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-10 left-1/3 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(252,93,1,0.28),transparent_68%)] blur-2xl"
        />
        <div className="wrap relative grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="text-[12px] tracking-[0.18em] text-muted-2 uppercase">Journal & Insights</p>
            <h1 className="display mt-5 max-w-[16ch] text-[clamp(2.8rem,6vw,5.2rem)] text-cream">
              <Split text="Sharp thinking on brand, motion, and scale." />
            </h1>
            <p className="mt-6 max-w-md text-[16px] leading-relaxed text-muted-2 md:text-[17px]">
              Notes on brand positioning, tactile web motion and high-velocity creative testing.
            </p>
            <div className="mt-8">
              <TextLink href="#blog-content">Read the journal</TextLink>
            </div>
          </div>
        </div>
      </section>
      <div id="blog-content" aria-hidden className="h-0 scroll-mt-24" />
    </>
  );
}
