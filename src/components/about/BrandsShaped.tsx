"use client";

import Image from "next/image";
import { brandCards } from "@/data/brand-cards";

const ICONS = [
  "/images/awards/search.png",
  "/images/awards/chart.png",
  "/images/awards/play.png",
  "/images/awards/layers.png",
  "/images/awards/code.png",
  "/images/awards/grid.png",
  "/images/awards/docs.png",
  "/images/awards/bloom.png",
  "/images/awards/circles.png",
  "/images/awards/person.png",
  "/images/awards/arrow.png",
  "/images/awards/layers.png",
];

/**
 * Centered “Brands We Shaped” grid for phone layouts.
 */
export function BrandsShaped() {
  return (
    <section className="px-5 py-12 text-center">
      <p className="text-[13px] font-medium text-muted">Why choose us</p>
      <h2 className="mt-2 text-[34px] font-bold leading-[1.1] tracking-[-0.02em]">
        Brands We Shaped
      </h2>

      <div className="mx-auto mt-8 grid max-w-[320px] grid-cols-3 gap-3">
        {brandCards.map((card, i) => (
          <article
            key={card.title}
            className="group relative aspect-square overflow-hidden rounded-[14px] bg-ink"
          >
            <div className="absolute inset-0 grid place-items-center transition-opacity duration-300 group-active:opacity-0">
              <Image
                src={ICONS[i] ?? ICONS[0]}
                alt=""
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
              />
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/85 p-2 text-center opacity-0 transition-opacity duration-300 group-active:opacity-100">
              <p className="text-center text-[10px] font-bold leading-tight text-white">{card.title}</p>
              <p className="mt-1 text-center text-[8.5px] font-medium leading-[1.2] text-white/80">
                {card.body}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
