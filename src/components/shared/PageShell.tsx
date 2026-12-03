import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { Cta } from "@/components/sections/Cta";

/**
 * Shared chrome for standalone inner pages (/services, /work, /career, /blog, legal, utility).
 * Preserves the #F3EFE8 warm cream canvas, sticky SiteHeader, optional spinning CTA, and dark Footer.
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
    <div className={`min-h-screen bg-cream text-ink ${className}`}>
      <SiteHeader />
      <main>{children}</main>
      {showCta ? <Cta /> : null}
      <Footer submitLabel="Subscribe" mobileSubmitLabel="Send" />
    </div>
  );
}
