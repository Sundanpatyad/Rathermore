import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "./Icons";

const styles = {
  brand:
    "bg-brand text-white hover:bg-[#e04400]",
  cta: "bg-cta text-white hover:bg-[#e04400]",
  white: "bg-white text-ink hover:bg-[#fff7f2]",
  outline:
    "bg-transparent text-white border border-white/80 hover:bg-white hover:text-ink",
  dark: "bg-ink text-white hover:bg-black",
} as const;

type Variant = keyof typeof styles;

export function Button({
  href,
  children,
  variant = "brand",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex h-11 items-center gap-2 rounded-pill px-5 text-[16px] font-semibold leading-6 transition-colors ${styles[variant]} ${className}`}
    >
      {children}
      <ArrowUpRight />
    </Link>
  );
}

/** Underlined text CTA — matches rathermore-v3 TextLink. */
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2 text-[15px] text-cream">
      <span className="border-b border-cream/40 pb-px transition-colors duration-300 group-hover:border-cream">
        {children}
      </span>
      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
    </Link>
  );
}
