"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CheckCircle2, ChevronDown, MapPin, X } from "lucide-react";
import { careerPerks, careerRoles, type CareerRole } from "@/data/pages";
import { PageShell } from "@/components/shared/PageShell";
import {
  MagneticTiltCard,
  MaskReveal,
  ParallaxFrame
} from "@/components/shared/KineticAnimations";
import { Reveal } from "@/components/ui/Reveal";

const DEPARTMENTS = ["All", "Design", "Strategy", "Engineering", "Growth"] as const;

export function CareerClient() {
  const [dept, setDept] = useState<(typeof DEPARTMENTS)[number]>("All");
  const [openRole, setOpenRole] = useState<string | null>(careerRoles[0].id);
  const [applyingRole, setApplyingRole] = useState<CareerRole | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const roles =
    dept === "All" ? careerRoles : careerRoles.filter((r) => r.department === dept);

  function handleApply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
  }

  return (
    <PageShell showCta={false}>
      {/* Hero */}
      <section className="wrap pb-10 pt-12 md:pt-20">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-pill bg-[#EAE0CF] px-4 py-1.5 text-[13px] font-semibold uppercase tracking-[0.08em]">
            <span className="h-2 w-2 rounded-full bg-brand" />
            Careers at Rathermore
          </span>
        </Reveal>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <MaskReveal>
            <h1 className="text-[44px] font-bold leading-[1.02] tracking-[-0.03em] sm:text-[64px] lg:text-[78px]">
              Not made
              <br />
              to fit the mould.
            </h1>
          </MaskReveal>
          <Reveal delay={0.1}>
            <p className="text-[16px] font-medium leading-7 text-ash md:text-[18px]">
              We value the question nobody thought to ask, the perspective nobody expected and the
              courage to try something unfamiliar. Come as you are. Bring something only you can.
            </p>
          </Reveal>
        </div>

        <ParallaxFrame className="mt-10 aspect-[16/9] w-full rounded-[28px] bg-ink md:aspect-[16/7]">
          <Image
            src="/images/about/team-group.webp"
            alt="Team Rathermore collaborating"
            fill
            priority
            className="object-cover"
            sizes="1200px"
          />
        </ParallaxFrame>
      </section>

      {/* Perks Bento */}
      <section className="wrap py-12 md:py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {careerPerks.map((perk, idx) => (
            <Reveal key={perk.title} delay={idx * 0.06}>
              <MagneticTiltCard
                maxTilt={5}
                className={`h-full rounded-[24px] p-6 ${idx === 0 ? "bg-brand text-white" : "bg-[#EAE0CF] text-ink"
                  }`}
              >
                <span
                  className={`text-[12px] font-semibold uppercase tracking-widest ${idx === 0 ? "text-white/75" : "text-brand"
                    }`}
                >
                  0{idx + 1}
                </span>
                <h2 className="mt-3 text-[20px] font-bold leading-snug">{perk.title}</h2>
                <p
                  className={`mt-2 text-[14px] font-medium leading-6 ${idx === 0 ? "text-white/90" : "text-ash"
                    }`}
                >
                  {perk.body}
                </p>
              </MagneticTiltCard>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Open Roles Filter & Accordion */}
      <section className="wrap pb-24 pt-4">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-brand">
              Open Positions
            </p>
            <h2 className="mt-2 text-[34px] font-bold tracking-[-0.02em] md:text-[48px]">
              Find your seat at the table
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {DEPARTMENTS.map((d) => {
              const on = dept === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDept(d)}
                  className={`relative h-10 rounded-pill px-4 text-[14px] font-semibold transition-colors ${on ? "text-white" : "bg-white text-ink hover:bg-[#EAE0CF]"
                    }`}
                >
                  {on ? (
                    <motion.span
                      layoutId="career-dept-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-pill bg-ink"
                    />
                  ) : null}
                  <span className="relative z-10">{d}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-8 space-y-4">
          <AnimatePresence mode="popLayout">
            {roles.map((role) => {
              const open = openRole === role.id;
              return (
                <motion.div
                  layout
                  key={role.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.3 }}
                  className={`overflow-hidden rounded-[24px] transition-colors ${open ? "bg-[#0A0A0A] text-white" : "bg-white text-ink"
                    }`}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenRole(open ? null : role.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-6 text-left md:px-8"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold uppercase tracking-wider">
                        <span className="rounded-pill bg-brand px-3 py-0.5 text-white">
                          {role.department}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 ${open ? "text-white/65" : "text-muted"
                            }`}
                        >
                          <MapPin className="h-3.5 w-3.5" />
                          {role.location} · {role.type}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-[22px] font-bold tracking-[-0.01em] md:text-[26px]">
                        {role.title}
                      </h3>
                    </div>

                    <span
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${open ? "bg-white text-ink" : "bg-ink text-white"
                        }`}
                    >
                      <ChevronDown
                        className={`h-5 w-5 transition-transform duration-300 ${open ? "rotate-180" : ""
                          }`}
                      />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {open ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-white/10 px-6 pb-8 pt-6 md:px-8">
                          <p className="max-w-[740px] text-[15px] font-medium leading-6 text-white/80">
                            {role.summary}
                          </p>
                          <div className="mt-6 grid gap-6 md:grid-cols-2">
                            <div>
                              <p className="text-[12px] font-semibold uppercase tracking-widest text-brand">
                                What you&apos;ll do
                              </p>
                              <ul className="mt-3 space-y-2 text-[14px] leading-6 text-white/85">
                                {role.responsibilities.map((item) => (
                                  <li key={item}>• {item}</li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <p className="text-[12px] font-semibold uppercase tracking-widest text-brand">
                                What we look for
                              </p>
                              <ul className="mt-3 space-y-2 text-[14px] leading-6 text-white/85">
                                {role.requirements.map((item) => (
                                  <li key={item}>• {item}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="mt-7">
                            <button
                              type="button"
                              onClick={() => {
                                setSubmitted(false);
                                setApplyingRole(role);
                              }}
                              className="inline-flex h-12 items-center gap-2 rounded-pill bg-cta px-6 text-[15px] font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5"
                            >
                              Apply for this role
                              <ArrowUpRight className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </section>

      {/* Quick Apply Modal */}
      <AnimatePresence>
        {applyingRole ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setApplyingRole(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 px-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 12 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              className="relative max-h-[calc(100dvh-32px)] w-full max-w-[480px] overflow-y-auto overscroll-contain rounded-[28px] bg-cream p-6 text-ink shadow-2xl sm:p-7 md:p-8"
            >
              <button
                type="button"
                aria-label="Close application form"
                onClick={() => setApplyingRole(null)}
                className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-white text-ink hover:bg-ink hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              {submitted ? (
                <div className="py-6 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-brand" />
                  <h3 className="mt-4 text-[24px] font-bold">Application Received</h3>
                  <p className="mt-2 text-[14px] font-medium leading-6 text-ash">
                    Thanks for applying for{" "}
                    <span className="font-bold text-ink">{applyingRole.title}</span>. Our team
                    reviews every portfolio personally and replies within 5 business days.
                  </p>
                  <button
                    type="button"
                    onClick={() => setApplyingRole(null)}
                    className="mt-6 h-11 rounded-pill bg-ink px-6 text-[14px] font-semibold text-white"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApply} className="space-y-4">
                  <div>
                    <span className="text-[12px] font-semibold uppercase tracking-widest text-brand">
                      {applyingRole.department}
                    </span>
                    <h3 className="mt-1 text-[24px] font-bold leading-tight">
                      {applyingRole.title}
                    </h3>
                  </div>
                  <input
                    required
                    type="text"
                    placeholder="Your full name"
                    className="h-12 w-full rounded-pill bg-[#EAE0CF] px-5 text-[16px] outline-none xl:text-[14px] placeholder:text-muted"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email address"
                    className="h-12 w-full rounded-pill bg-[#EAE0CF] px-5 text-[16px] outline-none xl:text-[14px] placeholder:text-muted"
                  />
                  <input
                    required
                    type="url"
                    placeholder="Portfolio / LinkedIn / GitHub URL"
                    className="h-12 w-full rounded-pill bg-[#EAE0CF] px-5 text-[16px] outline-none xl:text-[14px] placeholder:text-muted"
                  />
                  <textarea
                    rows={3}
                    placeholder="Why Rathermore? (2–3 sentences)"
                    className="w-full resize-none rounded-2xl bg-[#EAE0CF] px-5 py-3.5 text-[16px] outline-none xl:text-[14px] placeholder:text-muted"
                  />
                  <button
                    type="submit"
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-pill bg-cta text-[15px] font-semibold text-white transition-colors hover:bg-[#e04400]"
                  >
                    Submit Application
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </PageShell>
  );
}
