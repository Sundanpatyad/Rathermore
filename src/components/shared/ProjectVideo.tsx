"use client";

import { useEffect, useRef, useState } from "react";
import { projectMedia, type ProjectSlug } from "@/data/home";

/**
 * Looping project showcase video (iPhone + MacBook mockups).
 * - fills its parent (parent decides the size/aspect, so nothing shifts when it loads)
 * - paints the poster as background until frames arrive
 * - autoplay + muted + loop + playsInline; plays only while on screen
 * - reduced-motion users get the poster only (no video request at all)
 * - preload="none": nothing downloads until the card scrolls into view
 */
export function ProjectVideo({
  slug,
  fit = "cover",
  zoom = 1,
  className = "",
  label,
}: {
  slug: ProjectSlug;
  fit?: "cover" | "contain";
  /** Crops the baked-in mockup margin so the picture meets the frame edges. */
  zoom?: number;
  className?: string;
  label?: string;
}) {
  const media = projectMedia[slug];
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const video = videoRef.current;
    if (!wrap || !video || reduce) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.1 },
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, [reduce, slug]);

  return (
    <div
      ref={wrapRef}
      data-project-video={slug}
      className={`absolute inset-0 overflow-hidden bg-[#0A0A0A] ${className}`}
      style={{
        backgroundImage: `url(${media.poster})`,
        backgroundSize: fit === "cover" && zoom !== 1 ? `${zoom * 100}%` : fit,
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {reduce ? null : (
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full ${fit === "cover" ? "object-cover" : "object-contain"}`}
          style={zoom === 1 ? undefined : { transform: `scale(${zoom})`, transformOrigin: "center center" }}
          poster={media.poster}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          aria-label={label}
        >
          <source src={media.webm} type="video/webm" />
          <source src={media.mp4} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
