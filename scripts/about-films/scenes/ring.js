// About hero: a slowly turning ring of work cards with a counter-turning ring of service pills.
const CONFIG = { w: 1600, h: 900, dur: 12, fps: 30, out: "about-ring", poster: 1.2, crf: 27 };

const N = 14;
const R = 560;
const ORDER = ["orange", "awakening", "redboy", "cake", "building", "innzo", "eye"];
const WORDS = ["Strategy", "Identity", "Digital", "Content", "Growth", "Web"];
let ring, pills, cards = [], chips = [], glowEl, tickGrain;

function setup(stage) {
  stage.style.background = "radial-gradient(ellipse 70% 60% at 50% 58%, #2b1105 0%, #120804 45%, #0a0a0a 75%)";
  glowEl = h("div", "position:absolute;left:50%;top:58%;width:900px;height:520px;margin:-260px 0 0 -450px;border-radius:50%;background:radial-gradient(closest-side,rgba(252,93,2,.55),rgba(252,93,2,0));filter:blur(30px)", stage);
  const cam = h("div", "position:absolute;inset:0;perspective:2400px;perspective-origin:50% 38%", stage);
  ring = h("div", "position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d", cam);
  for (let i = 0; i < N; i++) {
    const c = h("div", "position:absolute;left:-110px;top:-150px;width:220px;height:300px;border-radius:20px;overflow:hidden;backface-visibility:visible;box-shadow:0 30px 60px rgba(0,0,0,.45)", ring);
    img(IMGS[ORDER[i % ORDER.length]], "position:absolute;inset:0", c);
    h("div", "position:absolute;inset:0;border-radius:20px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)", c);
    const shade = h("div", "position:absolute;inset:0;background:#0a0a0a", c);
    cards.push({ el: c, shade, a: (i * 360) / N });
  }
  pills = h("div", "position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d", cam);
  for (let i = 0; i < 12; i++) {
    const p = h("div", "position:absolute;left:0;top:0;transform-origin:0 0;white-space:nowrap;padding:12px 26px 13px;border-radius:999px;font:600 26px/1 U;letter-spacing:-.01em;color:#fff;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.28);display:flex;align-items:center;gap:12px;backface-visibility:hidden", pills);
    p.innerHTML = `<span style="width:10px;height:10px;border-radius:50%;background:${ORANGE};box-shadow:0 0 14px ${ORANGE}"></span>${WORDS[i % WORDS.length]}`;
    chips.push({ el: p, a: i * 30 });
  }
  tickGrain = grain(stage, 0.06);
}

function frame(t) {
  const k = t / CONFIG.dur; // one loop = half a turn, the period of the repeated card order
  const rot = -180 * k;
  ring.style.transform = "translateY(-20px) rotateX(-10deg) rotateZ(-5deg)";
  for (const c of cards) {
    const a = c.a + rot;
    const facing = Math.cos((a * Math.PI) / 180);
    c.el.style.transform = `rotateY(${a}deg) translateZ(${R}px)`;
    c.shade.style.opacity = (0.08 + 0.82 * Math.pow((1 - facing) / 2, 0.8)).toFixed(3);
  }
  pills.style.transform = "translateY(150px) rotateX(-10deg) rotateZ(-5deg)";
  for (const p of chips) {
    const a = p.a - rot * 1; // counter-turn; pill order repeats every 6 → period 180°
    const facing = Math.cos((a * Math.PI) / 180);
    const w = p.el.offsetWidth;
    p.el.style.transform = `rotateY(${a}deg) translateZ(${R + 90}px) translate(${-w / 2}px,-25px)`;
    p.el.style.opacity = clamp(0.15 + facing * 0.95, 0, 1).toFixed(3);
  }
  glowEl.style.opacity = (0.75 + 0.25 * Math.sin(TAU * k)).toFixed(3);
  tickGrain(t);
}
