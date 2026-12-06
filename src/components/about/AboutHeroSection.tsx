"use client";

import { PageHero } from "@/components/shared/PageHero";

/**
 * Shared content width. The Figma About frame is 1901px wide with a 1200px
 * content column, so on tablet/desktop sections use the same proportion
 * (1200 / 1901 = 63.13vw) and line up to the same left and right edge.
 */
export const ABOUT_CONTAINER =
  "mx-auto w-full px-5 sm:px-6 md:max-w-[900px] md:px-8 min-[1025px]:w-[63.13vw] min-[1025px]:max-w-none min-[1025px]:px-0";

/** About hero — the shared full-bleed PageHero with the About copy from data/about. */
export function AboutHeroSection() {
  return <PageHero page="about" />;
}
