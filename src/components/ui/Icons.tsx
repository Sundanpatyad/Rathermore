import {
  ArrowUpRight as LucideArrowUpRight,
  Diamond as LucideDiamond,
  Menu,
  Minus,
  Plus as LucidePlus,
  X,
} from "lucide-react";

/** Site icons — Lucide for crisp, consistent shapes. */

export function ArrowUpRight({ className = "h-4 w-4" }: { className?: string }) {
  return <LucideArrowUpRight className={className} strokeWidth={1.75} aria-hidden />;
}

export function Diamond({ className = "h-3 w-3" }: { className?: string }) {
  return <LucideDiamond className={className} fill="#FC5D01" stroke="none" aria-hidden />;
}

export function Plus({ open }: { open?: boolean }) {
  return (
    <span
      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${open ? "bg-white text-ink" : "bg-ink text-white"}`}
    >
      {open ? (
        <Minus className="h-3.5 w-3.5" strokeWidth={2.6} color="currentColor" aria-hidden />
      ) : (
        <LucidePlus className="h-3.5 w-3.5" strokeWidth={2.6} color="currentColor" aria-hidden />
      )}
    </span>
  );
}

export function MenuIcon({ open }: { open: boolean }) {
  return open ? (
    <X className="h-6 w-6" strokeWidth={1.8} aria-hidden />
  ) : (
    <Menu className="h-6 w-6" strokeWidth={1.8} aria-hidden />
  );
}
