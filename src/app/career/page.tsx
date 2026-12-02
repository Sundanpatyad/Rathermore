import type { Metadata } from "next";
import { CareerClient } from "@/components/pages/CareerClient";

export const metadata: Metadata = {
  title: "Careers — Rathermore",
  description:
    "Join Rathermore. Open roles across brand design, creative strategy, creative frontend engineering, and growth.",
};

export default function CareerPage() {
  return <CareerClient />;
}
