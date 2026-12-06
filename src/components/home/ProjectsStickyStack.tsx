"use client";

import { useEffect, useRef } from "react";
import { projects, stackProjects } from "@/data/home";
import { ProjectVideo } from "@/components/shared/ProjectVideo";

const HEADER = 64;

/**
 * Framer-style projects: full-screen panels stack on top of each other while scrolling.
 * JS-fixed pin (not CSS sticky) for overflow-x / Lenis compatibility.
 */
export function ProjectsStickyStack() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    let raf = 0;
    let running = true;

    const sync = () => {
      const section = sectionRef.current;
      if (!section) return;

      const headerEl = document.querySelector("header");
      const headerH = headerEl ? Math.round(headerEl.getBoundingClientRect().height) : HEADER;
      const viewH = Math.max(window.innerHeight - headerH, 420);
      const cards = cardRefs.current.filter(Boolean) as HTMLElement[];
      if (!cards.length) return;

      // Title block height (first child)
      const titleBlock = section.firstElementChild as HTMLElement | null;
      const titleH = titleBlock?.offsetHeight || 0;
      const totalH = titleH + cards.length * viewH;
      if (section.style.height !== `${totalH}px`) {
        section.style.height = `${totalH}px`;
      }

      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      const scrollY = window.scrollY;

      cards.forEach((card, i) => {
        const slotTop = titleH + i * viewH;
        const slotBottom = titleH + (i + 1) * viewH;

        // Absolute slot inside section for document flow feel
        const pinStart = sectionTop + slotTop - headerH;
        const pinEnd = sectionTop + slotBottom - headerH;

        if (scrollY < pinStart) {
          card.style.position = "absolute";
          card.style.top = `${slotTop}px`;
          card.style.height = `${viewH}px`;
        } else if (scrollY >= pinEnd) {
          card.style.position = "absolute";
          card.style.top = `${slotBottom - viewH}px`;
          card.style.height = `${viewH}px`;
        } else {
          card.style.position = "fixed";
          card.style.top = `${headerH}px`;
          card.style.height = `${viewH}px`;
        }

        card.style.left = "0";
        card.style.right = "0";
        card.style.zIndex = String(i + 1);
      });
    };

    const loop = () => {
      if (!running) return;
      sync();
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);

    return () => {
      running = false;
      window.cancelAnimationFrame(raf);
    };
  }, []);

  const viewSlots = stackProjects.length;

  return (
    <section
      ref={sectionRef}
      className="relative z-[1] bg-black text-white"
      style={{
        // title + one full viewport per project (refined dynamically to exact titleH in sync)
        height: `calc(${viewSlots} * (100dvh - ${HEADER}px) + 140px)`,
      }}
    >
      <div className="relative z-0 px-5 pb-6 pt-10 text-center md:pb-10 md:pt-16">
        <p className="text-[13px] font-medium tracking-wide text-white/60">{projects.eyebrow}</p>
        <h2 className="mt-2 text-[40px] font-bold leading-[1.05] tracking-[-0.03em] md:text-[56px]">
          {projects.title}
        </h2>
      </div>

      {stackProjects.map((project, i) => (
        <article
          key={project.title}
          ref={(el) => {
            cardRefs.current[i] = el;
          }}
          className="overflow-hidden bg-black"
          style={{ position: "absolute", top: 140 + i * 700, left: 0, right: 0, height: 700 }}
        >
          {/* Showcase video in a rounded frame, centred in the space above the caption */}
          <div className="absolute inset-x-0 top-0 bottom-[210px] flex items-center justify-center px-4 sm:px-8 md:bottom-[250px] md:px-12">
            <div className="relative aspect-video w-full max-w-[920px] overflow-hidden rounded-[20px] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.7)] ring-1 ring-white/10 md:rounded-[28px]">
              <ProjectVideo slug={project.slug} label={`${project.title} website showcase`} />
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[720px] p-6 pb-10 text-center md:pb-16">
            <h3 className="text-balance text-[32px] font-semibold leading-tight tracking-[-0.02em] min-[400px]:text-[36px] md:text-[52px]">
              {project.title}
            </h3>
            <p className="mt-2 text-balance text-[15px] font-medium text-white/80 md:text-[17px]">
              {project.year} · {project.services.join(" · ")}
            </p>
            <a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-11 items-center rounded-full border border-white/70 px-5 text-[13px] font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-white hover:text-black"
            >
              View project
            </a>
          </div>
        </article>
      ))}
    </section>
  );
}
