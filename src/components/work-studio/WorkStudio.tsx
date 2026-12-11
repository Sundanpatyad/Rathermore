import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { AboutClosing } from "@/components/about-studio/AboutClosing";
import { WkHero } from "./WkHero";
import { WkReel } from "./WkReel";
import { WkIndex } from "./WkIndex";

/**
 * Work, as a scroll film: a streaming wall of projects over "Selected (work)" → the projects as a
 * sideways reel of live films → a big index with a cursor-following preview → closing call.
 */
export function WorkStudio() {
  return (
    <div className="min-h-screen bg-transparent text-[var(--rm-text)]" style={{ overflowX: "clip" }}>
      <SiteHeader />
      <main>
        <WkHero />
        <WkReel />
        <WkIndex />
        <AboutClosing eyebrow="(03) Next could be yours" />
      </main>
      <div className="relative z-20">
        <Footer submitLabel="Subscribe" mobileSubmitLabel="Send" />
      </div>
    </div>
  );
}
