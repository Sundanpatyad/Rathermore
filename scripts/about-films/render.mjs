// Renders the About page motion films frame by frame in headless Chromium, then encodes them.
//
//   PLAYWRIGHT=/path/to/node_modules/playwright node scripts/about-films/render.mjs ring film ...
//
// Each scene in ./scenes/<name>.js defines CONFIG {w,h,dur,fps,out}, setup(stage) and frame(t).
// Output: public/videos/about/<out>.mp4 (+ -poster.jpg).
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import url from "node:url";

const here = path.dirname(url.fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");

const names = process.argv.slice(2);
const outDir = path.join(root, "public/videos/about");
fs.mkdirSync(outDir, { recursive: true });
const tmp = process.env.FRAMES_DIR || path.join(root, ".film-frames");

const browser = await chromium.launch({ args: ["--force-color-profile=srgb", "--hide-scrollbars"] });

for (const name of names) {
  const scene = fs.readFileSync(path.join(here, "scenes", `${name}.js`), "utf8");
  const lib = fs.readFileSync(path.join(here, "lib.js"), "utf8");
  const cfg = JSON.parse(scene.match(/CONFIG\s*=\s*(\{[^}]*\})/)[1].replace(/(\w+):/g, '"$1":').replace(/'/g, '"'));
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    @font-face{font-family:U;src:url("file://${root}/src/fonts/urbanist-latin-wght-normal.woff2");font-weight:100 900}
    @font-face{font-family:I;src:url("file://${root}/src/fonts/inter-latin-wght-normal.woff2");font-weight:100 900}
    *{box-sizing:border-box;margin:0;padding:0}
    html,body{width:${cfg.w}px;height:${cfg.h}px;overflow:hidden;background:#0a0a0a}
    #stage{position:absolute;inset:0;overflow:hidden;font-family:U,sans-serif;color:#fff}
    .abs{position:absolute}.p3{transform-style:preserve-3d}
    img{display:block;width:100%;height:100%;object-fit:cover}
  </style></head><body><div id="stage"></div>
  <script>const ROOT=${JSON.stringify("file://" + root + "/public")};${lib}\n${scene}</script></body></html>`;
  const htmlPath = path.join(here, `.${name}.html`);
  fs.writeFileSync(htmlPath, html);

  const page = await browser.newPage({ viewport: { width: cfg.w, height: cfg.h }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => console.error(name, e.message));
  await page.goto("file://" + htmlPath);
  await page.evaluate(async () => {
    setup(document.getElementById("stage"));
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
  });

  if (process.env.PEEK) {
    // quick look: PEEK="0,2.5,6" writes a few stills and skips encoding
    for (const s of process.env.PEEK.split(",")) {
      await page.evaluate((t) => frame(t), Number(s));
      await page.screenshot({ path: path.join(tmp, `peek-${name}-${s}.jpg`), type: "jpeg", quality: 80 });
    }
    await page.close();
    fs.rmSync(htmlPath);
    continue;
  }
  const dir = path.join(tmp, name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const n = Math.round(cfg.dur * cfg.fps);
  const t0 = Date.now();
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => frame(t), i / cfg.fps);
    await page.screenshot({ path: path.join(dir, `f${String(i).padStart(4, "0")}.jpg`), type: "jpeg", quality: 93 });
  }
  console.log(`${name}: ${n} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  await page.close();
  fs.rmSync(htmlPath);

  const mp4 = path.join(outDir, `${cfg.out}.mp4`);
  execFileSync("ffmpeg", [
    "-loglevel", "error", "-y", "-framerate", String(cfg.fps), "-i", path.join(dir, "f%04d.jpg"),
    "-c:v", "libx264", "-preset", "slow", "-crf", String(cfg.crf ?? 23), "-pix_fmt", "yuv420p",
    // scroll-scrubbed films need a keyframe every few frames so seeking stays instant
    ...(cfg.gop ? ["-g", String(cfg.gop), "-keyint_min", String(cfg.gop), "-bf", "0"] : []),
    "-movflags", "+faststart", "-an", mp4,
  ]);
  const posterFrame = Math.min(n - 1, Math.round((cfg.poster ?? 0) * cfg.fps));
  fs.copyFileSync(path.join(dir, `f${String(posterFrame).padStart(4, "0")}.jpg`), path.join(outDir, `${cfg.out}-poster.jpg`));
  console.log(`  -> ${path.relative(root, mp4)} (${(fs.statSync(mp4).size / 1e6).toFixed(2)} MB)`);
}
await browser.close();
