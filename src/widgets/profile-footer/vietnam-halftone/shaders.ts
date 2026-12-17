export const VS_SOURCE = `#version 300 es
  in vec2 aPos;
  out vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`

export const FS_SOURCE = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uNight;
  uniform float uGridSize;
  uniform vec3 uThemeTint;
  uniform float uTintAmt;
  uniform float uShowFireflies;

  uniform sampler2D uBgTex;
  uniform sampler2D uMaskTex;
  uniform sampler2D uTextTex;
  uniform sampler2D uKiteTex;
  uniform sampler2D uNightFxTex;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  float bayer8(vec2 pos) {
    int x = int(pos.x) & 7;
    int y = int(pos.y) & 7;
    int q = x ^ y;
    int v =
      (((q & 1) << 5) | ((y & 1) << 4)) |
      (((q & 2) << 2) | ((y & 2) << 1)) |
      (((q & 4) >> 1) | ((y & 4) >> 2));
    return (float(v) + 0.5) / 64.0;
  }

  vec3 gradeToNight(vec3 dayCol, vec2 uv, vec2 cellCoord, float fgMask) {
    float lum = dot(dayCol, vec3(0.299, 0.587, 0.114));
    vec3 nDeep = vec3(0.04, 0.04, 0.08);
    vec3 nMid  = mix(vec3(0.12, 0.16, 0.30), uThemeTint * 0.36, uTintAmt);
    vec3 nHigh = mix(vec3(0.42, 0.50, 0.72), uThemeTint * 0.85, uTintAmt * 0.85);
    vec3 graded = mix(nDeep, nMid, smoothstep(0.06, 0.52, lum));
    graded = mix(graded, nHigh, smoothstep(0.52, 0.96, lum));
    graded = mix(
      graded,
      dayCol * mix(vec3(0.22, 0.28, 0.48), uThemeTint * 0.45, uTintAmt),
      0.30
    );
    if (fgMask < 0.2 && uv.y > 0.56 && uv.y < 0.92) {
      float sr = hash(floor(cellCoord * 0.55));
      if (sr > 0.986) {
        float tw = 0.45 + 0.55 * sin(uTime * 3.2 + sr * 80.0);
        graded += mix(vec3(0.95, 0.96, 1.0), uThemeTint, 0.35) * tw * 0.9;
      }
    }
    return graded;
  }

  void main() {
    vec2 mOff = (uMouse - 0.5) * 0.015;
    vec2 fragPx = vUv * uResolution;
    vec2 cellCoord = floor(fragPx / uGridSize);
    vec2 cellUv = (cellCoord + 0.5) * uGridSize / uResolution;
    vec2 sampleUv = clamp((cellUv - 0.5) * 0.95 + 0.5 + mOff, 0.002, 0.998);
    float bayer = bayer8(cellCoord);

    vec3 rawBg = texture(uBgTex, sampleUv).rgb;
    vec3 bgDay = mix(rawBg, rawBg * uThemeTint * 1.08, uTintAmt * 0.65);
    float fgMask = texture(uMaskTex, sampleUv).r;

    float wipeMask = 0.0;
    if (uNight >= 0.999) {
      wipeMask = 1.0;
    } else if (uNight > 0.001) {
      float wave = sin(cellUv.y * 9.5 + uTime * 2.0) * 0.03 + (fbm(cellUv * 8.0) - 0.5) * 0.08;
      float wipeFront = uNight * 1.34 - 0.17 + wave;
      wipeMask = step(bayer * 0.22, (1.0 - cellUv.x) - (1.0 - wipeFront) + 0.11);
    }

    vec3 skyAndMountain = wipeMask > 0.001
      ? mix(bgDay, gradeToNight(rawBg, cellUv, cellCoord, fgMask), wipeMask)
      : bgDay;

    vec2 textParallax = mOff * 0.38;
    vec2 textUv = vec2(cellUv.x + textParallax.x, (1.0 - cellUv.y) - textParallax.y);
    vec2 mappedText = vec2((textUv.x - 0.03) / 0.94, (textUv.y - 0.005) / 0.54);
    float textAlpha = (mappedText.x >= 0.0 && mappedText.x <= 1.0 && mappedText.y >= 0.0 && mappedText.y <= 1.0)
      ? texture(uTextTex, mappedText).a
      : 0.0;
    float letterDither = step(bayer, smoothstep(0.88, 0.30, mappedText.y) * 1.15);
    float behindMountainMask = 1.0 - smoothstep(0.35, 0.65, fgMask);
    vec3 textCol = mix(
      vec3(0.99, 0.99, 1.0),
      mix(vec3(0.94, 0.96, 1.0), uThemeTint, uTintAmt * 0.65),
      wipeMask
    );
    vec3 sceneCol = mix(skyAndMountain, textCol, textAlpha * letterDither * behindMountainMask * 0.95);

    vec2 fxUv = vec2(sampleUv.x, 1.0 - sampleUv.y);
    if (wipeMask < 0.5) {
      vec4 ks = texture(uKiteTex, fxUv);
      if (ks.a > 0.01) sceneCol = mix(sceneCol, ks.rgb, ks.a);
    } else {
      vec4 ns = texture(uNightFxTex, fxUv);
      if (ns.a > 0.01) sceneCol = mix(sceneCol, ns.rgb, ns.a * 0.92) + ns.rgb * ns.a * 0.25;
    }

    float levels = 9.0;
    vec3 quant = floor((sceneCol + (bayer - 0.5) * 0.11) * levels + 0.5) / levels;
    vec2 local = fract(fragPx / uGridSize) - 0.5;
    float sLum = dot(sceneCol, vec3(0.299, 0.587, 0.114));
    float darkDot = 1.0 - smoothstep(0.18, 0.32, length(local));
    vec3 finalCol = mix(quant, quant * 0.78, darkDot * (1.0 - sLum) * 0.24 * fgMask);

    if (wipeMask >= 0.5 && uShowFireflies > 0.5) {
      float aspect = uResolution.x / uResolution.y;
      for (int i = 0; i < 8; i++) {
        float fi = float(i);
        vec2 p = vec2(
          fract(hash(vec2(fi, 1.1)) + uTime * (0.014 + 0.01 * hash(vec2(fi, 2.3))) + sin(uTime * 0.9 + fi) * 0.02),
          0.12 + fract(hash(vec2(fi, 4.7)) - uTime * 0.012 + 0.03 * cos(uTime * 1.3 + fi)) * 0.62
        );
        vec2 d = (cellUv - p) * vec2(aspect, 1.0);
        float d2 = dot(d, d);
        float sz = 0.004 + 0.002 * hash(vec2(fi, 8.9));
        float r = sz * 3.5;
        if (d2 < r * r) {
          float dGlow = sqrt(d2);
          float pulse = 0.65 + 0.35 * sin(uTime * 4.5 + fi * 3.1);
          vec3 ff = mix(vec3(1.0, 0.88, 0.42), uThemeTint, 0.45);
          finalCol += ff * smoothstep(r, 0.0, dGlow) * 0.85 * pulse;
        }
      }
    }

    float bridgeT = smoothstep(0.62, 0.96, cellUv.y);
    float ditherBridge = step(bayer, bridgeT * 1.05);
    float softFade = smoothstep(0.98, 0.74, cellUv.y);
    float outAlpha = clamp((1.0 - ditherBridge * (1.0 - fgMask * 0.85)) * softFade, 0.0, 1.0);
    fragColor = vec4(clamp(finalCol, 0.0, 1.0), outAlpha);
  }
`

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  src: string
): WebGLShader {
  const shader = gl.createShader(type)
  if (!shader) throw new Error("Failed to create shader")
  gl.shaderSource(shader, src)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || "Shader compile error"
    gl.deleteShader(shader)
    throw new Error(info)
  }
  return shader
}

export function createHalftoneProgram(
  gl: WebGL2RenderingContext
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VS_SOURCE)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FS_SOURCE)
  const prog = gl.createProgram()
  if (!prog) {
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    return null
  }
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  return prog
}
