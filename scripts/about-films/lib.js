// Shared helpers for the About films (runs inside the render page).
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
/** progress of t through [a, b], clamped to 0..1 */
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = {
  inOut: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  out: (k) => 1 - Math.pow(1 - k, 3),
  outExpo: (k) => (k === 1 ? 1 : 1 - Math.pow(2, -10 * k)),
  inExpo: (k) => (k === 0 ? 0 : Math.pow(2, 10 * k - 10)),
  outBack: (k) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2),
  sine: (k) => -(Math.cos(Math.PI * k) - 1) / 2,
};
/** 0 → 1 → 0 over [a, d], rising over [a, b] and falling over [c, d] */
const bell = (t, a, b, c, d) => Math.min(ease.inOut(seg(t, a, b)), 1 - ease.inOut(seg(t, c, d)));
const TAU = Math.PI * 2;
const ORANGE = "#FC5D02";

function h(tag, css = "", parent, html) {
  const e = document.createElement(tag);
  if (css) e.style.cssText = css;
  if (html != null) e.innerHTML = html;
  if (parent) parent.appendChild(e);
  return e;
}
function img(src, css, parent) {
  const box = h("div", "overflow:hidden;" + css, parent);
  const i = h("img", "", box);
  i.src = ROOT + src;
  return box;
}
/** deterministic random */
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** Vignette over the whole frame. (Grain is added on the page in CSS: per-frame noise would bloat the files.) */
function grain(stage) {
  h("div", "position:absolute;inset:0;z-index:51;pointer-events:none;background:radial-gradient(ellipse at 50% 50%,transparent 55%,rgba(0,0,0,.55) 100%)", stage);
  return () => {};
}

const IMGS = {
  awakening: "/videos/projects/awakening-classes-v3-poster.jpg",
  blueboar: "/videos/projects/blue-boar-inn-v3-poster.jpg",
  cake: "/videos/projects/cake-art-studio-v3-poster.jpg",
  road: "/videos/projects/function-flow-poster.jpg",
  innzo: "/videos/projects/innzo-v3-poster.jpg",
  orange: "/images/process/discover.webp",
  silhouette: "/images/process/execute.webp",
  orange2: "/images/process/optimize.webp",
  building: "/images/projects/emus-portrait.webp",
  vr: "/images/projects/enigmatic-landscape.webp",
  terrace: "/images/projects/terrace.webp",
  eye: "/images/projects/whispering-forest.webp",
  glow: "/images/hero/glow.webp",
  type: "/images/hero/marketing.webp",
  motion: "/images/hero/motion.webp",
  redboy: "/images/hero/portrait.webp",
  table: "/images/heroes/about-1280.webp",
  desk: "/images/heroes/blog-1280.webp",
  office: "/images/heroes/career-1280.webp",
  lounge: "/images/heroes/contact-1280.webp",
  cloth: "/images/heroes/legal-1280.webp",
  monitors: "/images/heroes/services-1280.webp",
  laptop: "/images/heroes/work-1280.webp",
  team: "/images/about/team-group.webp",
  katherin: "/images/about/katherin.webp",
  ananya: "/images/about/ananya.webp",
  sundan: "/images/about/sundan.jpg",
};
