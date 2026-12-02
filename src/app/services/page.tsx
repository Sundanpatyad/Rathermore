import type { Metadata } from "next";
import { ServicesClient } from "@/components/pages/ServicesClient";

export const metadata: Metadata = {
  title: "Services — Rathermore",
  description:
    "Digital marketing, visual identity, web design & development, SEO & performance, and brand strategy built to move numbers.",
};

export default function ServicesPage() {
  return <ServicesClient />;
}
