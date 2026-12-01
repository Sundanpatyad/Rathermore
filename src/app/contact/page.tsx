import type { Metadata } from "next";
import { FigmaScreen } from "@/components/figma/FigmaScreen";

export const metadata: Metadata = {
  title: "Contact — Rathermore",
  description:
    "Tell us about your project. We're thrilled you're here — let's make this as smooth and enjoyable as possible.",
};

export default function ContactPage() {
  return <FigmaScreen page="contact" />;
}
