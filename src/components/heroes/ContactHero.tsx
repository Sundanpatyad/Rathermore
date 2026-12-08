"use client";

import { Split } from "@/components/ui/Reveal";
import { TextLink } from "@/components/ui/Button";

/**
 * Contact hero — same v3 display language as Services / About.
 */
export function ContactHero() {
  return (
    <>
      <section className="relative -mt-16 flex min-h-[88svh] items-end bg-ink pt-28 pb-16 text-cream sm:-mt-[68px] md:-mt-[72px] md:pb-20 lg:-mt-[74px]">
        <div
          aria-hidden
          className="pointer-events-none absolute top-0 right-0 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(252,93,1,0.32),transparent_68%)] blur-2xl"
        />
        <div className="wrap relative grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="text-[12px] tracking-[0.18em] text-muted-2 uppercase">Contact Us</p>
            <h1 className="display mt-5 max-w-[14ch] text-[clamp(2.8rem,6vw,5.4rem)] text-cream">
              <Split text="Let's build something that actually works." />
            </h1>
            <p className="mt-6 max-w-md text-[16px] leading-relaxed text-muted-2 md:text-[17px]">
              Tell us about your project, and we&apos;ll make the next step as smooth as possible.
            </p>
            <div className="mt-8">
              <TextLink href="#contact-content">Tell us about your project</TextLink>
            </div>
          </div>
        </div>
      </section>
      <div id="contact-content" aria-hidden className="h-0 scroll-mt-24" />
    </>
  );
}
