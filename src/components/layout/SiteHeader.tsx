"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks } from "@/data/site";
import { ArrowUpRight, MenuIcon } from "@/components/ui/Icons";

/**
 * One shared header for home / about / contact (and mobile).
 * Matches the Figma nav: wordmark, centered links, orange Contact Us pill.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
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
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className={[
          "sticky top-0 z-[60] transition-[background-color,box-shadow,backdrop-filter] duration-300",
          open ? "bg-white" : scrolled ? "bg-white/85 backdrop-blur-xl" : "bg-white/70 backdrop-blur-md",
          scrolled || open ? "shadow-[0_1px_0_rgba(10,10,10,0.08)]" : "",
        ].join(" ")}
      >
      <div className="mx-auto flex h-16 w-full max-w-[1901px] items-center justify-between gap-4 px-4 sm:h-[68px] sm:px-6 md:h-[72px] md:gap-6 md:px-10 lg:h-[74px] lg:px-[100px] min-[1100px]:grid min-[1100px]:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="relative block shrink-0 justify-self-start transition-opacity hover:opacity-80" aria-label="Rathermore home">
          <Image
            src="/images/brand/wordmark-nav.png"
            alt="rathermore"
            width={284}
            height={44}
            className="block h-7 w-auto object-contain object-left sm:h-8 lg:h-10"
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
                className={`relative font-[family-name:var(--font-urbanist)] text-[17px] font-medium leading-6 tracking-[-0.01em] transition-colors xl:text-[20px] ${active ? "text-ink" : "text-nav hover:text-brand"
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

        <div className="hidden justify-self-end min-[1100px]:block">
          <motion.div whileHover={{ y: -1, scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/contact"
              className="inline-flex h-[39px] items-center gap-2 rounded-full bg-[#FC5D01] px-5 text-[16px] font-semibold leading-none text-white shadow-[0_8px_20px_rgba(252,93,1,0.25)] transition-colors hover:bg-[#e04400]"
            >
              Contact Us
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </motion.div>
        </div>

        {/* Phone + tablet: hamburger */}
        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-full text-ink transition-transform duration-200 active:scale-90 min-[1100px]:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <MenuIcon open={open} />
        </button>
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
            className="fixed inset-x-0 bottom-0 top-16 z-[55] flex flex-col justify-between overflow-y-auto bg-[#FFFFFF] px-6 py-8 sm:top-[68px] md:top-[72px] min-[1100px]:hidden"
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
                          active ? "text-[#FC5D01]" : "text-ink hover:text-[#FC5D01]"
                        }`}
                      >
                        <span className="flex items-baseline gap-3">
                          <span className="text-[12px] font-semibold tracking-[0.12em] text-muted">
                            0{idx + 1}
                          </span>
                          <span>{link.label}</span>
                        </span>
                        <ArrowUpRight className="h-5 w-5 text-ink/40 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FC5D01]" />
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
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#FC5D01] px-6 text-[16px] font-semibold text-white shadow-[0_12px_28px_rgba(252,93,1,0.28)] transition-transform duration-200 active:scale-[0.98]"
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
