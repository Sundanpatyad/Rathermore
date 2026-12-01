"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { clients, cta, faq, hero, process, projects } from "@/data/home";
import { ticker } from "@/data/site";
import { ArrowUpRight, Diamond } from "@/components/ui/Icons";
import { Accordion } from "@/components/ui/Accordion";
import { Tabs } from "@/components/ui/Tabs";
import { Footer } from "@/components/layout/Footer";
import { useState } from "react";

const STATS = [
  { value: "10+", label: "Years of Experience" },
  { value: "500M+", label: "Impressions Delivered" },
  { value: "220+", label: "Successful Projects" },
];

const CLIENT_LOGOS = Array.from({ length: 8 });

const PROJECT_IMAGES = [
  "/images/projects/terrace.jpg",
  "/images/projects/emus-portrait.jpg",
  "/images/projects/depth-of-light.jpg",
  "/images/projects/whispering-forest.png",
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
    <div className="bg-cream text-ink">
      {/* Cream top — matches marketinglab first fold */}
      <section className="px-4 pt-2">
        <div className="flex items-end justify-between">
          <p className="text-[18px] font-semibold tracking-tight">©2026</p>
          <p className="text-[18px] font-semibold uppercase tracking-[0.08em]">Agency</p>
        </div>
        <div className="relative mt-1 h-[78px] w-full">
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
        Portrait is landscape — zoom into the face with object-position.
      */}
      <section className="relative mt-1 min-h-[calc(100dvh-168px)] overflow-hidden bg-black text-white">
        <Image
          src={hero.portrait}
          alt=""
          fill
          priority
          className="object-cover object-[72%_38%]"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-black/70" />

        <div className="relative flex min-h-[calc(100dvh-168px)] flex-col justify-between px-5 pb-8 pt-10">
          <div className="space-y-5">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="font-[family-name:var(--font-urbanist)] text-[28px] font-bold leading-none tracking-[-0.02em]">
                  {stat.value}
                </p>
                <p className="mt-1 text-[15px] font-medium text-white/90">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="space-y-5">
            <p className="max-w-[300px] text-[15px] font-medium leading-6 text-white">
              Brand strategy, visual identity, digital campaigns, and media planning — crafted to grow
              your market share
            </p>
            <div className="flex flex-col gap-3">
              <Link
                href="/contact"
                className="inline-flex h-12 w-fit items-center gap-2 rounded-full bg-white px-5 text-[15px] font-semibold text-[#FF4C39]"
              >
                Start your project
                <ArrowUpRight />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-12 w-fit items-center gap-2 rounded-full border border-white/85 bg-transparent px-5 text-[15px] font-semibold text-white"
              >
                Start your project
                <ArrowUpRight />
              </Link>
            </div>
            <ul className="flex flex-wrap gap-2 pt-1">
              {["Clarity in positioning", "Performance-Driven Marketing", "Media Planning", "Growth Systems"].map(
                (pill) => (
                  <li key={pill}>
                    <span className="inline-flex h-9 items-center rounded-full border border-white/40 bg-black/20 px-3.5 text-[13px] font-medium backdrop-blur-sm">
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

      {/* Statement */}
      <section className="px-5 py-12 text-center">
        <p className="mx-auto max-w-[340px] text-[26px] font-bold leading-[1.2] tracking-[-0.02em]">
          We don&apos;t do generic. Every brand we touch gets a strategy built from scratch, obsessed
          with data, and executed with precision,{" "}
          <span className="text-muted">until the numbers actually move.</span>
        </p>
      </section>

      {/* Clients */}
      <section className="pb-10 pt-2">
        <div className="px-5">
          <h2 className="text-[34px] font-bold leading-[1.05] tracking-[-0.02em]">{clients.title}</h2>
          <p className="mt-3 max-w-[300px] text-[14px] font-medium leading-5 text-muted">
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

      {/* Process — horizontal snap carousel (marketinglab mobile) */}
      <section className="bg-black py-12 text-white">
        <div className="px-5">
          <h2 className="text-[34px] font-bold leading-[1.05] tracking-[-0.02em]">{process.title}</h2>
          <p className="mt-3 max-w-[320px] text-[14px] font-medium leading-5 text-white/70">
            {process.body}
          </p>
        </div>
        <div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {process.steps.map((step) => (
            <article
              key={step.n}
              className="relative h-[420px] w-[78vw] max-w-[300px] shrink-0 snap-center overflow-hidden rounded-[24px] border border-white/15"
            >
              <Image src={step.image} alt="" fill className="object-cover" sizes="300px" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />
              <div className="absolute inset-0 flex flex-col justify-between p-5">
                <p className="self-end font-[family-name:var(--font-urbanist)] text-[64px] font-bold leading-none tracking-[-0.04em]">
                  {step.n}
                </p>
                <div>
                  <h3 className="text-[22px] font-semibold leading-7">{step.title}</h3>
                  <p className="mt-2 max-w-[240px] text-[14px] font-medium leading-5 text-white/90">
                    {step.text}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Projects */}
      <section className="bg-black px-5 pb-12 pt-4 text-white">
        <p className="text-[13px] font-medium tracking-wide text-white/60">{projects.eyebrow}</p>
        <h2 className="mt-2 text-[40px] font-bold leading-[1.05] tracking-[-0.03em]">
          {projects.title}
        </h2>
        <div className="mt-8 space-y-6">
          {projects.items.map((project, i) => (
            <article key={project.title} className="overflow-hidden rounded-[20px]">
              <div className="relative h-[220px]">
                <Image
                  src={PROJECT_IMAGES[i] ?? PROJECT_IMAGES[0]}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="400px"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <h3 className="text-[24px] font-semibold">{project.title}</h3>
                  <p className="mt-1 text-[13px] text-white/75">
                    {project.year} · {project.services.join(" · ")}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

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
          className="mx-auto h-[140px] w-[140px] object-contain"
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
