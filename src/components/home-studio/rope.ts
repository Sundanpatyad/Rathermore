/**
 * A glossy 3D rope drawn with raw WebGL (no library): a lit tube swept along a 2D path, with a gentle
 * depth wave so it swells and thins as it travels, a rounded growing tip, and a soft contact shadow on
 * the page. Only a viewport-sized canvas is ever drawn — it slides down the section with the scroll —
 * so it stays one small GPU layer however tall the section is.
 */

type V3 = [number, number, number];

const SIDES = 22; // around the tube
const STEP = 5; // px between rings along the path

const VERT = `
attribute vec3 aCenter;
attribute vec3 aRadial;
attribute vec3 aTangent;
attribute float aS;
uniform vec2 uView;     // canvas size in css px
uniform float uOffset;  // canvas top, in section px
uniform float uLen;     // drawn length so far (the head)
uniform float uStart;   // where the tail has got to (0 = still attached at the start)
uniform float uR;       // tube radius
varying vec3 vN;
varying float vDepth;
void main() {
  float r = uR * (1.0 + aCenter.z / 900.0);
  // rounded tip: the last radius-length of the tube closes as a hemisphere, beyond it nothing
  float k = clamp((aS - (uLen - r)) / r, 0.0, 1.0);
  // …and so does the tail once it starts following the head
  float kt = uStart > 0.0 ? clamp((uStart + r - aS) / r, 0.0, 1.0) : 0.0;
  float kk = max(k, kt);
  float c = sqrt(max(0.0, 1.0 - kk * kk));
  if (aS > uLen || (uStart > 0.0 && aS < uStart)) c = 0.0;
  vec3 p = aCenter + aRadial * r * c;
  vN = normalize(aRadial * c + aTangent * (k - kt) + vec3(0.0, 0.0, 1e-4));
  vDepth = aCenter.z;
  gl_Position = vec4(p.x / uView.x * 2.0 - 1.0, 1.0 - (p.y - uOffset) / uView.y * 2.0, -p.z / 4000.0, 1.0);
}`;

const FRAG = `
precision mediump float;
varying vec3 vN;
varying float vDepth;
void main() {
  vec3 n = normalize(vN);
  vec3 L = normalize(vec3(-0.45, -0.75, 0.85));   // key light: top-left, in front (y points down)
  vec3 V = vec3(0.0, 0.0, 1.0);
  float diff = max(dot(n, L), 0.0);
  float wrap = max((dot(n, L) + 0.45) / 1.45, 0.0); // soft wrap so the shadow side stays warm
  vec3 H = normalize(L + V);
  float spec = pow(max(dot(n, H), 0.0), 70.0);
  float sheen = pow(max(dot(n, H), 0.0), 9.0);
  float rim = pow(1.0 - max(n.z, 0.0), 3.0);
  float bounce = max(n.y, 0.0);                     // light bounced up from the page below
  vec3 base = vec3(0.988, 0.365, 0.008);            // #FC5D02
  vec3 deep = vec3(0.47, 0.11, 0.0);
  vec3 col = mix(deep, base, 0.22 + 0.78 * wrap);
  col += vec3(1.0, 0.55, 0.25) * 0.18 * diff;
  col += vec3(1.0, 0.45, 0.15) * 0.16 * bounce;
  col += vec3(1.0, 0.86, 0.74) * (0.16 * sheen + 0.75 * spec);
  col += vec3(1.0, 0.5, 0.2) * 0.12 * rim;
  col *= 0.97 + vDepth / 2600.0;                    // a touch darker where it dips away
  gl_FragColor = vec4(col, 1.0);
}`;

const SH_VERT = `
attribute vec2 aPos;    // band edge, already offset down-right of the rope
attribute float aAcross; // -1 … 1 across the band
attribute float aS;
uniform vec2 uView;
uniform float uOffset;
uniform float uLen;
uniform float uStart;
uniform float uR;
varying float vA;
varying float vTip;
void main() {
  vA = aAcross;
  vTip = clamp((uLen - aS) / (uR * 3.0), 0.0, 1.0); // fades in behind the growing tip
  if (uStart > 0.0) vTip *= clamp((aS - uStart) / (uR * 3.0), 0.0, 1.0);
  gl_Position = vec4(aPos.x / uView.x * 2.0 - 1.0, 1.0 - (aPos.y - uOffset) / uView.y * 2.0, 0.999, 1.0);
}`;

const SH_FRAG = `
precision mediump float;
uniform vec3 uShadow;
uniform float uAlpha;
varying float vA;
varying float vTip;
void main() {
  float a = exp(-vA * vA * 3.2) * uAlpha * vTip;
  gl_FragColor = vec4(uShadow * a, a);
}`;

function compile(gl: WebGLRenderingContext, vs: string, fs: string) {
  const mk = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  };
  const p = gl.createProgram()!;
  gl.attachShader(p, mk(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(p) || "link");
  return p;
}

export type Rope = {
  /** Rebuild the tube along `path` (section coordinates). */
  setPath: (path: SVGPathElement, radius: number) => void;
  /** Draw `progress` (0–1) of the rope into the viewport window that starts `offset` px down the section. */
  render: (
    progress: number,
    offset: number,
    width: number,
    height: number,
    tail?: number,
  ) => void;
  destroy: () => void;
};

export function createRope(canvas: HTMLCanvasElement): Rope | null {
  const gl = canvas.getContext("webgl", {
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
  });
  if (!gl) return null;
  if (!gl.getExtension("OES_element_index_uint")) return null;
  let tube: WebGLProgram;
  let shadow: WebGLProgram;
  try {
    tube = compile(gl, VERT, FRAG);
    shadow = compile(gl, SH_VERT, SH_FRAG);
  } catch {
    return null;
  }

  const tubeBuf = gl.createBuffer();
  const tubeIdx = gl.createBuffer();
  const shBuf = gl.createBuffer();
  const shIdx = gl.createBuffer();
  let tubeCount = 0;
  let shCount = 0;
  let total = 1;
  let radius = 12;
  let lastKey = "";

  const setPath = (path: SVGPathElement, r: number) => {
    radius = r;
    total = Math.max(1, path.getTotalLength());
    const n = Math.max(2, Math.ceil(total / STEP) + 1);
    const pts: V3[] = [];
    for (let i = 0; i < n; i++) {
      const s = (i / (n - 1)) * total;
      const p = path.getPointAtLength(s);
      // a slow depth wave: the rope swells towards you and sinks away as it travels
      const z = 70 * Math.sin(s / 260) + 40 * Math.sin(s / 610 + 1.3);
      pts.push([p.x, p.y, z]);
    }

    // tube: SIDES vertices per ring; each vertex = center(3) radial(3) tangent(3) s(1)
    const verts = new Float32Array(n * SIDES * 10);
    // shadow: 2 vertices per ring = pos(2) across(1) s(1)
    const sh = new Float32Array(n * 2 * 4);
    let o = 0;
    let so = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(n - 1, i + 1)];
      let tx = b[0] - a[0];
      let ty = b[1] - a[1];
      let tz = b[2] - a[2];
      const tl = Math.hypot(tx, ty, tz) || 1;
      tx /= tl;
      ty /= tl;
      tz /= tl;
      // in-plane side vector, then the one pointing at the viewer
      let bx = -ty;
      let by = tx;
      const bl = Math.hypot(bx, by) || 1;
      bx /= bl;
      by /= bl;
      const nx = by * tz;
      const ny = -bx * tz;
      const nz = bx * ty - by * tx;
      const s = (i / (n - 1)) * total;
      const [cx, cy, cz] = pts[i];
      for (let j = 0; j < SIDES; j++) {
        const ang = (j / SIDES) * Math.PI * 2;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        verts[o++] = cx;
        verts[o++] = cy;
        verts[o++] = cz;
        verts[o++] = bx * ca + nx * sa;
        verts[o++] = by * ca + ny * sa;
        verts[o++] = nz * sa;
        verts[o++] = tx;
        verts[o++] = ty;
        verts[o++] = tz;
        verts[o++] = s;
      }
      // contact shadow: a soft band down and to the right of the rope, wider where it rises off the page
      const lift = 1 + cz / 160;
      const w = r * 2.1 * lift;
      const sx = cx + r * 0.55 * lift;
      const sy = cy + r * 1.05 * lift;
      for (const side of [-1, 1]) {
        sh[so++] = sx + bx * w * side;
        sh[so++] = sy + by * w * side;
        sh[so++] = side;
        sh[so++] = s;
      }
    }
    const idx = new Uint32Array((n - 1) * SIDES * 6);
    let q = 0;
    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < SIDES; j++) {
        const a0 = i * SIDES + j;
        const a1 = i * SIDES + ((j + 1) % SIDES);
        const b0 = a0 + SIDES;
        const b1 = a1 + SIDES;
        idx[q++] = a0;
        idx[q++] = b0;
        idx[q++] = a1;
        idx[q++] = a1;
        idx[q++] = b0;
        idx[q++] = b1;
      }
    }
    const sidx = new Uint32Array((n - 1) * 6);
    q = 0;
    for (let i = 0; i < n - 1; i++) {
      const a0 = i * 2;
      sidx[q++] = a0;
      sidx[q++] = a0 + 2;
      sidx[q++] = a0 + 1;
      sidx[q++] = a0 + 1;
      sidx[q++] = a0 + 2;
      sidx[q++] = a0 + 3;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, tubeBuf);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, tubeIdx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, shBuf);
    gl.bufferData(gl.ARRAY_BUFFER, sh, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, shIdx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, sidx, gl.STATIC_DRAW);
    tubeCount = idx.length;
    shCount = sidx.length;
    lastKey = "";
  };

  const attrib = (
    prog: WebGLProgram,
    name: string,
    size: number,
    stride: number,
    offset: number,
  ) => {
    const loc = gl.getAttribLocation(prog, name);
    if (loc < 0) return;
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * 4, offset * 4);
  };
  let start = 0;
  const uniforms = (
    prog: WebGLProgram,
    w: number,
    h: number,
    offset: number,
    len: number,
  ) => {
    gl.uniform1f(gl.getUniformLocation(prog, "uStart"), start);
    gl.uniform2f(gl.getUniformLocation(prog, "uView"), w, h);
    gl.uniform1f(gl.getUniformLocation(prog, "uOffset"), offset);
    gl.uniform1f(gl.getUniformLocation(prog, "uLen"), len);
    gl.uniform1f(gl.getUniformLocation(prog, "uR"), radius);
  };

  const render = (
    progress: number,
    offset: number,
    w: number,
    h: number,
    tail = 0,
  ) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.round(w * dpr);
    const ch = Math.round(h * dpr);
    const key = `${progress.toFixed(4)}|${tail.toFixed(4)}|${offset.toFixed(1)}|${cw}|${ch}`;
    if (key === lastKey) return;
    lastKey = key;
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    gl.viewport(0, 0, cw, ch);
    gl.clearColor(0, 0, 0, 0);
    gl.clearDepth(1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const len = progress * total;
    start = tail * total;
    if (len <= 0.5 || start >= len - 0.5) return;

    // 1 · soft shadow on the page
    const dark = document.documentElement.dataset.theme === "dark";
    gl.useProgram(shadow);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER, shBuf);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, shIdx);
    attrib(shadow, "aPos", 2, 4, 0);
    attrib(shadow, "aAcross", 1, 4, 2);
    attrib(shadow, "aS", 1, 4, 3);
    uniforms(shadow, w, h, offset, len);
    gl.uniform3f(
      gl.getUniformLocation(shadow, "uShadow"),
      dark ? 0 : 0.42,
      dark ? 0 : 0.14,
      0,
    );
    gl.uniform1f(gl.getUniformLocation(shadow, "uAlpha"), dark ? 0.5 : 0.2);
    // only as far as the rope has drawn
    const shEnd = Math.min(
      shCount,
      Math.max(0, Math.floor((len / total) * (shCount / 6))) * 6,
    );
    if (shEnd > 0) gl.drawElements(gl.TRIANGLES, shEnd, gl.UNSIGNED_INT, 0);
    for (const name of ["aPos", "aAcross", "aS"]) {
      const loc = gl.getAttribLocation(shadow, name);
      if (loc >= 0) gl.disableVertexAttribArray(loc);
    }

    // 2 · the tube
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.useProgram(tube);
    gl.bindBuffer(gl.ARRAY_BUFFER, tubeBuf);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, tubeIdx);
    attrib(tube, "aCenter", 3, 10, 0);
    attrib(tube, "aRadial", 3, 10, 3);
    attrib(tube, "aTangent", 3, 10, 6);
    attrib(tube, "aS", 1, 10, 9);
    uniforms(tube, w, h, offset, len);
    // rings past the tip collapse in the shader; skip drawing them at all
    const rings = Math.min(
      tubeCount / (SIDES * 6),
      Math.ceil((len / total) * (tubeCount / (SIDES * 6))) + 2,
    );
    gl.drawElements(gl.TRIANGLES, rings * SIDES * 6, gl.UNSIGNED_INT, 0);
    for (const name of ["aCenter", "aRadial", "aTangent", "aS"]) {
      const loc = gl.getAttribLocation(tube, name);
      if (loc >= 0) gl.disableVertexAttribArray(loc);
    }
  };

  return {
    setPath,
    render,
    destroy: () => {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

type P2 = [number, number];

const polyline = (p: P2[]) =>
  "M " + p.map((v) => `${v[0].toFixed(1)} ${v[1].toFixed(1)}`).join(" L ");

/**
 * A path steered by a smooth curvature profile, the way a road is laid out: the heading turns by
 * `turn` degrees across each bend, eased in and out (cos² profile), so the curvature never jumps
 * and the tightest radius is known up front (≈ width / (2·turn in radians)). No corners, ever.
 */
export function flowPath({
  start,
  heading,
  length,
  bends,
  step = 4,
}: {
  start: P2;
  heading: number;
  length: number;
  bends: { at: number; width: number; turn: number }[];
  step?: number;
}): P2[] {
  let [x, y] = start;
  let th = (heading * Math.PI) / 180;
  const out: P2[] = [[x, y]];
  const n = Math.ceil(length / step);
  for (let i = 1; i <= n; i++) {
    const s = i * step;
    let k = 0;
    for (const b of bends) {
      const u = (s - b.at) / b.width;
      if (Math.abs(u) < 0.5)
        k +=
          ((b.turn * Math.PI) / 180 / b.width) * 2 * Math.cos(Math.PI * u) ** 2;
    }
    th += k * step;
    x += Math.cos(th) * step;
    y += Math.sin(th) * step;
    out.push([x, y]);
  }
  return out;
}

/**
 * Through-these-points path with no kinks: a centripetal Catmull-Rom spline (no cusps or overshoot,
 * however uneven the points), sampled every few px and then eased along its length with a Gaussian,
 * which rounds off any bend tighter than about `sigma` while leaving the broad shape alone.
 */
export function smoothPath(points: P2[], sigma: number, step = 4): string {
  const n = points.length;
  const at = (i: number): P2 =>
    i < 0
      ? [2 * points[0][0] - points[1][0], 2 * points[0][1] - points[1][1]]
      : i >= n
        ? [
            2 * points[n - 1][0] - points[n - 2][0],
            2 * points[n - 1][1] - points[n - 2][1],
          ]
        : points[i];
  const dense: P2[] = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const d = (a: P2, b: P2) =>
      Math.max(1e-6, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])));
    const d1 = d(p0, p1);
    const d2 = d(p1, p2);
    const d3 = d(p2, p3);
    const c1 = [0, 1].map(
      (k) =>
        (d1 * d1 * p2[k] -
          d2 * d2 * p0[k] +
          (2 * d1 * d1 + 3 * d1 * d2 + d2 * d2) * p1[k]) /
        (3 * d1 * (d1 + d2)),
    );
    const c2 = [0, 1].map(
      (k) =>
        (d3 * d3 * p1[k] -
          d2 * d2 * p3[k] +
          (2 * d3 * d3 + 3 * d3 * d2 + d2 * d2) * p2[k]) /
        (3 * d3 * (d3 + d2)),
    );
    const segs = Math.max(
      8,
      Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 2),
    );
    for (let s = 0; s < segs; s++) {
      const t = s / segs;
      const u = 1 - t;
      dense.push(
        [0, 1].map(
          (k) =>
            u * u * u * p1[k] +
            3 * u * u * t * c1[k] +
            3 * u * t * t * c2[k] +
            t * t * t * p2[k],
        ) as P2,
      );
    }
  }
  dense.push(points[n - 1]);
  // even spacing along the curve
  const q: P2[] = [dense[0]];
  for (const v of dense) {
    const last = q[q.length - 1];
    if (Math.hypot(v[0] - last[0], v[1] - last[1]) >= step) q.push(v);
  }
  q.push(dense[dense.length - 1]);
  // Gaussian along the length; the ends are extended straight so they don't get pulled in
  const m = q.length;
  const kr = Math.ceil((3 * sigma) / step);
  const wts = Array.from({ length: 2 * kr + 1 }, (_, j) =>
    Math.exp(-(((j - kr) * step) ** 2) / (2 * sigma * sigma)),
  );
  const ext = (i: number): P2 => {
    if (i < 0)
      return [
        q[0][0] + (q[0][0] - q[1][0]) * -i,
        q[0][1] + (q[0][1] - q[1][1]) * -i,
      ];
    if (i >= m) {
      const e = i - m + 1;
      return [
        q[m - 1][0] + (q[m - 1][0] - q[m - 2][0]) * e,
        q[m - 1][1] + (q[m - 1][1] - q[m - 2][1]) * e,
      ];
    }
    return q[i];
  };
  const out = q.map((_, i) => {
    let x = 0;
    let y = 0;
    let sw = 0;
    for (let j = -kr; j <= kr; j++) {
      const wgt = wts[j + kr];
      const v = ext(i + j);
      x += wgt * v[0];
      y += wgt * v[1];
      sw += wgt;
    }
    return [x / sw, y / sw] as P2;
  });
  return polyline(out);
}

export const toPath = polyline;
