"use client";

import { DepthDimensions3D } from "@/components/about/DepthDimensions3D";

/**
 * Mobile/tablet “What we do / Depth in Every Dimension” — 3D tilt mosaic.
 */
export function BrandsShaped() {
  return (
    <section className="px-5 py-12 md:py-20">
      <DepthDimensions3D showHeader />
    </section>
  );
}
