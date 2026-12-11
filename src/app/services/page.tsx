import type { Metadata } from "next";
import { ServicesStudio } from "@/components/services-studio/ServicesStudio";

export const metadata: Metadata = {
  title: "Services — Rathermore",
  description:
    "Digital marketing, visual identity, web design & development, SEO & performance, and brand strategy built to move numbers.",
};

export default function ServicesPage() {
  return <ServicesStudio />;
}
