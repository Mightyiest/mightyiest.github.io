export interface HeroMorphParams {
  progress: number;
  time: number;
  directionRad: number;
  canvasAspect: number;
  aspectA: number;
  aspectB: number;
}

interface TextureCacheEntry {
  texture: WebGLTexture;
  srcKey: string;
}

interface HeroMorphEngineState {
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  positionBuffer: WebGLBuffer;
  textures: WeakMap<HTMLImageElement, TextureCacheEntry>;
  uniforms: {
    uTexA: WebGLUniformLocation | null;
    uTexB: WebGLUniformLocation | null;
    uResolution: WebGLUniformLocation | null;
    uCanvasAspect: WebGLUniformLocation | null;
    uAspectA: WebGLUniformLocation | null;
    uAspectB: WebGLUniformLocation | null;
    uProgress: WebGLUniformLocation | null;
    uTime: WebGLUniformLocation | null;
    uDirection: WebGLUniformLocation | null;
  };
}

const VERTEX_SHADER_SRC = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

// Premultiplied-alpha dual-texture liquid-smoke morph shader inspired by watercolorEngine.ts:
// - Per-texture object-contain UV mapping keeps 16:9 and 2.56:1 chrome crests pixel-aligned
// - Exact zero/one bypass returns the untouched source crest at rest
// - 4-octave domain-warped FBM fluid advection + soft multi-tap smoke blur + directional wisps
const FRAGMENT_SHADER_SRC = `
precision highp float;

varying vec2 vUv;

uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform vec2 uResolution;
uniform float uCanvasAspect;
uniform float uAspectA;
uniform float uAspectB;
uniform float uProgress;
uniform float uTime;
uniform float uDirection;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amp * noise2D(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    amp *= 0.5;
  }
  return value;
}

vec4 sampleContain(sampler2D tex, vec2 uv, float imgAspect, float canvasAspect) {
  vec2 centered = uv - 0.5;
  if (imgAspect > canvasAspect) {
    centered.y *= imgAspect / max(canvasAspect, 0.001);
  } else {
    centered.x *= canvasAspect / max(imgAspect, 0.001);
  }
  vec2 texUv = centered + 0.5;
  if (texUv.x < 0.0 || texUv.x > 1.0 || texUv.y < 0.0 || texUv.y > 1.0) {
    return vec4(0.0);
  }
  vec4 c = texture2D(tex, texUv);
  // Convert to premultiplied alpha so transparent chrome edges dissolve cleanly with zero dark fringes
  return vec4(c.rgb * c.a, c.a);
}

vec4 sampleSmokeBlur(
  sampler2D tex,
  vec2 uv,
  float imgAspect,
  float canvasAspect,
  float radiusPx,
  vec2 trailOffset
) {
  vec2 texel = 1.0 / max(uResolution, vec2(1.0));
  vec2 r = texel * radiusPx;

  vec4 sum = sampleContain(tex, uv, imgAspect, canvasAspect) * 0.22;
  sum += sampleContain(tex, uv + vec2(r.x, 0.0), imgAspect, canvasAspect) * 0.10;
  sum += sampleContain(tex, uv - vec2(r.x, 0.0), imgAspect, canvasAspect) * 0.10;
  sum += sampleContain(tex, uv + vec2(0.0, r.y), imgAspect, canvasAspect) * 0.10;
  sum += sampleContain(tex, uv - vec2(0.0, r.y), imgAspect, canvasAspect) * 0.10;
  sum += sampleContain(tex, uv + vec2(r.x, r.y) * 0.85, imgAspect, canvasAspect) * 0.065;
  sum += sampleContain(tex, uv + vec2(-r.x, r.y) * 0.85, imgAspect, canvasAspect) * 0.065;
  sum += sampleContain(tex, uv + vec2(r.x, -r.y) * 0.85, imgAspect, canvasAspect) * 0.065;
  sum += sampleContain(tex, uv + vec2(-r.x, -r.y) * 0.85, imgAspect, canvasAspect) * 0.065;

  // Directional trailing smoke wisp taps
  sum += sampleContain(tex, uv + trailOffset * 0.55, imgAspect, canvasAspect) * 0.065;
  sum += sampleContain(tex, uv + trailOffset * 1.15, imgAspect, canvasAspect) * 0.055;
  return sum;
}

void main() {
  float t = clamp(uProgress, 0.0, 1.0);

  if (t <= 0.001) {
    gl_FragColor = sampleContain(uTexA, vUv, uAspectA, uCanvasAspect);
    return;
  }
  if (t >= 0.999) {
    gl_FragColor = sampleContain(uTexB, vUv, uAspectB, uCanvasAspect);
    return;
  }

  float smoke = sin(3.14159265 * t);
  float smokeCurve = pow(max(0.0, smoke), 0.85);
  float blend = smoothstep(0.16, 0.84, t);

  vec2 aspect = vec2(max(uCanvasAspect, 0.001), 1.0);
  vec2 dirVec = vec2(cos(uDirection), sin(uDirection));
  vec2 drift = dirVec * (uTime * 0.28 + t * 0.55);

  vec2 p = (vUv * aspect) * 4.2;
  vec2 q = vec2(
    fbm(p + drift),
    fbm(p + vec2(5.2, 1.3) - drift * 0.7)
  );
  vec2 r = vec2(
    fbm(p + 3.1 * q + vec2(1.7, 9.2) + drift * 0.5),
    fbm(p + 3.1 * q + vec2(8.3, 2.8) - drift * 0.45)
  );

  vec2 organicDisp = (r - 0.5) * 0.095;
  float wispMask = smoothstep(0.18, 0.86, q.x);
  vec2 dirDisp = dirVec * (0.02 + 0.055 * wispMask);

  // Outgoing crest dissolves forward into liquid smoke; incoming crest coalesces from opposite swirl
  float outAmt = smokeCurve * (0.45 + 0.55 * t);
  float inAmt = smokeCurve * (0.45 + 0.55 * (1.0 - t));

  vec2 uvA = vUv + (organicDisp + dirDisp) * outAmt / aspect;
  vec2 uvB = vUv - (organicDisp * 0.92 + dirDisp * 0.78) * inAmt / aspect;

  float blurA = 14.0 * outAmt;
  float blurB = 14.0 * inAmt;
  vec2 trailA = (-dirVec * 0.032 * outAmt) / aspect;
  vec2 trailB = (dirVec * 0.032 * inAmt) / aspect;

  vec4 colA = sampleSmokeBlur(uTexA, uvA, uAspectA, uCanvasAspect, blurA, trailA);
  vec4 colB = sampleSmokeBlur(uTexB, uvB, uAspectB, uCanvasAspect, blurB, trailB);

  // Noise-modulated liquid cross-dissolve so wisps emerge organically instead of a flat fade
  float maskNoise = fbm(p * 1.15 + q * 1.8 - drift * 0.4);
  float organicMix = smoothstep(blend - 0.34 * smoke, blend + 0.34 * smoke, maskNoise * 0.65 + (1.0 - t) * 0.35);
  float finalMix = mix(blend, 1.0 - organicMix, smoke * 0.48);

  vec4 outCol = mix(colA, colB, finalMix);

  // Subtle silver-mercury lift inside wispy smoke peaks + delicate darkroom grain
  float wispGlow = smoothstep(0.28, 0.88, r.y) * smokeCurve * outCol.a;
  outCol.rgb += vec3(0.085) * wispGlow;

  float grain = (hash21(vUv * uResolution * 0.5 + uTime * 3.1) - 0.5) * 0.045 * smoke * outCol.a;
  outCol.rgb = clamp(outCol.rgb + grain, 0.0, outCol.a);

  gl_FragColor = clamp(outCol, 0.0, 1.0);
}
`;

let engine: HeroMorphEngineState | null = null;
let supportChecked = false;
let supported = false;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('Hero liquid morph shader compile error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createEngine(): HeroMorphEngineState | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  const attrs: WebGLContextAttributes = {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  };

  const gl =
    (canvas.getContext('webgl2', attrs) as WebGLRenderingContext | null) ||
    (canvas.getContext('webgl', attrs) as WebGLRenderingContext | null);

  if (!gl) return null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Hero liquid morph program link error:', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return null;
  }

  const positionBuffer = gl.createBuffer();
  if (!positionBuffer) {
    gl.deleteProgram(program);
    return null;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  const aPosition = gl.getAttribLocation(program, 'aPosition');
  gl.useProgram(program);
  gl.enableVertexAttribArray(aPosition);
  gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    engine = null;
  });

  return {
    canvas,
    gl,
    program,
    positionBuffer,
    textures: new WeakMap(),
    uniforms: {
      uTexA: gl.getUniformLocation(program, 'uTexA'),
      uTexB: gl.getUniformLocation(program, 'uTexB'),
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uCanvasAspect: gl.getUniformLocation(program, 'uCanvasAspect'),
      uAspectA: gl.getUniformLocation(program, 'uAspectA'),
      uAspectB: gl.getUniformLocation(program, 'uAspectB'),
      uProgress: gl.getUniformLocation(program, 'uProgress'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uDirection: gl.getUniformLocation(program, 'uDirection'),
    },
  };
}

function getEngine(): HeroMorphEngineState | null {
  if (engine) {
    if (engine.gl.isContextLost()) {
      engine = null;
    } else {
      return engine;
    }
  }
  engine = createEngine();
  return engine;
}

export function isHeroMorphSupported(): boolean {
  if (supportChecked) return supported;
  supportChecked = true;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    supported = false;
    return false;
  }
  supported = Boolean(getEngine());
  return supported;
}

function getOrUploadTexture(
  state: HeroMorphEngineState,
  img: HTMLImageElement
): WebGLTexture | null {
  const { gl, textures } = state;
  const srcKey = `${img.currentSrc || img.src}|${img.naturalWidth}x${img.naturalHeight}`;
  const cached = textures.get(img);

  if (cached && cached.srcKey === srcKey) {
    return cached.texture;
  }

  const texture = cached?.texture ?? gl.createTexture();
  if (!texture) return null;

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  try {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  } catch (err) {
    console.warn('Failed to upload image texture for hero liquid morph:', err);
    if (!cached) gl.deleteTexture(texture);
    return null;
  }

  textures.set(img, { texture, srcKey });
  return texture;
}

export function renderHeroLiquidMorph(
  fromImg: HTMLImageElement,
  toImg: HTMLImageElement,
  targetCanvas: HTMLCanvasElement,
  params: HeroMorphParams
): boolean {
  if (
    !fromImg.complete ||
    fromImg.naturalWidth === 0 ||
    fromImg.naturalHeight === 0 ||
    !toImg.complete ||
    toImg.naturalWidth === 0 ||
    toImg.naturalHeight === 0
  ) {
    return false;
  }

  const tw = targetCanvas.width;
  const th = targetCanvas.height;
  if (tw <= 0 || th <= 0) return false;

  const state = getEngine();
  if (!state) return false;

  const { gl, canvas: glCanvas, program, uniforms } = state;
  const renderW = Math.min(1280, tw);
  const renderH = Math.min(720, th);

  if (glCanvas.width !== renderW || glCanvas.height !== renderH) {
    glCanvas.width = renderW;
    glCanvas.height = renderH;
  }

  const texA = getOrUploadTexture(state, fromImg);
  const texB = getOrUploadTexture(state, toImg);
  if (!texA || !texB) return false;

  gl.viewport(0, 0, renderW, renderH);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);

  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texA);
  gl.uniform1i(uniforms.uTexA, 0);

  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, texB);
  gl.uniform1i(uniforms.uTexB, 1);

  gl.uniform2f(uniforms.uResolution, renderW, renderH);
  gl.uniform1f(uniforms.uCanvasAspect, params.canvasAspect);
  gl.uniform1f(uniforms.uAspectA, params.aspectA);
  gl.uniform1f(uniforms.uAspectB, params.aspectB);
  gl.uniform1f(uniforms.uProgress, params.progress);
  gl.uniform1f(uniforms.uTime, params.time);
  gl.uniform1f(uniforms.uDirection, params.directionRad);

  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  const ctx2d = targetCanvas.getContext('2d');
  if (!ctx2d) return false;

  ctx2d.clearRect(0, 0, tw, th);
  ctx2d.drawImage(glCanvas, 0, 0, tw, th);
  return true;
}
