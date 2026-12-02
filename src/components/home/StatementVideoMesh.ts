export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const GRID_X = 28;
const GRID_Y = 18;

const VERT_SRC = `
  attribute vec2 aPos;
  attribute vec2 aUv;
  uniform vec2 uStage;
  varying vec2 vUv;
  void main() {
    vUv = aUv;
    vec2 clip = (aPos / uStage) * 2.0 - 1.0;
    gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTex;
  uniform vec2 uCardSize;
  uniform float uRadius;
  uniform float uMediaAspect;
  uniform float uZoom;

  float roundedBoxSDF(vec2 centerPos, vec2 halfSize, float radius) {
    vec2 q = abs(centerPos) - halfSize + vec2(radius);
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  }

  void main() {
    vec2 p = (vUv - 0.5) * uCardSize;
    float d = roundedBoxSDF(p, uCardSize * 0.5, uRadius);
    float mask = 1.0 - smoothstep(-1.5, 1.5, d);
    if (mask <= 0.001) discard;

    // Object-fit: cover UV mapping so video never stretches while card changes aspect ratio.
    float cardAspect = uCardSize.x / max(1.0, uCardSize.y);
    vec2 uv = vUv - 0.5;
    if (cardAspect > uMediaAspect) {
      uv.y *= uMediaAspect / cardAspect;
    } else {
      uv.x *= cardAspect / uMediaAspect;
    }
    uv = uv / uZoom + 0.5;

    vec3 col = texture2D(uTex, clamp(uv, 0.0, 1.0)).rgb;

    // Subtle dark gradient for crisp headline contrast.
    float rad = length(vUv - 0.5);
    float scrim = mix(0.24, 0.52, clamp(rad * 1.4, 0.0, 1.0));
    col *= (1.0 - scrim);

    gl_FragColor = vec4(col * mask, mask);
  }
`;

function createMeshGeometry() {
  const uvArr: number[] = [];
  const idxArr: number[] = [];
  for (let iy = 0; iy <= GRID_Y; iy++) {
    const v = iy / GRID_Y;
    for (let ix = 0; ix <= GRID_X; ix++) {
      const u = ix / GRID_X;
      uvArr.push(u, v);
    }
  }
  const row = GRID_X + 1;
  for (let iy = 0; iy < GRID_Y; iy++) {
    for (let ix = 0; ix < GRID_X; ix++) {
      const a = iy * row + ix;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      idxArr.push(a, b, c, b, d, c);
    }
  }
  return {
    uvs: new Float32Array(uvArr),
    pos: new Float32Array(uvArr.length),
    indices: new Uint16Array(idxArr),
  };
}

export interface VideoMeshRenderOptions {
  stageW: number;
  stageH: number;
  rect: { x: number; y: number; w: number; h: number };
  t: number;
  smoothVel: number;
  radius: number;
  /** Scales fixed pixel displacements (wave lead / sweep / bow) to the target stage width. */
  deformScale?: number;
}

export interface VideoMeshRenderer {
  render: (opts: VideoMeshRenderOptions) => void;
  destroy: () => void;
}

/**
 * Creates a WebGL 28x18 subdivided video mesh renderer with open-wave and close waist-squeeze
 * vertex deformation plus rounded SDF clipping.
 */
export function createVideoMeshRenderer(
  canvas: HTMLCanvasElement,
  video: HTMLVideoElement,
  posterSrc: string,
): VideoMeshRenderer {
  const gl =
    (canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true }) as
      | WebGL2RenderingContext
      | null) ||
    (canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true }) as
      | WebGLRenderingContext
      | null);

  let program: WebGLProgram | null = null;
  let posBuffer: WebGLBuffer | null = null;
  let uvBuffer: WebGLBuffer | null = null;
  let idxBuffer: WebGLBuffer | null = null;
  let texture: WebGLTexture | null = null;
  let uStageLoc: WebGLUniformLocation | null = null;
  let uTexLoc: WebGLUniformLocation | null = null;
  let uCardSizeLoc: WebGLUniformLocation | null = null;
  let uRadiusLoc: WebGLUniformLocation | null = null;
  let uMediaAspectLoc: WebGLUniformLocation | null = null;
  let uZoomLoc: WebGLUniformLocation | null = null;
  let aPosLoc = -1;
  let aUvLoc = -1;
  let textureSeeded = false;

  const geom = createMeshGeometry();

  if (gl) {
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (vs && fs) {
      program = gl.createProgram();
      if (program) {
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        gl.useProgram(program);

        aPosLoc = gl.getAttribLocation(program, "aPos");
        aUvLoc = gl.getAttribLocation(program, "aUv");
        uStageLoc = gl.getUniformLocation(program, "uStage");
        uTexLoc = gl.getUniformLocation(program, "uTex");
        uCardSizeLoc = gl.getUniformLocation(program, "uCardSize");
        uRadiusLoc = gl.getUniformLocation(program, "uRadius");
        uMediaAspectLoc = gl.getUniformLocation(program, "uMediaAspect");
        uZoomLoc = gl.getUniformLocation(program, "uZoom");

        posBuffer = gl.createBuffer();
        uvBuffer = gl.createBuffer();
        idxBuffer = gl.createBuffer();

        gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, geom.uvs, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geom.indices, gl.STATIC_DRAW);

        texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          1,
          1,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          new Uint8Array([20, 14, 10, 255]),
        );
      }
    }
  }

  const posterImg = new Image();
  posterImg.src = posterSrc;

  return {
    render({ stageW, stageH, rect, t, smoothVel, radius, deformScale = 1 }) {
      if (!gl || !program || !texture || !posBuffer || !uvBuffer || !idxBuffer) return;

      const midArc = Math.sin(Math.PI * t);
      const closeSqueeze = Math.max(0, -smoothVel) * midArc;
      const openWave = Math.max(0, smoothVel) * midArc;

      // Global subtle waist squeeze even when scrolling slowly + extra squeeze on close.
      const squeezeAmt = 0.065 * midArc + 0.085 * closeSqueeze;

      const pos = geom.pos;
      let ptr = 0;
      for (let iy = 0; iy <= GRID_Y; iy++) {
        const v = iy / GRID_Y;
        const vSin = Math.sin(Math.PI * v);
        for (let ix = 0; ix <= GRID_X; ix++) {
          const u = ix / GRID_X;
          const uSin = Math.sin(Math.PI * u);

          // Top-right leads smoothly on open; side edges gently pinch on close.
          const leadX =
            (openWave * 115 + midArc * 42) * deformScale * (1 - v) * Math.sin(Math.PI * u * 0.85);
          const pinchX =
            squeezeAmt * rect.w * 0.45 * vSin * (u < 0.5 ? 1 - u * 2 : -(u * 2 - 1));

          // Waist squeeze pinches top downward & bottom upward in the center while keeping corners smooth.
          const waistY = squeezeAmt * rect.h * 0.95 * uSin * (0.5 - v);
          const sweepY =
            (midArc * 28 + openWave * 36) * deformScale * Math.pow(u, 1.35) * (v - 0.35);
          const bowY = -midArc * 26 * deformScale * uSin;

          pos[ptr++] = rect.x + u * rect.w + leadX + pinchX;
          pos[ptr++] = rect.y + v * rect.h + waistY + sweepY + bowY;
        }
      }

      if (video.readyState >= 2) {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
        textureSeeded = true;
      } else if (!textureSeeded && posterImg.complete && posterImg.naturalWidth > 0) {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, posterImg);
        textureSeeded = true;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.disable(gl.BLEND);

      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(aPosLoc);
      gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuffer);
      gl.enableVertexAttribArray(aUvLoc);
      gl.vertexAttribPointer(aUvLoc, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuffer);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(uTexLoc, 0);
      gl.uniform2f(uStageLoc, stageW, stageH);
      gl.uniform2f(uCardSizeLoc, rect.w, rect.h);
      gl.uniform1f(uRadiusLoc, radius);
      const mediaAspect =
        video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : 16 / 9;
      gl.uniform1f(uMediaAspectLoc, mediaAspect);
      gl.uniform1f(uZoomLoc, 1.07 - 0.07 * t + 0.03 * midArc);

      gl.drawElements(gl.TRIANGLES, geom.indices.length, gl.UNSIGNED_SHORT, 0);
    },
    destroy() {
      if (!gl) return;
      if (posBuffer) gl.deleteBuffer(posBuffer);
      if (uvBuffer) gl.deleteBuffer(uvBuffer);
      if (idxBuffer) gl.deleteBuffer(idxBuffer);
      if (texture) gl.deleteTexture(texture);
      if (program) gl.deleteProgram(program);
    },
  };
}
