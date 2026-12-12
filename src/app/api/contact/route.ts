import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ContactBody = {
  name?: string;
  email?: string;
  company?: string;
  services?: string[];
  budget?: string;
  message?: string;
  /** Honeypot: real people never fill it in. */
  website?: string;
};

const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

/**
 * Contact-page brief. Validates, logs, and — when RESEND_API_KEY and CONTACT_TO_EMAIL (or
 * LEADS_TO_EMAIL) are set — forwards the brief to the studio inbox.
 */
export async function POST(req: Request) {
  let body: ContactBody;
  try {
    body = (await req.json()) as ContactBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Bots that fill the hidden field get a quiet "ok" and nothing is sent.
  if (clip(body.website, 200)) return NextResponse.json({ ok: true });

  const name = clip(body.name, 120);
  const email = clip(body.email, 200).toLowerCase();
  const company = clip(body.company, 160);
  const budget = clip(body.budget, 60);
  const message = clip(body.message, 5000);
  const services = Array.isArray(body.services) ? body.services.slice(0, 10).map((s) => clip(s, 60)) : [];

  const errors: Record<string, string> = {};
  if (!name) errors.name = "Please tell us your name.";
  if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";
  if (message.length < 10) errors.message = "A line or two about the project helps us reply properly.";
  if (Object.keys(errors).length) {
    return NextResponse.json({ error: "Please check the highlighted fields.", errors }, { status: 400 });
  }

  const at = new Date().toISOString();
  console.info("[contact]", JSON.stringify({ name, email, company, services, budget, at }));

  const resendKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL || process.env.LEADS_TO_EMAIL;
  if (resendKey && to) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.LEADS_FROM_EMAIL || "Rathermore <onboarding@resend.dev>",
          to: [to],
          reply_to: email,
          subject: `New brief — ${name}${company ? ` (${company})` : ""}`,
          text: [
            `Name: ${name}`,
            `Email: ${email}`,
            `Company: ${company || "—"}`,
            `Services: ${services.join(", ") || "—"}`,
            `Budget: ${budget || "—"}`,
            "",
            message,
            "",
            `Sent: ${at}`,
          ].join("\n"),
        }),
      });
      if (!res.ok) console.error("[contact] resend failed", res.status, await res.text().catch(() => ""));
    } catch (err) {
      console.error("[contact] resend error", err);
    }
  }

  return NextResponse.json({ ok: true });
}
