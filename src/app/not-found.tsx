import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cta } from "@/data/home";
import { PageShell } from "@/components/shared/PageShell";
import { MaskReveal } from "@/components/shared/KineticAnimations";

export default function NotFound() {
  return (
    <PageShell showCta={false}>
      <section className="wrap flex min-h-[72dvh] flex-col items-center justify-center py-16 text-center">
        <div className="relative flex items-center justify-center">
          <span className="font-[family-name:var(--font-urbanist)] text-[110px] font-bold leading-none tracking-[-0.05em] text-[#EAE0CF] sm:text-[180px] md:text-[220px]">
            404
          </span>
          <Image
            src={cta.image}
            alt=""
            width={140}
            height={140}
            className="rm-spin absolute h-20 w-20 object-contain sm:h-28 sm:w-28"
          />
        </div>

        <MaskReveal className="mt-4">
          <h1 className="text-[34px] font-bold leading-[1.08] tracking-[-0.03em] sm:text-[48px]">
            This page took a wrong turn.
          </h1>
        </MaskReveal>

        <p className="mt-3 max-w-[42ch] text-[16px] font-medium leading-6 text-ash">
          The page you&apos;re looking for doesn&apos;t exist or moved. Let&apos;s get you back to
          the work.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex h-12 items-center gap-2 rounded-pill bg-cta px-6 text-[15px] font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
          >
            Back to Home
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href="/work"
            className="inline-flex h-12 items-center rounded-pill border border-ink/20 bg-white px-6 text-[15px] font-semibold text-ink transition-colors hover:border-ink"
          >
            Selected Work
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
