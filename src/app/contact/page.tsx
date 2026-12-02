import type { Metadata } from "next";
import { FigmaScreen } from "@/components/figma/FigmaScreen";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Tell us about your project. Start a conversation with Rathermore for brand strategy, design, media planning, and performance marketing.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Us | Rathermore",
    description:
      "Tell us about your project. Let's build a growth system that actually moves numbers.",
    url: "/contact",
  },
};

export default function ContactPage() {
  return <FigmaScreen page="contact" />;
}
