"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { footer } from "@/data/site";
import { serviceDetails } from "@/data/pages";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/heroes/gsap";

const SERVICES = [...serviceDetails.map((s) => s.title), "Not sure yet"];
const BUDGETS = ["Under £5k", "£5k – £15k", "£15k – £40k", "£40k+"];

const STEPS = [
  { n: "01", t: "We read it properly", d: "A strategist reviews your brief — usually the same working day." },
  { n: "02", t: "A 30-minute call", d: "We dig into goals, numbers and constraints. No pitch deck." },
  { n: "03", t: "A clear proposal", d: "Scope, timeline and cost in writing, within a week." },
];

type Errors = Partial<Record<"name" | "email" | "message", string>>;
type Status = "idle" | "sending" | "sent" | "error";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Field({
  id,
  label,
  error,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="js-cb-in group/f relative">
      <label htmlFor={id} className="flex items-baseline justify-between font-inter text-[11px] uppercase tracking-[0.18em] text-[var(--rm-text-soft)]">
        <span>{label}</span>
        {optional ? <span className="normal-case tracking-normal opacity-70">Optional</span> : null}
      </label>
      {children}
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
          error ? "scale-x-100 bg-red-500" : "scale-x-0 bg-[var(--brand)] group-focus-within/f:scale-x-100"
        }`}
      />
      {error ? (
        <p id={`${id}-err`} className="absolute -bottom-6 left-0 text-[12px] text-red-500">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const inputCls =
  "mt-3 block w-full border-0 border-b border-[var(--rm-line)] bg-transparent pb-3 font-sans text-[18px] text-[var(--rm-text)] outline-none placeholder:text-[var(--rm-text-soft)]/60 md:text-[22px]";

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`min-h-[44px] rounded-full border px-4 text-[14px] font-medium transition-[background-color,color,border-color] duration-300 md:px-5 md:text-[15px] ${
        on
          ? "border-[var(--brand)] bg-[var(--brand)] text-white"
          : "border-[var(--rm-line)] text-[var(--rm-text)] hover:border-[var(--rm-text)]"
      }`}
    >
      {children}
    </button>
  );
}

/**
 * The brief: direct lines and what happens next on the left (sticky on desktop), a calm
 * underline form on the right that posts to /api/contact with inline validation.
 */
export function CtBrief() {
  const root = useRef<HTMLElement>(null);
  const [services, setServices] = useState<string[]>([]);
  const [budget, setBudget] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverMsg, setServerMsg] = useState("");
  const [sentName, setSentName] = useState("");

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".js-cb-side > *", {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: root.current, start: "top 75%" },
      });
      gsap.from(".js-cb-in", {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.07,
        scrollTrigger: { trigger: ".js-cb-form", start: "top 80%" },
      });
    },
    { scope: root },
  );

  const toggle = (s: string) => setServices((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const fd = new FormData(e.currentTarget);
    const data = {
      name: String(fd.get("name") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
      company: String(fd.get("company") ?? "").trim(),
      message: String(fd.get("message") ?? "").trim(),
      website: String(fd.get("website") ?? ""),
      services,
      budget,
    };

    const next: Errors = {};
    if (!data.name) next.name = "Please tell us your name.";
    if (!EMAIL_RE.test(data.email)) next.email = "Enter a valid email address.";
    if (data.message.length < 10) next.message = "A line or two about the project helps us reply properly.";
    setErrors(next);
    if (Object.keys(next).length) {
      const first = Object.keys(next)[0];
      document.getElementById(`ct-${first}`)?.focus();
      return;
    }

    setStatus("sending");
    setServerMsg("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; errors?: Errors };
      if (!res.ok) {
        setErrors(json.errors ?? {});
        setServerMsg(json.error ?? "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
      setSentName(data.name.split(" ")[0]);
      setStatus("sent");
    } catch {
      setServerMsg("We couldn’t reach the server. Check your connection and try again.");
      setStatus("error");
    }
  };

  const { email, phone, hours } = footer.contact;
  const socials = footer.columns.find((c) => c.title === "Social Links")?.links ?? [];

  return (
    <section
      ref={root}
      id="contact-content"
      className="relative px-5 pb-24 pt-6 sm:px-6 md:px-10 md:pb-32 md:pt-10 lg:px-[100px]"
    >
      <div className="grid gap-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-24">
        {/* left: direct lines + process */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="js-cb-side flex flex-col">
            <p className="font-inter text-[11px] uppercase tracking-[0.2em] text-[var(--rm-text-soft)] md:text-[12px]">
              01 — Direct lines
            </p>
            <dl className="mt-6 divide-y divide-[var(--rm-line)] border-y border-[var(--rm-line)]">
              {[
                { k: "New business", v: email, href: `mailto:${email}` },
                { k: "Call the studio", v: phone, href: `tel:${phone.replace(/\s/g, "")}` },
                { k: "Studio hours", v: hours },
              ].map((row) => (
                <div key={row.k} className="flex flex-col gap-1 py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                  <dt className="text-[14px] text-[var(--rm-text-soft)]">{row.k}</dt>
                  <dd className="text-[17px] font-medium md:text-[18px]">
                    {row.href ? (
                      <a href={row.href} className="transition-colors hover:text-[var(--brand)]">
                        {row.v}
                      </a>
                    ) : (
                      row.v
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-14 font-inter text-[11px] uppercase tracking-[0.2em] text-[var(--rm-text-soft)] md:text-[12px]">
              02 — What happens next
            </p>
            <ol className="mt-6 flex flex-col gap-6">
              {STEPS.map((s) => (
                <li key={s.n} className="grid grid-cols-[44px_1fr] gap-3">
                  <span className="font-inter text-[13px] text-[var(--brand)]">{s.n}</span>
                  <div>
                    <p className="text-[17px] font-medium md:text-[18px]">{s.t}</p>
                    <p className="mt-1 text-[14px] leading-[1.55] text-[var(--rm-text-soft)] md:text-[15px]">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>

            {socials.length ? (
              <div className="mt-14 flex flex-wrap gap-x-6 gap-y-2 font-inter text-[12px] uppercase tracking-[0.16em]">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[var(--rm-text-soft)] transition-colors hover:text-[var(--rm-text)]"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
        </aside>

        {/* right: the form */}
        <div className="js-cb-form relative">
          {status === "sent" ? (
            <div role="status" className="flex min-h-[520px] flex-col justify-center rounded-[28px] bg-[var(--rm-sand)] p-8 md:p-14">
              <span className="flex size-14 items-center justify-center rounded-full bg-[var(--brand)] text-[24px] text-white">✓</span>
              <h2 className="mt-8 font-sans text-[clamp(34px,4vw,56px)] leading-[1.05] tracking-[-0.03em]">
                Thanks{sentName ? `, ${sentName}` : ""}. <br />
                <span className="italic text-[var(--brand)]">Brief received.</span>
              </h2>
              <p className="mt-5 max-w-[440px] text-[16px] leading-[1.6] text-[var(--rm-text-soft)]">
                We’ll come back to you within one working day. If it’s urgent, call us on{" "}
                <a href={`tel:${phone.replace(/\s/g, "")}`} className="text-[var(--rm-text)] underline underline-offset-4">
                  {phone}
                </a>
                .
              </p>
            </div>
          ) : (
            <form noValidate onSubmit={onSubmit} className="flex flex-col gap-12" aria-describedby={serverMsg ? "ct-server" : undefined}>
              <div className="js-cb-in">
                <p className="font-inter text-[11px] uppercase tracking-[0.2em] text-[var(--rm-text-soft)] md:text-[12px]">
                  03 — Tell us about the project
                </p>
                <h2 className="mt-4 font-sans text-[clamp(30px,3.4vw,52px)] leading-[1.05] tracking-[-0.03em]">
                  A few details and we’ll take it from there.
                </h2>
              </div>

              <div className="grid gap-12 md:grid-cols-2 md:gap-10">
                <Field id="ct-name" label="Your name" error={errors.name}>
                  <input
                    id="ct-name"
                    name="name"
                    autoComplete="name"
                    placeholder="Jane Smith"
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? "ct-name-err" : undefined}
                    className={inputCls}
                  />
                </Field>
                <Field id="ct-email" label="Email" error={errors.email}>
                  <input
                    id="ct-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="jane@company.com"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "ct-email-err" : undefined}
                    className={inputCls}
                  />
                </Field>
              </div>

              <Field id="ct-company" label="Company or website" optional>
                <input id="ct-company" name="company" autoComplete="organization" placeholder="company.com" className={inputCls} />
              </Field>

              <fieldset className="js-cb-in">
                <legend className="font-inter text-[11px] uppercase tracking-[0.18em] text-[var(--rm-text-soft)]">
                  What do you need? <span className="normal-case tracking-normal opacity-70">— pick any</span>
                </legend>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {SERVICES.map((s) => (
                    <Chip key={s} on={services.includes(s)} onClick={() => toggle(s)}>
                      {s}
                    </Chip>
                  ))}
                </div>
              </fieldset>

              <fieldset className="js-cb-in">
                <legend className="font-inter text-[11px] uppercase tracking-[0.18em] text-[var(--rm-text-soft)]">Budget</legend>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {BUDGETS.map((b) => (
                    <Chip key={b} on={budget === b} onClick={() => setBudget(budget === b ? "" : b)}>
                      {b}
                    </Chip>
                  ))}
                </div>
              </fieldset>

              <Field id="ct-message" label="About the project" error={errors.message}>
                <textarea
                  id="ct-message"
                  name="message"
                  rows={4}
                  placeholder="Where you are now, where you want to be, and any deadlines."
                  aria-invalid={!!errors.message}
                  aria-describedby={errors.message ? "ct-message-err" : undefined}
                  className={`${inputCls} resize-none leading-[1.45]`}
                />
              </Field>

              {/* honeypot */}
              <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label htmlFor="ct-website">Website</label>
                <input id="ct-website" name="website" tabIndex={-1} autoComplete="off" />
              </div>

              <div className="js-cb-in flex flex-col gap-5 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-[340px] text-[13px] leading-[1.55] text-[var(--rm-text-soft)]">
                  We only use your details to reply to this enquiry. See our{" "}
                  <a href="/privacy-policy" className="underline underline-offset-4 hover:text-[var(--rm-text)]">
                    privacy policy
                  </a>
                  .
                </p>
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="group relative inline-flex h-[60px] shrink-0 items-center justify-center gap-3 overflow-hidden rounded-full bg-[var(--rm-text)] px-9 text-[16px] font-medium text-[var(--rm-page)] transition-opacity disabled:opacity-70"
                >
                  <span className="absolute inset-0 translate-y-full rounded-full bg-[var(--brand)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0" />
                  <span className="relative">{status === "sending" ? "Sending…" : "Send the brief"}</span>
                  <span aria-hidden className="relative transition-transform duration-500 group-hover:translate-x-1">
                    →
                  </span>
                </button>
              </div>

              {serverMsg ? (
                <p id="ct-server" role="alert" className="-mt-6 text-[14px] text-red-500">
                  {serverMsg}
                </p>
              ) : null}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
