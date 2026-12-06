"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { heroImages } from "@/data/heroImages";
import { pageHeroes, type PageHeroContent, type PageHeroKey } from "@/data/heroes";
import { Grain } from "@/components/heroes/HeroKit";
import { ServicesHero } from "@/components/heroes/ServicesHero";
import { WorkHero } from "@/components/heroes/WorkHero";
import { AboutHero } from "@/components/heroes/AboutHero";
import { ContactHero } from "@/components/heroes/ContactHero";
import { CareerHero } from "@/components/heroes/CareerHero";
import { BlogHero } from "@/components/heroes/BlogHero";

const EASE = [0.22, 1, 0.36, 1] as const;

function Line({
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
  const at = accent ? text.indexOf(accent) : -1;
  const content =
    accent && at >= 0 ? (
      <>
        {text.slice(0, at)}
        <span className="text-brand">{accent}</span>
        {text.slice(at + accent.length)}
      </>
    ) : (
      text
    );
  return (
    // Padding + negative margin keep descenders from being clipped by the mask.
    <span className="block overflow-hidden px-[0.06em] -mx-[0.06em] pb-[0.26em] -mb-[0.26em] pt-[0.12em] -mt-[0.12em]">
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
 * One entry point for every inner-page hero. Each main page has its own award-style concept
 * (components/heroes/*); legal pages use the lighter animated hero below.
 */
export function PageHero(props: Parameters<typeof SimpleHero>[0]) {
  switch (props.page) {
    case "services":
      return <ServicesHero />;
    case "work":
      return <WorkHero />;
    case "about":
      return <AboutHero />;
    case "contact":
      return <ContactHero />;
    case "career":
      return <CareerHero />;
    case "blog":
      return <BlogHero />;
    default:
      return <SimpleHero {...props} />;
  }
}

/**
 * Light full-bleed hero (legal pages): photo/texture, ink overlay with a drifting orange glow,
 * grain, masked headline lines and a short supporting line.
 * Slides under the fixed SiteHeader (negative margin = header placeholder height).
 */
function SimpleHero({
  page,
  content,
  compact = false,
  meta,
  aside,
}: {
  page: PageHeroKey;
  content?: PageHeroContent;
  compact?: boolean;
  /** Small line under the CTAs (e.g. "Last updated"). */
  meta?: ReactNode;
  /** Optional right-hand element on large screens. */
  aside?: ReactNode;
}) {
  const hero: PageHeroContent = content ?? pageHeroes[page];
  const img = heroImages[hero.image];
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "14%"]);

  const fadeUp = (delay: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 18 } as const),
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.7, delay, ease: EASE },
  });
  const lines = hero.headline.length;

  return (
    <>
      <section
        ref={ref}
        data-page-hero={page}
        aria-labelledby={`${page}-hero-title`}
        className={[
          "relative isolate flex w-full items-end overflow-hidden bg-ink text-white",
          "-mt-16 sm:-mt-[68px] md:-mt-[72px] lg:-mt-[74px]",
          compact
            ? "min-h-[max(400px,52svh)] md:min-h-[max(440px,56vh)]"
            : "min-h-[max(560px,78svh)] md:min-h-[max(620px,78vh)] lg:min-h-[max(660px,86vh)]",
        ].join(" ")}
      >
        {/* Background photo — header tone check ignores it and reads the ink section instead. */}
        <div data-header-ignore className="absolute inset-0 -z-10">
          <motion.div
            className="absolute inset-[-2%] will-change-transform"
            style={{ y }}
            initial={reduce ? false : { scale: 1.1, opacity: 0.4 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: reduce ? 0 : 1.8, ease: EASE }}
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              priority
              sizes="100vw"
              placeholder="blur"
              blurDataURL={img.blurDataURL}
              className="object-cover"
              style={{ objectPosition: img.position }}
            />
          </motion.div>
          {/* Ink overlay for contrast + subtle brand glow */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/90 via-[#0a0a0a]/60 to-[#0a0a0a]/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/30 to-[#0a0a0a]/40" />
          <motion.div
            className="absolute -bottom-1/3 -left-1/4 h-[80%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(252,93,1,0.32),transparent)] blur-2xl will-change-transform"
            animate={reduce ? undefined : { x: ["0%", "45%", "10%", "0%"], y: ["0%", "-12%", "6%", "0%"] }}
            transition={{ duration: 18, ease: "easeInOut", repeat: Infinity }}
          />
        </div>
        <Grain />

        <div
          className={[
            "relative mx-auto grid w-full max-w-[1440px] items-end gap-10 px-5 sm:px-8 md:px-12 lg:px-[100px]",
            compact ? "pb-12 pt-32 md:pb-16 md:pt-36" : "pb-14 pt-32 md:pb-20 md:pt-40 lg:pb-24",
            aside ? "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]" : "",
          ].join(" ")}
        >
          <div className="min-w-0 max-w-[880px]">
            <motion.p
              {...fadeUp(0.05)}
              className="mb-4 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-white/80 md:mb-5 md:text-[13px]"
            >
              <span className="h-[2px] w-6 rounded-full bg-brand" aria-hidden />
              {hero.eyebrow}
            </motion.p>
            <h1
              id={`${page}-hero-title`}
              className={[
                "text-balance break-words font-[family-name:var(--font-urbanist)] font-bold tracking-[-0.035em]",
                compact
                  ? "text-[clamp(36px,10vw,48px)] leading-[1.04] md:text-[clamp(48px,6vw,72px)]"
                  : "text-[clamp(38px,10.4vw,52px)] leading-[1.03] md:text-[clamp(52px,7vw,76px)] lg:text-[clamp(64px,5.8vw,96px)]",
              ].join(" ")}
            >
              {hero.headline.map((line, i) => (
                <Line
                  key={line}
                  text={line}
                  accent={i === lines - 1 ? hero.accent : undefined}
                  delay={0.12 + i * 0.1}
                  reduce={reduce}
                />
              ))}
            </h1>
            <motion.p
              {...fadeUp(0.3 + lines * 0.06)}
              className="mt-5 max-w-[52ch] text-[16px] font-medium leading-[1.6] text-white/75 md:mt-6 md:text-[18px] lg:text-[20px]"
            >
              {hero.sub}
            </motion.p>

            {hero.primaryCta || hero.secondaryCta ? (
              <motion.div
                {...fadeUp(0.42 + lines * 0.06)}
                className="mt-7 flex flex-wrap items-center gap-3 md:mt-9"
              >
                {hero.primaryCta ? (
                  <Link
                    href={hero.primaryCta.href}
                    className="group inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full bg-[#fc5d01] px-6 text-[15px] font-semibold text-white shadow-[0_12px_30px_rgba(252,93,1,0.35)] transition-[transform,box-shadow,background-color] duration-300 hover:-translate-y-0.5 hover:bg-[#f3efe8] hover:text-ink active:translate-y-0 active:scale-[0.98] md:h-[52px] md:px-7 md:text-[16px]"
                  >
                    {hero.primaryCta.label}
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                ) : null}
                {hero.secondaryCta ? (
                  <Link
                    href={hero.secondaryCta.href}
                    className="inline-flex h-12 items-center whitespace-nowrap rounded-full border border-white/30 bg-white/5 px-6 text-[15px] font-semibold text-white backdrop-blur-sm transition-colors duration-300 hover:border-white hover:bg-white hover:text-ink md:h-[52px] md:px-7 md:text-[16px]"
                  >
                    {hero.secondaryCta.label}
                  </Link>
                ) : null}
              </motion.div>
            ) : null}
            {meta ? (
              <motion.div {...fadeUp(0.5)} className="mt-6 text-[13px] font-medium text-white/55">
                {meta}
              </motion.div>
            ) : null}
          </div>
          {aside ? <div className="hidden min-w-0 lg:block">{aside}</div> : null}
        </div>
      </section>
      {/* Anchor target for "#<page>-content" CTAs */}
      <div id={`${page}-content`} aria-hidden className="h-0 scroll-mt-24" />
    </>
  );
}
