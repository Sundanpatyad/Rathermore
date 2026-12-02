import type { Metadata } from "next";
import { privacySections } from "@/data/pages";
import { LegalClient } from "@/components/pages/LegalClient";

export const metadata: Metadata = {
  title: "Privacy Policy — Rathermore",
  description: "How Rathermore collects, uses, and protects personal information.",
};

export default function PrivacyPolicyPage() {
  return (
    <LegalClient
      eyebrow="Legal"
      title="Privacy Policy"
      updated="December 2026"
      sections={privacySections}
    />
  );
}
