import type { Metadata } from "next";
import { FigmaScreen } from "@/components/figma/FigmaScreen";

export const metadata: Metadata = {
  title: "About us — Rathermore",
  description:
    "We're not just a marketing agency—we're a growth partner. We help brands find their position and scale it.",
};

export default function AboutPage() {
  return <FigmaScreen page="about" />;
}
