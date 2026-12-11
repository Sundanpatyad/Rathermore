/**
 * MARKETING is drawn as one gradient masked by the lettering SVG. To move the letters one by one,
 * this swaps that masked layer for the same SVG inline — same lettering, same gradient (one
 * gradient spans the whole word, so it looks identical at rest) — and hands back the nine letter
 * paths plus a way to move the gradient. `restore()` puts the original layer back.
 */
const SRC = "/svgs/marketing_6-1554.svg";
const NS = "http://www.w3.org/2000/svg";

// the Figma radial: 50.5% × 339.1% of the box, centred at 53.2% / 63.9%
const STOPS: [number, string][] = [
  [0.0059, "#000000"],
  [0.0593, "#0D0301"],
  [0.2193, "#C70701"],
  [0.3632, "#FC5B00"],
  [0.6391, "#FC5B01"],
  [0.9022, "#650604"],
];

let cached: Promise<string> | null = null;

export type Letters = {
  svg: SVGSVGElement;
  paths: SVGPathElement[];
  /** Move the gradient centre, as fractions of the word's width and height. */
  setGlow: (fx: number, fy: number) => void;
  restore: () => void;
};

export async function mountLetters(host: HTMLElement): Promise<Letters | null> {
  cached ??= fetch(SRC).then((r) => r.text());
  let text: string;
  try {
    text = await cached;
  } catch {
    return null;
  }
  const src = new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
  const [, , W, H] = (src.getAttribute("viewBox") || "0 0 1680.75 368.99").split(/\s+/).map(Number);

  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  svg.setAttribute("aria-hidden", "true");
  svg.style.cssText = "position:absolute;inset:0;width:100%;height:100%;overflow:hidden";

  const id = `rm-mk-${Math.random().toString(36).slice(2, 8)}`;
  const defs = document.createElementNS(NS, "defs");
  const grad = document.createElementNS(NS, "radialGradient");
  grad.setAttribute("id", id);
  grad.setAttribute("gradientUnits", "userSpaceOnUse");
  grad.setAttribute("cx", "0");
  grad.setAttribute("cy", "0");
  grad.setAttribute("r", "1");
  STOPS.forEach(([o, c]) => {
    const s = document.createElementNS(NS, "stop");
    s.setAttribute("offset", String(o));
    s.setAttribute("stop-color", c);
    grad.appendChild(s);
  });
  defs.appendChild(grad);
  svg.appendChild(defs);

  const rx = W * 0.505;
  const ry = H * 3.391;
  const setGlow = (fx: number, fy: number) =>
    grad.setAttribute("gradientTransform", `translate(${fx * W} ${fy * H}) scale(${rx} ${ry})`);
  setGlow(0.532, 0.639);

  const paths = Array.from(src.querySelectorAll("path")).map((p) => {
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", p.getAttribute("d") || "");
    path.setAttribute("fill-rule", p.getAttribute("fill-rule") || "nonzero");
    path.setAttribute("fill", `url(#${id})`);
    svg.appendChild(path);
    return path;
  });

  const prev = {
    bg: host.style.backgroundImage,
    mask: host.style.maskImage,
    wmask: host.style.webkitMaskImage,
    pos: host.style.position,
  };
  host.style.backgroundImage = "none";
  host.style.maskImage = "none";
  host.style.webkitMaskImage = "none";
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  host.appendChild(svg);

  return {
    svg,
    paths,
    setGlow,
    restore: () => {
      svg.remove();
      host.style.backgroundImage = prev.bg;
      host.style.maskImage = prev.mask;
      host.style.webkitMaskImage = prev.wmask;
      host.style.position = prev.pos;
    },
  };
}
