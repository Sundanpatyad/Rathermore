"use client";

import Image from "next/image";
import { Split } from "@/components/ui/Reveal";

/**
 * Work hero — exact from rathermore-v3 `/work`.
 */
export function WorkHero() {
  return (
    <>
      <section className="relative -mt-16 min-h-[100svh] bg-ink text-cream sm:-mt-[68px] md:-mt-[72px] lg:-mt-[74px]">
        <Image
          src="/images/projects/enigmatic-landscape.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/45 to-ink/25" />
        <div className="wrap relative flex min-h-[100svh] items-end pb-16 pt-32 md:pt-40">
          <div>
            <p className="text-[12px] tracking-[0.18em] text-muted-2 uppercase">Work</p>
            <h1 className="display mt-4 max-w-[10ch] text-[clamp(3.2rem,7vw,6rem)] text-cream">
              <Split text="Selected work." />
            </h1>
            <p className="mt-5 max-w-sm text-[16px] leading-relaxed text-muted-2">
              Identity, image, and the build behind them.
            </p>
          </div>
        </div>
      </section>
      <div id="work-content" aria-hidden className="h-0 scroll-mt-24" />
    </>
  );
}
