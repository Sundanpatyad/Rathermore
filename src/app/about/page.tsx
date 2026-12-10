import type { Metadata } from "next";
import { AboutStudio } from "@/components/about-studio/AboutStudio";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "We're not just a marketing agency — we're a creative growth partner helping ambitious brands sharpen positioning and scale sustainably.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Us | Rathermore",
    description:
      "We're not just a marketing agency — we're a creative growth partner helping brands find their position and scale it.",
    url: "/about",
  },
};

export default function AboutPage() {
  return <AboutStudio />;
}
