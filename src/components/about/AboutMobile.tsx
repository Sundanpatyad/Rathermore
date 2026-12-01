"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { aboutHero, people, values } from "@/data/about";
import { clients, cta, faq } from "@/data/home";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Accordion } from "@/components/ui/Accordion";
import { Tabs } from "@/components/ui/Tabs";
import { Footer } from "@/components/layout/Footer";
import { BrandsShaped } from "@/components/about/BrandsShaped";
import { useState } from "react";

const STAT_TILES = [
  { label: "UK", sub: "Based. Globally Minded", tone: "cream" as const },
  { label: "5+", sub: "Core Creative Services", tone: "cream" as const },
  { label: "360°", sub: "Integrated Marketing Approach", tone: "cream" as const },
  { label: "100%", sub: "Commitment to Creativity", tone: "cream" as const },
];

/**
 * Phone about — stacked readable sections (same quality bar as marketinglab mobile).
 */
export function AboutMobile() {
  const [tab, setTab] = useState<string>(faq.tabs[0].id);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const current = faq.tabs.find((item) => item.id === tab) ?? faq.tabs[0];
  const logos = Array.from({ length: 8 });

  return (
    <div className="bg-cream text-ink">
      <section className="px-5 pb-8 pt-6 text-center">
        <p className="text-[14px] font-medium text-muted">{aboutHero.label}</p>
        <h1 className="mx-auto mt-4 max-w-[340px] text-[24px] font-semibold leading-[1.35] tracking-[-0.01em]">
          {aboutHero.body}
        </h1>
      </section>

      <section className="px-5 pb-10">
        <h2 className="text-center text-[30px] font-bold leading-[1.1] tracking-[-0.02em]">
          Made to Make a Difference
        </h2>
        <p className="mx-auto mt-3 max-w-[280px] text-center text-[14px] font-medium leading-5 text-muted">
          Strategy, craft, and performance — built to move brands forward.
        </p>

        <div className="mt-6 overflow-hidden rounded-[22px] bg-brand p-5 text-center text-white">
          <div className="mx-auto mb-3 h-8 w-8 rounded-md bg-white/20" />
          <p className="text-[15px] font-medium leading-6">
            We help ambitious brands find a sharper position, clearer voice, and growth systems that
            compound.
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          {STAT_TILES.map((tile) => (
            <article
              key={tile.label}
              className="rounded-[20px] bg-[#EAE0CF] px-4 py-5 text-center"
            >
              <p className="text-[28px] font-bold leading-none tracking-[-0.03em]">{tile.label}</p>
              <p className="mt-2 text-[13px] font-medium leading-4 text-ash">{tile.sub}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="pb-10">
        <div className="px-5 text-center">
          <h2 className="text-[34px] font-bold leading-[1.05]">{clients.title}</h2>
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
            {[...logos, ...logos].map((_, i) => (
              <div
                key={i}
                className="grid h-[96px] w-[200px] shrink-0 place-items-center rounded-[18px] bg-white px-5"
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

      <section className="px-5 pb-12 text-center">
        <h2 className="text-[34px] font-bold leading-[1.05]">{values.title}</h2>
        <p className="mx-auto mt-3 max-w-[280px] text-[14px] font-medium leading-5 text-muted">
          {values.body}
        </p>
        <div className="relative mt-6 h-[240px] overflow-hidden rounded-[20px]">
          <Image src={values.photo} alt="" fill className="object-cover" sizes="400px" />
        </div>
        <div className="mt-8 space-y-8">
          {values.items.map((item) => (
            <article key={item.id}>
              <h3 className="text-[20px] font-semibold leading-7">{item.title}</h3>
              <p className="mx-auto mt-2 max-w-[320px] text-[14px] font-medium leading-6 text-ash">
                {item.text}
              </p>
            </article>
          ))}
        </div>
      </section>

      <BrandsShaped />

      <section className="px-5 pb-12">
        <h2 className="text-center text-[30px] font-bold leading-[1.1]">{people.title}</h2>
        <p className="mx-auto mt-3 max-w-[300px] text-center text-[14px] font-medium leading-5 text-muted">
          {people.body}
        </p>
        <div className="mt-8 space-y-5">
          {people.members.map((member) => (
            <article key={member.name}>
              <div className="relative h-[320px] overflow-hidden rounded-[20px]">
                <Image
                  src={member.image}
                  alt=""
                  fill
                  className="object-cover object-top"
                  sizes="400px"
                />
              </div>
              <h3 className="mt-3 text-center text-[18px] font-semibold capitalize">{member.name}</h3>
              <p className="text-center text-[14px] font-medium text-muted">{member.role}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="px-5 pb-12">
        <div className="text-center">
          <h2 className="text-[34px] font-bold leading-[1.1]">{faq.title}</h2>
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

      <section className="px-5 pb-14 text-center">
        <Image
          src={cta.image}
          alt=""
          width={160}
          height={160}
          className="rm-spin mx-auto h-[140px] w-[140px] object-contain"
        />
        <h2 className="mt-6 text-[32px] font-bold leading-[1.1]">{cta.title}</h2>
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
