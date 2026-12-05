"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { aboutHero } from "@/data/about";
import { ArrowUpRight } from "@/components/ui/Icons";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Shared content width. The Figma About frame is 1901px wide with a 1200px
 * content column, so on tablet/desktop the hero uses the same proportion
 * (1200 / 1901 = 63.13vw). Everything below the hero then lines up to the
 * exact same left and right edge, at every width.
 */
export const ABOUT_CONTAINER =
  "mx-auto w-full px-5 sm:px-6 md:max-w-[900px] md:px-8 min-[1025px]:w-[63.13vw] min-[1025px]:max-w-none min-[1025px]:px-0";

function HeadlineLine({
  text,
  accent,
  delay,
  reduce,
}: {
  text: string;
  accent?: string;
  delay: number;
  reduce: boolean | null;
}) {
  const index = accent ? text.indexOf(accent) : -1;
  const content =
    accent && index >= 0 ? (
      <>
        {text.slice(0, index)}
        <span className="text-brand">{accent}</span>
        {text.slice(index + accent.length)}
      </>
    ) : (
      text
    );

  return (
    // Padding + negative margin keep descenders from being clipped by the mask.
    <span className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
      <motion.span
        className="block"
        initial={reduce ? false : { y: "110%" }}
        animate={{ y: "0%" }}
        transition={{ duration: reduce ? 0 : 0.9, delay, ease: EASE }}
      >
        {content}
      </motion.span>
    </span>
  );
}

/**
 * About hero: left-aligned editorial headline with a single supporting line,
 * one primary and one secondary action, and a real team photograph.
 */
export function AboutHeroSection() {
  const reduce = useReducedMotion();
  const fadeUp = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.7, delay, ease: EASE },
  });

  return (
    <section
      aria-labelledby="about-hero-title"
      className="relative z-10 pb-12 pt-8 md:pb-16 md:pt-12 min-[1025px]:pb-[4.2vw] min-[1025px]:pt-[3.6vw]"
    >
      <div
        className={`${ABOUT_CONTAINER} grid items-center gap-10 md:grid-cols-12 md:gap-x-10 md:gap-y-0 min-[1025px]:grid-cols-12 min-[1025px]:gap-x-[2.4vw] min-[1025px]:gap-y-0`}
      >
        <div className="md:col-span-7">
          <motion.p
            {...fadeUp(0.05)}
            className="inline-flex h-8 items-center rounded-full border border-ink/15 bg-white/60 px-4 text-[13px] font-semibold tracking-[0.01em] text-ink backdrop-blur-sm min-[1025px]:h-[2.1vw] min-[1025px]:min-h-8 min-[1025px]:px-[1.1vw] min-[1025px]:text-[clamp(12px,0.95vw,16px)]"
          >
            {aboutHero.label}
          </motion.p>

          <h1
            id="about-hero-title"
            className="mt-6 text-[clamp(38px,10.5vw,52px)] font-bold leading-[1.04] tracking-[-0.035em] text-ink md:text-[clamp(44px,6vw,60px)] min-[1025px]:mt-[1.8vw] min-[1025px]:text-[clamp(26px,4.1vw,88px)]"
          >
            {aboutHero.headline.map((line, i) => (
              <HeadlineLine
                key={line}
                text={line}
                accent={i === aboutHero.headline.length - 1 ? aboutHero.accent : undefined}
                delay={0.12 + i * 0.1}
                reduce={reduce}
              />
            ))}
          </h1>

          <motion.p
            {...fadeUp(0.42)}
            className="mt-5 max-w-[34ch] text-[16px] font-medium leading-[1.6] text-ash md:max-w-[38ch] md:text-[17px] min-[1025px]:mt-[1.6vw] min-[1025px]:max-w-[30vw] min-[1025px]:text-[clamp(14px,1.18vw,22px)]"
          >
            {aboutHero.sub}
          </motion.p>

          <motion.div
            {...fadeUp(0.54)}
            className="mt-7 flex flex-wrap items-center gap-3 min-[1025px]:mt-[2.2vw] min-[1025px]:gap-[0.9vw]"
          >
            <Link
              href={aboutHero.primaryCta.href}
              className="group inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-cta px-6 text-[16px] font-semibold text-white shadow-[0_10px_24px_rgba(255,76,57,0.28)] transition-[transform,box-shadow,background-color] duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(255,76,57,0.36)] active:translate-y-0 active:scale-[0.98] min-[1025px]:h-[3.3vw] min-[1025px]:min-h-11 min-[1025px]:px-[1.9vw] min-[1025px]:text-[clamp(14px,1.1vw,20px)]"
            >
              {aboutHero.primaryCta.label}
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link
              href={aboutHero.secondaryCta.href}
              className="inline-flex h-12 items-center whitespace-nowrap rounded-full border border-ink/20 px-6 text-[16px] font-semibold text-ink transition-[background-color,color,border-color,transform] duration-300 hover:border-ink hover:bg-ink hover:text-white active:scale-[0.98] min-[1025px]:h-[3.3vw] min-[1025px]:min-h-11 min-[1025px]:px-[1.9vw] min-[1025px]:text-[clamp(14px,1.1vw,20px)]"
            >
              {aboutHero.secondaryCta.label}
            </Link>
          </motion.div>
        </div>

        <div className="relative mx-auto w-full max-w-[420px] md:col-span-5 md:max-w-none">
          {/* Brand-colour plate sits behind the photo to add depth without overlays on the image. */}
          <motion.div
            aria-hidden
            initial={reduce ? false : { opacity: 0, rotate: 0 }}
            animate={{ opacity: 1, rotate: -4 }}
            transition={{ duration: reduce ? 0 : 1, delay: 0.35, ease: EASE }}
            className="absolute inset-0 rounded-[24px] bg-brand min-[1025px]:rounded-[1.8vw]"
          />
          <motion.div
            initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            transition={{ duration: reduce ? 0 : 1.1, delay: 0.2, ease: EASE }}
            className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-[#EAE0CF] min-[1025px]:rounded-[1.8vw]"
          >
            <motion.div
              className="absolute inset-0"
              initial={reduce ? false : { scale: 1.14 }}
              animate={{ scale: 1 }}
              transition={{ duration: reduce ? 0 : 1.5, delay: 0.2, ease: EASE }}
            >
              <Image
                src={aboutHero.image}
                alt="The Rathermore team in the studio"
                fill
                priority
                sizes="(min-width: 1025px) 28vw, (min-width: 768px) 40vw, 90vw"
                className="object-cover object-[42%_30%]"
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
