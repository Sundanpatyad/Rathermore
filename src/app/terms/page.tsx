import type { Metadata } from "next";
import { termsSections } from "@/data/pages";
import { LegalClient } from "@/components/pages/LegalClient";

export const metadata: Metadata = {
  title: "Terms & Conditions — Rathermore",
  description: "Terms and conditions governing use of the Rathermore website.",
};

export default function TermsPage() {
  return (
    <LegalClient
      eyebrow="Legal"
      title="Terms & Conditions"
      updated="December 2026"
      sections={termsSections}
    />
  );
}
