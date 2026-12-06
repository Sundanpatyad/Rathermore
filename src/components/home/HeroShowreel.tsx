"use client";

import { useEffect, useRef, useState } from "react";

type Variant = "landscape" | "portrait";

const SOURCES: Record<
  Variant,
  { mp4: string; webm: string; poster: string; ratio: string; label: string }
> = {
  landscape: {
    mp4: "/videos/rathermore-hero-real-projects-1080p30.mp4",
    webm: "/videos/rathermore-hero-real-projects-1080p30.webm",
    poster: "/videos/rathermore-hero-real-projects-poster.jpg",
    ratio: "16 / 9",
    label: "Rathermore selected work showreel",
  },
  portrait: {
    mp4: "/videos/rathermore-hero-real-projects-mobile-1080p30.mp4",
    webm: "/videos/rathermore-hero-real-projects-mobile-1080p30.webm",
    poster: "/videos/rathermore-hero-real-projects-mobile-poster.jpg",
    ratio: "9 / 16",
    label: "Rathermore selected work showreel",
  },
};

/** Phones get the vertical cut; tablets and desktop get the landscape cut. */
const PHONE_QUERY = "(max-width: 767px)";

function pickVariant(): Variant {
  if (typeof window === "undefined") return "landscape";
  return window.matchMedia(PHONE_QUERY).matches ? "portrait" : "landscape";
}

/**
 * Hero showreel — one <video>, one file downloaded: the vertical cut on phones,
 * the landscape cut from tablet up (<source media> is not honoured inside <video>,
 * so the breakpoint is switched in JS). The wrapper reserves its aspect ratio and
 * paints the poster, so nothing shifts while the video loads.
 *
 * `fill` makes the wrapper take its parent's size instead (used inside the scaled
 * desktop Figma frame, where the parent is already sized to 16:9).
 */
export function HeroShowreel({
  className = "",
  fill = false,
  radius,
}: {
  className?: string;
  fill?: boolean;
  radius?: number | string;
}) {
  const [variant, setVariant] = useState<Variant>(pickVariant);
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const src = SOURCES[variant];

  useEffect(() => {
    const mq = window.matchMedia(PHONE_QUERY);
    const apply = () => setVariant(mq.matches ? "portrait" : "landscape");
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Play only while on screen (saves battery); stay on the poster for reduced-motion users.
  useEffect(() => {
    const video = videoRef.current;
    const wrap = wrapRef.current;
    if (!video || !wrap) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      video.pause();
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.15 },
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, [variant]);

  return (
    <div
      ref={wrapRef}
      data-hero-showreel={variant}
      className={`relative isolate w-full overflow-hidden bg-[#0A0A0A] shadow-[0_30px_70px_-24px_rgba(10,10,10,0.45)] ring-1 ring-black/10 ${
        radius === undefined ? "rounded-[24px] md:rounded-[32px]" : ""
      } ${className}`}
      style={{
        aspectRatio: fill ? undefined : src.ratio,
        height: fill ? "100%" : undefined,
        borderRadius: radius,
        backgroundImage: `url(${src.poster})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <video
        key={variant}
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        poster={src.poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={src.label}
        disablePictureInPicture
      >
        <source src={src.webm} type="video/webm" />
        <source src={src.mp4} type="video/mp4" />
      </video>
    </div>
  );
}
