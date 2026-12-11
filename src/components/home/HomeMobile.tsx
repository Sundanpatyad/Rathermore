"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { cta, faq } from "@/data/home";
import { ticker } from "@/data/site";
import { ArrowUpRight, Diamond } from "@/components/ui/Icons";
import { Accordion } from "@/components/ui/Accordion";
import { Tabs } from "@/components/ui/Tabs";
import { Footer } from "@/components/layout/Footer";
import { ProcessHorizontalPin } from "@/components/home/ProcessHorizontalPin";
import { ProjectsStickyStack } from "@/components/home/ProjectsStickyStack";
import { ServicesOfferPin } from "@/components/home/ServicesOfferPin";
import { StatementExpandMobile } from "@/components/home/StatementExpandMobile";
import { BrandsShaped } from "@/components/about/BrandsShaped";
import { HeroEmailLead } from "@/components/home/HeroEmailLead";
import { useRef, useState } from "react";
import { afterSplash, gsap, prefersReducedMotion, useGSAP } from "@/components/heroes/gsap";
import { mountLetters, type Letters } from "@/components/home-studio/marketingLetters";

const STATS = [
  { value: "10+", label: "Years Exp." },
  { value: "500M+", label: "Impressions" },
  { value: "220+", label: "Projects" },
];

/**
 * Phone home — marketinglab.framer.ai style stacked layout.
 * Readable type, full-bleed hero, no scaled Figma micro-artboard.
 */
export function HomeMobile() {
  const [tab, setTab] = useState<string>(faq.tabs[0].id);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const current = faq.tabs.find((item) => item.id === tab) ?? faq.tabs[0];
  const marquee = [...ticker, ...ticker, ...ticker];

  return (
    <div className="bg-transparent text-ink">
      <HomeMobileHero />

      {/* Services marquee */}
      <div className="overflow-hidden border-y border-ink/10 bg-white/80 py-3.5 backdrop-blur-sm">
        <motion.div
          className="flex w-max items-center gap-6 pr-6"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 26, ease: "linear", repeat: Infinity }}
        >
          {marquee.map((item, i) => (
            <span key={`${item}-${i}`} className="flex items-center gap-6">
              <Diamond className="h-3 w-3 text-brand" />
              <span className="whitespace-nowrap text-[14px] font-semibold uppercase tracking-[0.06em] md:text-[16px]">{item}</span>
            </span>
          ))}
        </motion.div>
      </div>

      {/* Statement — responsive scroll-driven curved open & waist-squeeze showreel video */}
      <StatementExpandMobile />

      <ProcessHorizontalPin />
      <ProjectsStickyStack />
      <ServicesOfferPin />
      <BrandsShaped />

      {/* FAQ */}
      <section className="mx-auto w-full max-w-[820px] bg-transparent px-5 py-10 sm:px-6 md:px-8 md:py-16">
        <div className="text-center">
          <h2 className="text-balance text-[34px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[48px]">{faq.title}</h2>
          <p className="mx-auto mt-3 max-w-[300px] text-[14px] font-medium leading-5 text-muted md:max-w-[440px] md:text-[16px] md:leading-6">
            {faq.body}
          </p>
        </div>
        <div className="mt-7">
          <Tabs
            tabs={faq.tabs.map((item) => ({ id: item.id, label: item.label }))}
            active={tab}
            onChange={(id) => {
              setTab(id);
              setOpenIndex(0);
            }}
          />
          <div className="mt-6">
            {current.items.length ? (
              <Accordion
                items={current.items}
                openIndex={openIndex}
                onToggle={(index) => setOpenIndex(openIndex === index ? null : index)}
              />
            ) : (
              <p className="rounded-2xl bg-white px-5 py-6 text-center text-[14px] text-muted">
                More {current.label} questions coming soon.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-transparent px-5 pb-12 pt-2 text-center md:pb-20">
        <Image
          src={cta.image}
          alt=""
          width={160}
          height={160}
          className="rm-spin mx-auto h-[140px] w-[140px] object-contain md:h-[170px] md:w-[170px]"
        />
        <h2 className="mx-auto mt-6 max-w-[620px] text-balance text-[32px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[48px]">{cta.title}</h2>
        <p className="mt-3 text-[15px] font-medium text-muted md:text-[17px]">{cta.body}</p>
        <Link
          href="/contact"
          className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-cta px-6 text-[16px] font-semibold text-white"
        >
          Contact Us
          <ArrowUpRight />
        </Link>
      </section>

      <Footer mobileSubmitLabel="Send" />
    </div>
  );
}

/** Phone hero: MARKETING wordmark + portrait card. Shared by the phone home and the studio home. */
export function HomeMobileHero() {
  const root = useRef<HTMLDivElement>(null);

  // the same life as the desktop hero, on the phone layout: MARKETING wipes in and its gradient
  // churns, the portrait card opens from a slit and settles from a zoom, then the copy rises in
  useGSAP(
    (_ctx, contextSafe) => {
      if (prefersReducedMotion()) return;
      const word = root.current!.querySelector<HTMLElement>(".js-mh-word")!;
      gsap.set(word, { autoAlpha: 0 });
      gsap.set(".js-mh-card", { clipPath: "inset(100% 0% 0% 0% round 24px)" });
      gsap.set(".js-mh-pic", { scale: 1.45, filter: "brightness(0.35)" });
      gsap.set(".js-mh-in", { y: 24, opacity: 0, filter: "blur(10px)" });
      gsap.set(".js-mh-pill", { y: 12, opacity: 0, filter: "blur(8px)" });

      let letters: Letters | null = null;
      let disposed = false;
      const kills: (() => void)[] = [];
      const start = contextSafe!((L: Letters | null) => {
        if (disposed) {
          L?.restore();
          return;
        }
        letters = L;
        const glow = { x: -0.35, y: 0.62 };
        const setGlow = () => L?.setGlow(glow.x, glow.y);
        setGlow();
        if (L) gsap.set(L.paths, { y: 420 });
        else gsap.set(word, { clipPath: "inset(0% 100% 0% 0%)" });
        gsap.set(word, { autoAlpha: 1 });
        const drift = gsap
          .timeline({ paused: true, repeat: -1, yoyo: true, defaults: { ease: "sine.inOut", onUpdate: setGlow } })
          .to(glow, { x: 0.3, y: 0.45, duration: 6 })
          .to(glow, { x: 0.72, y: 0.8, duration: 7 })
          .to(glow, { x: 0.5, y: 0.6, duration: 5 });
        const cancel = afterSplash(() => {
          const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
          if (L) {
            tl.to(L.paths, { y: 0, duration: 1.0, stagger: 0.04 }, 0).to(
              glow,
              { x: 0.532, y: 0.639, duration: 1.5, ease: "power3.inOut", onUpdate: setGlow },
              0,
            );
          } else {
            tl.to(word, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.0, ease: "expo.inOut" }, 0);
          }
          tl.to(".js-mh-card", { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1.0, ease: "expo.inOut" }, 0.15)
            .to(".js-mh-pic", { scale: 1, filter: "brightness(1)", duration: 1.4, ease: "power3.out" }, 0.2)
            .to(".js-mh-in", { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.8, stagger: 0.05, ease: "power3.out" }, 0.6)
            .to(".js-mh-pill", { y: 0, opacity: 1, filter: "blur(0px)", duration: 0.7, stagger: 0.04, ease: "power3.out" }, 0.8)
            .add(() => {
              if (L) L.svg.style.overflow = "visible";
              drift.play();
            });
        });
        kills.push(cancel, () => drift.kill());
        if (L) {
          gsap.to(L.paths, {
            yPercent: (i) => -30 - ((i * 37) % 5) * 10,
            ease: "none",
            scrollTrigger: { trigger: word, start: "top top", end: "bottom+=300 top", scrub: 0.25 },
          });
        }
      });
      mountLetters(word).then(start);

      gsap.to(".js-mh-pic", {
        yPercent: 12,
        ease: "none",
        scrollTrigger: { trigger: ".js-mh-card", start: "top top", end: "bottom top", scrub: true },
      });
      return () => {
        disposed = true;
        kills.forEach((k) => k());
        letters?.restore();
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="bg-transparent text-ink">
      {/* Crisp SVG vector MARKETING headline over white KineticGrid */}
      <section className="mx-auto w-full max-w-[1000px] px-4 pb-3 pt-2 sm:px-6 md:px-8 md:pb-5 md:pt-4">
        <div
          role="img"
          aria-label="MARKETING"
          className="js-mh-word w-full"
          style={{
            aspectRatio: "1680.75 / 368.99",
            backgroundImage:
              "radial-gradient(50.5% 339.1% at 53.2% 63.9%, #000000 0.59%, #0D0301 5.93%, #C70701 21.93%, #FC5B00 36.32%, #FC5B01 63.91%, #650604 90.22%)",
            WebkitMaskImage: "url(/svgs/marketing_6-1554.svg)",
            maskImage: "url(/svgs/marketing_6-1554.svg)",
            WebkitMaskSize: "contain",
            maskSize: "contain",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            maskPosition: "center",
          }}
        />
      </section>

      {/* Editorial rounded HD portrait hero card */}
      <section className="mx-auto w-full max-w-[1000px] px-4 pb-4 sm:px-6 md:px-8 md:pb-8">
        <div className="js-mh-card relative flex min-h-[530px] flex-col justify-between overflow-hidden rounded-[24px] bg-[#9B0B03] px-5 pb-6 pt-5 text-white shadow-[0_22px_50px_rgba(10,10,10,0.20)] sm:min-h-[580px] sm:px-6 sm:pb-7 sm:pt-6 md:min-h-[min(78vh,720px)] md:rounded-[32px] md:px-10 md:pb-10 md:pt-8">
          <Image
            src="/images/fills/4bd53cc5bf59da6e574104b168a4e4e5e7747c9d.webp"
            alt=""
            fill
            priority
            className="js-mh-pic object-cover object-[52%_20%]"
            sizes="(max-width: 1024px) 100vw, 1000px"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/88"
          />

          {/* Compact 3-column metrics strip so center portrait eyes stay uncluttered */}
          <div className="js-mh-in relative z-10 grid grid-cols-3 gap-2 border-b border-white/15 pb-3.5 text-left md:max-w-[560px] md:gap-6 md:pb-5">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-[family-name:var(--font-urbanist)] text-[22px] font-bold leading-none tracking-[-0.02em] sm:text-[26px] md:text-[38px]">
                  {stat.value}
                </p>
                <p className="mt-1 text-[11px] font-medium text-white/75 sm:text-[12px] md:text-[14px]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* Open portrait breathing room */}
          <div aria-hidden className="min-h-[175px] sm:min-h-[210px] md:min-h-[240px]" />

          {/* Bottom value proposition, paired CTAs, and capability pills */}
          <div className="relative z-10 space-y-3.5 text-left md:space-y-5">
            <p className="js-mh-in max-w-[330px] text-[14.5px] font-medium leading-[1.45] text-white/95 sm:max-w-[420px] sm:text-[15.5px] md:max-w-[520px] md:text-[19px]">
              Brand strategy, visual identity, digital campaigns, and media planning — crafted to
              grow your market share.
            </p>
            <HeroEmailLead className="js-mh-in max-w-[420px]" />
            <Link
              href="/about"
              className="js-mh-in group inline-flex h-10 items-center gap-1.5 text-[13px] font-medium text-white/80 transition-colors hover:text-white"
            >
              Or learn about us
              <span className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight />
              </span>
            </Link>
            <ul className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {["Branding & Identity", "Performance Ads", "Web & SEO", "Growth Systems"].map(
                (pill) => (
                  <li key={pill} className="js-mh-pill">
                    <span className="inline-flex h-7 items-center rounded-full border border-white/25 bg-black/25 px-3 text-[11.5px] font-medium text-white/90 backdrop-blur-sm">
                      {pill}
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
