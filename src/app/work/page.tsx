import type { Metadata } from "next";
import { WorkClient } from "@/components/pages/WorkClient";

export const metadata: Metadata = {
  title: "Work — Rathermore",
  description:
    "Selected case studies in brand strategy, visual identity, digital marketing, and media planning.",
};

export default function WorkPage() {
  return <WorkClient />;
}
