"use client";

import { useEffect, useRef, useState } from "react";

const SLIT_CLOSED =
  "polygon(0% 0%, 100% 0%, 100% 52.75%, 0% 52.75%, 0% 53.25%, 100% 53.25%, 100% 100%, 0% 100%)";
const SLIT_OPEN =
  "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%, 0% 100%, 100% 100%, 100% 100%, 0% 100%)";

/**
 * Full-screen intro splash screen matching FinalFinal's LocomotiveMTL preloader choreography:
 * centered shimmering Rathermore wordmark, center-slit cream progress wipe, then split-curtain reveal.
 */
export function SplashScreen() {
  const [done, setDone] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const progress = progressRef.current;
    const bg = bgRef.current;
    if (!wrapper || !progress || !bg) return;

    let cancelled = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      const quick = wrapper.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 220,
        easing: "ease-out",
        fill: "forwards",
      });
      bg.style.opacity = "0";
      progress.style.opacity = "0";
      quick.finished.then(() => {
        if (!cancelled) setDone(true);
      });
      return () => {
        cancelled = true;
        quick.cancel();
      };
    }

    // Phase 1: snappy left-to-right progress wipe through the 0.5% horizontal slit.
    const progressAnim = progress.animate(
      [{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }],
      {
        duration: 540,
        delay: 20,
        easing: "cubic-bezier(0.76, 0, 0.24, 1)",
        fill: "forwards",
      },
    );

    let bgFadeAnim: Animation | null = null;
    let progressFadeAnim: Animation | null = null;
    let curtainAnim: Animation | null = null;

    progressAnim.finished
      .then(() => {
        if (cancelled) return;

        // Phase 2: fade backdrop & progress bar out cleanly as the horizontal curtain splits open.
        progressFadeAnim = progress.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 380,
          easing: "cubic-bezier(0.76, 0, 0.24, 1)",
          fill: "forwards",
        });
        bgFadeAnim = bg.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 380,
          easing: "cubic-bezier(0.76, 0, 0.24, 1)",
          fill: "forwards",
        });

        // Phase 3: crisp split-curtain open from center slit (cubic-bezier(1, 0, 0, 1)).
        curtainAnim = wrapper.animate(
          [{ clipPath: SLIT_CLOSED }, { clipPath: SLIT_OPEN }],
          {
            duration: 680,
            delay: 80,
            easing: "cubic-bezier(1, 0, 0, 1)",
            fill: "forwards",
          },
        );

        return curtainAnim.finished;
      })
      .then(() => {
        if (!cancelled) setDone(true);
      })
      .catch(() => {
        if (!cancelled) setDone(true);
      });

    return () => {
      cancelled = true;
      progressAnim.cancel();
      progressFadeAnim?.cancel();
      bgFadeAnim?.cancel();
      curtainAnim?.cancel();
    };
  }, []);

  if (done) return null;

  return (
    <aside
      data-preloader="1"
      aria-hidden
      data-header-ignore=""
      className="pointer-events-none fixed inset-0 z-[10000]"
    >
      {/* Top & bottom split curtains — slit stays at center as underline under the mark */}
      <div
        ref={wrapperRef}
        className="fixed inset-0 z-[2] bg-[#0A0A0A]"
        style={{
          clipPath: SLIT_CLOSED,
          willChange: "clip-path",
        }}
      >
        <div
          className="absolute left-1/2"
          style={{
            width: "clamp(240px, 36vw, 480px)",
            bottom: "47.25%", /* flush with slit top at 52.75% — line touches logo bottom */
            transform: "translateX(-50%)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brand/wordmark-footer.png"
            alt="Rathermore"
            width={2030}
            height={318}
            fetchPriority="high"
            decoding="sync"
            className="relative z-[1] block h-auto w-full select-none object-contain"
            style={{ background: "transparent" }}
          />
        </div>
      </div>

      {/* Horizontal wipe bar revealed inside the slit */}
      <div
        ref={progressRef}
        className="fixed inset-0 z-[1] bg-[#F3EFE8]"
        style={{
          transform: "scaleX(0)",
          transformOrigin: "left center",
          willChange: "transform, opacity",
        }}
      />

      {/* Base dark backdrop under slit before wipe completes */}
      <div
        ref={bgRef}
        className="fixed inset-0 z-0 bg-[#0A0A0A]"
        style={{ willChange: "opacity" }}
      />
    </aside>
  );
}
