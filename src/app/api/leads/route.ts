import { NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type LeadBody = {
  email?: string;
  source?: string;
};

/**
 * Lightweight lead endpoint for the hero email capture.
 * Validates + acknowledges. Wire RESEND_API_KEY later for mailbox delivery.
 */
export async function POST(req: Request) {
  let body: LeadBody;
  try {
    body = (await req.json()) as LeadBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();
  const source = String(body.source ?? "unknown").slice(0, 64);

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  // Durable enough for now: structured server log (Vercel / hosting logs).
  console.info("[lead]", JSON.stringify({ email, source, at: new Date().toISOString() }));

  const resendKey = process.env.RESEND_API_KEY;
  const to = process.env.LEADS_TO_EMAIL || process.env.CONTACT_TO_EMAIL;

  if (resendKey && to) {
    try {
      const sendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.LEADS_FROM_EMAIL || "Rathermore <onboarding@resend.dev>",
          to: [to],
          subject: `New hero lead — ${email}`,
          text: `New lead from ${source}\n\nEmail: ${email}\nTime: ${new Date().toISOString()}`,
        }),
      });
      if (!sendRes.ok) {
        const detail = await sendRes.text().catch(() => "");
        console.error("[lead] resend failed", sendRes.status, detail);
      }
    } catch (err) {
      console.error("[lead] resend error", err);
    }
  }

  return NextResponse.json({ ok: true });
}
