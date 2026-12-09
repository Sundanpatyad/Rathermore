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
