// Value loop — Integrity: a grid of tiles flips in a diagonal wave and assembles one whole picture.
const CONFIG = { w: 800, h: 1000, dur: 6, fps: 30, out: "value-integrity", poster: 2.6, crf: 27 };

const COLS = 5, ROWS = 6, G = 8, PAD = 40;
let tiles = [], tickGrain;

function setup(stage) {
  stage.style.background = "#0a0a0a";
  const tw = (800 - PAD * 2 - G * (COLS - 1)) / COLS;
  const th = (1000 - PAD * 2 - G * (ROWS - 1)) / ROWS;
  const cam = h("div", "position:absolute;inset:0;perspective:1400px", stage);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x = PAD + c * (tw + G), y = PAD + r * (th + G);
    const t = h("div", `position:absolute;left:${x}px;top:${y}px;width:${tw}px;height:${th}px;transform-style:preserve-3d`, cam);
    const front = h("div", `position:absolute;inset:0;border-radius:12px;backface-visibility:hidden;background:#151515;border:1px solid rgba(255,255,255,.08)`, t);
    // a single orange dot or plus marks each face so the front reads as a precise grid
    h("div", `position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:${(r + c) % 3 === 0 ? ORANGE : "rgba(255,255,255,.25)"}`, front);
    const back = h("div", `position:absolute;inset:0;border-radius:12px;backface-visibility:hidden;transform:rotateY(180deg);background:url(${ROOT + IMGS.table}) ${-(x - PAD)}px ${-(y - PAD)}px / ${800 - PAD * 2}px ${1000 - PAD * 2}px`, t);
    tiles.push({ el: t, d: (c + r) / (COLS + ROWS - 2), front, back });
  }
  tickGrain = grain(stage, 0.04);
}

function frame(t) {
  for (const k of tiles) {
    const inn = ease.inOut(seg(t, 0.3 + k.d * 1.3, 1.1 + k.d * 1.3));
    const out = ease.inOut(seg(t, 3.4 + k.d * 1.3, 4.2 + k.d * 1.3));
    const f = inn - out;
    const lift = Math.sin(f * Math.PI);
    k.el.style.transform = `translateZ(${lift * 90}px) rotateY(${f * 180}deg)`;
  }
  tickGrain(t);
}
