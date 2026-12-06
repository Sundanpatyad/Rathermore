"use client";

import { useEffect, useRef } from "react";

interface FBO {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  attach: (id: number) => number;
}

interface DoubleFBO {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: FBO;
  write: FBO;
  swap: () => void;
}

interface TextureFormat {
  internalFormat: number;
  format: number;
}

const SIM_CONFIG = {
  SIM_RESOLUTION: 128,
  DYE_RESOLUTION: 1024,
  DENSITY_DISSIPATION: 5.5,
  VELOCITY_DISSIPATION: 2.2,
  PRESSURE: 0.8,
  PRESSURE_ITERATIONS: 20,
  CURL: 22,
  SPLAT_RADIUS: 0.12,
  SPLAT_FORCE: 2600,
};

function HSVtoRGB(h: number, s: number, v: number) {
  const i = Math.floor(h * 6);
  const f = h * 6 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  let r = 0;
  let g = 0;
  let b = 0;
  switch (i % 6) {
    case 0:
      r = v;
      g = t;
      b = p;
      break;
    case 1:
      r = q;
      g = v;
      b = p;
      break;
    case 2:
      r = p;
      g = v;
      b = t;
      break;
    case 3:
      r = p;
      g = q;
      b = v;
      break;
    case 4:
      r = t;
      g = p;
      b = v;
      break;
    case 5:
      r = v;
      g = p;
      b = q;
      break;
  }
  return { r, g, b };
}

function nextFluidColor(hue: number) {
  // Subtle warm brand-orange (#FC5D01) / peach-coral range matching the site palette.
  const orangeHue = 0.035 + Math.sin(hue * Math.PI * 2) * 0.018;
  const c = HSVtoRGB(orangeHue, 0.72, 0.98);
  return { r: c.r * 0.14, g: c.g * 0.14, b: c.b * 0.14 };
}

/**
 * Full-viewport WebGL Navier-Stokes fluid trail driven by cursor movement.
 * Uses premultiplied alpha output so zero-density areas stay 100% transparent.
 */
export function FluidCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Touch-only phones/tablets: no cursor to follow, and a second full-screen WebGL sim
    // smears colour over content while scrolling and costs battery — skip it there.
    if (window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;

    const params: WebGLContextAttributes = {
      alpha: true,
      depth: false,
      stencil: false,
      antialias: false,
      preserveDrawingBuffer: false,
      premultipliedAlpha: true,
    };

    let gl: WebGL2RenderingContext | WebGLRenderingContext | null = canvas.getContext(
      "webgl2",
      params,
    ) as WebGL2RenderingContext | null;
    const isWebGL2 = !!gl;
    if (!gl) {
      gl = (canvas.getContext("webgl", params) ||
        canvas.getContext("experimental-webgl", params)) as WebGLRenderingContext | null;
    }
    if (!gl) return;

    const ctx = gl;

    let halfFloatTexType: number;
    let supportLinearFiltering = false;
    if (isWebGL2) {
      const gl2 = ctx as WebGL2RenderingContext;
      gl2.getExtension("EXT_color_buffer_float");
      supportLinearFiltering = !!gl2.getExtension("OES_texture_float_linear");
      halfFloatTexType = gl2.HALF_FLOAT;
    } else {
      const halfFloat = ctx.getExtension("OES_texture_half_float");
      supportLinearFiltering = !!ctx.getExtension("OES_texture_half_float_linear");
      if (!halfFloat) return;
      halfFloatTexType = halfFloat.HALF_FLOAT_OES;
    }

    ctx.clearColor(0, 0, 0, 0);

    const supportRenderTextureFormat = (internalFormat: number, format: number, type: number) => {
      const texture = ctx.createTexture();
      ctx.bindTexture(ctx.TEXTURE_2D, texture);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, ctx.NEAREST);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MAG_FILTER, ctx.NEAREST);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_S, ctx.CLAMP_TO_EDGE);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_T, ctx.CLAMP_TO_EDGE);
      ctx.texImage2D(ctx.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);

      const fbo = ctx.createFramebuffer();
      ctx.bindFramebuffer(ctx.FRAMEBUFFER, fbo);
      ctx.framebufferTexture2D(ctx.FRAMEBUFFER, ctx.COLOR_ATTACHMENT0, ctx.TEXTURE_2D, texture, 0);
      const status = ctx.checkFramebufferStatus(ctx.FRAMEBUFFER);
      ctx.bindFramebuffer(ctx.FRAMEBUFFER, null);
      ctx.deleteFramebuffer(fbo);
      ctx.deleteTexture(texture);
      return status === ctx.FRAMEBUFFER_COMPLETE;
    };

    const getSupportedFormat = (
      internalFormat: number,
      format: number,
      type: number,
    ): TextureFormat | null => {
      if (supportRenderTextureFormat(internalFormat, format, type)) {
        return { internalFormat, format };
      }
      if (isWebGL2) {
        const gl2 = ctx as WebGL2RenderingContext;
        if (internalFormat === gl2.R16F) {
          return getSupportedFormat(gl2.RG16F, gl2.RG, type);
        }
        if (internalFormat === gl2.RG16F) {
          return getSupportedFormat(gl2.RGBA16F, gl2.RGBA, type);
        }
      }
      return null;
    };

    let formatRGBA: TextureFormat | null;
    let formatRG: TextureFormat | null;
    let formatR: TextureFormat | null;

    if (isWebGL2) {
      const gl2 = ctx as WebGL2RenderingContext;
      formatRGBA = getSupportedFormat(gl2.RGBA16F, gl2.RGBA, halfFloatTexType);
      formatRG = getSupportedFormat(gl2.RG16F, gl2.RG, halfFloatTexType);
      formatR = getSupportedFormat(gl2.R16F, gl2.RED, halfFloatTexType);
    } else {
      formatRGBA = getSupportedFormat(ctx.RGBA, ctx.RGBA, halfFloatTexType);
      formatRG = formatRGBA;
      formatR = formatRGBA;
    }

    if (!formatRGBA || !formatRG || !formatR) return;

    const compileShader = (type: number, source: string, keywords?: string[]) => {
      const prefix = keywords ? keywords.map((k) => `#define ${k}\n`).join("") : "";
      const shader = ctx.createShader(type);
      if (!shader) return null;
      ctx.shaderSource(shader, prefix + source);
      ctx.compileShader(shader);
      return shader;
    };

    const createProgram = (vertexShader: WebGLShader, fragmentShader: WebGLShader) => {
      const program = ctx.createProgram();
      if (!program) return null;
      ctx.attachShader(program, vertexShader);
      ctx.attachShader(program, fragmentShader);
      ctx.linkProgram(program);
      return program;
    };

    const getUniforms = (program: WebGLProgram) => {
      const uniforms: Record<string, WebGLUniformLocation | null> = {};
      const count = ctx.getProgramParameter(program, ctx.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const info = ctx.getActiveUniform(program, i);
        if (info) uniforms[info.name] = ctx.getUniformLocation(program, info.name);
      }
      return uniforms;
    };

    class GLProgram {
      program: WebGLProgram;
      uniforms: Record<string, WebGLUniformLocation | null>;
      constructor(vertexShader: WebGLShader, fragmentShader: WebGLShader) {
        const prog = createProgram(vertexShader, fragmentShader);
        if (!prog) throw new Error("Failed to create WebGL program");
        this.program = prog;
        this.uniforms = getUniforms(prog);
      }
      bind() {
        ctx.useProgram(this.program);
      }
    }

    const baseVertexShader = compileShader(
      ctx.VERTEX_SHADER,
      `
        precision highp float;
        attribute vec2 aPosition;
        varying vec2 vUv;
        varying vec2 vL;
        varying vec2 vR;
        varying vec2 vT;
        varying vec2 vB;
        uniform vec2 texelSize;
        void main () {
          vUv = aPosition * 0.5 + 0.5;
          vL = vUv - vec2(texelSize.x, 0.0);
          vR = vUv + vec2(texelSize.x, 0.0);
          vT = vUv + vec2(0.0, texelSize.y);
          vB = vUv - vec2(0.0, texelSize.y);
          gl_Position = vec4(aPosition, 0.0, 1.0);
        }
      `,
    );
    if (!baseVertexShader) return;

    const clearShader = compileShader(
      ctx.FRAGMENT_SHADER,
      `
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        uniform sampler2D uTexture;
        uniform float value;
        void main () {
          gl_FragColor = value * texture2D(uTexture, vUv);
        }
      `,
    );

    const displayShader = compileShader(
      ctx.FRAGMENT_SHADER,
      `
        precision highp float;
        precision highp sampler2D;
        varying vec2 vUv;
        varying vec2 vL;
        varying vec2 vR;
        varying vec2 vT;
        varying vec2 vB;
        uniform sampler2D uTexture;

        float sampleDensity(vec2 uv) {
          vec3 c = texture2D(uTexture, uv).rgb;
          return max(c.r, max(c.g, c.b));
        }

        void main () {
          vec3 c = texture2D(uTexture, vUv).rgb;
          float h = max(c.r, max(c.g, c.b));
          if (h < 0.004) {
            gl_FragColor = vec4(0.0);
            return;
          }

          float hL = sampleDensity(vL);
          float hR = sampleDensity(vR);
          float hT = sampleDensity(vT);
          float hB = sampleDensity(vB);

          vec2 grad = vec2(hL - hR, hB - hT);
          vec3 normal = normalize(vec3(grad * 1.4, 0.35));

          vec3 lightDir = normalize(vec3(-0.45, 0.72, 0.55));
          vec3 halfDir = normalize(lightDir + vec3(0.0, 0.0, 1.0));
          float diff = clamp(dot(normal, lightDir), 0.0, 1.0);
          float spec = pow(max(dot(normal, halfDir), 0.0), 8.0);

          vec3 dyeTint = c / max(h, 0.0001);
          vec3 body = mix(vec3(0.99, 0.56, 0.30), dyeTint * 0.92 + 0.06, 0.35);
          vec3 shaded = mix(body * 0.94, body * 1.04, diff) + vec3(1.0, 0.96, 0.92) * spec * 0.16;
          shaded = clamp(shaded, 0.0, 1.0);

          float mask = smoothstep(0.02, 0.55, h);
          float alpha = clamp(mask * 0.22, 0.0, 0.24);
          gl_FragColor = vec4(shaded * alpha, alpha);
        }
      `,
    );

    const splatShader = compileShader(
      ctx.FRAGMENT_SHADER,
      `
        precision highp float;
        precision highp sampler2D;
        varying vec2 vUv;
        uniform sampler2D uTarget;
        uniform float aspectRatio;
        uniform vec3 color;
        uniform vec2 point;
        uniform float radius;
        void main () {
          vec2 p = vUv - point.xy;
          p.x *= aspectRatio;
          vec3 splat = exp(-dot(p, p) / radius) * color;
          vec3 base = texture2D(uTarget, vUv).xyz;
          gl_FragColor = vec4(base + splat, 1.0);
        }
      `,
    );

    const advectionShader = compileShader(
      ctx.FRAGMENT_SHADER,
      `
        precision highp float;
        precision highp sampler2D;
        varying vec2 vUv;
        uniform sampler2D uVelocity;
        uniform sampler2D uSource;
        uniform vec2 texelSize;
        uniform vec2 dyeTexelSize;
        uniform float dt;
        uniform float dissipation;
        vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
          vec2 st = uv / tsize - 0.5;
          vec2 iuv = floor(st);
          vec2 fuv = fract(st);
          vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
          vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
          vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
          vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
          return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
        }
        void main () {
          #ifdef MANUAL_FILTERING
            vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
            vec4 result = bilerp(uSource, coord, dyeTexelSize);
          #else
            vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
            vec4 result = texture2D(uSource, coord);
          #endif
          float decay = 1.0 + dissipation * dt;
          gl_FragColor = result / decay;
        }
      `,
      supportLinearFiltering ? undefined : ["MANUAL_FILTERING"],
    );

    const divergenceShader = compileShader(
      ctx.FRAGMENT_SHADER,
      `
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        varying highp vec2 vL;
        varying highp vec2 vR;
        varying highp vec2 vT;
        varying highp vec2 vB;
        uniform sampler2D uVelocity;
        void main () {
          float L = texture2D(uVelocity, vL).x;
          float R = texture2D(uVelocity, vR).x;
          float T = texture2D(uVelocity, vT).y;
          float B = texture2D(uVelocity, vB).y;
          vec2 C = texture2D(uVelocity, vUv).xy;
          if (vL.x < 0.0) { L = -C.x; }
          if (vR.x > 1.0) { R = -C.x; }
          if (vT.y > 1.0) { T = -C.y; }
          if (vB.y < 0.0) { B = -C.y; }
          float div = 0.5 * (R - L + T - B);
          gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
        }
      `,
    );

    const curlShader = compileShader(
      ctx.FRAGMENT_SHADER,
      `
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        varying highp vec2 vL;
        varying highp vec2 vR;
        varying highp vec2 vT;
        varying highp vec2 vB;
        uniform sampler2D uVelocity;
        void main () {
          float L = texture2D(uVelocity, vL).y;
          float R = texture2D(uVelocity, vR).y;
          float T = texture2D(uVelocity, vT).x;
          float B = texture2D(uVelocity, vB).x;
          float vorticity = R - L - T + B;
          gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
        }
      `,
    );

    const vorticityShader = compileShader(
      ctx.FRAGMENT_SHADER,
      `
        precision highp float;
        precision highp sampler2D;
        varying vec2 vUv;
        varying vec2 vL;
        varying vec2 vR;
        varying vec2 vT;
        varying vec2 vB;
        uniform sampler2D uVelocity;
        uniform sampler2D uCurl;
        uniform float curl;
        uniform float dt;
        void main () {
          float L = texture2D(uCurl, vL).x;
          float R = texture2D(uCurl, vR).x;
          float T = texture2D(uCurl, vT).x;
          float B = texture2D(uCurl, vB).x;
          float C = texture2D(uCurl, vUv).x;
          vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
          force /= length(force) + 0.0001;
          force *= curl * C;
          force.y *= -1.0;
          vec2 velocity = texture2D(uVelocity, vUv).xy;
          velocity += force * dt;
          velocity = min(max(velocity, -1000.0), 1000.0);
          gl_FragColor = vec4(velocity, 0.0, 1.0);
        }
      `,
    );

    const pressureShader = compileShader(
      ctx.FRAGMENT_SHADER,
      `
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        varying highp vec2 vL;
        varying highp vec2 vR;
        varying highp vec2 vT;
        varying highp vec2 vB;
        uniform sampler2D uPressure;
        uniform sampler2D uDivergence;
        void main () {
          float L = texture2D(uPressure, vL).x;
          float R = texture2D(uPressure, vR).x;
          float T = texture2D(uPressure, vT).x;
          float B = texture2D(uPressure, vB).x;
          float divergence = texture2D(uDivergence, vUv).x;
          float pressure = (L + R + B + T - divergence) * 0.25;
          gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
        }
      `,
    );

    const gradientSubtractShader = compileShader(
      ctx.FRAGMENT_SHADER,
      `
        precision mediump float;
        precision mediump sampler2D;
        varying highp vec2 vUv;
        varying highp vec2 vL;
        varying highp vec2 vR;
        varying highp vec2 vT;
        varying highp vec2 vB;
        uniform sampler2D uPressure;
        uniform sampler2D uVelocity;
        void main () {
          float L = texture2D(uPressure, vL).x;
          float R = texture2D(uPressure, vR).x;
          float T = texture2D(uPressure, vT).x;
          float B = texture2D(uPressure, vB).x;
          vec2 velocity = texture2D(uVelocity, vUv).xy;
          velocity.xy -= vec2(R - L, T - B);
          gl_FragColor = vec4(velocity, 0.0, 1.0);
        }
      `,
    );

    if (
      !clearShader ||
      !displayShader ||
      !splatShader ||
      !advectionShader ||
      !divergenceShader ||
      !curlShader ||
      !vorticityShader ||
      !pressureShader ||
      !gradientSubtractShader
    ) {
      return;
    }

    const vbo = ctx.createBuffer();
    const ibo = ctx.createBuffer();
    ctx.bindBuffer(ctx.ARRAY_BUFFER, vbo);
    ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), ctx.STATIC_DRAW);
    ctx.bindBuffer(ctx.ELEMENT_ARRAY_BUFFER, ibo);
    ctx.bufferData(ctx.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), ctx.STATIC_DRAW);
    ctx.vertexAttribPointer(0, 2, ctx.FLOAT, false, 0, 0);
    ctx.enableVertexAttribArray(0);

    const blit = (target: FBO | null) => {
      if (target == null) {
        ctx.viewport(0, 0, ctx.drawingBufferWidth, ctx.drawingBufferHeight);
        ctx.bindFramebuffer(ctx.FRAMEBUFFER, null);
      } else {
        ctx.viewport(0, 0, target.width, target.height);
        ctx.bindFramebuffer(ctx.FRAMEBUFFER, target.fbo);
      }
      ctx.drawElements(ctx.TRIANGLES, 6, ctx.UNSIGNED_SHORT, 0);
    };

    const clearProgram = new GLProgram(baseVertexShader, clearShader);
    const displayProgram = new GLProgram(baseVertexShader, displayShader);
    const splatProgram = new GLProgram(baseVertexShader, splatShader);
    const advectionProgram = new GLProgram(baseVertexShader, advectionShader);
    const divergenceProgram = new GLProgram(baseVertexShader, divergenceShader);
    const curlProgram = new GLProgram(baseVertexShader, curlShader);
    const vorticityProgram = new GLProgram(baseVertexShader, vorticityShader);
    const pressureProgram = new GLProgram(baseVertexShader, pressureShader);
    const gradientSubtractProgram = new GLProgram(baseVertexShader, gradientSubtractShader);

    const createFBO = (
      w: number,
      h: number,
      internalFormat: number,
      format: number,
      type: number,
      param: number,
    ): FBO => {
      ctx.activeTexture(ctx.TEXTURE0);
      const texture = ctx.createTexture()!;
      ctx.bindTexture(ctx.TEXTURE_2D, texture);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, param);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MAG_FILTER, param);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_S, ctx.CLAMP_TO_EDGE);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_WRAP_T, ctx.CLAMP_TO_EDGE);
      ctx.texImage2D(ctx.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

      const fbo = ctx.createFramebuffer()!;
      ctx.bindFramebuffer(ctx.FRAMEBUFFER, fbo);
      ctx.framebufferTexture2D(ctx.FRAMEBUFFER, ctx.COLOR_ATTACHMENT0, ctx.TEXTURE_2D, texture, 0);
      ctx.viewport(0, 0, w, h);
      ctx.clear(ctx.COLOR_BUFFER_BIT);

      return {
        texture,
        fbo,
        width: w,
        height: h,
        texelSizeX: 1 / w,
        texelSizeY: 1 / h,
        attach(id: number) {
          ctx.activeTexture(ctx.TEXTURE0 + id);
          ctx.bindTexture(ctx.TEXTURE_2D, texture);
          return id;
        },
      };
    };

    const createDoubleFBO = (
      w: number,
      h: number,
      internalFormat: number,
      format: number,
      type: number,
      param: number,
    ): DoubleFBO => {
      let fbo1 = createFBO(w, h, internalFormat, format, type, param);
      let fbo2 = createFBO(w, h, internalFormat, format, type, param);
      return {
        width: w,
        height: h,
        texelSizeX: fbo1.texelSizeX,
        texelSizeY: fbo1.texelSizeY,
        get read() {
          return fbo1;
        },
        set read(value) {
          fbo1 = value;
        },
        get write() {
          return fbo2;
        },
        set write(value) {
          fbo2 = value;
        },
        swap() {
          const temp = fbo1;
          fbo1 = fbo2;
          fbo2 = temp;
        },
      };
    };

    const getResolution = (resolution: number) => {
      let aspectRatio = ctx.drawingBufferWidth / Math.max(1, ctx.drawingBufferHeight);
      if (aspectRatio < 1) aspectRatio = 1 / aspectRatio;
      const min = Math.round(resolution);
      const max = Math.round(resolution * aspectRatio);
      return ctx.drawingBufferWidth > ctx.drawingBufferHeight
        ? { width: max, height: min }
        : { width: min, height: max };
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        return true;
      }
      return false;
    };

    resizeCanvas();
    const filtering = supportLinearFiltering ? ctx.LINEAR : ctx.NEAREST;
    const simRes = getResolution(SIM_CONFIG.SIM_RESOLUTION);
    const dyeRes = getResolution(SIM_CONFIG.DYE_RESOLUTION);

    let dye = createDoubleFBO(
      dyeRes.width,
      dyeRes.height,
      formatRGBA.internalFormat,
      formatRGBA.format,
      halfFloatTexType,
      filtering,
    );
    let velocity = createDoubleFBO(
      simRes.width,
      simRes.height,
      formatRG.internalFormat,
      formatRG.format,
      halfFloatTexType,
      filtering,
    );
    let divergence = createFBO(
      simRes.width,
      simRes.height,
      formatR.internalFormat,
      formatR.format,
      halfFloatTexType,
      ctx.NEAREST,
    );
    let curl = createFBO(
      simRes.width,
      simRes.height,
      formatR.internalFormat,
      formatR.format,
      halfFloatTexType,
      ctx.NEAREST,
    );
    let pressure = createDoubleFBO(
      simRes.width,
      simRes.height,
      formatR.internalFormat,
      formatR.format,
      halfFloatTexType,
      ctx.NEAREST,
    );

    const correctRadius = (radius: number) => {
      const aspectRatio = canvas.width / Math.max(1, canvas.height);
      return aspectRatio > 1 ? radius * aspectRatio : radius;
    };

    const splat = (
      x: number,
      y: number,
      dx: number,
      dy: number,
      color: { r: number; g: number; b: number },
    ) => {
      splatProgram.bind();
      ctx.uniform1i(splatProgram.uniforms.uTarget, velocity.read.attach(0));
      ctx.uniform1f(splatProgram.uniforms.aspectRatio, canvas.width / Math.max(1, canvas.height));
      ctx.uniform2f(splatProgram.uniforms.point, x, y);
      ctx.uniform3f(splatProgram.uniforms.color, dx, dy, 0);
      ctx.uniform1f(splatProgram.uniforms.radius, correctRadius(SIM_CONFIG.SPLAT_RADIUS / 100));
      blit(velocity.write);
      velocity.swap();

      ctx.uniform1i(splatProgram.uniforms.uTarget, dye.read.attach(0));
      ctx.uniform3f(splatProgram.uniforms.color, color.r, color.g, color.b);
      blit(dye.write);
      dye.swap();
    };

    let hue = Math.random();

    const pointer = {
      initialized: false,
      texcoordX: 0.5,
      texcoordY: 0.5,
      prevTexcoordX: 0.5,
      prevTexcoordY: 0.5,
      splatFromX: 0.5,
      splatFromY: 0.5,
      deltaX: 0,
      deltaY: 0,
      moved: false,
    };

    const updatePointer = (clientX: number, clientY: number) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const nx = clientX / w;
      const ny = 1 - clientY / h;

      if (!pointer.initialized) {
        pointer.initialized = true;
        pointer.texcoordX = nx;
        pointer.texcoordY = ny;
        pointer.prevTexcoordX = nx;
        pointer.prevTexcoordY = ny;
        pointer.splatFromX = nx;
        pointer.splatFromY = ny;
        return;
      }

      pointer.prevTexcoordX = pointer.texcoordX;
      pointer.prevTexcoordY = pointer.texcoordY;
      pointer.texcoordX = nx;
      pointer.texcoordY = ny;

      const aspect = w / h;
      let dx = pointer.texcoordX - pointer.prevTexcoordX;
      let dy = pointer.texcoordY - pointer.prevTexcoordY;
      if (aspect < 1) dx *= aspect;
      if (aspect > 1) dy /= aspect;

      pointer.deltaX += dx;
      pointer.deltaY += dy;
      if (Math.abs(dx) > 0 || Math.abs(dy) > 0) {
        pointer.moved = true;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      updatePointer(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) updatePointer(touch.clientX, touch.clientY);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    const step = (dt: number) => {
      ctx.disable(ctx.BLEND);

      curlProgram.bind();
      ctx.uniform2f(curlProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      ctx.uniform1i(curlProgram.uniforms.uVelocity, velocity.read.attach(0));
      blit(curl);

      vorticityProgram.bind();
      ctx.uniform2f(vorticityProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      ctx.uniform1i(vorticityProgram.uniforms.uVelocity, velocity.read.attach(0));
      ctx.uniform1i(vorticityProgram.uniforms.uCurl, curl.attach(1));
      ctx.uniform1f(vorticityProgram.uniforms.curl, SIM_CONFIG.CURL);
      ctx.uniform1f(vorticityProgram.uniforms.dt, dt);
      blit(velocity.write);
      velocity.swap();

      divergenceProgram.bind();
      ctx.uniform2f(divergenceProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      ctx.uniform1i(divergenceProgram.uniforms.uVelocity, velocity.read.attach(0));
      blit(divergence);

      clearProgram.bind();
      ctx.uniform1i(clearProgram.uniforms.uTexture, pressure.read.attach(0));
      ctx.uniform1f(clearProgram.uniforms.value, SIM_CONFIG.PRESSURE);
      blit(pressure.write);
      pressure.swap();

      pressureProgram.bind();
      ctx.uniform2f(pressureProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      ctx.uniform1i(pressureProgram.uniforms.uDivergence, divergence.attach(0));
      for (let i = 0; i < SIM_CONFIG.PRESSURE_ITERATIONS; i++) {
        ctx.uniform1i(pressureProgram.uniforms.uPressure, pressure.read.attach(1));
        blit(pressure.write);
        pressure.swap();
      }

      gradientSubtractProgram.bind();
      ctx.uniform2f(
        gradientSubtractProgram.uniforms.texelSize,
        velocity.texelSizeX,
        velocity.texelSizeY,
      );
      ctx.uniform1i(gradientSubtractProgram.uniforms.uPressure, pressure.read.attach(0));
      ctx.uniform1i(gradientSubtractProgram.uniforms.uVelocity, velocity.read.attach(1));
      blit(velocity.write);
      velocity.swap();

      advectionProgram.bind();
      ctx.uniform2f(advectionProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      if (!supportLinearFiltering) {
        ctx.uniform2f(
          advectionProgram.uniforms.dyeTexelSize,
          velocity.texelSizeX,
          velocity.texelSizeY,
        );
      }
      const velocityId = velocity.read.attach(0);
      ctx.uniform1i(advectionProgram.uniforms.uVelocity, velocityId);
      ctx.uniform1i(advectionProgram.uniforms.uSource, velocityId);
      ctx.uniform1f(advectionProgram.uniforms.dt, dt);
      ctx.uniform1f(advectionProgram.uniforms.dissipation, SIM_CONFIG.VELOCITY_DISSIPATION);
      blit(velocity.write);
      velocity.swap();

      if (!supportLinearFiltering) {
        ctx.uniform2f(advectionProgram.uniforms.dyeTexelSize, dye.texelSizeX, dye.texelSizeY);
      }
      ctx.uniform1i(advectionProgram.uniforms.uVelocity, velocity.read.attach(0));
      ctx.uniform1i(advectionProgram.uniforms.uSource, dye.read.attach(1));
      ctx.uniform1f(advectionProgram.uniforms.dissipation, SIM_CONFIG.DENSITY_DISSIPATION);
      blit(dye.write);
      dye.swap();
    };

    let lastTime = performance.now();
    let rafId = 0;
    let disposed = false;

    const disposeFBO = (target: FBO) => {
      ctx.deleteFramebuffer(target.fbo);
      ctx.deleteTexture(target.texture);
    };

    const disposeAllFBOs = () => {
      disposeFBO(divergence);
      disposeFBO(curl);
      disposeFBO(pressure.read);
      disposeFBO(pressure.write);
      disposeFBO(velocity.read);
      disposeFBO(velocity.write);
      disposeFBO(dye.read);
      disposeFBO(dye.write);
    };

    const frame = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.016667);
      lastTime = now;

      if (resizeCanvas()) {
        const nextSim = getResolution(SIM_CONFIG.SIM_RESOLUTION);
        const nextDye = getResolution(SIM_CONFIG.DYE_RESOLUTION);
        disposeAllFBOs();

        dye = createDoubleFBO(
          nextDye.width,
          nextDye.height,
          formatRGBA.internalFormat,
          formatRGBA.format,
          halfFloatTexType,
          filtering,
        );
        velocity = createDoubleFBO(
          nextSim.width,
          nextSim.height,
          formatRG.internalFormat,
          formatRG.format,
          halfFloatTexType,
          filtering,
        );
        divergence = createFBO(
          nextSim.width,
          nextSim.height,
          formatR.internalFormat,
          formatR.format,
          halfFloatTexType,
          ctx.NEAREST,
        );
        curl = createFBO(
          nextSim.width,
          nextSim.height,
          formatR.internalFormat,
          formatR.format,
          halfFloatTexType,
          ctx.NEAREST,
        );
        pressure = createDoubleFBO(
          nextSim.width,
          nextSim.height,
          formatR.internalFormat,
          formatR.format,
          halfFloatTexType,
          ctx.NEAREST,
        );
      }

      if (pointer.moved) {
        pointer.moved = false;
        const dist = Math.hypot(
          pointer.texcoordX - pointer.splatFromX,
          pointer.texcoordY - pointer.splatFromY,
        );
        const steps = Math.min(8, Math.max(1, Math.ceil(dist / 0.012)));
        const vx = (pointer.deltaX * SIM_CONFIG.SPLAT_FORCE) / steps;
        const vy = (pointer.deltaY * SIM_CONFIG.SPLAT_FORCE) / steps;

        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          const sx = pointer.splatFromX + (pointer.texcoordX - pointer.splatFromX) * t;
          const sy = pointer.splatFromY + (pointer.texcoordY - pointer.splatFromY) * t;
          hue = (hue + 0.008) % 1;
          const c = nextFluidColor(hue);
          splat(sx, sy, vx, vy, { r: c.r / steps, g: c.g / steps, b: c.b / steps });
        }

        pointer.splatFromX = pointer.texcoordX;
        pointer.splatFromY = pointer.texcoordY;
        pointer.deltaX = 0;
        pointer.deltaY = 0;
      }

      step(dt);

      ctx.bindFramebuffer(ctx.FRAMEBUFFER, null);
      ctx.viewport(0, 0, ctx.drawingBufferWidth, ctx.drawingBufferHeight);
      ctx.clearColor(0, 0, 0, 0);
      ctx.clear(ctx.COLOR_BUFFER_BIT);
      ctx.disable(ctx.BLEND);
      displayProgram.bind();
      ctx.uniform2f(displayProgram.uniforms.texelSize, dye.texelSizeX * 2.2, dye.texelSizeY * 2.2);
      ctx.uniform1i(displayProgram.uniforms.uTexture, dye.read.attach(0));
      ctx.drawElements(ctx.TRIANGLES, 6, ctx.UNSIGNED_SHORT, 0);

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      disposeAllFBOs();
      ctx.deleteBuffer(vbo);
      ctx.deleteBuffer(ibo);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] h-full w-full"
    />
  );
}
