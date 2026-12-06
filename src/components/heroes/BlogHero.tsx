"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { blogArticles } from "@/data/pages";
import { blogHero } from "@/data/heroes";
import { heroImages } from "@/data/heroImages";
import {
  afterSplash,
  gsap,
  hasFinePointer,
  prefersReducedMotion,
  useGSAP,
} from "@/components/heroes/gsap";
import { Grain, HERO_OFFSET, HERO_WRAP, HeroEyebrow, MagneticLink } from "@/components/heroes/HeroKit";

const FAN = [
  { r: -7, x: -8, y: 18 },
  { r: 1, x: 0, y: 0 },
  { r: 8, x: 8, y: 22 },
];

function IssueDate() {
  const [label, setLabel] = useState("");
  useEffect(() => {
    setLabel(new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" }).format(new Date()));
  }, []);
  return <>{label || "\u00a0"}</>;
}

/**
 * Blog — "Masthead": a cream editorial front page. Rules draw in, the headline decodes with a
 * scramble, and the latest articles cascade in as a fanned stack you can hover through.
 */
export function BlogHero() {
  const root = useRef<HTMLElement>(null);
  const img = heroImages.blog;
  const posts = blogArticles.slice(0, 3);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;
      const lines = gsap.utils.toArray<HTMLElement>("[data-scramble]", el);
      const cards = gsap.utils.toArray<HTMLElement>("[data-post]", el);

      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      tl.from("[data-rule]", { scaleX: 0, transformOrigin: "left center", duration: 1.2, stagger: 0.1, ease: "expo.inOut" })
        .from("[data-mast] > *", { autoAlpha: 0, y: 12, duration: 0.7, stagger: 0.06 }, "<0.3")
        .from("[data-hero-eyebrow]", { autoAlpha: 0, y: 12, duration: 0.7 }, "<0.1");
      lines.forEach((line, i) => {
        const text = line.dataset.text ?? line.textContent ?? "";
        tl.fromTo(
          line,
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            duration: 1.1,
            ease: "none",
            scrambleText: { text, chars: "upperAndLowerCase", revealDelay: 0.25, speed: 0.6 },
          },
          i === 0 ? "<0.1" : "<0.22",
        );
      });
      tl.from("[data-sub]", { autoAlpha: 0, y: 18, duration: 0.9 }, "<0.4")
        .from("[data-cta] > *", { autoAlpha: 0, y: 22, duration: 0.9, stagger: 0.08 }, "<0.1")
        .from("[data-arch]", { clipPath: "inset(100% 0% 0% 0% round 999px 999px 24px 24px)", duration: 1.5, ease: "expo.inOut" }, 0.3)
        .from(cards, {
          y: 160,
          rotation: (i) => (i - 1) * 24,
          autoAlpha: 0,
          duration: 1.3,
          stagger: 0.12,
          ease: "back.out(1.2)",
        }, "<0.5");

      // Slow drift on the arch photo
      gsap.to("[data-arch-img]", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 },
      });

      const cleanups: Array<() => void> = [];
      if (hasFinePointer()) {
        cards.forEach((card, i) => {
          const enter = () => {
            gsap.to(card, { y: -FAN[i].y - i * 6 - 30, rotation: 0, scale: 1.04, zIndex: 10, duration: 0.5, ease: "power3.out", overwrite: "auto" });
            cards.forEach((o, j) => {
              if (j !== i) gsap.to(o, { x: FAN[j].x + (j - i) * 28, autoAlpha: 0.75, duration: 0.5, overwrite: "auto" });
            });
          };
          const leave = () => {
            cards.forEach((o, j) =>
              gsap.to(o, { x: FAN[j].x, y: -FAN[j].y - j * 6, rotation: FAN[j].r, scale: 1, autoAlpha: 1, zIndex: j === 1 ? 3 : 2, duration: 0.6, ease: "power3.out", overwrite: "auto" }),
            );
          };
          card.addEventListener("pointerenter", enter);
          card.addEventListener("pointerleave", leave);
          cleanups.push(() => {
            card.removeEventListener("pointerenter", enter);
            card.removeEventListener("pointerleave", leave);
          });
        });
      }

      const cancel = afterSplash(() => tl.play());
      return () => {
        cancel();
        cleanups.forEach((f) => f());
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-page-hero="blog"
      aria-labelledby="blog-hero-title"
      className={`relative isolate w-full overflow-hidden bg-[#f3efe8] text-ink ${HERO_OFFSET}`}
    >
      <Grain opacity={0.14} className="mix-blend-multiply" />
      <div className={`${HERO_WRAP} z-[5] pb-14 pt-28 md:pb-20 md:pt-32`}>
        {/* Masthead */}
        <div data-rule className="h-[3px] w-full bg-ink" />
        <div data-mast className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3 text-[11px] font-bold uppercase tracking-[0.22em] md:text-[12px]">
          <span>{blogHero.masthead}</span>
          <span className="hidden sm:inline">{blogHero.topics}</span>
          <span className="tabular-nums">
            <IssueDate />
          </span>
        </div>
        <div data-rule className="h-px w-full bg-ink/40" />

        <div className="mt-10 grid items-center gap-12 md:mt-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,0.6fr)] lg:gap-12">
          <div className="min-w-0">
            <HeroEyebrow index="06" tone="dark">
              {blogHero.eyebrow}
            </HeroEyebrow>
            <h1
              id="blog-hero-title"
              aria-label={blogHero.headline.join(" ")}
              className="mt-6 font-[family-name:var(--font-urbanist)] text-[clamp(42px,10.5vw,124px)] lg:text-[clamp(64px,6.2vw,104px)] font-bold leading-[0.95] tracking-[-0.045em]"
            >
              {blogHero.headline.map((line, i) => (
                <span
                  key={line}
                  aria-hidden
                  data-scramble
                  data-text={line}
                  className={`block pb-[0.04em] ${i === blogHero.headline.length - 1 ? "font-serif italic font-medium tracking-[-0.03em] text-brand" : ""}`}
                >
                  {line}
                </span>
              ))}
            </h1>
            <p data-sub className="mt-6 max-w-[46ch] text-[16px] font-medium leading-[1.6] text-ink/70 md:text-[18px]">
              {blogHero.sub}
            </p>
            <div data-cta className="mt-8 flex flex-wrap items-center gap-3">
              <MagneticLink href={blogHero.primaryCta.href}>{blogHero.primaryCta.label}</MagneticLink>
              <MagneticLink href={blogHero.secondaryCta.href} variant="ghost" tone="dark">
                {blogHero.secondaryCta.label}
              </MagneticLink>
            </div>
          </div>

          {/* Arch photo + fanned article stack */}
          <div className="relative mx-auto w-full max-w-[460px] lg:max-w-none">
            <div
              data-arch
              data-header-ignore
              className="relative ml-auto aspect-[4/5] w-[78%] overflow-hidden rounded-t-[999px] rounded-b-[24px] bg-ink"
              style={{ clipPath: "inset(0% 0% 0% 0% round 999px 999px 24px 24px)" }}
            >
              <div data-arch-img className="absolute inset-x-0 -top-[12%] h-[124%] will-change-transform">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 30vw, 70vw"
                  placeholder="blur"
                  blurDataURL={img.blurDataURL}
                  className="object-cover"
                  style={{ objectPosition: "55% 60%" }}
                />
              </div>
            </div>
            <div className="absolute -bottom-6 left-0 w-[66%] sm:w-[58%] lg:-left-10 lg:w-[86%]">
              <div className="relative h-[200px] md:h-[230px]">
                {posts.map((post, i) => (
                  <Link
                    key={post.slug}
                    href={`/blog/${post.slug}`}
                    data-post
                    className="absolute inset-x-0 bottom-0 block rounded-[18px] bg-white p-4 shadow-[0_24px_50px_rgba(10,10,10,0.18)] ring-1 ring-ink/5 will-change-transform md:p-5"
                    style={{
                      transform: `translate(${FAN[i].x}px, ${-FAN[i].y - i * 6}px) rotate(${FAN[i].r}deg)`,
                      zIndex: i === 1 ? 3 : 2,
                    }}
                  >
                    <span className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-brand md:text-[11px]">
                      {post.category}
                      <ArrowUpRight className="h-4 w-4 text-ink" />
                    </span>
                    <span className="mt-2 line-clamp-2 block text-[15px] font-bold leading-snug tracking-[-0.01em] text-ink md:text-[17px]">
                      {post.title}
                    </span>
                    <span className="mt-2 block text-[11px] font-semibold text-ink/50 md:text-[12px]">
                      {post.date} · {post.readTime}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="h-px w-full bg-ink/15" />
    </section>
  );
}
