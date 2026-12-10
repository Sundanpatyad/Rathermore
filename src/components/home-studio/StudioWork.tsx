"use client";

import Link from "next/link";
import { useRef } from "react";
import Image from "next/image";
import { projectMedia, stackProjects } from "@/data/home";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/heroes/gsap";

/**
 * Selected work as a stacked deck: the stage pins for one viewport per project, each new card
 * slides up over the one before it, and the cards underneath shrink back and step upward so their
 * top edges stay visible like a stack. Fully scrubbed, so scrolling back up un-stacks them.
 * (GSAP pin, not CSS sticky: body's overflow-x makes sticky unreliable on this site.)
 */

type Project = (typeof stackProjects)[number];

const STEP_Y = 22; // px each buried card steps up
const STEP_SCALE = 0.05; // how much each buried card shrinks

function StackCard({ project, index, total }: { project: Project; index: number; total: number }) {
  const external = project.href.startsWith("http");
  const host = external ? new URL(project.href).host.replace(/^www\./, "") : "rathermore.co.uk";
  return (
    <Link
      href={project.href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="js-stack-card group absolute inset-0 flex flex-col-reverse gap-3 overflow-hidden rounded-[20px] bg-[#F4EFE8] p-3 text-[#141414] [[data-theme=dark]_&]:bg-[#131313] [[data-theme=dark]_&]:text-[#F3EFE8] shadow-[0_-20px_60px_-30px_rgba(0,0,0,0.45)] ring-1 ring-black/[0.06] [[data-theme=dark]_&]:ring-white/10 will-change-transform motion-reduce:relative motion-reduce:inset-auto motion-reduce:mb-6 motion-reduce:h-[88svh] md:flex-row md:gap-4 md:rounded-[28px] md:p-4"
      style={{ zIndex: index + 1 }}
    >
      {/* a wash of the project's colour behind the text */}
      <div
        className="pointer-events-none absolute -bottom-1/3 -left-1/4 aspect-square w-[70%] rounded-full opacity-70 blur-3xl [[data-theme=dark]_&]:opacity-20"
        style={{ background: `radial-gradient(circle, ${project.accent}, transparent 65%)` }}
        aria-hidden
      />

      {/* the card's text */}
      <div className="relative flex min-h-0 flex-1 flex-col justify-between gap-5 px-2 pb-2 md:w-[38%] md:flex-none md:px-5 md:py-5">
        <div className="hidden items-center justify-between font-inter text-[11px] font-medium uppercase tracking-[0.16em] text-[color-mix(in_srgb,currentColor_55%,transparent)] md:flex md:text-[12px]">
          <span>
            <span className="text-current">{String(index + 1).padStart(2, "0")}</span> / {String(total).padStart(2, "0")}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,currentColor_14%,transparent)] bg-[color-mix(in_srgb,currentColor_5%,transparent)] px-3 py-1.5">
            <span className="size-[7px] rounded-full" style={{ background: project.accent }} />
            {project.sector}
          </span>
        </div>

        <div>
          <p className="font-inter text-[11px] font-medium uppercase tracking-[0.16em] text-[color-mix(in_srgb,currentColor_50%,transparent)] md:text-[12px]">
            {project.year} · {project.services[0]}
          </p>
          <h3 className="mt-2 font-sans text-[clamp(34px,4.4vw,84px)] font-medium leading-[0.92] tracking-[-0.05em]">
            {project.title}
            <span className="text-[var(--brand)]">.</span>
          </h3>
          <p className="mt-3 max-w-[34ch] font-inter text-[15px] leading-[1.55] text-[color-mix(in_srgb,currentColor_65%,transparent)] md:text-[16px]">{project.summary}</p>
          <ul className="mt-4 hidden flex-wrap gap-2 md:flex">
            {project.services.map((sv) => (
              <li
                key={sv}
                className="rounded-full border border-[color-mix(in_srgb,currentColor_14%,transparent)] bg-[color-mix(in_srgb,currentColor_5%,transparent)] px-3 py-1.5 font-inter text-[11px] font-medium uppercase tracking-[0.1em] text-[color-mix(in_srgb,currentColor_70%,transparent)]"
              >
                {sv}
              </li>
            ))}
          </ul>
        </div>

        <span className="inline-flex w-max items-center gap-3 rounded-full bg-[#141414] py-1.5 pl-5 pr-1.5 font-inter text-[12px] font-semibold uppercase tracking-[0.1em] text-[#FFFFFF] [[data-theme=dark]_&]:bg-[#F3EFE8] [[data-theme=dark]_&]:text-[#141414] transition-colors duration-300 group-hover:bg-[var(--brand)] [[data-theme=dark]_&]:group-hover:bg-[var(--brand)] [[data-theme=dark]_&]:group-hover:text-[#FFFFFF]">
          View project
          <span className="grid size-8 place-items-center rounded-full bg-[#FFFFFF] text-[#141414] [[data-theme=dark]_&]:bg-[#141414] [[data-theme=dark]_&]:text-[#FFFFFF] transition-transform duration-500 group-hover:rotate-45">↗</span>
        </span>
      </div>

      {/* the project itself */}
      <div className="relative aspect-[4/3] w-full flex-none overflow-hidden rounded-[14px] bg-[#0A0A0A] md:aspect-auto md:min-h-0 md:w-auto md:flex-1 md:rounded-[20px]">
        {/* the same picture, blurred, fills the panel around the whole one */}
        <Image
          src={projectMedia[project.slug].poster}
          alt=""
          aria-hidden
          fill
          sizes="30vw"
          loading="eager"
          className="scale-125 object-cover opacity-80 blur-3xl brightness-75"
        />
        <Image
          src={projectMedia[project.slug].poster}
          alt={`${project.title} website on laptop and phone`}
          width={1920}
          height={1080}
          sizes="(min-width: 768px) 62vw, 100vw"
          loading="eager"
          className="absolute left-0 top-1/2 h-auto w-full -translate-y-1/2 [mask-image:linear-gradient(to_bottom,transparent,#000_14%,#000_86%,transparent)] transition-transform duration-[1400ms] ease-[cubic-bezier(0.2,0.7,0.1,1)] group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,transparent_55%,rgba(0,0,0,0.35))]" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 font-inter text-[11px] font-medium tracking-[0.04em] text-white/90 backdrop-blur-md md:left-5 md:top-5">
          <span className="size-[6px] rounded-full bg-[#3BD671]" />
          {host}
        </span>
        <span className="absolute right-3 top-3 font-inter text-[11px] font-medium uppercase tracking-[0.16em] text-white/70 md:hidden">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>

      <div className="js-stack-dim pointer-events-none absolute inset-0 z-10 bg-black opacity-0" />
    </Link>
  );
}

export function StudioWork() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || prefersReducedMotion()) return;
      const cards = gsap.utils.toArray<HTMLElement>(".js-stack-card", root);
      const dims = cards.map((c) => c.querySelector<HTMLElement>(".js-stack-dim"));
      if (cards.length < 2) return;

      gsap.set(cards, { transformOrigin: "50% 0%" });
      gsap.set(cards.slice(1), { yPercent: 115 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.querySelector(".js-stack-stage"),
          start: "top top",
          end: () => `+=${window.innerHeight * (cards.length - 1) * 0.95}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      for (let i = 1; i < cards.length; i++) {
        const at = i - 1;
        tl.to(cards[i], { yPercent: 0, duration: 1, ease: "power2.inOut" }, at);
        // Everything already on the deck steps back one place.
        for (let j = 0; j < i; j++) {
          const depth = i - j;
          tl.to(cards[j], { scale: 1 - STEP_SCALE * depth, y: -STEP_Y * depth, duration: 1, ease: "power2.inOut" }, at);
          if (dims[j]) tl.to(dims[j], { opacity: Math.min(0.55, 0.25 * depth), duration: 1 }, at);
        }
      }
      tl.to({}, { duration: 0.35 }); // short hold on the last card before the section moves on

      // Heading reveal.
      gsap.from(root.querySelectorAll(".js-work-head > *"), {
        y: 60,
        opacity: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: root, start: "top 80%" },
      });
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className="relative pt-24 md:pt-36">
      <div className="js-work-head mb-10 flex flex-col gap-5 px-4 md:mb-14 md:flex-row md:items-end md:justify-between md:px-6">
        <h2 className="font-sans text-[clamp(48px,7vw,128px)] font-medium leading-[0.95] tracking-[-0.045em] text-[var(--rm-text)]">
          Selected Work
        </h2>
        <p className="max-w-[40ch] font-inter text-[12px] uppercase leading-[1.6] tracking-[0.1em] text-[var(--rm-text-soft)]">
          Live websites and brands we have designed, built and grown for ambitious teams.
        </p>
      </div>

      {/* Pinned stage: cards are stacked in it, the last one on top */}
      <div className="js-stack-stage relative h-[100svh] px-4 pb-4 pt-[88px] motion-reduce:h-auto md:px-6 md:pb-6 md:pt-[104px]">
        <div className="relative h-full">
          {stackProjects.map((p, i) => (
            <StackCard key={p.slug} project={p} index={i} total={stackProjects.length} />
          ))}
        </div>
      </div>

      <div className="flex justify-center py-16 md:py-24">
        <Link
          href="/work"
          className="group inline-flex items-center gap-3 rounded-full border border-[var(--rm-line)] py-2 pl-6 pr-2 font-inter text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--rm-text)] transition-colors hover:bg-[var(--rm-text)] hover:text-[var(--rm-page)]"
        >
          See all work
          <span className="grid size-9 place-items-center rounded-full bg-[var(--brand)] text-white transition-transform duration-500 group-hover:rotate-45">
            ↗
          </span>
        </Link>
      </div>
    </section>
  );
}
