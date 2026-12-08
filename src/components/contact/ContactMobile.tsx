"use client";

import { ContactFormFields } from "@/components/contact/ContactFormFields";
import { Footer } from "@/components/layout/Footer";
import { PageHero } from "@/components/shared/PageHero";

const CONTACT_CARDS = [
  { title: "sales@nova.com", body: "Get pricing and plan details instantly" },
  { title: "support@sales.com", body: "Technical help when you need it most" },
  { title: "113 Road, New York", body: "Meet our team at our headquarters" },
  { title: "+1000 000 000", body: "Speak directly with a real person" },
];

/**
 * Phone + tablet layout for /contact — Figma has no contact mobile frame,
 * so this mirrors the desktop contact UI in a stacked responsive form
 * (form + photo side by side from md up, contact cards 2×2).
 */
export function ContactMobile() {
  return (
    <div className="text-ink">
      <PageHero page="contact" />
      <div className="mx-auto w-full max-w-[430px] px-4 pb-16 pt-2 sm:max-w-[640px] sm:px-6 md:max-w-[960px] md:px-8 md:pb-24">
        <section className="pt-4 text-center md:pt-10">
          <h2 className="font-[family-name:var(--font-urbanist)] text-[34px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[52px]">
            Contact Us Today
          </h2>
          <p className="mx-auto mt-3 max-w-[320px] text-balance text-[14px] font-medium leading-5 text-muted md:max-w-[480px] md:text-[16px] md:leading-6">
            Tell us about your project. We&apos;re thrilled that you&apos;re here! Let&apos;s make this as
            smooth and enjoyable as possible.
          </p>
        </section>

        <div className="mt-6 grid gap-8 md:mt-10 md:grid-cols-[1.15fr_0.85fr] md:items-stretch md:gap-8">
          <section>
            <ContactFormFields density="mobile" />
          </section>

          <div className="relative aspect-square w-full overflow-hidden rounded-2xl md:aspect-auto md:min-h-full md:rounded-[24px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/fills/8415459834fdece733a59c50f6bcdbe0b0cde754.png"
              alt=""
              className="h-full w-full object-cover md:absolute md:inset-0"
            />
          </div>
        </div>

        <section className="mt-12 text-center md:mt-20">
          <h2 className="font-[family-name:var(--font-urbanist)] text-[32px] font-bold leading-[1.15] tracking-[-0.02em] md:text-[44px]">
            We&apos;d love to hear
            <br />
            from you
          </h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 md:mt-10 md:gap-4">
            {CONTACT_CARDS.map((card) => (
              <div key={card.title} className="rounded-2xl bg-[#EAE0CF] px-5 py-5 text-left md:px-6 md:py-6">
                <div className="break-words text-[16px] font-bold md:text-[18px]">{card.title}</div>
                <div className="mt-1 text-[13px] font-medium leading-5 text-muted md:text-[14px]">{card.body}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <Footer mobileSubmitLabel="Send" />
    </div>
  );
}
