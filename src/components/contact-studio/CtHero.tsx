"use client";

import { useEffect, useRef, useState } from "react";
import { footer } from "@/data/site";
import { afterSplash, gsap, prefersReducedMotion, splitMasked, useGSAP } from "@/components/heroes/gsap";

/** Studio clock in London, ticking once a minute. */
function useLondonTime() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

/**
 * Contact hero: "Let's start a (conversation)" rising out of masks, the direct lines underneath,
 * and a status bar with the studio clock and reply time.
 */
export function CtHero() {
  const root = useRef<HTMLElement>(null);
  const time = useLondonTime();

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const split = splitMasked(".js-ch-line", { type: "chars", mask: "chars" });
      gsap.set(split.chars, { yPercent: 115 });
      gsap.set(".js-ch-fade", { opacity: 0, y: 18 });
      gsap.set(".js-ch-rule", { scaleX: 0 });

      const cancel = afterSplash(() => {
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .to(split.chars, { yPercent: 0, duration: 1.2, stagger: 0.022 }, 0.05)
          .to(".js-ch-rule", { scaleX: 1, duration: 1.2, ease: "expo.inOut" }, 0.5)
          .to(".js-ch-fade", { opacity: 1, y: 0, duration: 0.9, stagger: 0.06 }, 0.6);
      });

      gsap.to(".js-ch-copy", {
        yPercent: -12,
        opacity: 0.2,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });

      return () => {
        cancel();
        split.revert();
      };
    },
    { scope: root },
  );

  const { email, phone } = footer.contact;

  return (
    <section ref={root} className="relative overflow-hidden px-5 pb-14 pt-16 sm:px-6 md:px-10 md:pb-20 md:pt-24 lg:px-[100px]">
      <div className="js-ch-copy">
        <p className="js-ch-fade font-inter text-[11px] uppercase tracking-[0.2em] text-[var(--rm-text-soft)] md:text-[12px]">
          Contact
        </p>
        <h1 className="mt-6 font-sans text-[clamp(46px,9.4vw,168px)] font-normal leading-[0.98] tracking-[-0.035em]">
          <span className="js-ch-line block">Let’s start a</span>
          <span className="flex flex-wrap items-baseline">
            <span className="js-ch-line inline-block px-[0.04em] italic text-[var(--brand)]">conversation</span>
          </span>
        </h1>

        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-[1fr_auto] md:items-end">
          <p className="js-ch-fade max-w-[520px] text-[16px] leading-[1.55] text-[var(--rm-text-soft)] md:text-[18px]">
            Whether it’s a new brand, a website that should be selling harder, or growth that has
            stalled — tell us where you are. A strategist, not a salesperson, will reply.
          </p>
          <div className="js-ch-fade flex flex-col gap-2 md:items-end md:text-right">
            <a
              href={`mailto:${email}`}
              className="group inline-flex items-center gap-3 font-sans text-[clamp(22px,2.4vw,36px)] tracking-[-0.02em]"
            >
              <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 group-hover:bg-[length:100%_1px]">
                {email}
              </span>
              <span aria-hidden className="text-[var(--brand)] transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1">
                ↗
              </span>
            </a>
            <a href={`tel:${phone.replace(/\s/g, "")}`} className="font-inter text-[15px] text-[var(--rm-text-soft)] transition-colors hover:text-[var(--rm-text)]">
              {phone}
            </a>
          </div>
        </div>

        <div className="js-ch-rule mt-12 h-px origin-left bg-[var(--rm-line)] md:mt-16" />
        <div className="js-ch-fade mt-5 flex flex-wrap items-center gap-x-8 gap-y-3 font-inter text-[11px] uppercase tracking-[0.18em] text-[var(--rm-text-soft)] md:text-[12px]">
          <span className="flex items-center gap-2">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-[var(--brand)] opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-[var(--brand)]" />
            </span>
            Taking on new projects
          </span>
          <span>London · {time ?? "--:--"}</span>
          <span>Replies within 24 hours</span>
          <span className="md:ml-auto">Mon – Fri · 9am – 5pm</span>
        </div>
      </div>
    </section>
  );
}
