"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { brandCards } from "@/data/brand-cards";

export const BRAND_CARD_ICONS = [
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
] as const;

export interface BrandPeekSelection {
  index: number;
  rect: { left: number; top: number; width: number; height: number };
}

/**
 * Apple Photos 3D Touch / Haptic Touch style Peek & Pop overlay for Brands We Shaped cards.
 * Springs out of the clicked card's viewport rect over a blurred backdrop and collapses back on dismiss.
 */
export function BrandCardPeekModal({
  selection,
  onClose,
}: {
  selection: BrandPeekSelection | null;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!selection) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selection, onClose]);

  if (!mounted) return null;

  const vw = typeof window !== "undefined" ? window.innerWidth : 390;
  const vh = typeof window !== "undefined" ? window.innerHeight : 844;
  const targetW = Math.min(vw - 40, 360);

  const card = selection ? brandCards[selection.index] : null;
  const iconSrc = selection ? (BRAND_CARD_ICONS[selection.index] ?? BRAND_CARD_ICONS[0]) : null;

  let originX = 0;
  let originY = 0;
  let originScale = 0.6;
  if (selection) {
    originX = selection.rect.left + selection.rect.width / 2 - vw / 2;
    originY = selection.rect.top + selection.rect.height / 2 - vh / 2;
    originScale = Math.max(0.25, Math.min(0.88, selection.rect.width / targetW));
  }

  return createPortal(
    <AnimatePresence>
      {selection && card ? (
        <motion.div
          key="brand-peek-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={card.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          onClick={onClose}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 px-5 backdrop-blur-xl"
          style={{ WebkitBackdropFilter: "blur(24px)" }}
        >
          <motion.div
            key={`brand-peek-card-${selection.index}`}
            initial={{ x: originX, y: originY, scale: originScale, opacity: 0.75 }}
            animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            exit={{ x: originX, y: originY, scale: originScale, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 28, mass: 0.85 }}
            onClick={(e) => e.stopPropagation()}
            style={{ width: targetW }}
            className="relative overflow-hidden rounded-[28px] border border-white/15 bg-[#0A0A0A] p-7 text-center text-white shadow-[0_32px_90px_rgba(0,0,0,0.68),0_0_0_1px_rgba(255,255,255,0.06)]"
          >
            {/* Subtle top ambient orange highlight */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-[radial-gradient(circle_at_50%_0%,rgba(252,93,2,0.22),transparent_72%)]"
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close card preview"
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white/75 transition-colors hover:bg-white/20 hover:text-white"
            >
              <X className="h-4 w-4" strokeWidth={2.2} />
            </button>

            <div className="relative mx-auto flex flex-col items-center pt-2">
              {iconSrc ? (
                <div className="mb-5 grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-white/[0.04]">
                  <Image
                    src={iconSrc}
                    alt=""
                    width={40}
                    height={40}
                    className="h-9 w-9 object-contain"
                  />
                </div>
              ) : null}

              <h3 className="font-[family-name:var(--font-urbanist)] text-[24px] font-bold leading-tight tracking-[-0.02em] text-white">
                {card.title}
              </h3>

              <p className="mt-3 text-[15px] font-medium leading-6 text-white/80">
                {card.body}
              </p>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
