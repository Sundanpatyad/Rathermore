"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { clients, cta, faq, hero } from "@/data/home";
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
import { useState } from "react";

const STATS = [
  { value: "10+", label: "Years of Experience" },
  { value: "500M+", label: "Impressions Delivered" },
  { value: "220+", label: "Successful Projects" },
];

const CLIENT_LOGOS = Array.from({ length: 8 });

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
    <div className="bg-cream text-ink">
      {/* Cream top — matches marketinglab first fold */}
      <section className="px-4 pb-3 pt-2">
        <div className="flex items-end justify-between">
          <p className="text-[18px] font-semibold tracking-tight">©2026</p>
          <p className="text-[18px] font-semibold uppercase tracking-[0.08em]">Agency</p>
        </div>
        <div className="relative mt-2 h-[72px] w-full">
          <Image
            src="/images/hero/marketing.png"
            alt="Marketing"
            fill
            priority
            className="object-contain object-center"
            sizes="402px"
          />
        </div>
      </section>

      {/*
        Full-bleed image panel with content overlaid (marketinglab mobile).
        Hero copy stays left-aligned so the face/readability stay clean.
      */}
      <section className="relative min-h-[calc(100dvh-180px)] overflow-hidden bg-black text-white">
        <Image
          src={hero.portrait}
          alt=""
          fill
          priority
          className="object-cover object-[34%_32%]"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/25 to-black/72" />

        <div className="relative flex min-h-[calc(100dvh-180px)] flex-col justify-between px-5 pb-8 pt-10 text-left">
          <div className="space-y-4">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-[family-name:var(--font-urbanist)] text-[28px] font-bold leading-none tracking-[-0.02em]">
                  {stat.value}
                </p>
                <p className="mt-1 text-[14px] font-medium text-white/90">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <p className="max-w-[300px] text-[15px] font-medium leading-6 text-white">
              Brand strategy, visual identity, digital campaigns, and media planning — crafted to grow
              your market share
            </p>
            <div className="flex flex-col items-start gap-3">
              <Link
                href="/contact"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-white px-5 text-[15px] font-semibold text-[#FF4C39] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(0,0,0,0.22)] active:scale-[0.98]"
              >
                Start your project
                <span className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight />
                </span>
              </Link>
              <Link
                href="/contact"
                className="group inline-flex h-12 items-center gap-2 rounded-full border border-white/85 bg-transparent px-5 text-[15px] font-semibold text-white transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-white hover:bg-white/15 active:scale-[0.98]"
              >
                Start your project
                <span className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight />
                </span>
              </Link>
            </div>
            <ul className="flex flex-col items-start gap-2 pt-1">
              {["Clarity in positioning", "Performance-Driven Marketing", "Media Planning", "Growth Systems"].map(
                (pill) => (
                  <li key={pill}>
                    <span className="inline-flex h-9 items-center rounded-full border border-white/40 bg-black/25 px-3.5 text-[13px] font-medium backdrop-blur-sm transition-all duration-300 ease-out hover:border-white/75 hover:bg-white/15">
                      {pill}
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>
        </div>
      </section>

      {/* Services marquee */}
      <div className="overflow-hidden border-y border-ink/10 bg-cream py-4">
        <motion.div
          className="flex w-max items-center gap-6 pr-6"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 26, ease: "linear", repeat: Infinity }}
        >
          {marquee.map((item, i) => (
            <span key={`${item}-${i}`} className="flex items-center gap-6">
              <Diamond className="h-3 w-3 text-brand" />
              <span className="text-[14px] font-semibold uppercase tracking-[0.06em]">{item}</span>
            </span>
          ))}
        </motion.div>
      </div>

      {/* Statement — responsive scroll-driven curved open & waist-squeeze showreel video */}
      <StatementExpandMobile />

      {/* Clients */}
      <section className="pb-10 pt-2">
        <div className="px-5 text-center">
          <h2 className="text-[34px] font-bold leading-[1.05] tracking-[-0.02em]">{clients.title}</h2>
          <p className="mx-auto mt-3 max-w-[300px] text-[14px] font-medium leading-5 text-muted">
            {clients.body} / {clients.meta}
          </p>
        </div>
        <div className="mt-6 overflow-hidden">
          <motion.div
            className="flex w-max gap-3 px-5"
            animate={{ x: ["0%", "-50%"] }}
            transition={{ duration: 32, ease: "linear", repeat: Infinity }}
          >
            {[...CLIENT_LOGOS, ...CLIENT_LOGOS].map((_, i) => (
              <div
                key={i}
                className="grid h-[96px] w-[200px] shrink-0 place-items-center rounded-[18px] bg-white px-5 shadow-[0_1px_0_rgba(10,10,10,0.05)]"
              >
                <Image
                  src="/images/clients/blue-boar.png"
                  alt=""
                  width={160}
                  height={40}
                  className="h-9 w-auto object-contain"
                />
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <ProcessHorizontalPin />
      <ProjectsStickyStack />
      <ServicesOfferPin />
      <BrandsShaped />

      {/* FAQ */}
      <section className="bg-cream px-5 py-12">
        <div className="text-center">
          <h2 className="text-[34px] font-bold leading-[1.1] tracking-[-0.02em]">{faq.title}</h2>
          <p className="mx-auto mt-3 max-w-[300px] text-[14px] font-medium leading-5 text-muted">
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
      <section className="bg-cream px-5 pb-14 pt-2 text-center">
        <Image
          src={cta.image}
          alt=""
          width={160}
          height={160}
          className="rm-spin mx-auto h-[140px] w-[140px] object-contain"
        />
        <h2 className="mt-6 text-[32px] font-bold leading-[1.1] tracking-[-0.02em]">{cta.title}</h2>
        <p className="mt-3 text-[15px] font-medium text-muted">{cta.body}</p>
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
