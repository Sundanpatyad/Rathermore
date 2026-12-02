"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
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
    if (href.startsWith("/#")) return pathname === "/";
    return false;
  };

  return (
    <header
      className={[
        "sticky top-0 z-[60] bg-white/90 backdrop-blur-md",
        scrolled ? "shadow-[0_1px_0_rgba(10,10,10,0.08)]" : "",
      ].join(" ")}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1901px] items-center justify-between gap-4 px-4 sm:h-[68px] sm:px-6 md:h-[72px] md:gap-6 md:px-10 lg:h-[74px] lg:px-[100px] min-[1100px]:grid min-[1100px]:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="relative block shrink-0 justify-self-start" aria-label="Rathermore home">
          <Image
            src="/images/brand/mark-rm.png"
            alt=""
            width={52}
            height={24}
            className="h-6 w-[52px] lg:hidden"
            priority
          />
          <Image
            src="/images/brand/wordmark-nav.png"
            alt="rathermore"
            width={284}
            height={44}
            className="hidden h-10 w-auto object-contain object-left lg:block"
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
                className={`font-[family-name:var(--font-urbanist)] text-[17px] font-medium leading-6 tracking-[-0.01em] transition-colors xl:text-[20px] ${active ? "text-ink" : "text-nav hover:text-brand"
                  }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden justify-self-end min-[1100px]:block">
          <Link
            href="/contact"
            className="inline-flex h-[39px] items-center gap-2 rounded-full bg-[#FC5D01] px-5 text-[16px] font-semibold leading-none text-white transition-colors hover:bg-[#e04400]"
          >
            Contact Us
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Phone + tablet: hamburger */}
        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-full text-ink min-[1100px]:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <MenuIcon open={open} />
        </button>
      </div>

      {open ? (
        <div className="fixed inset-0 top-16 z-40 flex flex-col bg-[#F3EFE8] px-6 py-8 sm:top-[68px] md:top-[72px] min-[1100px]:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobile">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="border-b border-ink/10 py-4 text-[26px] font-semibold leading-8 md:text-[28px]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-8">
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-[#FC5D01] px-6 text-[16px] font-semibold text-white"
            >
              Contact Us
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
