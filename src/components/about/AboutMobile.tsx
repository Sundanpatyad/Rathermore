"use client";

import Image from "next/image";
import Link from "next/link";
import { people, values } from "@/data/about";
import { AboutHeroSection } from "@/components/about/AboutHeroSection";
import { cta, faq } from "@/data/home";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Quote } from "lucide-react";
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

  return (
    <div className="bg-transparent text-ink">
      <AboutHeroSection />

      <section className="mx-auto w-full max-w-[900px] px-5 pb-10 sm:px-6 md:px-8 md:pb-20">
        <h2 className="text-balance text-center text-[30px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[48px]">
          Made to Make a Difference
        </h2>
        <p className="mx-auto mt-3 max-w-[280px] text-center text-[14px] font-medium leading-5 text-muted md:max-w-[420px] md:text-[16px] md:leading-6">
          Strategy, craft, and performance — built to move brands forward.
        </p>

        <div className="mt-6 overflow-hidden rounded-[22px] bg-brand p-5 text-center text-white md:mt-10 md:p-8">
          <Quote aria-hidden className="mx-auto mb-3 h-7 w-7 fill-white/25 text-white/80" strokeWidth={1.5} />
          <p className="mx-auto max-w-[560px] text-balance text-[15px] font-medium leading-6 md:text-[19px] md:leading-8">
            We help ambitious brands find a sharper position, clearer voice, and growth systems that
            compound.
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 md:mt-4 md:grid-cols-4 md:gap-4">
          {STAT_TILES.map((tile) => (
            <article
              key={tile.label}
              className="flex flex-col items-center justify-center rounded-[20px] bg-[#EAE0CF] px-3 py-5 text-center md:py-7"
            >
              <p className="text-[28px] font-bold leading-none tracking-[-0.03em] md:text-[34px]">{tile.label}</p>
              <p className="mt-2 text-[13px] font-medium leading-4 text-ash">{tile.sub}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[900px] px-5 pb-12 text-center sm:px-6 md:px-8 md:pb-20">
        <h2 className="text-[34px] font-bold leading-[1.05] md:text-[48px]">{values.title}</h2>
        <p className="mx-auto mt-3 max-w-[280px] text-[14px] font-medium leading-5 text-muted md:max-w-[420px] md:text-[16px] md:leading-6">
          {values.body}
        </p>
        <div className="relative mt-6 h-[240px] overflow-hidden rounded-[20px] sm:h-[300px] md:mt-10 md:h-[380px] md:rounded-[28px]">
          <Image src={values.photo} alt="" fill className="object-cover" sizes="(max-width: 767px) 100vw, 900px" />
        </div>
        <div className="mt-8 space-y-8 md:mt-12 md:grid md:grid-cols-3 md:gap-8 md:space-y-0">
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

      <section className="mx-auto w-full max-w-[900px] px-5 pb-12 sm:px-6 md:px-8 md:pb-20">
        <h2 className="text-balance text-center text-[30px] font-bold leading-[1.1] md:text-[48px]">{people.title}</h2>
        <p className="mx-auto mt-3 max-w-[300px] text-center text-[14px] font-medium leading-5 text-muted md:max-w-[440px] md:text-[16px] md:leading-6">
          {people.body}
        </p>
        <div className="mx-auto mt-8 grid max-w-[420px] gap-6 sm:max-w-none sm:grid-cols-3 sm:gap-x-4 md:mt-10 md:gap-x-6 md:gap-y-8">
          {people.members.map((member) => (
            <article key={member.name}>
              <div className="relative h-[320px] overflow-hidden rounded-[20px] sm:h-auto sm:aspect-[3/4]">
                <Image
                  src={member.image}
                  alt=""
                  fill
                  className="object-cover object-top"
                  sizes="(max-width: 639px) 100vw, 30vw"
                />
              </div>
              <h3 className="mt-3 text-center text-[18px] font-semibold capitalize">{member.name}</h3>
              <p className="text-center text-[14px] font-medium text-muted">{member.role}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-[820px] px-5 pb-12 sm:px-6 md:px-8 md:pb-20">
        <div className="text-center">
          <h2 className="text-balance text-[34px] font-bold leading-[1.1] md:text-[48px]">{faq.title}</h2>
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

      <section className="px-5 pb-14 text-center md:pb-20">
        <Image
          src={cta.image}
          alt=""
          width={160}
          height={160}
          className="rm-spin mx-auto h-[140px] w-[140px] object-contain md:h-[170px] md:w-[170px]"
        />
        <h2 className="mx-auto mt-6 max-w-[620px] text-balance text-[32px] font-bold leading-[1.1] md:text-[48px]">{cta.title}</h2>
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
