import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { AboutMarquee } from "@/components/about-studio/AboutMarquee";
import { CtHero } from "./CtHero";
import { CtBrief } from "./CtBrief";
import { CtFaq } from "./CtFaq";

/**
 * Contact: "Let's start a (conversation)" with the direct lines → the brief form beside what
 * happens next → common questions → marquee and footer.
 */
export function ContactStudio() {
  return (
    <div className="min-h-screen bg-transparent text-[var(--rm-text)]" style={{ overflowX: "clip" }}>
      <SiteHeader />
      <main>
        <CtHero />
        <CtBrief />
        <CtFaq />
        <AboutMarquee />
      </main>
      <div className="relative z-20">
        <Footer submitLabel="Subscribe" mobileSubmitLabel="Send" />
      </div>
    </div>
  );
}
