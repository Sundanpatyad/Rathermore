"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import { ChevronDown } from "lucide-react";

const SERVICES = ["Brand Strategy", "Web Design", "Marketing", "Content"] as const;

const fieldBase: CSSProperties = {
  width: "100%",
  border: "none",
  outline: "none",
  background: "#EAE0CF",
  color: "#0A0A0A",
  fontFamily: "var(--font-manrope), var(--font-urbanist), sans-serif",
  fontWeight: 500,
  boxSizing: "border-box",
};

type ContactFormFieldsProps = {
  /** Desktop Figma form column uses denser spacing; mobile can pass "mobile". */
  density?: "desktop" | "mobile";
  className?: string;
  style?: CSSProperties;
};

/**
 * Real HTML contact fields — replaces static Figma shapes so users can click & type.
 */
export function ContactFormFields({ density = "desktop", className, style }: ContactFormFieldsProps) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const compact = density === "mobile";
  const labelSize = compact ? 13 : 14;
  const controlSize = compact ? 13 : 14;
  const controlH = compact ? 40 : 44;
  const labelGap = compact ? 6 : 8;
  const rowGap = compact ? 12 : 14;
  const radiusPill = 999;
  const padX = compact ? 16 : 20;

  const labelStyle: CSSProperties = {
    display: "block",
    marginBottom: labelGap,
    fontSize: labelSize,
    fontWeight: 500,
    lineHeight: 1.2,
    color: "#0A0A0A",
    fontFamily: "var(--font-manrope), var(--font-urbanist), sans-serif",
  };

  const inputStyle: CSSProperties = {
    ...fieldBase,
    height: controlH,
    borderRadius: radiusPill,
    padding: `0 ${padX}px`,
    fontSize: controlSize,
    lineHeight: `${controlH}px`,
    verticalAlign: "middle",
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <form
      className={className}
      onSubmit={onSubmit}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: rowGap,
        width: "100%",
        pointerEvents: "auto",
        position: "relative",
        zIndex: 5,
        ...style,
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: compact ? "1fr" : "1fr 1fr",
          gap: compact ? rowGap : 16,
        }}
      >
        <div>
          <label style={labelStyle} htmlFor="rm-first-name">
            First Name
          </label>
          <input
            id="rm-first-name"
            name="firstName"
            type="text"
            autoComplete="given-name"
            placeholder="Please enter your name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="rm-contact-control"
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle} htmlFor="rm-last-name">
            Last Name
          </label>
          <input
            id="rm-last-name"
            name="lastName"
            type="text"
            autoComplete="family-name"
            placeholder="Please enter your last name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="rm-contact-control"
            style={inputStyle}
          />
        </div>
      </div>

      <div>
        <label style={labelStyle} htmlFor="rm-email">
          Email
        </label>
        <input
          id="rm-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Please enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rm-contact-control"
          style={inputStyle}
          required
        />
      </div>

      <div>
        <label style={labelStyle} htmlFor="rm-service">
          Select Service
        </label>
        <div style={{ position: "relative" }}>
          <select
            id="rm-service"
            name="service"
            value={service}
            onChange={(e) => setService(e.target.value)}
            className="rm-contact-control"
            style={{
              ...inputStyle,
              appearance: "none",
              WebkitAppearance: "none",
              paddingRight: padX + 28,
              color: service ? "#0A0A0A" : "#737373",
              cursor: "pointer",
            }}
          >
            <option value="" disabled>
              Select Service…
            </option>
            {SERVICES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink"
            style={{ right: padX - 2, width: 18, height: 18 }}
            strokeWidth={2.4}
            aria-hidden
          />
        </div>
      </div>

      <div>
        <label style={labelStyle} htmlFor="rm-message">
          Message
        </label>
        <textarea
          id="rm-message"
          name="message"
          placeholder="Type here..."
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="rm-contact-control"
          style={{
            ...fieldBase,
            minHeight: compact ? 92 : 100,
            borderRadius: 16,
            padding: `${compact ? 12 : 14}px ${padX}px`,
            fontSize: controlSize,
            lineHeight: 1.45,
            resize: "vertical",
          }}
        />
      </div>

      <button
        type="submit"
        style={{
          height: controlH,
          borderRadius: radiusPill,
          border: "none",
          background: "#FF4C39",
          color: "#FFFFFF",
          fontSize: compact ? 15 : 16,
          fontWeight: 600,
          fontFamily: "var(--font-manrope), var(--font-urbanist), sans-serif",
          cursor: "pointer",
          width: "100%",
        }}
      >
        {sent ? "Sent — thanks!" : "Submit"}
      </button>
    </form>
  );
}
