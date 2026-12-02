import type { Metadata } from "next";
import { ComingSoonClient } from "@/components/pages/ComingSoonClient";

export const metadata: Metadata = {
  title: "Coming Soon — Rathermore",
  description: "Something sharper is on the way from Rathermore.",
};

export default function ComingSoonPage() {
  return <ComingSoonClient />;
}
