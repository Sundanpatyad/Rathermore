"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/components/heroes/gsap";

/**
 * Full-screen "trusted by" block between the reel and the projects: an eyebrow, a centred
 * three-line heading and a sector line, over a 3-column logo grid divided by hairlines (inner
 * lines only, with + marks at the crossings). Logos sit in grey and come to full ink on hover,
 * where the cell also names the project's sector.
 * The reveal is driven by the scroll as the section comes in: the heading types on letter by letter,
 * the hairlines draw from the centre and the cells rise in one after another. The section then pins
 * full-screen for a short hold. Scrolling back reverses it.
 *
 * Logos: only The Blue Boar Inn has a real logo file in the repo; the others are set as
 * typographic wordmarks. To use a real file, give the entry a `src` (put it in /public/images/clients).
 */

type Logo = { name: string; sector: string; src?: string; mark?: ReactNode };

const LOGOS: Logo[] = [
  { name: "The Blue Boar Inn", sector: "Hospitality", src: "/images/clients/blue-boar.png" },
  {
    name: "Innzo",
    sector: "Product design",
    mark: <span className="font-sans text-[30px] font-bold lowercase tracking-[-0.05em] md:text-[2.3vw]">innzo</span>,
  },
  {
    name: "Cake Art Studio",
    sector: "Bakery · Ordering",
    mark: (
      <span
        className="text-[21px] italic tracking-[-0.01em] md:text-[1.6vw]"
        style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
      >
        Cake Art Studio
      </span>
    ),
  },
  {
    name: "Awakening Classes",
    sector: "EdTech",
    mark: (
      <span className="text-center font-inter text-[11px] font-semibold uppercase leading-[1.4] tracking-[0.16em] md:text-[0.95vw] md:tracking-[0.22em]">
        Awakening Classes
      </span>
    ),
  },
  {
    name: "Function Flow",
    sector: "SaaS product",
    mark: (
      <span className="font-inter text-[21px] font-medium tracking-[-0.03em] md:text-[1.6vw]">
        function<span className="text-[var(--brand)]">/</span>flow
      </span>
    ),
  },
];

/** Heading lines; `*text*` is set in the brand colour. */
const HEADING = ["Trusted by *50+*", "brands across", "every industry."];
const SECTORS = ["Brand", "Ecommerce", "Hospitality", "EdTech", "Local business"];

const HAIRLINE = "bg-[color-mix(in_srgb,var(--rm-text)_14%,transparent)]";

export function StudioLogos() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const hidden = gsap.utils.toArray<HTMLElement>(".js-lg-hide", root);
      const reveal = () => hidden.forEach((el) => (el.style.visibility = "visible"));
      if (prefersReducedMotion()) return reveal();

      // Start state, before the section comes into view.
      const chars = gsap.utils.toArray<HTMLElement>(".js-lg-char", root);
      const cells = gsap.utils.toArray<HTMLElement>(".js-lg-cell", root);
      const lines = gsap.utils.toArray<HTMLElement>(".js-lg-line", root);
      const marks = gsap.utils.toArray<HTMLElement>(".js-lg-mark", root);
      const fades = gsap.utils.toArray<HTMLElement>(".js-lg-fade", root);
      gsap.set(chars, { yPercent: 110, opacity: 0 });
      gsap.set(cells, { y: 40, opacity: 0 });
      gsap.set(lines, { scaleX: 0, scaleY: 0 });
      gsap.set(marks, { scale: 0, rotate: -90 });
      gsap.set(fades, { y: 14, opacity: 0 });
      reveal();

      const screen = hidden[0];
      const vh = (n: number) => () => `+=${window.innerHeight * n}`;

      // Heading types on letter by letter while the section rises into view, so the screen it opens
      // under the reel is never empty.
      const step = 0.028;
      const head = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: screen, start: "top 92%", end: vh(0.72), scrub: 0.5, invalidateOnRefresh: true },
      });
      head.to(fades[0] ?? {}, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" }, 0); // eyebrow
      chars.forEach((c, i) => head.to(c, { yPercent: 0, opacity: 1, duration: 0.6, ease: "expo.out" }, 0.05 + i * step));
      head.to(fades.slice(1), { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.08 }, chars.length * step - 0.2);

      // As the lower half comes in: hairlines draw from the centre, the + marks spin in, the logos
      // rise cell by cell. This finishes just after the section pins.
      const grid = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: screen, start: "top 45%", end: vh(0.65), scrub: 0.5, invalidateOnRefresh: true },
      });
      grid.to(lines, { scaleX: 1, scaleY: 1, duration: 1.1, ease: "power3.inOut", stagger: 0.05 }, 0);
      grid.to(cells, { y: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.08 }, 0.2);
      grid.to(marks, { scale: 1, rotate: 0, duration: 0.7, ease: "back.out(2)", stagger: 0.06 }, 0.6);

      // Hold the finished screen briefly before it scrolls on.
      ScrollTrigger.create({ trigger: screen, start: "top top", end: vh(0.6), pin: true, invalidateOnRefresh: true });
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className="relative" aria-label="Brands we've worked with">
      <div
        style={{ visibility: "hidden" }}
        className="js-lg-hide flex h-[100svh] flex-col items-center justify-center overflow-hidden px-[5vw] pb-[7vh] pt-[max(13vh,112px)]"
      >
        {/* Eyebrow */}
        <p className="js-lg-fade mb-[3.2vh] inline-flex items-center gap-2.5 rounded-full border border-[color-mix(in_srgb,var(--rm-text)_12%,transparent)] px-4 py-1.5 font-inter text-[11px] font-medium uppercase tracking-[0.18em] text-[color-mix(in_srgb,var(--rm-text)_62%,transparent)] md:text-[12px]">
          <span className="size-[6px] rounded-full bg-[var(--brand)]" />
          Our clients
        </p>

        <h2
          aria-label={HEADING.join(" ").replace(/\*/g, "")}
          className="text-center font-sans text-[max(13vw,48px)] font-normal leading-[1.02] tracking-[-0.045em] text-[var(--rm-text)] md:text-[min(7.2vw,13svh)]"
        >
          {HEADING.map((line, li) => (
            <span key={li} className="-mb-[0.1em] block overflow-hidden pb-[0.1em]" aria-hidden>
              {line.split(/(\*[^*]+\*)/).map((part, pi) => {
                const accent = part.startsWith("*");
                const text = accent ? part.slice(1, -1) : part;
                return Array.from(text).map((ch, ci) => (
                  <span
                    key={`${pi}-${ci}`}
                    className={`js-lg-char inline-block whitespace-pre will-change-transform ${accent ? "text-[var(--brand)]" : ""}`}
                  >
                    {ch}
                  </span>
                ));
              })}
            </span>
          ))}
        </h2>

        {/* Sector line */}
        <p className="js-lg-fade mt-[3vh] flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-inter text-[13px] text-[color-mix(in_srgb,var(--rm-text)_55%,transparent)] md:text-[15px]">
          {SECTORS.map((s, i) => (
            <span key={s} className="inline-flex items-center gap-3">
              {i > 0 ? <span className="size-[3px] rounded-full bg-current opacity-60" /> : null}
              {s}
            </span>
          ))}
        </p>

        <LogoGrid />
      </div>
    </section>
  );
}

/** 3 columns × 2 rows (2 × 3 on phones), inner hairlines only — a # without its outer frame. */
function LogoGrid() {
  return (
    <div className="relative mt-[7vh] grid w-full max-w-[1100px] grid-cols-2 md:w-[72vw] md:max-w-none md:grid-cols-3">
      {/* Desktop hairlines + crossing marks */}
      <span className={`js-lg-line pointer-events-none absolute inset-x-0 top-1/2 h-px max-md:hidden ${HAIRLINE}`} />
      <span className={`js-lg-line pointer-events-none absolute inset-y-0 left-1/3 w-px max-md:hidden ${HAIRLINE}`} />
      <span className={`js-lg-line pointer-events-none absolute inset-y-0 left-2/3 w-px max-md:hidden ${HAIRLINE}`} />
      <CrossMark className="left-1/3 top-1/2 max-md:hidden" />
      <CrossMark className="left-2/3 top-1/2 max-md:hidden" />
      {/* Phone hairlines */}
      <span className={`js-lg-line pointer-events-none absolute inset-x-0 top-1/3 h-px md:hidden ${HAIRLINE}`} />
      <span className={`js-lg-line pointer-events-none absolute inset-x-0 top-2/3 h-px md:hidden ${HAIRLINE}`} />
      <span className={`js-lg-line pointer-events-none absolute inset-y-0 left-1/2 w-px md:hidden ${HAIRLINE}`} />

      {LOGOS.map((logo) => (
        <div
          key={logo.name}
          className="js-lg-cell group relative grid h-[108px] place-items-center px-4 md:h-[max(8.6vw,118px)]"
          title={logo.name}
        >
          <span className="text-[color-mix(in_srgb,var(--rm-text)_52%,transparent)] transition-[color,transform] duration-500 ease-out group-hover:-translate-y-[6px] group-hover:text-[var(--rm-text)]">
            {logo.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logo.src}
                alt={logo.name}
                className="h-[20px] w-auto opacity-60 grayscale transition-[filter,opacity] duration-500 group-hover:opacity-100 group-hover:grayscale-0 md:h-[1.8vw]"
              />
            ) : (
              <span className="whitespace-nowrap leading-none" aria-label={logo.name}>
                {logo.mark}
              </span>
            )}
          </span>
          {/* Sector, revealed on hover */}
          <span className="pointer-events-none absolute bottom-[14%] font-inter text-[10px] font-medium uppercase tracking-[0.16em] text-[color-mix(in_srgb,var(--rm-text)_50%,transparent)] opacity-0 transition-[opacity,transform] duration-500 ease-out translate-y-1 group-hover:translate-y-0 group-hover:opacity-100 md:text-[11px]">
            {logo.sector}
          </span>
        </div>
      ))}

      <Link
        href="/contact"
        className="js-lg-cell group relative grid h-[108px] place-items-center md:h-[max(8.6vw,118px)]"
      >
        <span className="inline-flex items-center gap-2.5 font-inter text-[12px] font-medium uppercase tracking-[0.16em] text-[color-mix(in_srgb,var(--rm-text)_55%,transparent)] transition-colors duration-300 group-hover:text-[var(--brand)] md:text-[13px]">
          Your brand next
          <span className="grid size-7 place-items-center rounded-full border border-current transition-transform duration-500 group-hover:translate-x-1 group-hover:-rotate-45">
            <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </span>
        </span>
      </Link>
    </div>
  );
}

function CrossMark({ className }: { className: string }) {
  return (
    <span className={`js-lg-mark pointer-events-none absolute z-[1] -ml-[7px] -mt-[7px] block size-[14px] ${className}`} aria-hidden>
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-[var(--rm-text)]" />
      <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-[var(--rm-text)]" />
    </span>
  );
}
