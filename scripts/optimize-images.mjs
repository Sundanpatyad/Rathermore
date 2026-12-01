import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const publicDir = path.join(root, "public");
const imagesDir = path.join(publicDir, "images");
const framesDir = path.join(root, "src/data/frames");

function walkJsonImages() {
  const usage = new Map();
  const visit = (node) => {
    const img = node?.f?.img;
    if (img) {
      const prev = usage.get(img) || { maxW: 0, maxH: 0 };
      prev.maxW = Math.max(prev.maxW, Number(node.w) || 0);
      prev.maxH = Math.max(prev.maxH, Number(node.h) || 0);
      usage.set(img, prev);
    }
    for (const c of node?.c || []) visit(c);
  };
  for (const name of fs.readdirSync(framesDir).filter((f) => f.endsWith(".json"))) {
    const spec = JSON.parse(fs.readFileSync(path.join(framesDir, name), "utf8"));
    visit(spec.tree);
  }
  return usage;
}

function listRaster(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) listRaster(p, acc);
    else if (/\.(png|jpe?g)$/i.test(ent.name)) acc.push(p);
  }
  return acc;
}

const usage = walkJsonImages();
const files = listRaster(imagesDir);
let saved = 0;
let kept = 0;
let bytesIn = 0;
let bytesOut = 0;

for (const src of files) {
  const rel = path.relative(path.join(publicDir, "images"), src).split(path.sep).join("/");
  const base = path.basename(src);
  const dest = src.replace(/\.(png|jpe?g)$/i, ".webp");
  const input = fs.readFileSync(src);
  bytesIn += input.length;
  const meta = await sharp(input, { failOn: "none" }).metadata();
  const srcW = meta.width || 0;
  const srcH = meta.height || 0;
  const u = usage.get(base);
  const displayW = u?.maxW || 0;
  const displayH = u?.maxH || 0;
  const maxEdge = Math.max(displayW, displayH);
  // 2x for UI/icons, 1.25x for large photos (sharp at 1920, smaller transfer).
  const scale = maxEdge && maxEdge <= 600 ? 2 : maxEdge ? 1.25 : 1;
  let targetW = srcW;
  let targetH = srcH;
  if (displayW && displayH) {
    // Cover the displayed box without upscaling, preserving aspect ratio.
    const neededW = displayW * scale;
    const neededH = displayH * scale;
    const ratio = Math.min(1, Math.max(neededW / srcW, neededH / srcH));
    targetW = Math.max(1, Math.round(srcW * ratio));
    targetH = Math.max(1, Math.round(srcH * ratio));
  } else if (srcW > 1920) {
    targetW = 1920;
    targetH = Math.max(1, Math.round((srcH * 1920) / srcW));
  }

  const isPhoto = /\.jpe?g$/i.test(src) || srcW * srcH >= 500_000;
  const quality = isPhoto ? 86 : 90;
  let pipeline = sharp(input, { failOn: "none" });
  if (targetW < srcW || targetH < srcH) {
    pipeline = pipeline.resize(targetW, targetH, { fit: "inside", withoutEnlargement: true });
  }
  let outBuf;
  if (!isPhoto && (meta.hasAlpha || maxEdge <= 300)) {
    const lossless = await pipeline.clone().webp({ lossless: true, effort: 4 }).toBuffer();
    const lossy = await pipeline.clone().webp({ quality: 90, alphaQuality: 100, effort: 4 }).toBuffer();
    outBuf = lossless.length < lossy.length * 1.15 && lossless.length < input.length ? lossless : lossy;
  } else {
    outBuf = await pipeline.webp({ quality, alphaQuality: 100, effort: 4 }).toBuffer();
  }
  if (outBuf.length >= input.length * 0.97) {
    kept++;
    bytesOut += input.length;
    if (fs.existsSync(dest)) fs.unlinkSync(dest);
    console.log(`KEEP  ${(input.length / 1024).toFixed(0)}KB  ${rel}  (${srcW}x${srcH})`);
    continue;
  }
  fs.writeFileSync(dest, outBuf);
  saved++;
  bytesOut += outBuf.length;
  console.log(
    `WEBP  ${(input.length / 1024).toFixed(0)}KB -> ${(outBuf.length / 1024).toFixed(0)}KB  ${rel}  ${srcW}x${srcH} -> ${targetW}x${targetH}  q=${quality}`
  );
}

console.log(
  JSON.stringify(
    {
      files: files.length,
      webpWritten: saved,
      keptOriginal: kept,
      inMB: +(bytesIn / 1024 / 1024).toFixed(3),
      outMBIfAllWebpOrKept: +(bytesOut / 1024 / 1024).toFixed(3),
    },
    null,
    2
  )
);
