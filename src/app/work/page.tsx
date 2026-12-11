import type { Metadata } from "next";
import { WorkStudio } from "@/components/work-studio/WorkStudio";

export const metadata: Metadata = {
  title: "Work — Rathermore",
  description:
    "Selected case studies in brand strategy, visual identity, digital marketing, and media planning.",
};

export default function WorkPage() {
  return <WorkStudio />;
}
