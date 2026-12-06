"use client";

import { useState } from "react";
import { faq } from "@/data/home";
import { Accordion } from "@/components/ui/Accordion";
import { Reveal } from "@/components/ui/Reveal";
import { Tabs } from "@/components/ui/Tabs";

export function Faq() {
  const [tab, setTab] = useState<string>(faq.tabs[0].id);
  const current = faq.tabs.find((item) => item.id === tab) ?? faq.tabs[0];
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-transparent py-12 md:py-28">
      <Reveal>
        <div className="wrap text-center">
          <h2 className="text-[40px] font-bold leading-[1.1] md:text-[64px] md:leading-[70.4px]">
            {faq.title}
          </h2>
          <p className="mx-auto mt-4 max-w-[420px] text-[16px] font-medium leading-6 text-muted">
            {faq.body}
          </p>
        </div>
      </Reveal>
      <div className="wrap mt-8 max-w-[1000px]">
        <Tabs
          tabs={faq.tabs.map((item) => ({ id: item.id, label: item.label }))}
          active={tab}
          onChange={(id) => {
            setTab(id);
            setOpenIndex(0);
          }}
        />
        <div className="mt-8">
          {current.items.length ? (
            <Accordion
              items={current.items}
              openIndex={openIndex}
              onToggle={(index) => setOpenIndex(openIndex === index ? null : index)}
            />
          ) : (
            <p className="rounded-faq bg-white px-6 py-8 text-center font-manrope text-[15px] leading-6 text-muted">
              Questions for {current.label} sit in the Page 3 FAQ states and were not in this export.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
