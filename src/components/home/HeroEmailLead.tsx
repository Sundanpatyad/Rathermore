"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";

type HeroEmailLeadProps = {
  className?: string;
  style?: CSSProperties;
  /** Visual tone over the red hero portrait. */
  tone?: "on-dark" | "on-light";
};

/**
 * Hero lead capture — email pill aligned with existing Start-your-project CTA chrome.
 */
export function HeroEmailLead({
  className = "",
  style,
  tone = "on-dark",
}: HeroEmailLeadProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  const onDark = tone === "on-dark";

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = email.trim();
    if (!value) return;

    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, source: "hero" }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Something went wrong. Try again.");
        return;
      }
      setStatus("ok");
      setMessage("Thanks — we’ll be in touch shortly.");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  if (status === "ok") {
    return (
      <div
        className={`inline-flex min-h-[52px] items-center gap-2 rounded-full px-5 text-[14px] font-semibold ${
          onDark
            ? "bg-white text-[#FC5D02] shadow-[0_8px_22px_rgba(0,0,0,0.2)]"
            : "bg-ink text-white"
        } ${className}`}
        style={style}
        role="status"
      >
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        {message}
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className={`w-full max-w-[440px] ${className}`}
      style={style}
    >
      <label htmlFor="hero-lead-email" className="sr-only">
        Work email
      </label>
      <div
        className={`flex h-[52px] items-center gap-1.5 rounded-full p-1.5 ${
          onDark
            ? "bg-black/45 ring-1 ring-white/60 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] backdrop-blur-md"
            : "bg-[#EAE0CF]"
        }`}
      >
        <input
          id="hero-lead-email"
          type="email"
          name="email"
          required
          autoComplete="email"
          inputMode="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          disabled={status === "loading"}
          className={`rm-hero-lead-input h-full min-w-0 flex-1 bg-transparent px-4 text-[15px] font-medium outline-none xl:text-[14px] ${
            onDark
              ? "text-white caret-white placeholder:text-white/85"
              : "text-ink placeholder:text-ash/65"
          }`}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="inline-flex h-full shrink-0 items-center gap-1.5 rounded-full bg-white px-5 text-[14px] font-semibold text-[#FC5D02] shadow-[0_6px_16px_rgba(0,0,0,0.18)] transition hover:bg-[#fff6f0] disabled:opacity-70"
        >
          {status === "loading" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              Get started
              <ArrowUpRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
      {status === "error" && message ? (
        <p className="mt-2 px-2 text-[12px] font-medium text-white/85">{message}</p>
      ) : null}
    </form>
  );
}
