"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/heroes/gsap";

const FILM = "/videos/about/about-film.mp4";

/**
 * The showreel, played by the scroll. It waits as a small card tipped back in 3D between the words
 * "Watch us" and "(move)". The section pins; the card stands up and grows to fill the screen while
 * the film starts, then every further bit of scroll plays the film forward (and back, scrolling
 * up) until its last frame — only then does the page move on to the next section.
 * The file is encoded with a keyframe every 4 frames so seeking keeps up with the scroll.
 */
export function AboutFilm() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const video = root.current!.querySelector<HTMLVideoElement>(".js-af-video")!;
      const bar = root.current!.querySelector<HTMLElement>(".js-af-bar");
      const clock = root.current!.querySelector<HTMLElement>(".js-af-time");

      if (prefersReducedMotion()) {
        video.controls = true;
        return;
      }

      // Seek without piling up requests: while one seek is running, only remember the latest target.
      let target = 0;
      let pending = false;
      const seek = () => {
        if (!video.duration) return;
        const t = Math.min(target, video.duration - 0.04);
        if (video.seeking) {
          pending = true;
          return;
        }
        if (Math.abs(video.currentTime - t) > 0.005) video.currentTime = t;
      };
      const onSeeked = () => {
        if (pending) {
          pending = false;
          seek();
        }
      };
      video.addEventListener("seeked", onSeeked);
      video.addEventListener("loadedmetadata", seek);
      // iOS only paints seeks once the video has been "played" by the page
      video.play().then(() => video.pause()).catch(() => {});

      const fmt = (s: number) => `00:${String(Math.floor(s + 0.05)).padStart(2, "0")}`;
      const film = { t: 0 };
      const show = () => {
        target = film.t;
        seek();
        const d = video.duration || 18;
        if (bar) bar.style.transform = `scaleX(${Math.min(1, film.t / d)})`;
        if (clock) clock.textContent = `${fmt(film.t)} / ${fmt(d)}`;
      };

      const mm = gsap.matchMedia();
      mm.add({ desk: "(min-width: 768px)", phone: "(max-width: 767px)" }, (ctx) => {
        const desk = ctx.conditions?.desk;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            // ~1 screen to stand the card up, then ~5.5 screens to play the 18s film
            end: desk ? "+=650%" : "+=560%",
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });
        tl.fromTo(
          ".js-af-frame",
          { scale: desk ? 0.36 : 0.62, rotateX: 32, rotateZ: -5, yPercent: 8, borderRadius: desk ? 48 : 28 },
          { scale: 1, rotateX: 0, rotateZ: 0, yPercent: 0, borderRadius: desk ? 0 : 18, duration: 1, ease: "power2.inOut" },
          0,
        )
          // desktop: the film grows over the words, so they're pushed out; phone: the 16:9 film stays a
          // band across the middle, so the words stay above and below it and only settle in a little
          .fromTo(".js-af-left", { xPercent: 0, y: 0 }, desk ? { xPercent: -120, opacity: 0.2, duration: 0.8, ease: "power2.in" } : { y: "4vh", duration: 1 }, 0.05)
          .fromTo(".js-af-right", { xPercent: 0, y: 0 }, desk ? { xPercent: 120, opacity: 0.2, duration: 0.8, ease: "power2.in" } : { y: "-4vh", duration: 1 }, 0.05)
          .fromTo(".js-af-cap", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 }, 0.8)
          // the film runs from the first moment of the grow to its last frame
          .fromTo(film, { t: 0 }, { t: () => (video.duration || 18) - 0.04, duration: 6.2, onUpdate: show }, 0.15)
          .to({}, { duration: 0.25 });
      });

      return () => {
        mm.revert();
        video.removeEventListener("seeked", onSeeked);
        video.removeEventListener("loadedmetadata", seek);
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-[100svh] overflow-hidden bg-[#0a0a0a] text-white">
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-5 py-[16vh] font-sans text-[clamp(48px,9vw,150px)] font-normal leading-none tracking-[-0.025em] md:px-10 md:py-[7vh] lg:px-[100px]">
        <span className="js-af-left block self-start">Watch us</span>
        <span className="js-af-right block self-end">
          <span className="font-light text-white/60">(</span>
          <span className="pr-[0.08em] italic text-[var(--brand)]">move</span>
          <span className="font-light text-white/60">)</span>
        </span>
      </div>

      <div className="absolute inset-0 flex items-center justify-center [perspective:1400px]">
        <div className="js-af-frame rm-grain relative aspect-video w-full overflow-hidden bg-black will-change-transform md:aspect-auto md:h-full">
          <video
            className="js-af-video size-full object-cover"
            src={FILM}
            poster="/videos/about/about-film-poster.jpg"
            muted
            playsInline
            preload="auto"
            aria-label="Rathermore studio reel"
          />
          <div className="js-af-cap absolute inset-x-0 bottom-0 z-[3] bg-[linear-gradient(0deg,rgba(0,0,0,.6),transparent)] px-3 pb-2.5 pt-6 font-inter text-[10px] md:pt-10 uppercase tracking-[0.18em] text-white/85 md:px-10 md:pb-9 md:text-[12px]">
            <div className="flex items-end justify-between gap-4">
              <span>
                <span className="hidden sm:inline">Rathermore — </span>Studio reel 2026
              </span>
              <span className="js-af-time tabular-nums">00:00 / 00:18</span>
            </div>
            <div className="mt-2 h-px w-full bg-white/20 md:mt-3">
              <span className="js-af-bar block h-full origin-left scale-x-0 bg-[var(--brand)]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
