"use client";

import Link from "next/link";
import { useRef } from "react";
import { workCaseStudies } from "@/data/pages";
import { gsap, hasFinePointer, prefersReducedMotion, useGSAP } from "@/components/heroes/gsap";

/**
 * Every project as one line of a big index. The lines draw in as you reach them; on a mouse, a
 * preview of the project floats after the cursor and flips to whichever line you are over, while
 * that line's name slides aside for an arrow.
 */
export function WkIndex() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const el = root.current!;
      gsap.utils.toArray<HTMLElement>(".js-wi-row", el).forEach((row) => {
        gsap
          .timeline({ scrollTrigger: { trigger: row, start: "top 88%" } })
          .from(row.querySelector(".js-wi-rule"), { scaleX: 0, duration: 1.4, ease: "expo.inOut" })
          .from(row.querySelectorAll(".js-wi-in"), { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.06 }, 0.25);
      });

      if (!hasFinePointer()) return;
      const list = el.querySelector<HTMLElement>(".js-wi-list")!;
      const prev = el.querySelector<HTMLElement>(".js-wi-prev")!;
      const pics = gsap.utils.toArray<HTMLElement>(".js-wi-pic", prev);
      const x = gsap.quickTo(prev, "x", { duration: 0.7, ease: "power3.out" });
      const y = gsap.quickTo(prev, "y", { duration: 0.7, ease: "power3.out" });
      const rot = gsap.quickTo(prev, "rotate", { duration: 0.9, ease: "power3.out" });
      let lastX = 0;
      gsap.set(prev, { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 });
      pics.forEach((p, k) => gsap.set(p, { yPercent: k ? 100 : 0 }));

      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        x(e.clientX - r.left);
        y(e.clientY - r.top);
        rot(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6));
        lastX = e.clientX;
      };
      const enter = () => gsap.to(prev, { scale: 1, opacity: 1, duration: 0.6, ease: "expo.out" });
      const leave = () => gsap.to(prev, { scale: 0, opacity: 0, duration: 0.5, ease: "expo.out" });
      const show = (i: number) =>
        pics.forEach((p, k) => gsap.to(p, { yPercent: k === i ? 0 : k < i ? -100 : 100, duration: 0.7, ease: "expo.inOut" }));
      const rows = gsap.utils.toArray<HTMLElement>(".js-wi-row", el);
      const handlers = rows.map((row, i) => {
        const h = () => show(i);
        row.addEventListener("pointerenter", h);
        return h;
      });
      list.addEventListener("pointermove", move);
      list.addEventListener("pointerenter", enter);
      list.addEventListener("pointerleave", leave);
      return () => {
        list.removeEventListener("pointermove", move);
        list.removeEventListener("pointerenter", enter);
        list.removeEventListener("pointerleave", leave);
        rows.forEach((row, i) => row.removeEventListener("pointerenter", handlers[i]));
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative px-5 py-24 text-[var(--rm-text)] sm:px-6 md:px-10 md:py-36 lg:px-[100px]">
      <div className="mb-10 flex items-end justify-between md:mb-16">
        <p className="font-inter text-[11px] uppercase tracking-[0.2em] text-[var(--rm-text-soft)] md:text-[12px]">(02) Index</p>
        <p className="font-inter text-[11px] uppercase tracking-[0.2em] text-[var(--rm-text-soft)] md:text-[12px]">Project / Type / Year</p>
      </div>

      <ul className="js-wi-list relative">
        {workCaseStudies.map((p, i) => (
          <li key={p.slug} className="js-wi-row relative">
            <span className="js-wi-rule absolute inset-x-0 top-0 h-px origin-left bg-[var(--rm-line)]" />
            <Link href={`/work/${p.slug}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-6 md:grid-cols-[80px_1fr_1fr_80px] md:gap-8 md:py-9">
              <span className="overflow-hidden">
                <span className="js-wi-in block font-mono text-[12px] text-[var(--rm-text-soft)] md:text-[13px]">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </span>
              <span className="overflow-hidden pb-[0.12em]">
                {/* the scroll reveal moves this span; the hover slide moves the one inside it */}
                <span className="js-wi-in block font-sans text-[clamp(30px,4.4vw,80px)] font-normal leading-[1.05] tracking-[-0.03em]">
                  <span className="flex items-center gap-[0.3em] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:group-hover:translate-x-[0.5em]">
                    <span className="hidden text-[var(--brand)] opacity-0 transition-opacity duration-500 md:-ml-[0.6em] md:inline md:group-hover:opacity-100">
                      →
                    </span>
                    <span className="transition-colors duration-500 md:group-hover:text-[var(--brand)]">{p.title}</span>
                  </span>
                </span>
              </span>
              <span className="hidden overflow-hidden md:block">
                <span className="js-wi-in block font-inter text-[14px] text-[var(--rm-text-soft)]">{p.category}</span>
              </span>
              <span className="overflow-hidden text-right">
                <span className="js-wi-in block font-mono text-[12px] text-[var(--rm-text-soft)] md:text-[13px]">{p.year}</span>
              </span>
            </Link>
          </li>
        ))}
        <li className="relative h-px bg-[var(--rm-line)]" aria-hidden />
      </ul>

      {/* the floating preview that follows the cursor over the list */}
      <div
        className="js-wi-prev pointer-events-none absolute left-0 top-0 z-20 hidden aspect-[16/10] w-[26vw] max-w-[420px] overflow-hidden rounded-[18px] opacity-0 shadow-[0_40px_80px_rgba(0,0,0,.3)] md:block"
        aria-hidden
      >
        {workCaseStudies.map((p) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={p.slug}
            src={p.image}
            alt=""
            className="js-wi-pic absolute inset-0 size-full object-cover"
          />
        ))}
      </div>
    </section>
  );
}
