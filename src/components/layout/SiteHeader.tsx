"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks } from "@/data/site";
import { ArrowUpRight, MenuIcon } from "@/components/ui/Icons";
import { ThemeToggle } from "@/components/theme/ThemeProvider";

// "mixed" = the light/dark boundary currently sits behind the header.
type HeaderTone = "light" | "dark" | "mixed";

const DARK_LUMINANCE = 0.42;
const imageLuminanceCache = new WeakMap<HTMLImageElement, number>();

function luminanceOf(r: number, g: number, b: number) {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function imageLuminance(img: HTMLImageElement): number | null {
  const cached = imageLuminanceCache.get(img);
  if (cached !== undefined) return cached;
  if (!img.complete || !img.naturalWidth) return null;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 8;
    canvas.height = 8;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, 8, 8);
    const data = ctx.getImageData(0, 0, 8, 8).data;
    let sum = 0;
    let n = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue;
      sum += luminanceOf(data[i], data[i + 1], data[i + 2]);
      n += 1;
    }
    if (!n) return null;
    const value = sum / n;
    imageLuminanceCache.set(img, value);
    return value;
  } catch {
    return null;
  }
}

/** Is the page content under this viewport point dark? Walks the element stack top-down. */
function isDarkAt(x: number, y: number, header: HTMLElement | null): boolean {
  const stack = document.elementsFromPoint(x, y);
  for (const el of stack) {
    if (header?.contains(el) || el.closest("[data-header-ignore]")) continue;
    if (!(el instanceof HTMLElement || el instanceof SVGElement)) continue;
    const style = getComputedStyle(el);
    if (style.visibility === "hidden" || parseFloat(style.opacity) < 0.1) continue;
    if (el instanceof HTMLVideoElement || el instanceof HTMLCanvasElement) return true;
    if (el instanceof HTMLImageElement) {
      const lum = imageLuminance(el);
      if (lum !== null) return lum < DARK_LUMINANCE;
      continue;
    }
    const m = style.backgroundColor.match(/rgba?\(([^)]+)\)/);
    if (m) {
      const [r, g, b, a = "1"] = m[1].split(/[ ,/]+/).filter(Boolean);
      if (parseFloat(a) >= 0.6) return luminanceOf(+r, +g, +b) < DARK_LUMINANCE;
    }
  }
  return false;
}

/**
 * One shared header for home / about / contact (and mobile).
 * Matches the Figma nav: wordmark, centered links, orange Contact Us pill.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [tone, setTone] = useState<HeaderTone>("light");
  const headerRef = useRef<HTMLElement>(null);

  // Header follows what is behind it: dark section -> dark glass, light section -> light glass.
  useEffect(() => {
    let raf = 0;
    let last = 0;
    let trailing = 0;
    const sample = () => {
      raf = 0;
      last = performance.now();
      const header = headerRef.current;
      const h = header?.offsetHeight ?? 72;
      const ys = [h * 0.15, h * 0.85];
      const w = window.innerWidth;
      const xs = [w * 0.15, w * 0.5, w * 0.85];
      let darkVotes = 0;
      for (const y of ys) for (const x of xs) if (isDarkAt(x, y, header)) darkVotes += 1;
      const total = ys.length * xs.length;
      setTone(darkVotes === 0 ? "light" : darkVotes === total ? "dark" : "mixed");
    };
    const schedule = () => {
      window.clearTimeout(trailing);
      trailing = window.setTimeout(sample, 120);
      if (raf || performance.now() - last < 90) return;
      raf = window.requestAnimationFrame(sample);
    };
    sample();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const settle = window.setTimeout(sample, 600);
    // Page transitions / lazy sections can change what is behind the header without a scroll event.
    const poll = window.setInterval(() => {
      if (!document.hidden) sample();
    }, 500);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.cancelAnimationFrame(raf);
      window.clearTimeout(trailing);
      window.clearTimeout(settle);
      window.clearInterval(poll);
    };
  }, [pathname]);
  const dark = tone !== "light" && !open;
  const mixed = tone === "mixed" && !open;

  // Hide on scroll down, reveal on any upward scroll (and always near the top).
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const delta = y - lastY;
      setScrolled(y > 8);
      if (y < 80) {
        setHidden(false);
      } else if (delta > 6) {
        setHidden(true);
      } else if (delta < -4) {
        setHidden(false);
      }
      if (Math.abs(delta) > 4) lastY = y;
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/about") return pathname === "/about";
    if (href === "/contact") return pathname === "/contact";
    if (href === "/services") return pathname.startsWith("/services");
    if (href === "/work") return pathname.startsWith("/work");
    if (href === "/career") return pathname.startsWith("/career");
    if (href.startsWith("/#")) return pathname === "/";
    return false;
  };

  return (
    <>
      {/* Placeholder keeps the page layout steady while the header itself is fixed. */}
      <div className="h-16 w-full sm:h-[68px] md:h-[72px] lg:h-[74px]" aria-hidden />
      <motion.header
        ref={headerRef}
        data-tone={dark ? "dark" : "light"}
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: hidden && !open ? "-110%" : 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className={[
          "fixed inset-x-0 top-0 z-[60] backdrop-blur-xl backdrop-saturate-150 transition-[background-color,box-shadow] duration-300",
          open
            ? "bg-white"
            : dark
              ? mixed
                ? "bg-[#0A0A0A]/80 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)]"
                : scrolled
                  ? "bg-[#0A0A0A]/55 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.45)]"
                  : "bg-[#0A0A0A]/40"
              : scrolled
                ? "bg-white/55 shadow-[0_10px_30px_-12px_rgba(10,10,10,0.12)]"
                : "bg-white/45",
        ].join(" ")}
      >
      <div className="mx-auto flex h-16 w-full max-w-[1901px] items-center justify-between gap-4 px-4 sm:h-[68px] sm:px-6 md:h-[72px] md:gap-6 md:px-10 lg:h-[74px] lg:px-[100px] min-[1100px]:grid min-[1100px]:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="relative block shrink-0 justify-self-start transition-opacity hover:opacity-80" aria-label="Rathermore home">
          <Image
            src="/images/brand/wordmark-nav.png"
            alt="rathermore"
            width={284}
            height={44}
            className={`block h-7 w-auto object-contain object-left transition-opacity duration-300 sm:h-8 lg:h-10 ${dark ? "opacity-0" : "opacity-100"}`}
            priority
          />
          <Image
            src="/images/brand/wordmark-nav-light.png"
            alt=""
            aria-hidden
            width={284}
            height={44}
            className={`absolute left-0 top-0 block h-7 w-auto object-contain object-left transition-opacity duration-300 sm:h-8 lg:h-10 ${dark ? "opacity-100" : "opacity-0"}`}
            priority
          />
        </Link>

        {/* Desktop + large tablet landscape */}
        <nav
          className="hidden items-center justify-center justify-self-center gap-8 xl:gap-10 min-[1100px]:flex"
          aria-label="Primary"
        >
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                className={`relative font-[family-name:var(--font-urbanist)] text-[17px] font-medium leading-6 tracking-[-0.01em] transition-colors xl:text-[20px] ${active
                    ? dark ? "text-white" : "text-ink"
                    : dark ? "text-white/70 hover:text-brand" : "text-nav hover:text-brand"
                  }`}
              >
                {link.label}
                {active ? (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute -bottom-1 left-0 right-0 mx-auto h-[2px] w-5 rounded-full bg-brand"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-end gap-2 justify-self-end">
          <ThemeToggle />
          <div className="hidden min-[1100px]:block">
          <motion.div whileHover={{ y: -1, scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/contact"
              className="inline-flex h-[39px] items-center gap-2 rounded-full bg-[#FC5D02] px-5 text-[16px] font-semibold leading-none text-white shadow-[0_8px_20px_rgba(252,93,2,0.25)] transition-colors hover:bg-[#e04400]"
            >
              Contact Us
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </motion.div>
          </div>
          <button
            type="button"
            className={`grid h-11 w-11 place-items-center rounded-full transition-[transform,color] duration-200 active:scale-90 min-[1100px]:hidden ${dark ? "text-white" : "text-ink"}`}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <MenuIcon open={open} />
          </button>
        </div>
      </div>
      </motion.header>

      {/* Rendered outside <header> so backdrop-blur never traps fixed positioning; 100% opaque white panel */}
      <AnimatePresence>
        {open ? (
          <motion.div
            key="mobile-menu-drawer"
            initial={{ opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ opacity: 0, clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            data-lenis-prevent
            className="fixed inset-x-0 bottom-0 top-16 z-[55] flex flex-col justify-between overflow-y-auto overscroll-contain bg-[#FFFFFF] px-6 py-8 sm:top-[68px] md:top-[72px] min-[1100px]:hidden"
          >
            <div>
              <nav className="flex flex-col" aria-label="Mobile">
                {navLinks.map((link, idx) => {
                  const active = isActive(link.href);
                  return (
                    <motion.div
                      key={link.label}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{
                        duration: 0.34,
                        delay: 0.08 + idx * 0.055,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className={`group flex items-center justify-between border-b border-ink/10 py-4 text-[26px] font-semibold leading-8 transition-colors md:text-[28px] ${
                          active ? "text-[#FC5D02]" : "text-ink hover:text-[#FC5D02]"
                        }`}
                      >
                        <span className="flex items-baseline gap-3">
                          <span className="text-[12px] font-semibold tracking-[0.12em] text-muted">
                            0{idx + 1}
                          </span>
                          <span>{link.label}</span>
                        </span>
                        <ArrowUpRight className="h-5 w-5 text-ink/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FC5D02]" />
                      </Link>
                    </motion.div>
                  );
                })}
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.35, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="mt-8"
              >
                <Link
                  href="/contact"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#FC5D02] px-6 text-[16px] font-semibold text-white shadow-[0_12px_28px_rgba(252,93,2,0.28)] transition-transform duration-200 active:scale-[0.98]"
                >
                  Contact Us
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </motion.div>
            </div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.34 }}
              className="pt-6 text-[12px] font-medium uppercase tracking-[0.12em] text-muted"
            >
              Rathermore • Creative Growth Agency
            </motion.p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
