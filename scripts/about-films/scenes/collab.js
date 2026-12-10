// Value loop — Collaboration: people orbit apart, then melt together into one shape.
const CONFIG = { w: 800, h: 1000, dur: 6, fps: 30, out: "value-collaboration", poster: 1.2, crf: 27 };

const FACES = ["katherin", "ananya", "sundan", "redboy", "vr"];
let goo, blobs = [], faces = [], rings = [], core, tickGrain;

function setup(stage) {
  stage.style.background = "radial-gradient(ellipse 80% 70% at 50% 50%,#1c1410,#090909)";
  // gooey layer: blur + contrast fuses nearby circles into one liquid shape
  // white blobs on black, then tinted orange by a multiplied layer, screened over the background
  const wrap = h("div", "position:absolute;inset:0;isolation:isolate;mix-blend-mode:screen", stage);
  goo = h("div", "position:absolute;inset:-80px;background:#000;filter:blur(22px) contrast(28)", wrap);
  h("div", `position:absolute;inset:0;background:${ORANGE};mix-blend-mode:multiply`, wrap);
  core = h("div", `position:absolute;left:400px;top:500px;border-radius:50%;background:#fff`, goo);
  for (let i = 0; i < FACES.length; i++) blobs.push(h("div", `position:absolute;border-radius:50%;background:#fff`, goo));
  for (let i = 0; i < 3; i++) {
    const r = 180 + i * 110;
    const ring = h("div", `position:absolute;left:${400 - r}px;top:${500 - r}px;width:${r * 2}px;height:${r * 2}px;border-radius:50%;border:1px solid rgba(255,255,255,${0.16 - i * 0.04})`, stage);
    h("div", `position:absolute;left:50%;top:-5px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:${i === 1 ? ORANGE : "#f3efe8"};box-shadow:0 0 14px ${ORANGE}`, ring);
    rings.push(ring);
  }
  FACES.forEach((k) => {
    const f = img(IMGS[k], "position:absolute;width:132px;height:132px;border-radius:50%;box-shadow:0 0 0 3px rgba(252,93,2,.9),0 20px 40px rgba(0,0,0,.5)", stage);
    faces.push(f);
  });
  tickGrain = grain(stage, 0.05);
}

function frame(t) {
  const ph = (t / CONFIG.dur) * TAU;
  const m = ease.inOut((1 - Math.cos(ph)) / 2); // 0 apart → 1 merged → 0
  const spin = (t / CONFIG.dur) * 72; // a fifth of a turn: the five-fold layout repeats
  FACES.forEach((_, i) => {
    const a = ((i * 72 + spin - 90) * Math.PI) / 180;
    const rad = lerp(250, 40, m);
    const x = 400 + Math.cos(a) * rad, y = 500 + Math.sin(a) * rad;
    const s = lerp(120, 90, m);
    const b = blobs[i];
    b.style.cssText += `;left:${x - s / 2 + 80}px;top:${y - s / 2 + 80}px;width:${s}px;height:${s}px`;
    const f = faces[i];
    const fs = lerp(1, 0.4, m);
    f.style.left = `${x - 66}px`;
    f.style.top = `${y - 66}px`;
    f.style.transform = `scale(${fs})`;
    f.style.opacity = clamp(1 - m * 1.6).toFixed(3);
  });
  const cs = lerp(40, 300, m) * (1 + 0.04 * Math.sin(ph * 3));
  core.style.cssText += `;left:${480 - cs / 2}px;top:${580 - cs / 2}px;width:${cs}px;height:${cs}px`;
  rings.forEach((r, i) => {
    r.style.transform = `rotate(${(i % 2 ? -1 : 1) * (t / CONFIG.dur) * 360}deg) scale(${lerp(1, 0.9 - i * 0.05, m)})`;
  });
  tickGrain(t);
}
