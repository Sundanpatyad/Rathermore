import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { AboutMarquee } from "@/components/about-studio/AboutMarquee";
import { AboutClosing } from "@/components/about-studio/AboutClosing";
import { SvHero } from "./SvHero";
import { SvStack } from "./SvStack";
import { SvProcess } from "./SvProcess";

/**
 * Services, as a scroll film: rolling-word hero over floating artworks → the five disciplines as
 * full-screen cards that stack and sink → the four-step process sliding past sideways → service
 * bands → closing call.
 */
export function ServicesStudio() {
  return (
    <div className="min-h-screen bg-transparent text-[var(--rm-text)]" style={{ overflowX: "clip" }}>
      <SiteHeader />
      <main>
        <SvHero />
        <SvStack />
        <SvProcess />
        <AboutMarquee />
        <AboutClosing eyebrow="(03) Got a brief?" />
      </main>
      <div className="relative z-20">
        <Footer submitLabel="Subscribe" mobileSubmitLabel="Send" />
      </div>
    </div>
  );
}
