"use client";

import { motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { Split } from "@/components/ui/Reveal";
import { careers } from "@/data/careers";

/**
 * Career hero — exact from rathermore-v3 `/careers` CareersHero.
 */
export function CareerHero() {
  const reduce = useReducedMotion();
  const [role, setRole] = useState(careers.roles[0]);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-80, 80], [7, -7]);
  const rotateY = useTransform(x, [-80, 80], [-8, 8]);

  return (
    <>
      <section className="relative -mt-16 min-h-[100svh] bg-ink pt-28 pb-16 text-cream sm:-mt-[68px] md:-mt-[72px] lg:-mt-[74px]">
        <Image
          src={careers.image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/35" />
        <div className="wrap relative grid items-end gap-12 lg:min-h-[calc(100svh-8rem)] lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[12px] tracking-[0.18em] text-muted-2 uppercase">{careers.eyebrow}</p>
            <h1 className="display mt-5 text-[clamp(2.7rem,5.2vw,4.8rem)] text-balance text-cream">
              <Split text={careers.headline} />
            </h1>
            <p className="mt-6 max-w-md text-[16px] leading-relaxed text-muted-2 md:text-[17px]">
              {careers.sub}
            </p>
            <p className="mt-8 text-[12px] tracking-[0.16em] text-muted-2 uppercase">Pick a team</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {careers.roles.map((item) => {
                const on = item.id === role.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setRole(item)}
                    className={`h-10 rounded-full px-4 text-sm transition ${
                      on ? "bg-cream text-ink" : "text-cream ring-1 ring-white/20 hover:bg-white/10"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="lg:col-span-5">
            <motion.div
              className="ml-auto w-full max-w-sm rounded-[28px] border border-white/15 bg-ink/70 p-6 shadow-2xl backdrop-blur-md"
              style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 800 }}
              onMouseMove={(event) => {
                if (reduce) return;
                const bounds = event.currentTarget.getBoundingClientRect();
                x.set(event.clientX - bounds.left - bounds.width / 2);
                y.set(event.clientY - bounds.top - bounds.height / 2);
              }}
              onMouseLeave={() => {
                x.set(0);
                y.set(0);
              }}
            >
              <p className="font-[family-name:var(--font-urbanist)] text-sm tracking-[-0.04em] text-cream">
                rathe<span className="text-brand">rm</span>ore
              </p>
              <p className="mt-10 text-sm text-muted-2">Your name</p>
              <p className="display text-[2.4rem] text-cream">here</p>
              <p className="mt-6 inline-flex rounded-full bg-brand px-3 py-1 text-sm text-white">
                {role.label}
              </p>
              <p className="mt-8 text-sm leading-relaxed text-muted-2">{role.text}</p>
              <p className="mt-6 text-[12px] tracking-[0.14em] text-muted-2 uppercase">
                Studio · Open application
              </p>
            </motion.div>
          </div>
        </div>
      </section>
      <div id="career-content" aria-hidden className="h-0 scroll-mt-24" />
      <div id="open-roles" aria-hidden className="h-0 scroll-mt-24" />
    </>
  );
}
