"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";

const SERVICES = ["Brand Strategy", "Web Design", "Marketing", "Content"] as const;
const EASE = [0.22, 1, 0.36, 1] as const;

const fieldBase: CSSProperties = {
  width: "100%",
  border: "none",
  outline: "none",
  background: "#EAE0CF",
  color: "#0A0A0A",
  fontFamily: "var(--font-manrope), var(--font-urbanist), sans-serif",
  fontWeight: 500,
  boxSizing: "border-box",
  transition: "box-shadow 0.25s ease, transform 0.25s ease, background-color 0.25s ease",
};

type ContactFormFieldsProps = {
  /** Desktop Figma form column uses denser spacing; mobile can pass "mobile". */
  density?: "desktop" | "mobile";
  className?: string;
  style?: CSSProperties;
};

const stagger = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.07, delayChildren: 0.05 },
  },
};

const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE } },
};

/**
 * Real HTML contact fields — replaces static Figma shapes so users can click & type.
 */
export function ContactFormFields({ density = "desktop", className, style }: ContactFormFieldsProps) {
  const reduce = useReducedMotion();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const compact = density === "mobile";
  const labelSize = compact ? 13 : 14;
  // ≥16px on touch layouts stops iOS Safari from zooming the page when a field is focused.
  const controlSize = compact ? 16 : 14;
  // 44px minimum keeps every control a comfortable tap target on touch screens.
  const controlH = 44;
  const labelGap = compact ? 6 : 8;
  const rowGap = compact ? 12 : 14;
  const radiusPill = 999;
  const padX = compact ? 16 : 20;

  const labelStyle: CSSProperties = {
    display: "block",
    marginBottom: labelGap,
    // Optical inset so labels line up with the text inside the pill controls on phones.
    paddingInline: compact ? 4 : 0,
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

  const Item = reduce ? "div" : motion.div;
  const itemProps = reduce ? {} : { variants: rise };

  return (
    <motion.form
      className={className}
      onSubmit={onSubmit}
      variants={reduce ? undefined : stagger}
      initial={reduce ? false : "hidden"}
      whileInView={reduce ? undefined : "show"}
      viewport={{ once: true, margin: "-40px" }}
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
      <Item
        {...itemProps}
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
      </Item>

      <Item {...itemProps}>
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
      </Item>

      <Item {...itemProps}>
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
      </Item>

      <Item {...itemProps}>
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
      </Item>

      <Item {...itemProps}>
        <motion.button
          type="submit"
          whileHover={reduce ? undefined : { scale: 1.015, y: -1 }}
          whileTap={reduce ? undefined : { scale: 0.985 }}
          transition={{ duration: 0.2, ease: EASE }}
          style={{
            height: controlH,
            borderRadius: radiusPill,
            border: "none",
            background: sent ? "#0A0A0A" : "#FF4C39",
            color: "#FFFFFF",
            fontSize: compact ? 15 : 16,
            fontWeight: 600,
            fontFamily: "var(--font-manrope), var(--font-urbanist), sans-serif",
            cursor: "pointer",
            width: "100%",
            transition: "background-color 0.3s ease",
          }}
        >
          {sent ? "Sent — thanks!" : "Submit"}
        </motion.button>
      </Item>
    </motion.form>
  );
}
