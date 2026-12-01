/**
 * Re-export homepage / about / mobile frames from the local .fig into
 * src/data/frames/*.json (absolute-position tree consumed by FigmaScreen).
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, copyFileSync, mkdirSync } from "fs";
import { execSync } from "child_process";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { parseFig, nodeId } from "openfig-core";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FIG = join(ROOT, "rathermore final website (1).fig");
const OUT = join(ROOT, "src/data/frames");
const FILLS = join(ROOT, "public/images/fills");
const SVGS = join(ROOT, "public/svgs");
const TMP = "/tmp/rm-fig-export";

const FRAMES = [
  { key: "home", id: "1:3", file: "home.json" },
  { key: "about", id: "191:8809", file: "about.json" },
  { key: "aboutMobile", id: "365:9030", file: "about.mobile.json" },
  { key: "contact", id: "365:8011", file: "contact.json" },
  { key: "mobile", id: "224:44", file: "mobile.json" },
];

const HREFS = {
  "132:7736": "/",
  "132:7749/1:48": "/about",
  "132:7754/1:50": "/contact",
  "5:1369": "/contact",
  "5:1370": "/contact",
  "5:1392": "/contact",
  "5:1402": "/about",
  // About page nav (do NOT link the whole 191:8810 body to /)
  "196:9796": "/",
  "196:9809/1:46": "/#services",
  "196:9809/1:47": "/#work",
  "196:9809/1:48": "/about",
  "196:9809/1:49": "/#career",
  "196:9810": "/contact",
  "196:9810/1:50": "/contact",
  "191:9657": "/contact",
  // Contact page nav
  "365:8670": "/",
  "365:8683/1:46": "/#services",
  "365:8683/1:47": "/#projects",
  "365:8683/1:48": "/about",
  "365:8683/1:49": "/contact",
  "365:8684": "/contact",
  "365:8684/1:50": "/contact",
};

const ABOUT_GHOSTS = new Set(["191:9660", "309:6159"]);
const ABOUT_SPIN = new Set(["191:9653"]);
const ABOUT_CENTER_TEXT = new Set(["191:9655", "191:9656"]);
const ABOUT_FAQ = "191:9596";

const MARQUEES = new Set([
  "7:1677",
  "282:3555",
  "175:8633",
  // About page client logo strip
  "291:4498",
  "291:4500",
]);

const WEIGHT = {
  Thin: 100,
  Hairline: 100,
  ExtraLight: 200,
  UltraLight: 200,
  Light: 300,
  Regular: 400,
  Normal: 400,
  Book: 400,
  Medium: 500,
  SemiBold: 600,
  DemiBold: 600,
  Bold: 700,
  ExtraBold: 800,
  UltraBold: 800,
  Black: 900,
  Heavy: 900,
};

console.time("unzip");
execSync(`rm -rf "${TMP}" && mkdir -p "${TMP}" && unzip -qo "${FIG}" -d "${TMP}"`);
console.timeEnd("unzip");
mkdirSync(FILLS, { recursive: true });

console.time("parse");
const doc = parseFig(new Uint8Array(readFileSync(FIG)));
console.timeEnd("parse");
const svgIndex = buildSvgIndex();
const expanding = new Set();

function kids(id) {
  return (doc.childrenMap.get(id) || []).filter((c) => c.phase !== "REMOVED" && c.visible !== false);
}

function guidStr(g) {
  if (!g) return null;
  if (typeof g === "string") return g;
  return `${g.sessionID}:${g.localID}`;
}

function hashToHex(hash) {
  if (!hash) return null;
  const bytes = Array.isArray(hash)
    ? hash
    : Object.keys(hash)
        .sort((a, b) => Number(a) - Number(b))
        .map((k) => hash[k]);
  return Buffer.from(Uint8Array.from(bytes)).toString("hex");
}

function rgbHex(color) {
  if (!color) return "#000000";
  const r = Math.round((color.r ?? 0) * 255);
  const g = Math.round((color.g ?? 0) * 255);
  const b = Math.round((color.b ?? 0) * 255);
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

function rgba(color, opacity = 1) {
  const a = (color?.a ?? 1) * opacity;
  if (a >= 0.999) return rgbHex(color);
  const r = Math.round((color.r ?? 0) * 255);
  const g = Math.round((color.g ?? 0) * 255);
  const b = Math.round((color.b ?? 0) * 255);
  return `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(4))})`;
}

function buildSvgIndex() {
  const map = new Map();
  if (!existsSync(SVGS)) return map;
  for (const file of readdirSync(SVGS)) {
    if (!file.endsWith(".svg")) continue;
    const m = file.match(/_(\d+-\d+)\.svg$/);
    if (!m) continue;
    const id = m[1].replace("-", ":");
    const list = map.get(id) || [];
    list.push(file);
    map.set(id, list);
  }
  return map;
}

function pickSvg(id, name = "") {
  const list = svgIndex.get(id) || [];
  if (!list.length) return null;
  const slug = (name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const preferred =
    list.find((f) => slug && f.startsWith(slug)) ||
    list.find((f) => f.startsWith("icon-")) ||
    list.find((f) => !f.startsWith("vector_") && !f.startsWith("border_")) ||
    list[0];
  return preferred;
}

function ensureImage(hex) {
  if (!hex) return null;
  const src = join(TMP, "images", hex);
  if (!existsSync(src)) return null;
  for (const ext of [".png", ".jpg", ".jpeg", ".webp"]) {
    if (existsSync(join(FILLS, hex + ext))) return hex + (ext === ".webp" ? ".png" : ext.replace(".jpeg", ".jpg"));
  }
  // detect type
  const buf = readFileSync(src);
  let ext = ".png";
  if (buf[0] === 0xff && buf[1] === 0xd8) ext = ".jpg";
  else if (buf[0] === 0x52 && buf[1] === 0x49) ext = ".webp";
  copyFileSync(src, join(FILLS, hex + ext));
  return hex + ext;
}

function paintToFill(paint) {
  if (!paint || paint.visible === false) return null;
  const op = paint.opacity ?? 1;
  if (paint.type === "SOLID") {
    return { solid: rgbHex(paint.color), op };
  }
  if (paint.type === "IMAGE") {
    const hex = hashToHex(paint.image?.hash);
    const file = ensureImage(hex);
    if (!file) return null;
    const tf = paint.transform || {};
    return {
      img: file,
      mode: paint.imageScaleMode || "FILL",
      tf: [tf.m00 ?? 1, tf.m01 ?? 0, tf.m02 ?? 0, tf.m10 ?? 0, tf.m11 ?? 1, tf.m12 ?? 0],
    };
  }
  if (paint.type === "GRADIENT_LINEAR" || paint.type === "GRADIENT_RADIAL") {
    const stops = (paint.stops || paint.gradientStops || []).map((s) => ({
      p: s.position ?? s.p ?? 0,
      c: rgba(s.color, (s.color?.a ?? 1) * op),
    }));
    const tf = paint.transform || {};
    return {
      grad: paint.type === "GRADIENT_RADIAL" ? "radial" : "linear",
      stops,
      tf: [tf.m00 ?? 1, tf.m01 ?? 0, tf.m02 ?? 0.5, tf.m10 ?? 0, tf.m11 ?? 1, tf.m12 ?? 0.5],
    };
  }
  return null;
}

function firstFill(node) {
  const paints = node.fillPaints || [];
  for (const p of paints) {
    const f = paintToFill(p);
    if (f) return f;
  }
  return null;
}

function strokeOf(node) {
  const paints = (node.strokePaints || []).filter((p) => p.visible !== false);
  if (!paints.length || !node.strokeWeight) return null;
  const p = paints[0];
  return {
    hex: rgbHex(p.color),
    op: p.opacity ?? 1,
    w: node.strokeWeight,
    align: node.strokeAlign || "INSIDE",
  };
}

function lineHeightPx(node) {
  const fs = node.fontSize || 16;
  const lh = node.lineHeight;
  if (!lh) return fs;
  if (lh.units === "PIXELS") return lh.value;
  if (lh.units === "PERCENT") return (fs * lh.value) / 100;
  if (lh.units === "RAW") return lh.value;
  return fs;
}

function letterSpacingPx(node) {
  const fs = node.fontSize || 16;
  const ls = node.letterSpacing;
  if (!ls) return 0;
  if (ls.units === "PIXELS") return ls.value;
  if (ls.units === "PERCENT") return (fs * ls.value) / 100;
  return 0;
}

function textStyle(node, fill) {
  const style = node.fontName?.style || "Regular";
  const italic = /italic/i.test(style);
  const weightKey = style.replace(/italic/ig, "").trim() || "Regular";
  const color =
    fill?.solid && fill.op < 1
      ? rgba({ r: parseInt(fill.solid.slice(1, 3), 16) / 255, g: parseInt(fill.solid.slice(3, 5), 16) / 255, b: parseInt(fill.solid.slice(5, 7), 16) / 255 }, fill.op)
      : fill?.solid || "#000000";
  // For text, prefer paint color with opacity baked into hex/rgba via ty.c
  const paint = (node.fillPaints || []).find((p) => p.type === "SOLID" && p.visible !== false);
  const c = paint ? rgba(paint.color, paint.opacity ?? 1) : color;
  return {
    ff: node.fontName?.family || "Urbanist",
    fw: WEIGHT[weightKey] || WEIGHT[weightKey.replace(/\s+/g, "")] || 400,
    fs: node.fontSize || 16,
    lh: lineHeightPx(node),
    ls: letterSpacingPx(node),
    tc: node.textCase || "ORIGINAL",
    it: italic,
    c,
    av: node.textAlignVertical || "TOP",
    ah: node.textAlignHorizontal || "LEFT",
  };
}

function corner(node) {
  if (typeof node.cornerRadius === "number" && node.cornerRadius > 0) return { cr: node.cornerRadius };
  const tl = node.rectangleTopLeftCornerRadius;
  const tr = node.rectangleTopRightCornerRadius;
  const br = node.rectangleBottomRightCornerRadius;
  const bl = node.rectangleBottomLeftCornerRadius;
  if ([tl, tr, br, bl].some((v) => typeof v === "number")) {
    return { radii: [tl || 0, tr || 0, br || 0, bl || 0] };
  }
  return {};
}

function rotationOf(node) {
  const t = node.transform;
  if (!t) return 0;
  const rot = Math.atan2(t.m10 || 0, t.m00 || 1);
  return Math.abs(rot) > 0.001 ? rot : 0;
}

function applyOverrides(node, overrides) {
  if (!overrides?.length) return node;
  const id = nodeId(node);
  let next = node;
  for (const o of overrides) {
    const path = (o.guidPath?.guids || []).map(guidStr);
    const last = path[path.length - 1];
    if (last !== id && path.join("/") !== id) continue;
    next = { ...next, ...o };
    if (o.fontName) next.fontName = o.fontName;
    if (o.fontSize != null) next.fontSize = o.fontSize;
    if (o.fillPaints) next.fillPaints = o.fillPaints;
  }
  return next;
}

function shouldClip(node) {
  return node.clipsContent === true || node.clip === true;
}

function exportNode(node, absX, absY, idPath, overrides, depth = 0) {
  if (!node || node.visible === false) return null;
  if (depth > 40) return null;
  nodeCount++;
  if (nodeCount % 500 === 0) console.log("  …nodes", nodeCount, "depth", depth, idPath);

  // Expand instances against their main symbol.
  if (node.type === "INSTANCE" && node.symbolData?.symbolID) {
    const mainId = guidStr(node.symbolData.symbolID);
    const main = doc.nodeMap.get(mainId);
    if (main && !expanding.has(mainId)) {
      expanding.add(mainId);
      const mergedOverrides = [...(overrides || []), ...(node.symbolData.symbolOverrides || [])];
      const t = node.transform || {};
      const x = absX + (t.m02 || 0);
      const y = absY + (t.m12 || 0);
      const frame = {
        id: idPath,
        x,
        y,
        w: node.size?.x || main.size?.x || 0,
        h: node.size?.y || main.size?.y || 0,
      };
      const fill = firstFill(node) || firstFill(main);
      if (fill) frame.f = fill;
      if (shouldClip(node) || shouldClip(main)) frame.clip = 1;
      Object.assign(frame, corner(node));
      if (typeof node.opacity === "number" && node.opacity < 0.999) frame.o = node.opacity;
      if (HREFS[idPath]) frame.href = HREFS[idPath];
      if (MARQUEES.has(idPath) || MARQUEES.has(nodeId(node))) frame.marquee = 1;

      const children = [];
      for (const child of kids(mainId)) {
        const cid = nodeId(child);
        const childPath = `${idPath}/${cid}`;
        const exported = exportNode(child, x, y, childPath, mergedOverrides, depth + 1);
        if (exported) children.push(exported);
      }
      if (children.length) frame.c = children;
      expanding.delete(mainId);
      return frame;
    }
    // Unexpanded instance: keep the box so spacing stays correct.
    if (main && expanding.has(mainId)) {
      const t = node.transform || {};
      return {
        id: idPath,
        x: absX + (t.m02 || 0),
        y: absY + (t.m12 || 0),
        w: node.size?.x || 0,
        h: node.size?.y || 0,
      };
    }
  }

  const raw = applyOverrides(node, overrides);
  const t = raw.transform || {};
  // Symbol/component roots sitting on the canvas keep local children relative to the instance box.
  const isSymbolRoot = raw.type === "SYMBOL" || raw.type === "COMPONENT";
  const x = isSymbolRoot ? absX : absX + (t.m02 || 0);
  const y = isSymbolRoot ? absY : absY + (t.m12 || 0);
  const id = idPath;
  const w = raw.size?.x || 0;
  const h = raw.size?.y || 0;

  // Skip empty tiny guides
  if (w < 0.5 && h < 0.5 && raw.type !== "TEXT") return null;

  const out = { id, x, y, w, h };
  const fill = firstFill(raw);
  const svg = pickSvg(nodeId(raw), raw.name);

  // Prefer SVG only for true vector geometry. Never replace bitmap fills on
  // rectangles (client logos were getting empty placeholder SVGs).
  const isVectorGeom =
    raw.type === "VECTOR" ||
    raw.type === "BOOLEAN_OPERATION" ||
    raw.type === "STAR" ||
    raw.type === "LINE" ||
    raw.type === "ELLIPSE" ||
    raw.type === "REGULAR_POLYGON";
  if (svg && isVectorGeom && !fill?.img) {
    out.svg = svg;
    if (fill?.solid) out.f = fill;
    else if (fill?.grad) out.f = fill;
    else {
      const solid = (raw.fillPaints || []).find((p) => p.type === "SOLID");
      if (solid) out.f = paintToFill(solid);
    }
  } else if (fill) {
    out.f = fill;
  }

  if (raw.type === "TEXT") {
    const chars = raw.textData?.characters ?? "";
    out.tx = chars;
    out.ty = textStyle(raw, fill);
    // text fill goes into ty.c; keep f for bg if needed only when not text-only
    if (out.f?.solid) delete out.f;
  }

  const stroke = strokeOf(raw);
  if (stroke) out.s = stroke;
  Object.assign(out, corner(raw));
  if (shouldClip(raw)) out.clip = 1;
  if (typeof raw.opacity === "number" && raw.opacity < 0.999) out.o = raw.opacity;
  const rot = rotationOf(raw);
  if (rot) out.rot = rot;
  if (HREFS[id]) out.href = HREFS[id];
  if (MARQUEES.has(id) || MARQUEES.has(nodeId(raw))) out.marquee = 1;

  // Whole-frame SVG shortcut (e.g. icon-icon_291-4846.svg)
  if (!out.svg && !out.tx && svg && (raw.name || "").toLowerCase().includes("icon")) {
    out.svg = svg;
  }

  const children = [];
  const underInstance = idPath.includes("/");
  for (const child of kids(nodeId(raw))) {
    const cid = nodeId(child);
    const path = underInstance ? `${idPath}/${cid}` : cid;
    const exported = exportNode(
      child,
      isSymbolRoot ? absX : x,
      isSymbolRoot ? absY : y,
      path,
      overrides,
      depth + 1,
    );
    if (exported) children.push(exported);
  }
  if (children.length) out.c = children;

  // Drop empty structural frames that have no visual
  if (!out.f && !out.tx && !out.svg && !out.s && !out.c && !out.href) return null;

  return out;
}

let nodeCount = 0;

function exportFrame(frameId) {
  console.log("exporting", frameId, "topKids", kids(frameId).length);
  nodeCount = 0;
  const root = doc.nodeMap.get(frameId);
  if (!root) throw new Error(`Missing frame ${frameId}`);
  const tree = {
    id: frameId,
    x: 0,
    y: 0,
    w: root.size.x,
    h: root.size.y,
  };
  if (shouldClip(root)) tree.clip = 1;
  const fill = firstFill(root);
  if (fill) tree.f = fill;

  const children = [];
  for (const child of kids(frameId)) {
    console.log("  child", nodeId(child), child.type, child.name);
    const exported = exportNode(child, 0, 0, nodeId(child), null, 0);
    if (exported) children.push(exported);
  }
  tree.c = children;
  return { id: frameId, w: root.size.x, h: root.size.y, tree };
}

function patchAbout(spec) {
  function walk(n, fn) {
    fn(n);
    for (const c of n.c || []) walk(c, fn);
  }
  walk(spec.tree, (n) => {
    if (ABOUT_GHOSTS.has(n.id)) n.o = 0;
    if (ABOUT_SPIN.has(n.id)) n.spin = 1;
    if (ABOUT_CENTER_TEXT.has(n.id) && n.ty) n.ty.ah = "CENTER";
    if (n.id === ABOUT_FAQ) n.faqInteractive = 1;
    const cards = (n.c || []).filter(
      (c) => Math.abs(c.w - 218.33) < 2 && Math.abs(c.h - 220) < 2 && (c.c?.length ?? 0) > 0,
    );
    if (cards.length >= 10) n.brandGrid = 1;
  });
}

for (const frame of FRAMES) {
  console.time(frame.key);
  const spec = exportFrame(frame.id);
  if (frame.key === "about") patchAbout(spec);
  const dest = join(OUT, frame.file);
  writeFileSync(dest, JSON.stringify(spec));
  if (frame.key === "about") {
    writeFileSync(join(OUT, "about.fig.json"), JSON.stringify(spec));
  }
  const count = (function walk(n) {
    return 1 + (n.c || []).reduce((a, c) => a + walk(c), 0);
  })(spec.tree);
  console.timeEnd(frame.key);
  console.log(`wrote ${frame.file} ${spec.w}x${spec.h} nodes=${count}`);
}

console.log("done");
