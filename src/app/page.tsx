import type { Metadata } from "next";
import { FigmaScreen } from "@/components/figma/FigmaScreen";

export const metadata: Metadata = {
  title: "Rathermore — Creative Growth & Marketing Agency",
  description:
    "We don't do generic. Brand strategy, visual identity, digital campaigns, media planning, and performance growth systems built to move numbers.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <FigmaScreen page="home" />;
}
