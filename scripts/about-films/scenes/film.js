// About showreel: five beats, ~18s, black-to-black so it loops cleanly.
//  A  0.0–3.4  light streak, studio pill, "We don't do generic."
//  B  3.2–7.4  service strips unfold in perspective like an accordion
//  C  7.2–10.8 a field of work cards flies past the camera, pills settle in the middle
//  D 10.6–14.2 orange takeover with three rows of kinetic type
//  E 14.0–18.0 tilted wall of work, "Rather more." sweeps past, end card with the wordmark
const CONFIG = { w: 1600, h: 900, dur: 18, fps: 30, out: "about-film", poster: 0.9, crf: 28, gop: 4 };

let A, B, C, D, E, tickGrain;
const W = 1600, H = 900;

function layer(stage, css = "") {
  return h("div", "position:absolute;inset:0;overflow:hidden;" + css, stage);
}

/* ---------- A ---------- */
const a = {};
function setupA(stage) {
  A = layer(stage, "background:#050505");
  a.streak = h("div", "position:absolute;top:448px;left:0;width:900px;height:4px;border-radius:4px;background:linear-gradient(90deg,transparent,rgba(255,190,140,.9),#fff,rgba(255,190,140,.9),transparent);filter:blur(1.5px);box-shadow:0 0 40px 12px rgba(252,93,2,.35)", A);
  a.glow = h("div", "position:absolute;left:50%;top:50%;width:1200px;height:500px;margin:-250px 0 0 -600px;background:radial-gradient(closest-side,rgba(252,93,2,.28),transparent);filter:blur(20px)", A);
  a.pill = h("div", "position:absolute;left:50%;top:50%;display:flex;align-items:center;gap:14px;padding:14px 26px 14px 18px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.22);font:500 24px/1 I;color:#fff;white-space:nowrap;box-shadow:0 0 40px rgba(255,255,255,.08)", A,
    `<span style="width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 0 18px 4px rgba(255,255,255,.8)"></span>rathermore.studio<span style="width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff9a52,${ORANGE} 55%,#8a2c00)"></span>`);
  a.words = [];
  const line = h("div", "position:absolute;left:0;right:0;top:50%;display:flex;justify-content:center;gap:34px;font:800 150px/1 U;letter-spacing:-.045em;white-space:nowrap", A);
  ["We", "don’t", "do", "generic."].forEach((w, i) => {
    a.words.push(h("span", `display:inline-block;${i === 3 ? `color:${ORANGE};font-style:italic` : ""}`, line, w));
  });
  a.line = line;
}
function frameA(t) {
  const p = seg(t, 0.05, 1.3);
  a.streak.style.transform = `translateX(${lerp(-1000, W + 100, ease.inOut(p))}px) scaleX(${0.6 + Math.sin(p * Math.PI) * 0.8})`;
  a.streak.style.opacity = Math.sin(p * Math.PI).toFixed(3);
  a.glow.style.opacity = (0.4 + 0.6 * ease.out(seg(t, 0.4, 1.6))).toFixed(3);
  const pin = ease.outExpo(seg(t, 0.55, 1.35));
  const up = ease.inOut(seg(t, 1.35, 1.9));
  const pw = a.pill.offsetWidth;
  a.pill.style.transform = `translate(${-pw / 2}px,${lerp(-30, -190, up)}px) scale(${lerp(0.85, 1, pin) * lerp(1, 0.8, up)})`;
  a.pill.style.opacity = pin.toFixed(3);
  a.pill.style.filter = `blur(${(1 - pin) * 18}px)`;
  a.words.forEach((el, i) => {
    const k = ease.outExpo(seg(t, 1.55 + i * 0.22, 2.35 + i * 0.22));
    el.style.transform = `translateY(${(1 - k) * 90}px) rotate(${(1 - k) * 4}deg)`;
    el.style.opacity = k.toFixed(3);
    el.style.filter = `blur(${(1 - k) * 16}px)`;
  });
  a.line.style.marginTop = "-40px";
  const out = ease.inExpo(seg(t, 2.95, 3.45));
  A.style.transform = `scale(${1 + out * 0.5})`;
  A.style.filter = `blur(${out * 24}px)`;
  A.style.opacity = (1 - out).toFixed(3);
}

/* ---------- B ---------- */
const b = { strips: [] };
const STRIPS = [
  ["Brand Strategy", "orange"], ["Visual Identity", "type"], ["Web Design", "cake"], ["Development", "innzo"],
  ["SEO & Growth", "monitors"], ["Paid Media", "redboy"], ["Content", "eye"], ["Social", "motion"], ["Campaigns", "building"],
];
function setupB(stage) {
  B = layer(stage, "background:radial-gradient(ellipse 80% 70% at 50% 50%,#1b1b1d,#060606)");
  const cam = h("div", "position:absolute;inset:0;perspective:1700px", B);
  b.row = h("div", "position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d", cam);
  STRIPS.forEach(([label, key], i) => {
    const s = h("div", "position:absolute;left:-75px;top:-290px;width:150px;height:580px;transform-style:preserve-3d", b.row);
    const face = img(IMGS[key], "position:absolute;inset:0;border-radius:14px;box-shadow:0 30px 70px rgba(0,0,0,.6)", s);
    h("div", "position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25),transparent 30%,transparent 70%,rgba(0,0,0,.45))", face);
    const chip = h("div", `position:absolute;left:50%;top:-58px;transform:translateX(-50%);white-space:nowrap;padding:9px 14px;border-radius:10px;font:600 16px/1.1 I;color:#111;background:${i % 3 === 0 ? ORANGE : "#f3efe8"};${i % 3 === 0 ? "color:#fff;" : ""}`, s, label);
    b.strips.push({ s, chip, i });
  });
}
function frameB(t) {
  const vis = t > 3.1 && t < 7.5;
  B.style.display = vis ? "" : "none";
  if (!vis) return;
  const n = STRIPS.length;
  const cam = ease.inOut(seg(t, 3.2, 7.4));
  b.row.style.transform = `translateX(${lerp(20, -90, cam)}px) translateZ(${lerp(-300, -40, cam)}px) rotateX(${lerp(10, 4, cam)}deg) rotateY(${lerp(-38, -14, cam)}deg)`;
  b.strips.forEach(({ s, chip, i }) => {
    const k = ease.outExpo(seg(t, 3.35 + i * 0.13, 4.5 + i * 0.13));
    const x = (i - (n - 1) / 2) * 168 * k;
    const exit = ease.inExpo(seg(t, 6.75 + (n - 1 - i) * 0.05, 7.35 + (n - 1 - i) * 0.05));
    s.style.transform = `translateX(${x}px) translateY(${-exit * 1100}px) rotateY(${(1 - k) * 88}deg) rotateZ(${exit * -8}deg)`;
    s.style.opacity = clamp(k * 3).toFixed(3);
    chip.style.opacity = ease.out(seg(t, 4.0 + i * 0.13, 4.5 + i * 0.13)).toFixed(3);
  });
  B.style.opacity = ease.out(seg(t, 3.15, 3.6)).toFixed(3);
}

/* ---------- C ---------- */
const c = { cards: [], pills: [] };
function setupC(stage) {
  C = layer(stage, "background:radial-gradient(ellipse 55% 55% at 50% 50%,#3a1606 0%,#140805 50%,#050505 85%)");
  c.glow = h("div", "position:absolute;left:50%;top:50%;width:700px;height:700px;margin:-350px;border-radius:50%;background:radial-gradient(closest-side,rgba(252,93,2,.55),transparent);filter:blur(40px)", C);
  const cam = h("div", "position:absolute;inset:0;perspective:1000px", C);
  c.world = h("div", "position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d", cam);
  const r = rng(7);
  const keys = ["laptop", "awakening", "terrace", "redboy", "blueboar", "desk", "vr", "cake", "office", "eye", "innzo", "lounge", "orange", "monitors", "building", "road", "type", "team"];
  keys.forEach((key, i) => {
    const ang = i * 2.399 + r() * 0.4;
    const rad = 420 + r() * 520;
    const wide = i % 3 !== 1;
    const w = wide ? 400 + r() * 120 : 300 + r() * 60;
    const hh = wide ? w * 0.64 : w * 1.3;
    const round = i % 6 === 3;
    const el = img(IMGS[key], `position:absolute;left:${-w / 2}px;top:${-hh / 2}px;width:${round ? hh * 0.7 : w}px;height:${round ? hh * 0.7 : hh}px;border-radius:${round ? "50%" : "18px"};box-shadow:0 30px 60px rgba(0,0,0,.5)`, c.world);
    c.cards.push({ el, x: Math.cos(ang) * rad * 1.5, y: Math.sin(ang) * rad * 0.85, z: -200 - i * 230 - r() * 120 });
  });
  ["Vision", "Design", "Growth"].forEach((w, i) => {
    const p = h("div", "position:absolute;left:50%;display:flex;align-items:center;gap:14px;padding:12px 24px 12px 12px;border-radius:999px;background:rgba(20,20,20,.75);border:1px solid rgba(255,255,255,.18);font:600 30px/1 U;color:#fff;white-space:nowrap;box-shadow:0 20px 50px rgba(0,0,0,.5)", C,
      `<span style="width:46px;height:46px;border-radius:50%;background:${i === 1 ? ORANGE : "#f3efe8"};display:grid;place-items:center;color:${i === 1 ? "#fff" : "#111"};font:700 20px/1 I">${["◉", "✦", "↗"][i]}</span>${w}`);
    p.style.top = `${360 + i * 76}px`;
    c.pills.push(p);
  });
}
function frameC(t) {
  const vis = t > 7.0 && t < 11.0;
  C.style.display = vis ? "" : "none";
  if (!vis) return;
  const fly = ease.inOut(seg(t, 7.0, 10.9));
  const travel = fly * 4400;
  for (const k of c.cards) {
    const z = k.z + travel;
    k.el.style.transform = `translate3d(${k.x}px,${k.y}px,${z}px)`;
    const far = clamp((-z - 2600) / 1600);
    const near = clamp((z - 500) / 350);
    k.el.style.opacity = ((1 - far) * (1 - near)).toFixed(3);
    k.el.style.filter = `blur(${(far * 8 + near * 10).toFixed(1)}px) brightness(${(1 - far * 0.5).toFixed(2)})`;
  }
  c.glow.style.transform = `scale(${1 + 0.15 * Math.sin(t * 2)})`;
  c.pills.forEach((p, i) => {
    const k = ease.outBack(seg(t, 8.1 + i * 0.25, 8.75 + i * 0.25));
    const out = ease.inExpo(seg(t, 10.2 + i * 0.08, 10.6 + i * 0.08));
    const w = p.offsetWidth;
    const dir = i % 2 ? 1 : -1;
    p.style.transform = `translateX(${-w / 2 + dir * (1 - k) * 260 + dir * out * -400}px) scale(${0.6 + 0.4 * clamp(k, 0, 1.2)})`;
    p.style.opacity = (clamp(k * 1.5) * (1 - out)).toFixed(3);
  });
  const inn = ease.out(seg(t, 7.1, 7.6));
  C.style.opacity = inn.toFixed(3);
  C.style.transform = `scale(${lerp(1.2, 1, inn)})`;
}

/* ---------- D ---------- */
const d = { rows: [] };
function setupD(stage) {
  D = layer(stage, `background:${ORANGE}`);
  d.group = h("div", "position:absolute;left:50%;top:50%;width:3600px;height:900px;margin:-450px 0 0 -1800px;transform-origin:50% 50%", D);
  const texts = [
    ["strategy-led design — strategy-led design — strategy-led design — ", "#b83f00", 3],
    ["rather more · rather more · rather more · rather more · ", "#fff", 0],
    ["brands that move — brands that move — brands that move — ", "#b83f00", 3],
  ];
  texts.forEach(([txt, col, blur], i) => {
    const r = h("div", `position:absolute;left:0;top:${110 + i * 230}px;white-space:nowrap;font:800 230px/1 U;letter-spacing:-.055em;color:${col};filter:blur(${blur}px)`, d.group, txt + txt);
    d.rows.push(r);
  });
  d.flash = h("div", "position:absolute;inset:0;background:#fff;opacity:0", D);
}
function frameD(t) {
  const vis = t > 10.5 && t < 14.3;
  D.style.display = vis ? "" : "none";
  if (!vis) return;
  const open = ease.inOut(seg(t, 10.6, 11.2));
  D.style.clipPath = `circle(${open * 120}% at 50% 50%)`;
  const p = t - 10.6;
  d.rows.forEach((r, i) => {
    const dir = i === 1 ? 1 : -1;
    r.style.transform = `translateX(${dir * (p * (i === 1 ? 170 : 260)) - (i === 1 ? 1100 : 300)}px)`;
  });
  const zoom = ease.inExpo(seg(t, 13.5, 14.25));
  d.group.style.transform = `rotate(-5deg) scale(${lerp(1.18, 1, ease.out(seg(t, 10.6, 12.5))) * (1 + zoom * 5)})`;
  D.style.opacity = (1 - ease.inOut(seg(t, 13.9, 14.25))).toFixed(3);
}

/* ---------- E ---------- */
const e = {};
function setupE(stage) {
  E = layer(stage, "background:#070707");
  const cam = h("div", "position:absolute;inset:0;perspective:1600px", E);
  e.wall = h("div", "position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d", cam);
  const keys = ["awakening", "orange", "cake", "laptop", "eye", "innzo", "terrace", "redboy", "blueboar", "type", "building", "monitors", "desk", "vr", "road", "office", "motion", "lounge", "cloth", "team", "glow", "table", "silhouette", "orange2", "awakening", "cake", "innzo", "eye", "blueboar", "redboy"];
  const cols = 6;
  keys.forEach((key, i) => {
    const col = i % cols, row = Math.floor(i / cols);
    img(IMGS[key], `position:absolute;left:${(col - cols / 2) * 340 + 10}px;top:${(row - 2.5) * 230 + (col % 2) * 80}px;width:320px;height:210px;border-radius:16px;filter:brightness(.62)`, e.wall);
  });
  e.shade = h("div", "position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 20%,rgba(7,7,7,.8) 85%)", E);
  e.word = h("div", "position:absolute;top:50%;left:0;margin-top:-130px;white-space:nowrap;font:800 italic 250px/1 U;letter-spacing:-.05em;color:#fff;text-shadow:0 20px 80px rgba(0,0,0,.6)", E, "Rather more.");
  e.dark = h("div", "position:absolute;inset:0;background:#070707;opacity:0", E);
  e.end = h("div", "position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:42px", E);
  e.logo = h("img", "width:640px;height:auto;object-fit:contain", e.end);
  e.logo.src = ROOT + "/images/brand/wordmark-nav-light.png";
  e.tag = h("div", "padding:16px 30px;border-radius:999px;background:#f3efe8;color:#222;font:500 24px/1 I;box-shadow:0 20px 50px rgba(0,0,0,.4)", e.end, "Connecting your brand to the world");
  e.blk = h("div", "position:absolute;inset:0;background:#050505;opacity:0", E);
}
function frameE(t) {
  const vis = t > 13.9;
  E.style.display = vis ? "" : "none";
  if (!vis) return;
  const p = seg(t, 13.9, 18);
  E.style.opacity = ease.out(seg(t, 13.95, 14.4)).toFixed(3);
  e.wall.style.transform = `translateY(${lerp(260, -300, ease.sine(p))}px) rotateX(48deg) rotateZ(${lerp(-30, -22, p)}deg) scale(${lerp(1.25, 1.05, ease.out(p))})`;
  const sw = seg(t, 14.3, 16.3);
  const ww = e.word.offsetWidth;
  e.word.style.transform = `translateX(${lerp(W + 60, -ww - 60, ease.inOut(sw))}px) skewX(${-8 * Math.sin(sw * Math.PI)}deg)`;
  e.word.style.filter = `blur(${Math.abs(Math.cos(sw * Math.PI)) * 4}px)`;
  const end = ease.inOut(seg(t, 15.9, 16.6));
  e.dark.style.opacity = (end * 0.82).toFixed(3);
  const lg = ease.outExpo(seg(t, 16.1, 16.9));
  e.logo.style.transform = `translateY(${(1 - lg) * 50}px) scale(${lerp(0.92, 1, lg)})`;
  e.logo.style.opacity = lg.toFixed(3);
  e.logo.style.filter = `blur(${(1 - lg) * 14}px)`;
  const tg = ease.outBack(seg(t, 16.45, 17.1));
  e.tag.style.transform = `translateY(${(1 - tg) * 30}px) scale(${0.85 + 0.15 * tg})`;
  e.tag.style.opacity = clamp(tg).toFixed(3);
  e.blk.style.opacity = ease.inOut(seg(t, 17.45, 17.97)).toFixed(3);
}

function setup(stage) {
  setupA(stage); setupB(stage); setupC(stage); setupD(stage); setupE(stage);
  tickGrain = grain(stage, 0.06);
}
function frame(t) {
  A.style.display = t < 3.5 ? "" : "none";
  if (t < 3.5) frameA(t);
  frameB(t); frameC(t); frameD(t); frameE(t);
  tickGrain(t);
}
