/** Neutral Figma colors follow the light/dark tokens. Orange and photos stay. */

function channels(hex: string): [number, number, number] | null {
  const raw = hex.trim().replace("#", "");
  if (raw.length !== 3 && raw.length !== 6) return null;
  const full = raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw;
  const n = Number.parseInt(full, 16);
  if (Number.isNaN(n)) return null;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(hex: string): number | null {
  const rgb = channels(hex);
  if (!rgb) return null;
  return (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255;
}

function isBrand(hex: string): boolean {
  const rgb = channels(hex);
  if (!rgb) return false;
  const [r, g, b] = rgb;
  return r > 180 && g < 140 && b < 90 && r > g + 40;
}

export function themePaint(color: string, role: "bg" | "text" | "line"): string {
  if (!color || color.startsWith("var(") || color.startsWith("rgb")) return color;
  const lum = luminance(color);
  if (lum == null || isBrand(color)) return color;
  if (role === "line") {
    if (lum < 0.35 || lum > 0.7) return "var(--rm-line)";
    return color;
  }
  if (role === "text") {
    if (lum < 0.45) return "var(--rm-text)";
    if (lum < 0.78) return "var(--rm-text-soft)";
    return color;
  }
  if (lum > 0.93) return "var(--rm-surface)";
  if (lum > 0.72) return "var(--rm-sand)";
  return color;
}
