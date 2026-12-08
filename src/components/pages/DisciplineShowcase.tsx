"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { serviceDetails, type ServiceDetail } from "@/data/pages";
import { services } from "@/data/home";
import { MagneticTiltCard } from "@/components/shared/KineticAnimations";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/components/heroes/gsap";

const EASE = [0.22, 1, 0.36, 1] as const;
const TITLE = "Five Disciplines. One Pod.";

/**
 * Lusion-style discipline grid:
 * headline masks up, each card clip-reveals with a settling image,
 * the photo parallaxes while the card is on screen, and the card
 * recedes as it leaves — hover keeps the magnetic tilt + image zoom.
 */
export function DisciplineShowcase() {
  const [expandedId, setExpandedId] = useState<string | null>(serviceDetails[0].id);
  const section = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = section.current;
      if (!root || prefersReducedMotion()) return;

      const words = gsap.utils.toArray<HTMLElement>("[data-title-word]", root);
      const eye = root.querySelector("[data-eye]");
      const aside = root.querySelector("[data-aside]");

      gsap.set(words, { yPercent: 120 });
      gsap.set([eye, aside], { autoAlpha: 0, y: 18 });

      // Scrubbed so a fast flick still drives the headline — it can't skip a 1px trigger.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: root,
            start: "top 92%",
            end: "top 48%",
            scrub: 0.35,
          },
        })
        .fromTo(eye, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "none" }, 0)
        .fromTo(words, { yPercent: 120 }, { yPercent: 0, stagger: 0.05, duration: 0.45, ease: "none" }, 0.08)
        .fromTo(aside, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "none" }, 0.2);

      const cards = gsap.utils.toArray<HTMLElement>("[data-velocity]", root);
      const quickY = cards.map((card) => gsap.quickTo(card, "y", { duration: 0.55, ease: "power3.out" }));
      const quickRot = cards.map((card) =>
        gsap.quickTo(card, "rotateX", { duration: 0.55, ease: "power3.out" }),
      );
      ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const kick = gsap.utils.clamp(-48, 48, self.getVelocity() / 70);
          const tilt = gsap.utils.clamp(-7, 7, self.getVelocity() / 450);
          cards.forEach((_, i) => {
            const side = i % 2 === 0 ? 1 : -0.65;
            quickY[i](kick * side);
            quickRot[i](tilt);
          });
        },
        onLeave: () => cards.forEach((_, i) => {
          quickY[i](0);
          quickRot[i](0);
        }),
        onLeaveBack: () => cards.forEach((_, i) => {
          quickY[i](0);
          quickRot[i](0);
        }),
      });
    },
    { scope: section },
  );

  return (
    <section
      ref={section}
      className="relative bg-black py-16 text-white md:py-24"
      style={{
        backgroundImage: `url(${services.dots})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="wrap">
        <div className="mb-10 flex flex-col justify-between gap-4 md:mb-14 md:flex-row md:items-end">
          <div>
            <p
              data-eye
              className="text-[13px] font-semibold uppercase tracking-[0.12em] text-brand"
            >
              What We Offer
            </p>
            <h2 className="mt-2 max-w-[14ch] text-[36px] font-bold leading-[1.06] tracking-[-0.02em] md:text-[56px]">
              {TITLE.split(" ").map((word) => (
                <span key={word} className="inline-block overflow-hidden align-bottom px-[0.14em] pt-[0.1em] pb-[0.16em] -mx-[0.14em]">
                  <span data-title-word className="inline-block will-change-transform">
                    {word}&nbsp;
                  </span>
                </span>
              ))}
            </h2>
          </div>
          <p data-aside className="max-w-[380px] text-[15px] font-medium leading-6 text-white/65">
            Hover to inspect depth or expand any discipline for full deliverables and timelines.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2" style={{ perspective: 1200 }}>
          {serviceDetails.map((item, index) => (
            <DisciplineCard
              key={item.id}
              item={item}
              index={index}
              open={expandedId === item.id}
              onToggle={() => setExpandedId((id) => (id === item.id ? null : item.id))}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function DisciplineCard({
  item,
  index,
  open,
  onToggle,
}: {
  item: ServiceDetail;
  index: number;
  open: boolean;
  onToggle: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || prefersReducedMotion()) return;

      const enter = el.querySelector("[data-enter]");
      const zoom = el.querySelector("[data-zoom]");
      const parallax = el.querySelector("[data-parallax]");
      const rises = el.querySelectorAll("[data-rise]");
      const sheen = el.querySelector("[data-sheen]");
      const col = index % 2;

      // Reveal is tied to scroll distance, not a timer. A fast flick still
      // runs the clip, image settle, and text rise instead of jumping the line.
      gsap
        .timeline({
          scrollTrigger: {
            trigger: el,
            start: col === 0 ? "top 100%" : "top 92%",
            end: col === 0 ? "top 46%" : "top 36%",
            scrub: 0.25,
          },
        })
        .fromTo(
          enter,
          { y: 96, autoAlpha: 0, clipPath: "inset(18% 8% 32% 8% round 32px)" },
          { y: 0, autoAlpha: 1, clipPath: "inset(0% 0% 0% 0% round 24px)", ease: "none", duration: 1 },
          0,
        )
        .fromTo(zoom, { scale: 1.38 }, { scale: 1, ease: "none", duration: 1 }, 0)
        .fromTo(sheen, { xPercent: -140 }, { xPercent: 140, ease: "none", duration: 0.45 }, 0.4)
        .fromTo(
          rises,
          { y: 26, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, ease: "none", duration: 0.45, stagger: 0.06 },
          0.4,
        );

      gsap.fromTo(
        parallax,
        { yPercent: -7 },
        {
          yPercent: 7,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );

      gsap.to(el, {
        scale: 0.955,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 10%",
          end: "bottom top",
          scrub: 0.8,
        },
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="h-full will-change-transform" style={{ transformStyle: "preserve-3d" }}>
      <div data-velocity className="h-full" style={{ transformStyle: "preserve-3d" }}>
      <div data-enter className="h-full">
        <MagneticTiltCard
          maxTilt={7}
          glowColor="rgba(252, 93, 2, 0.22)"
          className="h-full rounded-[24px] border border-white/15 bg-[#0A0A0A]/95 p-6 md:p-7"
        >
          <div className="relative z-10 flex h-full flex-col justify-between gap-5">
            <div>
              <div className="relative h-[200px] w-full overflow-hidden rounded-[16px] border border-white/10">
                <div data-parallax className="absolute inset-[-10%] will-change-transform">
                  <div data-zoom className="relative h-full w-full origin-center">
                    <div className="relative h-full w-full origin-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.08]">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 560px"
                    />
                    </div>
                  </div>
                </div>
                <div
                  data-sheen
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                <span className="absolute left-4 top-4 rounded-pill bg-black/70 px-3 py-1 text-[12px] font-semibold tracking-wider text-white backdrop-blur-md">
                  {item.number} · {item.category}
                </span>
              </div>

              <div data-rise className="mt-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-[13px] font-medium italic text-white/55">{item.eyebrow}</p>
                  <h3 className="mt-1 text-[26px] font-bold leading-8 tracking-[-0.02em]">{item.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={onToggle}
                  aria-expanded={open}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20 bg-white/5 text-white transition-[background-color,border-color,transform] duration-300 hover:scale-110 hover:border-brand hover:bg-brand"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? "rotate-180" : ""}`}
                  />
                </button>
              </div>

              <p data-rise className="mt-2 text-[15px] font-semibold text-brand">
                {item.tagline}
              </p>
              <p data-rise className="mt-2 text-[15px] font-medium leading-6 text-white/80">
                {item.body}
              </p>
            </div>

            <AnimatePresence initial={false}>
              {open ? (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="overflow-hidden border-t border-white/10 pt-4"
                >
                  <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-white/50">
                    Core Deliverables
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {item.deliverables.map((del, i) => (
                      <motion.li
                        key={del}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: 0.05 + i * 0.05, ease: EASE }}
                        className="flex items-center gap-2.5 text-[14px] text-white/90"
                      >
                        <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/20 text-brand">
                          <Check className="h-3 w-3" strokeWidth={2.5} />
                        </span>
                        {del}
                      </motion.li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/[0.04] px-4 py-3 text-[13px]">
                    <span className="text-white/65">Timeline: {item.timeline}</span>
                    <span className="font-semibold text-brand">{item.outcome}</span>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            <ul data-rise className="flex flex-wrap gap-2 pt-1">
              {item.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-pill border border-white/25 px-3.5 py-1.5 text-[12px] font-medium text-white/85 transition-[background-color,border-color,color] duration-300 hover:border-brand hover:bg-brand hover:text-white"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        </MagneticTiltCard>
      </div>
      </div>
    </div>
  );
}
