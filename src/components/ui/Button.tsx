import Link from "next/link";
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
  children: React.ReactNode;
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
