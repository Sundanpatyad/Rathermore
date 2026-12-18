"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Theme = "light" | "dark";

const ThemeContext = createContext<{ theme: Theme; toggle: () => void }>({
  theme: "light",
  toggle: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

/** Runs before paint so the saved theme does not flash the wrong colors. */
export const themeBootScript = `(function(){try{var t=localStorage.getItem("rm-theme");if(t!=="dark"&&t!=="light")t="light";document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}})();`;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const current = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    setTheme(current);
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("rm-theme", next);
    } catch {
      /* private mode */
    }
    setTheme(next);
  };

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

/**
 * Light/dark switch: a pill track showing both a sun and a moon, with a knob that slides across
 * and carries the active icon. Exposed to assistive tech as a switch ("Dark mode", on/off).
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
      className={`group relative inline-flex h-[36px] w-[66px] shrink-0 items-center rounded-full border p-[3px] outline-none transition-[background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] focus-visible:ring-2 focus-visible:ring-[#FC5D02] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${
        dark
          ? "border-white/15 bg-[#1b1b1b] shadow-[inset_0_1px_2px_rgba(0,0,0,.6)]"
          : "border-black/10 bg-[#efe9e1] shadow-[inset_0_1px_2px_rgba(0,0,0,.08)]"
      } ${className}`}
    >
      {/* resting icons on the track */}
      <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-between px-[10px]">
        <SunIcon className={`h-[14px] w-[14px] transition-opacity duration-300 ${dark ? "text-white/45 opacity-100" : "opacity-0"}`} />
        <MoonIcon className={`h-[13px] w-[13px] transition-opacity duration-300 ${dark ? "opacity-0" : "text-black/40 opacity-100"}`} />
      </span>

      {/* sliding knob carrying the active icon */}
      <span
        aria-hidden
        className={`relative grid h-[28px] w-[28px] place-items-center rounded-full transition-[transform,background-color,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-active:scale-90 ${
          dark
            ? "translate-x-[30px] bg-[#2e2e2e] shadow-[0_2px_6px_rgba(0,0,0,.5),inset_0_1px_0_rgba(255,255,255,.08)]"
            : "translate-x-0 bg-white shadow-[0_2px_6px_rgba(0,0,0,.15)]"
        }`}
      >
        <SunIcon
          className={`absolute h-[15px] w-[15px] text-[#FC5D02] transition-[opacity,transform] duration-500 ${
            dark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"
          }`}
        />
        <MoonIcon
          className={`absolute h-[14px] w-[14px] text-[#f3efe8] transition-[opacity,transform] duration-500 ${
            dark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
          }`}
        />
      </span>
    </button>
  );
}

function SunIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="4.2" fill="currentColor" stroke="none" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
    </svg>
  );
}

function MoonIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a.6.6 0 0 0-.8-.7A9.5 9.5 0 1 0 21.2 15.4a.6.6 0 0 0-.7-.8z" />
    </svg>
  );
}
