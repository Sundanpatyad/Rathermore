// Value loop — Innovation: a card draws a figure-eight and leaves a glowing trail behind it.
const CONFIG = { w: 800, h: 1000, dur: 6, fps: 30, out: "value-innovation", poster: 0.9, crf: 27 };

const ECHO = 18;
let echoes = [], lead, tickGrain, sparks = [];

function pos(t) {
  const k = (t / CONFIG.dur) * TAU;
  return { x: 400 + 230 * Math.sin(k), y: 500 + 300 * Math.sin(2 * k) * 0.9, r: 14 * Math.cos(k) };
}

function setup(stage) {
  stage.style.background = "radial-gradient(ellipse 70% 60% at 50% 50%,#26120a,#080808)";
  for (let i = ECHO; i >= 1; i--) {
    const e = h("div", `position:absolute;left:-110px;top:-140px;width:220px;height:280px;border-radius:18px;border:2px solid ${ORANGE};background:rgba(252,93,2,.08)`, stage);
    echoes.push({ el: e, lag: i * 0.055, i });
  }
  lead = img(IMGS.motion, "position:absolute;left:-110px;top:-140px;width:220px;height:280px;border-radius:18px;box-shadow:0 0 0 1px rgba(255,255,255,.25),0 30px 60px rgba(0,0,0,.6),0 0 80px rgba(252,93,2,.35)", stage);
  const r = rng(3);
  for (let i = 0; i < 26; i++) sparks.push({ el: h("div", "position:absolute;width:4px;height:4px;border-radius:50%;background:#ffb27a;box-shadow:0 0 10px #ff7a2a", stage), o: r() * CONFIG.dur, dx: (r() - 0.5) * 140, dy: (r() - 0.5) * 140 });
  tickGrain = grain(stage, 0.05);
}

function frame(t) {
  for (const e of echoes) {
    const p = pos(t - e.lag);
    const k = 1 - e.i / (ECHO + 1);
    e.el.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.r}deg) scale(${0.55 + 0.45 * k})`;
    e.el.style.opacity = (k * 0.75).toFixed(3);
  }
  const p = pos(t);
  lead.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.r}deg)`;
  for (const s of sparks) {
    const age = (((t - s.o) % 1.2) + 1.2) % 1.2;
    const at = pos(t - age);
    s.el.style.transform = `translate(${at.x + s.dx * age}px,${at.y + s.dy * age}px) scale(${1 - age / 1.2})`;
    s.el.style.opacity = (1 - age / 1.2).toFixed(3);
  }
  tickGrain(t);
}
