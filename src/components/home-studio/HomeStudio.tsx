import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { FigmaHomeHero } from "@/components/figma/FigmaScreen";
import { StudioStatement } from "./StudioStatement";
import { StudioLogos } from "./StudioLogos";
import { StudioWork } from "./StudioWork";
import { StudioValues } from "./StudioValues";
import { StudioTeam } from "./StudioTeam";
import { StudioServices } from "./StudioServices";

/**
 * Home: the original Rathermore hero, then studio-style sections —
 * statement → expanding reel, logos, work, values, team, then the "what we do" film, which ends on
 * the call to work together.
 */
export function HomeStudio() {
  return (
    <div className="min-h-screen bg-transparent text-[var(--rm-text)]" style={{ overflowX: "clip" }}>
      <SiteHeader />
      <main>
        {/* the hero headline is artwork, so the page's one h1 is given to search engines and screen readers */}
        <h1 className="sr-only">Rathermore — creative growth and marketing agency</h1>
        <FigmaHomeHero />
        <StudioStatement />
        <StudioLogos />
        <StudioWork />
        <StudioValues />
        <StudioTeam />
        <StudioServices />
      </main>
      <div className="relative z-20">
        <Footer submitLabel="Subscribe" mobileSubmitLabel="Send" />
      </div>
    </div>
  );
}
