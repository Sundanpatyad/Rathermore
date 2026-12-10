import { SiteHeader } from "@/components/layout/SiteHeader";
import { Footer } from "@/components/layout/Footer";
import { AboutIntro } from "./AboutIntro";
import { AboutManifesto } from "./AboutManifesto";
import { AboutFilm } from "./AboutFilm";
import { AboutNumbers } from "./AboutNumbers";
import { AboutMarquee } from "./AboutMarquee";
import { AboutValues } from "./AboutValues";
import { AboutPeople } from "./AboutPeople";
import { AboutClosing } from "./AboutClosing";

/**
 * About, as a scroll film: ring-of-work hero → statement read by scroll → showreel that stands up
 * and fills the screen → odometer numbers → service bands → values sliding past with their own
 * motion films → the team dealt out like cards → closing call over rolling drums of work.
 * The films live in /public/videos/about and are rendered by scripts/about-films.
 */
export function AboutStudio() {
  return (
    <div className="min-h-screen bg-transparent text-[var(--rm-text)]" style={{ overflowX: "clip" }}>
      <SiteHeader />
      <main>
        <AboutIntro />
        <AboutManifesto />
        <AboutFilm />
        <AboutNumbers />
        <AboutMarquee />
        <AboutValues />
        <AboutPeople />
        <AboutClosing />
      </main>
      <div className="relative z-20">
        <Footer submitLabel="Subscribe" mobileSubmitLabel="Send" />
      </div>
    </div>
  );
}
