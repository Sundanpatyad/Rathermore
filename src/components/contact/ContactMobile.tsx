"use client";

import { ContactFormFields } from "@/components/contact/ContactFormFields";
import { Footer } from "@/components/layout/Footer";

/**
 * Phone layout for /contact — Figma has no contact mobile frame,
 * so this mirrors the desktop contact UI in a stacked responsive form.
 */
export function ContactMobile() {
  return (
    <div className="mx-auto w-full max-w-[430px] px-4 pb-16 pt-2 text-ink">
      <section className="pt-4 text-center">
        <h1 className="font-[family-name:var(--font-urbanist)] text-[34px] font-bold leading-[1.1] tracking-[-0.02em]">
          Contact Us Today
        </h1>
        <p className="mx-auto mt-3 max-w-[320px] text-[14px] font-medium leading-5 text-muted">
          Tell us about your project. We&apos;re thrilled that you&apos;re here! Let&apos;s make this as
          smooth and enjoyable as possible.
        </p>
      </section>

      <section className="mt-6">
        <ContactFormFields density="mobile" />
      </section>

      <div className="relative mt-8 aspect-square w-full overflow-hidden rounded-2xl">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/fills/8415459834fdece733a59c50f6bcdbe0b0cde754.png"
          alt=""
          className="h-full w-full object-cover"
        />
      </div>

      <section className="mt-12 text-center">
        <h2 className="font-[family-name:var(--font-urbanist)] text-[32px] font-bold leading-[1.15] tracking-[-0.02em]">
          We&apos;d love to hear
          <br />
          from you
        </h2>
        <div className="mt-6 grid gap-3">
          {[
            { title: "sales@nova.com", body: "Get pricing and plan details instantly" },
            { title: "support@sales.com", body: "Technical help when you need it most" },
            { title: "113 Road, New York", body: "Meet our team at our headquarters" },
            { title: "+1000 000 000", body: "Speak directly with a real person" },
          ].map((card) => (
            <div key={card.title} className="rounded-2xl bg-[#EAE0CF] px-5 py-5 text-left">
              <div className="text-[16px] font-bold">{card.title}</div>
              <div className="mt-1 text-[13px] font-medium leading-5 text-muted">{card.body}</div>
            </div>
          ))}
        </div>
      </section>
      <Footer mobileSubmitLabel="Send" />
    </div>
  );
}
