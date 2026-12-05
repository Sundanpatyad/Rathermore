"use client";

import { useState } from "react";
import Image from "next/image";
import { brandCards } from "@/data/brand-cards";
import {
  BRAND_CARD_ICONS,
  BrandCardPeekModal,
  type BrandPeekSelection,
} from "@/components/about/BrandCardPeekModal";

/**
 * Centered “Brands We Shaped” grid for phone layouts with Apple Photos style 3D Touch peek-and-pop.
 */
export function BrandsShaped() {
  const [selection, setSelection] = useState<BrandPeekSelection | null>(null);

  return (
    <section className="px-5 py-12 text-center md:py-20">
      <p className="text-[13px] font-medium text-muted">What we do</p>
      <h2 className="mt-2 text-balance text-[34px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[48px]">
        Depth in Every Dimension
      </h2>

      <div className="mx-auto mt-8 grid max-w-[320px] grid-cols-3 gap-3 sm:max-w-[400px] md:mt-10 md:max-w-[600px] md:grid-cols-4 md:gap-4">
        {brandCards.map((card, i) => {
          const isPopped = selection?.index === i;
          return (
            <button
              key={card.title}
              type="button"
              aria-label={card.title}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setSelection({
                  index: i,
                  rect: { left: r.left, top: r.top, width: r.width, height: r.height },
                });
              }}
              className={`relative aspect-square cursor-pointer overflow-hidden rounded-[14px] bg-ink transition-all duration-200 ${
                isPopped ? "scale-95 opacity-25" : "active:scale-[0.94]"
              }`}
            >
              <div className="absolute inset-0 grid place-items-center">
                <Image
                  src={BRAND_CARD_ICONS[i] ?? BRAND_CARD_ICONS[0]}
                  alt=""
                  width={36}
                  height={36}
                  className="h-9 w-9 object-contain"
                />
              </div>
            </button>
          );
        })}
      </div>

      <BrandCardPeekModal selection={selection} onClose={() => setSelection(null)} />
    </section>
  );
}
