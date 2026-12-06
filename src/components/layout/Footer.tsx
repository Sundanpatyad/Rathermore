"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { footer } from "@/data/site";
import { ArrowUpRight } from "@/components/ui/Icons";

export function Footer({
  submitLabel = "Subscribe",
  mobileSubmitLabel,
}: {
  submitLabel?: string;
  mobileSubmitLabel?: string;
}) {
  const [sent, setSent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <footer id="contact" className="bg-footer text-white">
      <div className="wrap-wide grid gap-6 py-8 md:grid-cols-[1.1fr_0.9fr] md:gap-14 md:py-20">
        <div>
          <Image
            src="/images/brand/wordmark-footer.png"
            alt="rathermore"
            width={220}
            height={34}
            className="h-8 w-auto"
          />
          <p className="mt-3 max-w-[420px] text-[14px] font-medium leading-6 text-white/80 md:mt-5 md:text-[15px] md:leading-6">
            {footer.blurb}
          </p>
        </div>
        <form onSubmit={onSubmit} className="md:pt-1">
          <p className="text-[18px] font-semibold leading-7">{footer.formTitle}</p>
          <div className="mt-4 flex h-14 items-center rounded-pill border border-white/25 bg-input pl-5 pr-1.5">
            <label className="sr-only" htmlFor="footer-email">
              Email
            </label>
            <input
              id="footer-email"
              name="email"
              type="email"
              required
              placeholder={footer.emailPlaceholder}
              className="h-full w-full min-w-0 bg-transparent text-[16px] text-white md:text-[15px] outline-none placeholder:text-white/50"
            />
            <button
              type="submit"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-pill bg-cta px-5 text-[16px] font-semibold leading-6 text-white"
            >
              <span className={mobileSubmitLabel ? "hidden md:inline" : undefined}>{submitLabel}</span>
              {mobileSubmitLabel ? <span className="md:hidden">{mobileSubmitLabel}</span> : null}
              <ArrowUpRight />
            </button>
          </div>
          <p className="mt-3 text-[13px] leading-5 text-white/55">
            {sent ? "Thanks — we'll be in touch." : footer.formNote}
          </p>
        </form>
      </div>

      <div className="wrap-wide grid grid-cols-2 gap-x-4 gap-y-8 pb-8 text-[14px] leading-5 sm:grid-cols-3 md:gap-x-6 md:pb-14 md:text-[15px] md:leading-6 xl:grid-cols-6">
        {footer.columns.map((column) => (
          <div key={column.title}>
            <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-white/45 md:text-[13px] md:normal-case md:tracking-normal">{column.title}</p>
            <ul className="mt-3 space-y-1 md:mt-4 md:space-y-3">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="inline-flex min-h-9 items-center text-[14px] font-medium leading-5 hover:text-brand md:min-h-0 md:text-[15px] md:leading-6">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="col-span-2 sm:col-span-1">
          <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-white/45 md:text-[13px] md:normal-case md:tracking-normal">{footer.contact.title}</p>
          <ul className="mt-3 space-y-3 break-words text-[14px] leading-5 md:mt-4 md:space-y-4 md:text-[15px] md:leading-6">
            <li>
              <a href={`tel:${footer.contact.phone.replace(/\s/g, "")}`} className="font-semibold">
                {footer.contact.phone}
              </a>
              <p className="text-[13px] text-white/55">{footer.contact.hours}</p>
            </li>
            <li>
              <a href={`mailto:${footer.contact.email}`} className="font-semibold">
                {footer.contact.email}
              </a>
              <p className="text-[13px] text-white/55">{footer.contact.emailNote}</p>
            </li>
            <li>
              <a href={`mailto:${footer.contact.press}`} className="font-semibold">
                {footer.contact.press}
              </a>
              <p className="text-[13px] text-white/55">{footer.contact.pressNote}</p>
            </li>
          </ul>
        </div>
      </div>

      <div className="overflow-hidden px-4 pb-2 md:px-8">
        <Image
          src="/images/brand/wordmark-footer.png"
          alt=""
          width={2030}
          height={318}
          className="h-auto w-full"
        />
      </div>
    </footer>
  );
}
