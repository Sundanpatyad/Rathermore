"use client";

import { ChevronDown } from "lucide-react";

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

      <section className="mt-8 space-y-4">
        <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
          <Field label="First Name" placeholder="Please enter your name" />
          <Field label="Last Name" placeholder="Please enter your last name" />
        </div>
        <Field label="Email" placeholder="Please enter your email" type="email" />
        <div>
          <label className="mb-2 block text-[14px] font-medium">Select Service</label>
          <div className="relative">
            <select
              defaultValue=""
              className="h-12 w-full appearance-none rounded-full border-0 bg-[#EAE0CF] px-5 pr-12 text-[14px] text-muted outline-none"
            >
              <option value="" disabled>
                Select Service…
              </option>
              <option>Brand Strategy</option>
              <option>Web Design</option>
              <option>Marketing</option>
              <option>Content</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink"
              strokeWidth={2.4}
              aria-hidden
            />
          </div>
        </div>
        <div>
          <label className="mb-2 block text-[14px] font-medium">Message</label>
          <textarea
            placeholder="Type here..."
            rows={5}
            className="w-full resize-none rounded-2xl border-0 bg-[#EAE0CF] px-5 py-4 text-[14px] text-ink outline-none placeholder:text-muted"
          />
        </div>
        <button
          type="button"
          className="flex h-12 w-full items-center justify-center rounded-full bg-[#FF4C39] text-[16px] font-semibold text-white"
        >
          Submit
        </button>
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
    </div>
  );
}

function Field({
  label,
  placeholder,
  type = "text",
}: {
  label: string;
  placeholder: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-[14px] font-medium">{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        className="h-12 w-full rounded-full border-0 bg-[#EAE0CF] px-5 text-[14px] text-ink outline-none placeholder:text-muted"
      />
    </div>
  );
}
