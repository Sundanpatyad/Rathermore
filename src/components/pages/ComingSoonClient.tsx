"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { cta } from "@/data/home";
import { PageShell } from "@/components/shared/PageShell";
import { MaskReveal } from "@/components/shared/KineticAnimations";

export function ComingSoonClient() {
  const [notified, setNotified] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotified(true);
  }

  return (
    <PageShell showCta={false}>
      <section className="wrap flex min-h-[72dvh] flex-col items-center justify-center py-16 text-center">
        <motion.div
          initial={{ scale: 0.88, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
        >
          <Image
            src={cta.image}
            alt=""
            width={160}
            height={160}
            className="rm-spin mx-auto h-[132px] w-[132px] object-contain md:h-[160px] md:w-[160px]"
          />
        </motion.div>

        <p className="mt-6 text-[13px] font-semibold uppercase tracking-[0.12em] text-brand">
          Upcoming Release
        </p>

        <MaskReveal className="mt-3">
          <h1 className="max-w-[760px] text-[40px] font-bold leading-[1.04] tracking-[-0.03em] sm:text-[60px] md:text-[72px]">
            Something sharper is on the way.
          </h1>
        </MaskReveal>

        <p className="mt-4 max-w-[48ch] text-[16px] font-medium leading-7 text-ash">
          We&apos;re crafting our next release. Leave your email and we&apos;ll send an invite the
          moment it goes live.
        </p>

        {notified ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 inline-flex items-center gap-2 rounded-pill bg-[#0A0A0A] px-6 py-3.5 text-[14px] font-semibold text-white"
          >
            <CheckCircle2 className="h-4 w-4 text-brand" />
            You&apos;re on the early-access list.
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 w-full max-w-[440px]">
            <label htmlFor="coming-soon-email" className="sr-only">
              Email address
            </label>
            <div className="flex w-full items-center rounded-pill bg-[#EAE0CF] p-1.5">
              <input
                id="coming-soon-email"
                required
                type="email"
                placeholder="you@company.com"
                className="h-11 w-full bg-transparent px-4 text-[16px] text-ink outline-none xl:text-[14px] placeholder:text-ash/65"
              />
              <button
                type="submit"
                className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-pill bg-cta px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#e04400]"
              >
                Notify Me
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}

        <Link
          href="/"
          className="mt-8 text-[14px] font-semibold text-ash underline underline-offset-4 hover:text-brand"
        >
          Back to Home
        </Link>
      </section>
    </PageShell>
  );
}
