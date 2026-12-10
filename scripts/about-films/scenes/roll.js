// CTA backdrop: three drums of work cards rolling on X, the middle one against the others.
const CONFIG = { w: 1600, h: 900, dur: 10, fps: 30, out: "about-roll", poster: 0.5, crf: 27 };

const N = 12, R = 640;
const SETS = [
  ["awakening", "orange", "laptop", "eye", "terrace", "type"],
  ["cake", "redboy", "monitors", "innzo", "office", "building"],
  ["blueboar", "vr", "desk", "motion", "lounge", "silhouette"],
];
let drums = [], tickGrain;

function setup(stage) {
  stage.style.background = "radial-gradient(ellipse 60% 70% at 50% 50%,#2a1005,#0a0a0a 80%)";
  const cam = h("div", "position:absolute;inset:0;perspective:2000px", stage);
  SETS.forEach((set, d) => {
    const drum = h("div", `position:absolute;left:${800 + (d - 1) * 500}px;top:450px;width:0;height:0;transform-style:preserve-3d`, cam);
    const cards = [];
    for (let i = 0; i < N; i++) {
      const c = img(IMGS[set[i % set.length]], "position:absolute;left:-220px;top:-150px;width:440px;height:300px;border-radius:18px;backface-visibility:hidden", drum);
      const shade = h("div", "position:absolute;inset:0;background:#0a0a0a", c);
      cards.push({ c, shade, a: i * (360 / N) + d * 15 });
    }
    drums.push({ drum, cards, dir: d === 1 ? -1 : 1 });
  });
  tickGrain = grain(stage, 0.05);
}

function frame(t) {
  const k = t / CONFIG.dur;
  for (const { drum, cards, dir } of drums) {
    drum.style.transform = "translateZ(-640px) rotateZ(-8deg)";
    for (const s of cards) {
      const a = s.a + dir * 180 * k; // the six-card set repeats every half turn
      const facing = Math.cos((a * Math.PI) / 180);
      s.c.style.transform = `rotateX(${a}deg) translateZ(${R}px)`;
      s.shade.style.opacity = (0.15 + 0.85 * Math.pow(1 - Math.max(0, facing), 1.4)).toFixed(3);
    }
  }
  tickGrain(t);
}
