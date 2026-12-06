import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { Cta } from "@/components/sections/Cta";

/**
 * Shared chrome for standalone inner pages (/services, /work, /career, /blog, legal, utility).
 * Transparent canvas so the global KineticGrid (same as home) shows through.
 */
export function PageShell({
  children,
  showCta = true,
  className = "",
}: {
  children: React.ReactNode;
  showCta?: boolean;
  className?: string;
}) {
  return (
    <div className={`min-h-screen bg-transparent text-ink ${className}`}>
      <SiteHeader />
      <main>{children}</main>
      {showCta ? <Cta /> : null}
      <Footer submitLabel="Subscribe" mobileSubmitLabel="Send" />
    </div>
  );
}
