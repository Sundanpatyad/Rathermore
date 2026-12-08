"use client";

import { PageShell } from "@/components/shared/PageShell";
import { PageHero } from "@/components/shared/PageHero";
import { Faq } from "@/components/sections/Faq";
import { ServicesProcessInteractive } from "@/components/pages/ServicesProcessInteractive";
import { ServicesPartnerInteractive } from "@/components/pages/ServicesPartnerInteractive";
import { DisciplineShowcase } from "@/components/pages/DisciplineShowcase";

export function ServicesClient() {
  return (
    <PageShell>
      <PageHero page="services" />

      <DisciplineShowcase />

      <section className="wrap py-16 md:py-24">
        <ServicesPartnerInteractive />
        <ServicesProcessInteractive />
      </section>

      <Faq />
    </PageShell>
  );
}
