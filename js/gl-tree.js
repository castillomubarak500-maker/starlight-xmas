// Starlight Letter · Cinema Diamond-Stardust WebGL2 HDR Bloom 3D Particle Tree Engine (v2)
// 100% original shaders, layered conifer geometry, feathered comet-silk ribbons & bokeh snowfall
// Built cleanly on MIT-licensed Three.js.
import * as THREE from '../vendor/three.module.min.js';

const FULLSCREEN_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const BRIGHT_PASS_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tDiffuse;
uniform float uThreshold;
uniform float uSoftKnee;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tDiffuse, vUv).rgb;
  float lum = max(max(c.r, c.g), c.b);
  float knee = uThreshold * uSoftKnee + 1e-4;
  float soft = clamp(lum - uThreshold + knee, 0.0, 2.0 * knee);
  soft = (soft * soft) / (4.0 * knee);
  float contrib = max(soft, lum - uThreshold) / max(lum, 1e-4);
  gl_FragColor = vec4(c * contrib, 1.0);
}
`;

const BLUR_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tDiffuse;
uniform vec2 uTexelStep;
varying vec2 vUv;
void main() {
  vec3 sum = texture2D(tDiffuse, vUv).rgb * 0.22702703;
  sum += texture2D(tDiffuse, vUv + uTexelStep * 1.38461538).rgb * 0.31621622;
  sum += texture2D(tDiffuse, vUv - uTexelStep * 1.38461538).rgb * 0.31621622;
  sum += texture2D(tDiffuse, vUv + uTexelStep * 3.23076923).rgb * 0.07027027;
  sum += texture2D(tDiffuse, vUv - uTexelStep * 3.23076923).rgb * 0.07027027;
  gl_FragColor = vec4(sum, 1.0);
}
`;

const COMPOSITE_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tScene;
uniform sampler2D tBloomTight;
uniform sampler2D tBloomWide;
uniform float uBloomStrength;
uniform float uExposure;
varying vec2 vUv;

vec3 acesToneMap(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec3 hdr = texture2D(tScene, vUv).rgb;
  vec3 tight = texture2D(tBloomTight, vUv).rgb;
  vec3 wide = texture2D(tBloomWide, vUv).rgb;
  // Multi-scale luxury HDR bloom preserving crisp diamond micro-grains
  vec3 col = hdr + (tight * 0.68 + wide * 0.48) * uBloomStrength;
  col *= uExposure;
  col = acesToneMap(col);
  vec2 q = vUv - 0.5;
  float vig = 1.0 - dot(q, q) * 0.34;
  col *= clamp(vig, 0.76, 1.0);
  col = pow(max(col, 0.0), vec3(1.0 / 2.2));
  gl_FragColor = vec4(col, 1.0);
}
`;

const SKY_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.9999, 1.0);
}
`;

const SKY_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uTopColor;
uniform vec3 uBottomColor;
uniform vec3 uHazeColor;
uniform float uHazeOpacity;
uniform float uTime;
uniform float uAuroraOpacity;
varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  float grad = smoothstep(0.0, 1.0, vUv.y);
  vec3 col = mix(uBottomColor, uTopColor, pow(grad, 0.72));

  // Subtle atmospheric cold-mist backlight behind the conifer silhouette (like studio haze)
  vec2 center = vec2(0.5, 0.42);
  vec2 d = (vUv - center) * vec2(1.15, 1.45);
  float mist = exp(-dot(d, d) * 3.4);
  col += uHazeColor * mist * uHazeOpacity * 0.24;

  // Soft horizon floor reflection glow
  float horizon = exp(-pow((vUv.y - 0.16) * 4.2, 2.0)) * exp(-pow((vUv.x - 0.5) * 1.4, 2.0));
  col += uHazeColor * horizon * uHazeOpacity * 0.28;

  // Flowing Aurora Borealis veil (active in Aurora Pine & delicate in Pink Gold)
  if (uAuroraOpacity > 0.01) {
    vec2 p = vec2(vUv.x * 2.6, vUv.y * 1.4);
    float wave = sin(p.x * 2.1 + uTime * 0.25) * 0.13 + sin(p.x * 4.3 - uTime * 0.18) * 0.05;
    float band1 = exp(-pow((vUv.y - 0.69 - wave) * 5.6, 2.0));
    float band2 = exp(-pow((vUv.y - 0.79 + wave * 0.7) * 6.8, 2.0));
    float curtains = vnoise(vec2(p.x * 3.4 + uTime * 0.10, p.y * 1.8)) * 0.65
                   + vnoise(vec2(p.x * 7.2 - uTime * 0.15, p.y * 3.1)) * 0.35;
    float ribs = 0.55 + 0.45 * sin(vUv.x * 24.0 + curtains * 4.6 + uTime * 0.3);
    vec3 aurCol1 = vec3(0.12, 0.82, 0.64);
    vec3 aurCol2 = vec3(0.36, 0.52, 0.94);
    col += (aurCol1 * band1 + aurCol2 * band2 * 0.65) * curtains * ribs * uAuroraOpacity * 0.38;
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

// 58,000-particle plush conifer diamond-stardust shader
const TREE_PARTICLE_VERT = /* glsl */ `
precision highp float;
attribute vec3 aSwirlPos;
attribute float aHeightNorm;
attribute float aRadialNorm;
attribute float aSeed;
attribute float aSize;
attribute float aRole; // 0 = dense plush conifer needle, 1 = crisp diamond facet glint, 2 = soft inner frost glow

uniform float uTime;
uniform float uBuildTime;
uniform float uPixelRatio;
uniform float uPointScale;
uniform float uBeat;
uniform float uBrightness;

varying float vAlpha;
varying float vSparkle;
varying float vRole;
varying float vSeed;
varying float vRadialNorm;
varying float vHeightNorm;

float easeOutCubic(float t) {
  float inv = 1.0 - t;
  return 1.0 - inv * inv * inv;
}

void main() {
  // Stage 3: 2.75s -> 6.0s bottom-to-top convergence from outer cosmic stardust vortex
  float startT = 2.72 + aHeightNorm * 1.98 + aSeed * 0.36;
  float rawProg = clamp((uBuildTime - startT) / 1.15, 0.0, 1.0);
  float prog = easeOutCubic(rawProg);

  float swirlAngle = (1.0 - prog) * (2.5 + aSeed * 2.1);
  float cs = cos(swirlAngle);
  float sn = sin(swirlAngle);
  vec3 rotatedStart = vec3(
    aSwirlPos.x * cs - aSwirlPos.z * sn,
    aSwirlPos.y,
    aSwirlPos.x * sn + aSwirlPos.z * cs
  );

  vec3 pos = mix(rotatedStart, position, prog);

  float live = smoothstep(0.75, 1.0, prog);
  float breeze = sin(uTime * 1.15 + aSeed * 19.0 + pos.y * 1.3) * 0.014 * live;
  pos.x += breeze;
  pos.z += cos(uTime * 0.98 + aSeed * 15.0 + pos.y) * 0.012 * live;

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPos;

  // Crisp high-contrast diamond scintillation
  float rawSin = 0.5 + 0.5 * sin(uTime * (1.8 + aSeed * 4.4) + aSeed * 57.0);
  float glint = pow(rawSin, aRole > 0.5 && aRole < 1.5 ? 5.0 : 1.6);
  float beatBoost = 1.0 + uBeat * (aRole > 0.5 && aRole < 1.5 ? 0.52 : 0.16);
  float pop = 1.0 + sin(prog * 3.14159) * 0.36;

  float sz = aSize * uPointScale * (0.85 + 0.55 * glint) * beatBoost * pop;
  gl_PointSize = clamp((sz * uPixelRatio * 340.0) / max(-mvPos.z, 0.9), 1.35, 32.0);

  float baseVis = aRole > 1.5 ? 0.36 : (aRole > 0.5 ? (0.55 + 0.65 * glint) : (0.48 + 0.52 * rawSin));
  vAlpha = smoothstep(0.0, 0.25, rawProg) * baseVis * uBrightness;
  vSparkle = glint * beatBoost;
  vRole = aRole;
  vSeed = aSeed;
  vRadialNorm = aRadialNorm;
  vHeightNorm = aHeightNorm;
}
`;

const TREE_PARTICLE_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uDeepCoreColor;
uniform vec3 uBodyColor;
uniform vec3 uAccentColor;
uniform vec3 uLightColor;

varying float vAlpha;
varying float vSparkle;
varying float vRole;
varying float vSeed;
varying float vRadialNorm;
varying float vHeightNorm;

void main() {
  if (vAlpha < 0.008) discard;
  vec2 uv = gl_PointCoord - 0.5;
  float r2 = dot(uv, uv);
  if (r2 > 0.25) discard;

  // Crisp diamond core + lush optical halo (linear additive output: alpha = 1.0 avoids SRC_ALPHA squaring!)
  float core = exp(-r2 * 40.0);
  float halo = exp(-r2 * 10.0) * 0.38;
  float shape = core + halo;

  vec3 col;
  if (vRole > 1.5) {
    // Plush inner conifer volume glow (gives lush dimensional body like diamond lace!)
    col = mix(uDeepCoreColor, uBodyColor, 0.35 + vRadialNorm * 0.55) * 0.52;
    shape = exp(-r2 * 8.5) * 0.65;
  } else if (vRole > 0.5) {
    // Razor-sharp diamond specular sparkles with delicate 4-point cross glint
    float cx = exp(-abs(uv.y) * 30.0) * exp(-abs(uv.x) * 6.8);
    float cy = exp(-abs(uv.x) * 30.0) * exp(-abs(uv.y) * 6.8);
    shape += (cx + cy) * 0.52 * vSparkle;
    col = mix(uAccentColor, uLightColor, 0.82) * (1.25 + vSparkle * 1.15);
  } else {
    // Layered frost needles shaded from deep sapphire core to crystalline silver-white tips
    vec3 depthTint = mix(uDeepCoreColor, uBodyColor, smoothstep(0.14, 0.88, vRadialNorm));
    col = mix(depthTint, uLightColor, core * 0.48 + vHeightNorm * 0.24 + step(0.80, vSeed) * 0.30);
    col *= (0.72 + core * 0.62);
  }

  gl_FragColor = vec4(col * shape * vAlpha, 1.0);
}
`;

// Feathered, sweeping, variable-opacity silk-light spiral ribbon (dimmed behind tree for 3D depth!)
const SILK_RIBBON_VERT = /* glsl */ `
precision highp float;
attribute float aAlong; // 0..1 from bottom to crown
attribute float aSide;  // -1..+1 across ribbon width
varying float vAlong;
varying float vSide;
varying float vFrontness;

void main() {
  vAlong = aAlong;
  vSide = aSide;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  // Compute how front-facing this point on the spiral is relative to camera (z-depth around tree center)
  vec4 centerMv = modelViewMatrix * vec4(0.0, position.y, 0.0, 1.0);
  float relZ = mvPos.z - centerMv.z; // positive = in front of tree spine, negative = behind tree
  vFrontness = smoothstep(-2.4, 2.2, relZ);
  gl_Position = projectionMatrix * mvPos;
}
`;

const SILK_RIBBON_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uRibbonColor;
uniform vec3 uLightColor;
uniform float uTime;
uniform float uReveal;
uniform float uGlow;
uniform float uBeat;

varying float vAlong;
varying float vSide;
varying float vFrontness;

void main() {
  if (vAlong > uReveal) discard;
  float tipFade = smoothstep(0.0, 0.035, vAlong) * smoothstep(1.0, 0.94, vAlong);
  float headGlow = exp(-pow((uReveal - vAlong) * 26.0, 2.0)) * step(uReveal, 0.995) * 1.9;

  // Feathered optical silk cross-section: luminous hot filament melting smoothly into creamy halo
  float d2 = vSide * vSide;
  float filament = exp(-d2 * 22.0);
  float silkHalo = exp(-d2 * 3.8) * 0.48;
  float profile = filament + silkHalo;

  // Flowing starlight pulse sweeping upward along the spiral
  float wave = 0.66 + 0.34 * sin(vAlong * 24.0 - uTime * 2.8);
  float shimmer = 0.86 + 0.14 * sin(vAlong * 88.0 + uTime * 4.5);

  // Depth perspective: whisper-soft when wrapping behind the pine cloud, radiant sweep in front!
  float depthMul = mix(0.26, 1.05, vFrontness);

  vec3 col = mix(uRibbonColor, uLightColor, filament * 0.68 + headGlow * 0.32);
  float intensity = (0.78 + wave * 0.45 + headGlow + uBeat * 0.24) * shimmer * uGlow * depthMul;
  float vis = profile * tipFade;
  gl_FragColor = vec4(col * intensity * vis, 1.0);
}
`;

// Flowing stardust particles trailing organically off the sweeping light ribbon
const RIBBON_DUST_VERT = /* glsl */ `
precision highp float;
attribute float aAlong;
attribute float aSeed;
attribute float aSize;

uniform float uTime;
uniform float uReveal;
uniform float uPixelRatio;
uniform float uGlow;

varying float vAlpha;
varying float vFrontness;

void main() {
  // Subtle streaming drift along the ribbon glow
  vec3 pos = position;
  pos.y += sin(uTime * 1.6 + aSeed * 30.0) * 0.035;

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  vec4 centerMv = modelViewMatrix * vec4(0.0, pos.y, 0.0, 1.0);
  vFrontness = smoothstep(-2.4, 2.2, mvPos.z - centerMv.z);
  gl_Position = projectionMatrix * mvPos;

  float revealed = smoothstep(aAlong - 0.01, aAlong + 0.04, uReveal);
  float tw = 0.45 + 0.55 * pow(0.5 + 0.5 * sin(uTime * (2.6 + aSeed * 4.0) + aSeed * 44.0), 2.0);
  gl_PointSize = clamp((aSize * uPixelRatio * 270.0) / max(-mvPos.z, 0.9), 1.0, 14.0);
  vAlpha = revealed * tw * mix(0.32, 0.95, vFrontness) * uGlow;
}
`;

const RIBBON_DUST_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uRibbonColor;
uniform vec3 uLightColor;
varying float vAlpha;
varying float vFrontness;
void main() {
  if (vAlpha < 0.01) discard;
  vec2 uv = gl_PointCoord - 0.5;
  float r2 = dot(uv, uv);
  if (r2 > 0.25) discard;
  float shape = exp(-r2 * 36.0) + exp(-r2 * 9.5) * 0.34;
  vec3 col = mix(uRibbonColor, uLightColor, 0.45 + vFrontness * 0.40);
  gl_FragColor = vec4(col * shape * vAlpha * 0.92, 1.0);
}
`;

// Expansive 34,000-particle glistening galaxy snowfield ground shader
const GROUND_VERT = /* glsl */ `
precision highp float;
attribute float aSeed;
attribute float aSize;
attribute float aRadius;
attribute float aPool; // brighter reflection pool near base & gentle wind-swept snowdrifts

uniform float uTime;
uniform float uBuildTime;
uniform float uPixelRatio;
uniform float uBrightness;

varying float vAlpha;
varying float vBoost;

void main() {
  vec3 pos = position;
  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPos;

  // Stage 1 (0.48s - 1.85s): dual expanding shockwave rings sweeping across snowfield
  float ring1T = clamp((uBuildTime - 0.48) / 1.25, 0.0, 1.4);
  float ring2T = clamp((uBuildTime - 0.72) / 1.35, 0.0, 1.4);
  float w1 = exp(-pow((aRadius - ring1T * 13.5) * 1.35, 2.0)) * (1.0 - smoothstep(0.8, 1.3, ring1T));
  float w2 = exp(-pow((aRadius - ring2T * 10.5) * 1.65, 2.0)) * (1.0 - smoothstep(0.8, 1.3, ring2T));
  float shock = (w1 + w2 * 0.7) * step(0.42, uBuildTime);

  // Stage 5 (7.0s - 8.2s): radiant starlight pulse across the snowfield
  float finT = clamp((uBuildTime - 7.0) / 1.2, 0.0, 1.3);
  float finWave = exp(-pow((aRadius - finT * 14.5) * 1.15, 2.0)) * (1.0 - smoothstep(0.7, 1.2, finT)) * step(7.0, uBuildTime);

  float rawTw = 0.5 + 0.5 * sin(uTime * (1.3 + aSeed * 3.4) + aSeed * 46.0);
  float glint = pow(rawTw, 2.4);
  float radialFade = (1.0 - smoothstep(3.6, 18.8, aRadius));
  float reveal = smoothstep(0.28, 1.4, uBuildTime);

  gl_PointSize = clamp((aSize * (1.0 + shock * 0.75 + finWave * 0.6) * uPixelRatio * 290.0) / max(-mvPos.z, 1.0), 1.35, 16.0);
  vAlpha = (radialFade * (0.34 + 0.76 * glint) * aPool * reveal + shock * 0.95 + finWave * 0.75) * uBrightness;
  vBoost = shock * 1.2 + finWave * 1.1 + glint * 0.42;
}
`;

const GROUND_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uGroundColor;
uniform vec3 uLightColor;
varying float vAlpha;
varying float vBoost;
void main() {
  if (vAlpha < 0.008) discard;
  vec2 uv = gl_PointCoord - 0.5;
  float r2 = dot(uv, uv);
  if (r2 > 0.25) discard;
  float shape = exp(-r2 * 38.0) + exp(-r2 * 9.5) * 0.34;
  vec3 col = mix(uGroundColor, uLightColor, clamp(vBoost * 0.72, 0.0, 1.0));
  gl_FragColor = vec4(col * shape * vAlpha * (0.78 + vBoost * 0.55), 1.0);
}
`;

// Multi-plane Cinematic Depth-of-Field Bokeh Snowfall
const SNOW_VERT = /* glsl */ `
precision highp float;
attribute float aSeed;
attribute float aSize;
attribute float aLayer; // 0 = distant fine, 1 = mid crisp, 2 = foreground soft bokeh orb

uniform float uTime;
uniform float uPixelRatio;
uniform vec2 uPointer;

varying float vLayer;
varying float vAlpha;

void main() {
  vec3 pos = position;
  float speed = 0.38 + aSeed * 0.52 + aLayer * 0.24;
  pos.y = mod(pos.y - uTime * speed + 4.5, 15.5) - 4.5;
  pos.x += sin(uTime * (0.4 + aSeed * 0.38) + aSeed * 28.0) * (0.42 + aLayer * 0.3) + uPointer.x * (0.32 + aLayer * 0.52);
  pos.z += cos(uTime * (0.34 + aSeed * 0.32) + aSeed * 21.0) * 0.34 + uPointer.y * (0.16 + aLayer * 0.22);

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPos;

  float sz = aSize * (aLayer > 1.5 ? 4.4 : (aLayer > 0.5 ? 1.08 : 0.65));
  gl_PointSize = clamp((sz * uPixelRatio * 265.0) / max(-mvPos.z, 1.1), 1.2, 72.0);

  float yFade = smoothstep(-4.5, -3.0, pos.y) * smoothstep(11.0, 8.6, pos.y);
  vLayer = aLayer;
  vAlpha = yFade * (aLayer > 1.5 ? 0.24 : (aLayer > 0.5 ? 0.82 : 0.62));
}
`;

const SNOW_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uSnowColor;
varying float vLayer;
varying float vAlpha;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float r = length(uv);
  if (r > 0.5) discard;
  float shape;
  if (vLayer > 1.5) {
    // True Leica f/1.2 soft Gaussian out-of-focus bokeh blur (no hard disc edge)
    shape = exp(-r * r * 11.5) * smoothstep(0.5, 0.14, r) * 0.72;
  } else {
    shape = exp(-r * r * 28.0) + smoothstep(0.46, 0.1, r) * 0.36;
  }
  gl_FragColor = vec4(uSnowColor * shape * vAlpha * 0.82, 1.0);
}
`;

// Razor-sharp anamorphic optical starburst flare behind the faceted crystal star
const FLARE_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  vec2 scale = vec2(
    length(vec3(modelMatrix[0][0], modelMatrix[0][1], modelMatrix[0][2])),
    length(vec3(modelMatrix[1][0], modelMatrix[1][1], modelMatrix[1][2]))
  );
  mvCenter.xy += position.xy * scale;
  gl_Position = projectionMatrix * mvCenter;
}
`;

const FLARE_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uColor;
uniform float uTime;
uniform float uIntensity;
varying vec2 vUv;

void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float r = length(p);
  if (r > 1.0) discard;

  // Ultra-fine long anamorphic horizontal needle + crisp vertical & 8-point diffraction needles
  float hRay = exp(-abs(p.y) * 92.0) * exp(-abs(p.x) * 1.95);
  float vRay = exp(-abs(p.x) * 86.0) * exp(-abs(p.y) * 2.45);
  vec2 d = vec2(p.x + p.y, p.x - p.y) * 0.7071;
  float d1 = exp(-abs(d.y) * 98.0) * exp(-abs(d.x) * 3.8) * 0.45;
  float d2 = exp(-abs(d.x) * 98.0) * exp(-abs(d.y) * 3.8) * 0.45;
  float halo = exp(-r * r * 22.0) * 0.28 + exp(-r * r * 6.5) * 0.09;

  float shimmer = 0.9 + 0.1 * sin(uTime * 2.8);
  float val = (halo + hRay * 1.35 + vRay * 1.05 + d1 + d2) * shimmer * uIntensity;
  float edge = smoothstep(1.0, 0.76, r);
  gl_FragColor = vec4(uColor * val * edge, 1.0);
}
`;

const RING_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const RING_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uColor;
uniform float uProgress;
uniform float uOpacity;
varying vec2 vUv;
void main() {
  vec2 p = (vUv - 0.5) * 2.0;
  float r = length(p);
  if (r > 1.0) discard;
  float ring = exp(-pow((r - uProgress) * 22.0, 2.0));
  float inner = exp(-pow((r - uProgress * 0.76) * 28.0, 2.0)) * 0.52;
  float a = (ring + inner) * uOpacity * smoothstep(1.0, 0.72, uProgress);
  gl_FragColor = vec4(uColor * a * 1.45, 1.0);
}
`;

const FIREWORK_VERT = /* glsl */ `
precision highp float;
attribute vec3 aColor;
attribute float aSize;
attribute float aAlpha;
uniform float uPixelRatio;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPos;
  gl_PointSize = clamp((aSize * uPixelRatio * 230.0) / max(-mvPos.z, 0.8), 1.4, 28.0);
  vColor = aColor;
  vAlpha = aAlpha;
}
`;

const FIREWORK_FRAG = /* glsl */ `
precision highp float;
varying vec3 vColor;
varying float vAlpha;
void main() {
  if (vAlpha <= 0.005) discard;
  vec2 uv = gl_PointCoord - 0.5;
  float r2 = dot(uv, uv);
  if (r2 > 0.25) discard;
  float shape = exp(-r2 * 30.0) + exp(-r2 * 8.0) * 0.38;
  gl_FragColor = vec4(vColor * shape * vAlpha * 1.45, 1.0);
}
`;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Sculpted crisp 10-facet crystalline 3D star (non-indexed so flatShading catches crisp platinum crystal facets!)
function createFacetedStarGeometry(outerR = 0.52, innerR = 0.20, depth = 0.16) {
  const positions = [];
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  for (let i = 0; i < 10; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % 10];
    positions.push(0, 0, depth, p1[0], p1[1], 0, p2[0], p2[1], 0);
    positions.push(0, 0, -depth, p2[0], p2[1], 0, p1[0], p1[1], 0);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  return geom;
}

function createHeartGeometry(scale = 0.44) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.78 * scale);
  shape.bezierCurveTo(-1.15 * scale, -0.05 * scale, -1.08 * scale, 0.92 * scale, -0.46 * scale, 0.92 * scale);
  shape.bezierCurveTo(-0.15 * scale, 0.92 * scale, 0, 0.62 * scale, 0, 0.46 * scale);
  shape.bezierCurveTo(0, 0.62 * scale, 0.15 * scale, 0.92 * scale, 0.46 * scale, 0.92 * scale);
  shape.bezierCurveTo(1.08 * scale, 0.92 * scale, 1.15 * scale, -0.05 * scale, 0, -0.78 * scale);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14 * scale,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.07 * scale,
    bevelThickness: 0.07 * scale
  });
  geom.center();
  return geom;
}

// Delicate etched gold-wire filigree bell (hairline jewelry sketch, ZERO cartoon fill!)
function createFiligreeBellTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(242, 206, 128, 0.92)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(255, 214, 120, 0.45)';
  ctx.shadowBlur = 8;

  // Tiny top ring & ribbon bow loops
  ctx.beginPath();
  ctx.arc(128, 42, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(106, 56, 16, 8, -0.35, 0, Math.PI * 2);
  ctx.ellipse(150, 56, 16, 8, 0.35, 0, Math.PI * 2);
  ctx.stroke();

  // Outer bell wireframe contour
  ctx.beginPath();
  ctx.moveTo(128, 56);
  ctx.bezierCurveTo(84, 62, 68, 120, 58, 168);
  ctx.quadraticCurveTo(48, 194, 38, 204);
  ctx.quadraticCurveTo(128, 224, 218, 204);
  ctx.quadraticCurveTo(208, 194, 198, 168);
  ctx.bezierCurveTo(188, 120, 172, 62, 128, 56);
  ctx.stroke();

  // Hairline filigree lattice ribs inside bell (pure luxury wirework)
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = 'rgba(246, 216, 146, 0.65)';
  ctx.beginPath();
  ctx.moveTo(128, 58); ctx.lineTo(128, 210);
  ctx.moveTo(128, 58); ctx.quadraticCurveTo(96, 132, 80, 204);
  ctx.moveTo(128, 58); ctx.quadraticCurveTo(160, 132, 176, 204);
  ctx.moveTo(64, 168); ctx.quadraticCurveTo(128, 188, 192, 168);
  ctx.moveTo(82, 124); ctx.quadraticCurveTo(128, 138, 174, 124);
  ctx.stroke();

  // Delicate clapper bead
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = 'rgba(252, 226, 166, 0.9)';
  ctx.beginPath();
  ctx.arc(128, 222, 10, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Crisp crystalline 6-fold translucent snowflake filigree
function createCrystalSnowflakeTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.translate(128, 128);
  ctx.strokeStyle = 'rgba(202, 232, 255, 0.85)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(150, 206, 255, 0.5)';
  ctx.shadowBlur = 10;
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, -96);
    ctx.moveTo(0, -34); ctx.lineTo(-18, -50);
    ctx.moveTo(0, -34); ctx.lineTo(18, -50);
    ctx.moveTo(0, -60); ctx.lineTo(-22, -78);
    ctx.moveTo(0, -60); ctx.lineTo(22, -78);
    ctx.moveTo(0, -80); ctx.lineTo(-11, -90);
    ctx.moveTo(0, -80); ctx.lineTo(11, -90);
    ctx.stroke();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Ultra-refined delicate 4-point diamond star for Wish Star Lanterns (harmonious jewelry scale!)
function createDiamondWishTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 52);
  g.addColorStop(0, 'rgba(255,255,252,1)');
  g.addColorStop(0.18, 'rgba(255,240,196,0.72)');
  g.addColorStop(0.50, 'rgba(255,220,148,0.16)');
  g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  // Hair-sharp 4-point diamond sparkle cross
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(64, 8); ctx.lineTo(67.5, 60.5); ctx.lineTo(120, 64);
  ctx.lineTo(67.5, 67.5); ctx.lineTo(64, 120); ctx.lineTo(60.5, 67.5);
  ctx.lineTo(8, 64); ctx.lineTo(60.5, 60.5); ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

class HdrBloomPipeline {
  constructor(renderer, width, height) {
    this.renderer = renderer;
    const isWebGL2 = renderer.capabilities.isWebGL2;
    const type = isWebGL2 ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const opts = {
      type,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: false,
      stencilBuffer: false
    };
    this.sceneRT = new THREE.WebGLRenderTarget(width, height, { ...opts, depthBuffer: true });
    this.brightRT = new THREE.WebGLRenderTarget(Math.max(2, width >> 1), Math.max(2, height >> 1), opts);
    this.blurTightA = new THREE.WebGLRenderTarget(Math.max(2, width >> 1), Math.max(2, height >> 1), opts);
    this.blurTightB = new THREE.WebGLRenderTarget(Math.max(2, width >> 1), Math.max(2, height >> 1), opts);
    this.blurWideA = new THREE.WebGLRenderTarget(Math.max(2, width >> 2), Math.max(2, height >> 2), opts);
    this.blurWideB = new THREE.WebGLRenderTarget(Math.max(2, width >> 2), Math.max(2, height >> 2), opts);

    this.orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeom = new THREE.PlaneGeometry(2, 2);

    this.brightMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BRIGHT_PASS_FRAG,
      uniforms: {
        tDiffuse: { value: null },
        uThreshold: { value: 0.78 },
        uSoftKnee: { value: 0.45 }
      },
      depthTest: false, depthWrite: false
    });

    this.blurMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: BLUR_FRAG,
      uniforms: {
        tDiffuse: { value: null },
        uTexelStep: { value: new THREE.Vector2(1 / 512, 0) }
      },
      depthTest: false, depthWrite: false
    });

    this.compMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: COMPOSITE_FRAG,
      uniforms: {
        tScene: { value: null },
        tBloomTight: { value: null },
        tBloomWide: { value: null },
        uBloomStrength: { value: 0.72 },
        uExposure: { value: 1.06 }
      },
      depthTest: false, depthWrite: false
    });

    this.quadScene = new THREE.Scene();
    this.quadMesh = new THREE.Mesh(quadGeom, this.brightMat);
    this.quadScene.add(this.quadMesh);
  }

  resize(width, height) {
    const w = Math.max(2, Math.floor(width));
    const h = Math.max(2, Math.floor(height));
    const hw = Math.max(2, w >> 1);
    const hh = Math.max(2, h >> 1);
    const qw = Math.max(2, w >> 2);
    const qh = Math.max(2, h >> 2);
    this.sceneRT.setSize(w, h);
    this.brightRT.setSize(hw, hh);
    this.blurTightA.setSize(hw, hh);
    this.blurTightB.setSize(hw, hh);
    this.blurWideA.setSize(qw, qh);
    this.blurWideB.setSize(qw, qh);
  }

  render(scene, camera, glowNorm = 0.52) {
    const r = this.renderer;
    r.setRenderTarget(this.sceneRT);
    r.clear(true, true, false);
    r.render(scene, camera);

    this.quadMesh.material = this.brightMat;
    this.brightMat.uniforms.tDiffuse.value = this.sceneRT.texture;
    this.brightMat.uniforms.uThreshold.value = THREE.MathUtils.lerp(1.12, 0.62, glowNorm);
    r.setRenderTarget(this.brightRT);
    r.render(this.quadScene, this.orthoCam);

    const hw = this.blurTightA.width;
    const hh = this.blurTightA.height;
    this.quadMesh.material = this.blurMat;
    this.blurMat.uniforms.tDiffuse.value = this.brightRT.texture;
    this.blurMat.uniforms.uTexelStep.value.set(1.25 / hw, 0);
    r.setRenderTarget(this.blurTightA);
    r.render(this.quadScene, this.orthoCam);

    this.blurMat.uniforms.tDiffuse.value = this.blurTightA.texture;
    this.blurMat.uniforms.uTexelStep.value.set(0, 1.25 / hh);
    r.setRenderTarget(this.blurTightB);
    r.render(this.quadScene, this.orthoCam);

    const qw = this.blurWideA.width;
    const qh = this.blurWideA.height;
    this.blurMat.uniforms.tDiffuse.value = this.blurTightB.texture;
    this.blurMat.uniforms.uTexelStep.value.set(1.55 / qw, 0);
    r.setRenderTarget(this.blurWideA);
    r.render(this.quadScene, this.orthoCam);

    this.blurMat.uniforms.tDiffuse.value = this.blurWideA.texture;
    this.blurMat.uniforms.uTexelStep.value.set(0, 1.55 / qh);
    r.setRenderTarget(this.blurWideB);
    r.render(this.quadScene, this.orthoCam);

    this.blurMat.uniforms.tDiffuse.value = this.blurWideB.texture;
    this.blurMat.uniforms.uTexelStep.value.set(2.1 / qw, 0);
    r.setRenderTarget(this.blurWideA);
    r.render(this.quadScene, this.orthoCam);

    this.blurMat.uniforms.tDiffuse.value = this.blurWideA.texture;
    this.blurMat.uniforms.uTexelStep.value.set(0, 2.1 / qh);
    r.setRenderTarget(this.blurWideB);
    r.render(this.quadScene, this.orthoCam);

    this.quadMesh.material = this.compMat;
    this.compMat.uniforms.tScene.value = this.sceneRT.texture;
    this.compMat.uniforms.tBloomTight.value = this.blurTightB.texture;
    this.compMat.uniforms.tBloomWide.value = this.blurWideB.texture;
    this.compMat.uniforms.uBloomStrength.value = 0.22 + glowNorm * 0.96;
    this.compMat.uniforms.uExposure.value = 1.05;
    r.setRenderTarget(null);
    r.render(this.quadScene, this.orthoCam);
  }

  dispose() {
    [this.sceneRT, this.brightRT, this.blurTightA, this.blurTightB, this.blurWideA, this.blurWideB]
      .forEach(rt => rt.dispose());
    this.brightMat.dispose();
    this.blurMat.dispose();
    this.compMat.dispose();
    this.quadMesh.geometry.dispose();
  }
}

export class StarlightTreeEngine {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.onWishClick = opts.onWishClick || null;
    this.onPhotoClick = opts.onPhotoClick || null;
    this.onFirework = opts.onFirework || null;
    this.onBuildComplete = opts.onBuildComplete || null;

    this.isMobile = window.innerWidth < 768;
    this.params = { ...opts.initialParams };
    this.wishes = [];
    this.photos = [];
    this.paused = false;
    this.active = true;
    this.elapsed = 0;
    this.buildTime = 0;
    this.buildNotified = false;
    this.beatEnergy = 0;

    // Cinematic camera framing (graceful slight elevated angle revealing sweeping galaxy snowfield!)
    this.yaw = 0.18;
    this.pitch = 0.18;
    this.targetYaw = 0.18;
    this.targetPitch = 0.18;
    const initAspect = (canvas.clientWidth || window.innerWidth) / Math.max(1, canvas.clientHeight || window.innerHeight);
    this.distance = initAspect < 0.85 ? Math.min(21.5, Math.max(17.5, 9.5 / initAspect)) : 15.5;
    this.targetDistance = this.distance;
    this.pointerNDC = new THREE.Vector2(0, 0);
    this.dragging = false;
    this.dragMoved = false;
    this.lastPtr = { x: 0, y: 0 };

    this.flyingComets = [];
    this.maxFwParticles = 1800;
    this.raycaster = new THREE.Raycaster();

    this.initRenderer();
    this.initScene();
    this.bindEvents();
    this.applyParams(this.params, true);

    this.lastFrameTs = performance.now();
    this.loop = this.loop.bind(this);
    this.rafId = requestAnimationFrame(this.loop);
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true
    });
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.pixelRatio);
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.renderer.autoClear = false;
    this.bloom = new HdrBloomPipeline(
      this.renderer,
      Math.floor(w * this.pixelRatio),
      Math.floor(h * this.pixelRatio)
    );
  }

  initScene() {
    this.scene = new THREE.Scene();
    const aspect = (this.canvas.clientWidth || window.innerWidth) / Math.max(1, this.canvas.clientHeight || window.innerHeight);
    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 90);

    // High-contrast gallery jewelry lighting for faceted crystal star & glossy ruby/gold pearls
    this.ambientLight = new THREE.AmbientLight(0x8aa8cc, 0.48);
    this.scene.add(this.ambientLight);
    this.keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    this.keyLight.position.set(5.5, 8.5, 7.0);
    this.scene.add(this.keyLight);
    this.coolFill = new THREE.DirectionalLight(0x7caee8, 1.15);
    this.coolFill.position.set(-6.0, 2.5, 4.0);
    this.scene.add(this.coolFill);
    this.rimLight = new THREE.PointLight(0xbcdfff, 2.2, 24);
    this.rimLight.position.set(-3.5, 5.2, -4.5);
    this.scene.add(this.rimLight);

    // Fullscreen obsidian sky + studio mist + aurora shader
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      uniforms: {
        uTopColor: { value: new THREE.Color('#020306') },
        uBottomColor: { value: new THREE.Color('#070e18') },
        uHazeColor: { value: new THREE.Color('#4e6886') },
        uHazeOpacity: { value: 0.26 },
        uTime: { value: 0 },
        uAuroraOpacity: { value: 0 }
      },
      depthTest: false,
      depthWrite: false
    });
    const skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.skyMat);
    skyMesh.frustumCulled = false;
    skyMesh.renderOrder = -100;
    this.scene.add(skyMesh);

    this.treeGroup = new THREE.Group();
    this.scene.add(this.treeGroup);

    this.buildTreeParticles();
    this.buildGroundField();
    this.buildIntroFx();
    this.buildRibbons();
    this.buildTopper();
    this.buildOrnaments();
    this.buildSnowfall();
    this.buildFireworkSystem();

    this.wishGroup = new THREE.Group();
    this.treeGroup.add(this.wishGroup);
    this.photoGroup = new THREE.Group();
    this.treeGroup.add(this.photoGroup);
    this.lanternTex = createDiamondWishTexture();
  }

  // Smooth continuous concave spruce envelope (zero sawtooth discontinuity!)
  ribbonRadiusAt(u, shape = 'classic') {
    const baseR = 3.22;
    const exp = shape === 'fir' ? 1.20 : 1.30;
    return baseR * Math.pow(1 - u, exp);
  }

  // Sweeping concave haute-couture spruce silhouette with smooth organic bough waves
  treeRadiusAt(u, shape = 'classic') {
    const baseR = 3.22;
    if (shape === 'fir') {
      const wave = 0.5 + 0.5 * Math.cos(u * Math.PI * 16.0);
      const bough = 0.76 + 0.32 * Math.pow(wave, 1.4);
      return baseR * Math.pow(1 - u, 1.18) * bough;
    }
    if (shape === 'spiral') {
      return baseR * Math.pow(1 - u, 1.25) * (0.94 + 0.08 * Math.sin(u * Math.PI * 10));
    }
    // Iconic flared concave spruce gown with continuous smooth bough undulation
    const concave = Math.pow(1 - u, 1.32);
    const wave = 0.5 + 0.5 * Math.cos(u * Math.PI * 18.0);
    const scallop = 0.88 + 0.16 * wave * (1 - u * 0.45);
    return baseR * concave * scallop;
  }

  buildTreeParticles() {
    if (this.treePoints) {
      this.treeGroup.remove(this.treePoints);
      this.treePoints.geometry.dispose();
    }
    // High-density diamond stardust cloud: 36k mobile / 58k desktop!
    const count = this.isMobile ? 36000 : 58000;
    const shape = this.params.shape || 'classic';
    const rand = mulberry32(20261225);

    const positions = new Float32Array(count * 3);
    const swirlPos = new Float32Array(count * 3);
    const heightNorm = new Float32Array(count);
    const radialNorm = new Float32Array(count);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    const roles = new Float32Array(count);

    const yMin = -3.15;
    const height = 7.45;

    for (let i = 0; i < count; i++) {
      // Uniform surface-area density (denser near wide skirt, crisp crown spire)
      const u = 1.0 - Math.pow(rand(), 0.56);
      const yBase = yMin + u * height;
      const maxR = this.treeRadiusAt(u, shape);

      // Organic pine bough lobe clustering around azimuth
      let angle = rand() * Math.PI * 2;
      let lobeMul = 1.0;
      if (shape === 'spiral') {
        angle = u * Math.PI * 15 + (i % 3) * ((Math.PI * 2) / 3) + (rand() - 0.5) * 0.65;
      } else {
        const branchCount = Math.max(5, Math.round(11 * (1 - u * 0.55)));
        lobeMul = 0.86 + 0.22 * Math.pow(0.5 + 0.5 * Math.cos(angle * branchCount + u * 18.0), 1.6);
      }

      const roll = rand();
      let role = 0;
      let rFrac;
      let size;

      if (roll < 0.14) {
        // Faceted diamond sparkle highlights along outer bough tips
        role = 1;
        rFrac = 0.78 + rand() * 0.26;
        size = 0.032 + Math.pow(rand(), 1.8) * 0.048;
      } else if (roll < 0.30) {
        // Plush inner conifer core shadow volume (eliminates hollow dark void!)
        role = 2;
        rFrac = Math.pow(rand(), 0.75) * 0.76;
        size = 0.044 + rand() * 0.042;
      } else {
        // Ultra-fine crushed diamond conifer needles
        role = 0;
        rFrac = 0.36 + Math.pow(rand(), 0.42) * 0.66;
        // Delicate frosty stardust veil gently drifting past outer silhouette
        if (rand() < 0.08) rFrac += rand() * 0.24;
        size = 0.015 + Math.pow(rand(), 1.8) * 0.028;
      }

      const r = maxR * lobeMul * rFrac;
      // Slight graceful downward droop at outer branch tips (like snow-laden spruce!)
      const droop = -0.22 * rFrac * rFrac * (1 - u * 0.65);
      const px = Math.cos(angle) * r;
      const pz = Math.sin(angle) * r;
      const py = yBase + droop + (rand() - 0.5) * 0.14;

      positions[i * 3] = px;
      positions[i * 3 + 1] = py;
      positions[i * 3 + 2] = pz;

      const vortexR = 5.2 + rand() * 7.0;
      const vortexA = angle + (rand() - 0.5) * 1.6;
      swirlPos[i * 3] = Math.cos(vortexA) * vortexR;
      swirlPos[i * 3 + 1] = yMin + (rand() - 0.15) * 5.6;
      swirlPos[i * 3 + 2] = Math.sin(vortexA) * vortexR;

      heightNorm[i] = u;
      radialNorm[i] = Math.min(1, rFrac);
      seeds[i] = rand();
      sizes[i] = size;
      roles[i] = role;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aSwirlPos', new THREE.BufferAttribute(swirlPos, 3));
    geom.setAttribute('aHeightNorm', new THREE.BufferAttribute(heightNorm, 1));
    geom.setAttribute('aRadialNorm', new THREE.BufferAttribute(radialNorm, 1));
    geom.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geom.setAttribute('aRole', new THREE.BufferAttribute(roles, 1));

    if (!this.treeMat) {
      this.treeMat = new THREE.ShaderMaterial({
        vertexShader: TREE_PARTICLE_VERT,
        fragmentShader: TREE_PARTICLE_FRAG,
        uniforms: {
          uTime: { value: 0 },
          uBuildTime: { value: 0 },
          uPixelRatio: { value: this.pixelRatio },
          uPointScale: { value: 0.82 },
          uBeat: { value: 0 },
          uBrightness: { value: 1.02 },
          uDeepCoreColor: { value: new THREE.Color('#365880') },
          uBodyColor: { value: new THREE.Color('#cde4fb') },
          uAccentColor: { value: new THREE.Color('#f5fbff') },
          uLightColor: { value: new THREE.Color('#ffffff') }
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
    }

    this.treePoints = new THREE.Points(geom, this.treeMat);
    this.treeGroup.add(this.treePoints);
  }

  // Expansive 32,000-particle glistening starlight snowfield sweeping across lower screen
  buildGroundField() {
    const count = this.isMobile ? 20000 : 34000;
    const rand = mulberry32(991225);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    const radii = new Float32Array(count);
    const pools = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Sweeping galaxy distribution dense beneath the tree and extending wide to the horizon
      const r = 0.15 + Math.pow(rand(), 0.78) * 18.6;
      const a = rand() * Math.PI * 2;
      const drift = Math.sin(r * 0.9 + a * 2.0) * 0.08 + Math.cos(r * 1.7 - a * 3.0) * 0.04;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = -3.28 + drift + (rand() - 0.5) * 0.07;
      positions[i * 3 + 2] = Math.sin(a) * r;
      seeds[i] = rand();
      sizes[i] = 0.014 + Math.pow(rand(), 2.0) * 0.032;
      radii[i] = r;
      // Luminous snow-pool reflection near tree base + delicate windswept bands
      const basePool = 0.65 + 0.65 * Math.exp(-r * r * 0.055);
      const band = 0.75 + 0.25 * Math.sin(r * 1.35 + a * 1.5);
      pools[i] = basePool * band;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geom.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1));
    geom.setAttribute('aPool', new THREE.BufferAttribute(pools, 1));

    this.groundMat = new THREE.ShaderMaterial({
      vertexShader: GROUND_VERT,
      fragmentShader: GROUND_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uBuildTime: { value: 0 },
        uPixelRatio: { value: this.pixelRatio },
        uBrightness: { value: 1.02 },
        uGroundColor: { value: new THREE.Color('#b8d3ec') },
        uLightColor: { value: new THREE.Color('#ffffff') }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.groundPoints = new THREE.Points(geom, this.groundMat);
    this.scene.add(this.groundPoints);
  }

  buildIntroFx() {
    this.dropFlareMat = new THREE.ShaderMaterial({
      vertexShader: FLARE_VERT,
      fragmentShader: FLARE_FRAG,
      uniforms: {
        uColor: { value: new THREE.Color('#fff0c8') },
        uTime: { value: 0 },
        uIntensity: { value: 0 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this.dropFlare = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), this.dropFlareMat);
    this.dropFlare.position.set(0, 8.5, 0);
    this.scene.add(this.dropFlare);

    this.groundRingMat = new THREE.ShaderMaterial({
      vertexShader: RING_VERT,
      fragmentShader: RING_FRAG,
      uniforms: {
        uColor: { value: new THREE.Color('#dff0ff') },
        uProgress: { value: 0 },
        uOpacity: { value: 0 }
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    this.groundRing = new THREE.Mesh(new THREE.PlaneGeometry(12.0, 12.0), this.groundRingMat);
    this.groundRing.rotation.x = -Math.PI / 2;
    this.groundRing.position.y = -3.22;
    this.scene.add(this.groundRing);

    this.cometMat = new THREE.ShaderMaterial({
      vertexShader: FLARE_VERT,
      fragmentShader: FLARE_FRAG,
      uniforms: {
        uColor: { value: new THREE.Color('#eef7ff') },
        uTime: { value: 0 },
        uIntensity: { value: 0 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this.cometHead = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), this.cometMat);
    this.treeGroup.add(this.cometHead);

    this.climaxRingMat = new THREE.ShaderMaterial({
      vertexShader: RING_VERT,
      fragmentShader: RING_FRAG,
      uniforms: {
        uColor: { value: new THREE.Color('#eaf6ff') },
        uProgress: { value: 0 },
        uOpacity: { value: 0 }
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    this.climaxRing = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.8), this.climaxRingMat);
    this.climaxRing.position.set(0, 4.42, 0);
    this.scene.add(this.climaxRing);
  }

  // Sweeping feathered silk-light spiral ribbon + 9,000 trailing stardust mist particles!
  buildRibbons() {
    if (this.ribbonGroup) {
      this.treeGroup.remove(this.ribbonGroup);
      this.ribbonGroup.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    }
    this.ribbonGroup = new THREE.Group();
    const loops = Number(this.params.ribbonLoops) || 5.8;
    const widthScale = (Number(this.params.ribbonWidth) || 85) / 100;
    const shape = this.params.shape || 'classic';

    if (!this.ribbonMat) {
      this.ribbonMat = new THREE.ShaderMaterial({
        vertexShader: SILK_RIBBON_VERT,
        fragmentShader: SILK_RIBBON_FRAG,
        uniforms: {
          uRibbonColor: { value: new THREE.Color('#dff0ff') },
          uLightColor: { value: new THREE.Color('#ffffff') },
          uTime: { value: 0 },
          uReveal: { value: 0 },
          uGlow: { value: 0.86 },
          uBeat: { value: 0 }
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });
    }

    if (!this.ribbonDustMat) {
      this.ribbonDustMat = new THREE.ShaderMaterial({
        vertexShader: RIBBON_DUST_VERT,
        fragmentShader: RIBBON_DUST_FRAG,
        uniforms: {
          uRibbonColor: { value: new THREE.Color('#dff0ff') },
          uLightColor: { value: new THREE.Color('#ffffff') },
          uTime: { value: 0 },
          uReveal: { value: 0 },
          uPixelRatio: { value: this.pixelRatio },
          uGlow: { value: 0.86 }
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
    }

    // Build tapered vertical-tilted silk ribbon strip mesh along helical path
    const makeSilkStrip = (phaseOffset, radiusMul, baseHalfW) => {
      const segs = 320;
      const positions = new Float32Array((segs + 1) * 2 * 3);
      const alongs = new Float32Array((segs + 1) * 2);
      const sides = new Float32Array((segs + 1) * 2);
      const indices = [];

      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const y = -3.14 + u * 7.42;
        const r = this.ribbonRadiusAt(u, shape) * radiusMul + 0.16 * (1 - u);
        const ang = u * loops * Math.PI * 2 + phaseOffset;
        const cx = Math.cos(ang) * r;
        const cz = Math.sin(ang) * r;

        // Graceful taper from luminous silk sweep at bottom to gossamer thread at crown
        const hw = baseHalfW * widthScale * (0.28 + 0.72 * Math.pow(1 - u, 0.78));
        const nx = Math.cos(ang) * hw * 0.42;
        const nz = Math.sin(ang) * hw * 0.42;
        const ny = hw * 0.92;

        const v0 = i * 2;
        const v1 = v0 + 1;
        positions[v0 * 3] = cx - nx; positions[v0 * 3 + 1] = y - ny; positions[v0 * 3 + 2] = cz - nz;
        positions[v1 * 3] = cx + nx; positions[v1 * 3 + 1] = y + ny; positions[v1 * 3 + 2] = cz + nz;
        alongs[v0] = u; alongs[v1] = u;
        sides[v0] = -1; sides[v1] = 1;

        if (i < segs) {
          indices.push(v0, v1, v0 + 2, v1, v1 + 2, v0 + 2);
        }
      }

      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geom.setAttribute('aAlong', new THREE.BufferAttribute(alongs, 1));
      geom.setAttribute('aSide', new THREE.BufferAttribute(sides, 1));
      geom.setIndex(indices);
      return new THREE.Mesh(geom, this.ribbonMat);
    };

    const mainSilk = makeSilkStrip(0, 1.07, 0.095);
    const gossamerSilk = makeSilkStrip(Math.PI, 1.03, 0.042);
    this.ribbonGroup.add(mainSilk, gossamerSilk);

    // 10,000 shimmering micro-sparkle particles trailing organically off the smooth ribbon!
    const dustCount = this.isMobile ? 6200 : 10500;
    const rand = mulberry32(441225);
    const dPos = new Float32Array(dustCount * 3);
    const dAlong = new Float32Array(dustCount);
    const dSeed = new Float32Array(dustCount);
    const dSize = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      const u = Math.pow(rand(), 0.85);
      const y = -3.14 + u * 7.42;
      const r = this.ribbonRadiusAt(u, shape) * 1.07 + 0.16 * (1 - u);
      const ang = u * loops * Math.PI * 2 + (rand() < 0.78 ? 0 : Math.PI);
      const spread = (0.04 + 0.22 * (1 - u)) * Math.pow(rand(), 1.6);
      const offA = rand() * Math.PI * 2;
      dPos[i * 3] = Math.cos(ang) * r + Math.cos(offA) * spread;
      dPos[i * 3 + 1] = y + (rand() - 0.5) * spread * 1.3;
      dPos[i * 3 + 2] = Math.sin(ang) * r + Math.sin(offA) * spread;
      dAlong[i] = u;
      dSeed[i] = rand();
      dSize[i] = 0.012 + Math.pow(rand(), 2.0) * 0.026;
    }

    const dGeom = new THREE.BufferGeometry();
    dGeom.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
    dGeom.setAttribute('aAlong', new THREE.BufferAttribute(dAlong, 1));
    dGeom.setAttribute('aSeed', new THREE.BufferAttribute(dSeed, 1));
    dGeom.setAttribute('aSize', new THREE.BufferAttribute(dSize, 1));
    this.ribbonDust = new THREE.Points(dGeom, this.ribbonDustMat);
    this.ribbonGroup.add(this.ribbonDust);

    this.treeGroup.add(this.ribbonGroup);
  }

  // Sculpted crystalline faceted platinum star + razor-sharp anamorphic optical diffraction starburst
  buildTopper() {
    if (this.topperGroup) {
      this.treeGroup.remove(this.topperGroup);
      this.topperGroup.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    }
    this.topperGroup = new THREE.Group();
    this.topperGroup.position.set(0, 4.44, 0);

    const kind = this.params.topper || 'star';
    if (kind !== 'none') {
      const geom = kind === 'heart' ? createHeartGeometry(0.42) : createFacetedStarGeometry(0.48, 0.19, 0.16);
      // Low emissive + flatShading + metallic crystal = crisp gleaming dark/bright facets (like cover.png!)
      this.topperMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(this.params.topperColor || '#eaf6ff'),
        emissive: new THREE.Color(this.params.topperColor || '#eaf6ff'),
        emissiveIntensity: 0.34,
        metalness: 0.82,
        roughness: 0.15,
        flatShading: true
      });
      this.topperMesh = new THREE.Mesh(geom, this.topperMat);
      this.topperGroup.add(this.topperMesh);

      this.topperFlareMat = new THREE.ShaderMaterial({
        vertexShader: FLARE_VERT,
        fragmentShader: FLARE_FRAG,
        uniforms: {
          uColor: { value: new THREE.Color(this.params.topperColor || '#eaf6ff') },
          uTime: { value: 0 },
          uIntensity: { value: 0.95 }
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      // Wide anamorphic aspect for elegant long horizontal optical star needles
      this.topperFlare = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 2.7), this.topperFlareMat);
      this.topperGroup.add(this.topperFlare);
    } else {
      this.topperMesh = null;
      this.topperFlare = null;
    }

    this.treeGroup.add(this.topperGroup);
  }

  // Haute-couture micro-ornaments: tiny ruby & gold pearls + hairline etched gold filigree bells + ice snowflakes
  buildOrnaments() {
    if (this.ornamentGroup) {
      this.treeGroup.remove(this.ornamentGroup);
    }
    this.ornamentGroup = new THREE.Group();
    this.ornamentItems = [];

    const rand = mulberry32(771225);
    const sphereGeom = new THREE.SphereGeometry(0.056, 18, 18);
    const colors = this.params.baubleColors || ['#b81d2c', '#d8a846'];
    const mats = colors.map(hex => new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      emissive: new THREE.Color(hex),
      emissiveIntensity: 0.22,
      metalness: 0.84,
      roughness: 0.12
    }));

    const bellTex = createFiligreeBellTexture();
    const flakeTex = createCrystalSnowflakeTexture();
    const bellMat = new THREE.SpriteMaterial({
      map: bellTex, transparent: true, opacity: 0.82, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const flakeMat = new THREE.SpriteMaterial({
      map: flakeTex,
      color: new THREE.Color(this.params.bodyColor || '#cde4fb'),
      transparent: true,
      opacity: 0.66,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    const shape = this.params.shape || 'classic';
    const totalBaubles = 18;
    for (let i = 0; i < totalBaubles; i++) {
      const u = 0.07 + (i / totalBaubles) * 0.74;
      const y = -3.1 + u * 7.25;
      const r = this.treeRadiusAt(u, shape) * (0.76 + rand() * 0.18);
      const ang = i * 2.39996 + rand() * 0.35;
      const mesh = new THREE.Mesh(sphereGeom, mats[i % mats.length]);
      mesh.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      const baseScale = 0.82 + rand() * 0.42;
      mesh.scale.setScalar(0.001);
      this.ornamentGroup.add(mesh);
      this.ornamentItems.push({ obj: mesh, baseScale, delay: 5.05 + (i / totalBaubles) * 1.5 });
    }

    // 5 hairline gold wire bells + 6 translucent crystalline snowflakes nestled delicately inside
    for (let i = 0; i < 11; i++) {
      const isBell = i % 2 === 0;
      const u = 0.15 + (i / 11) * 0.62;
      const y = -3.05 + u * 7.15;
      const r = this.treeRadiusAt(u, shape) * (0.72 + rand() * 0.16);
      const ang = i * 2.39996 + 1.05;
      const sp = new THREE.Sprite(isBell ? bellMat : flakeMat);
      sp.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      const baseScale = isBell ? 0.36 : 0.30;
      sp.scale.setScalar(0.001);
      this.ornamentGroup.add(sp);
      this.ornamentItems.push({ obj: sp, baseScale, delay: 5.25 + (i / 11) * 1.4 });
    }

    this.treeGroup.add(this.ornamentGroup);
  }

  buildSnowfall() {
    const count = this.isMobile ? 1400 : 2300;
    const rand = mulberry32(551225);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    const layers = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const r = rand();
      const layer = r < 0.08 ? 2 : (r < 0.48 ? 1 : 0);
      const spread = layer === 2 ? 10.5 : (layer === 1 ? 18.0 : 28.0);
      positions[i * 3] = (rand() - 0.5) * spread * 1.6;
      positions[i * 3 + 1] = -4.5 + rand() * 15.5;
      positions[i * 3 + 2] = layer === 2 ? (4.2 + rand() * 5.2) : ((rand() - 0.5) * spread);
      seeds[i] = rand();
      sizes[i] = 0.048 + rand() * 0.068;
      layers[i] = layer;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geom.setAttribute('aLayer', new THREE.BufferAttribute(layers, 1));

    this.snowMat = new THREE.ShaderMaterial({
      vertexShader: SNOW_VERT,
      fragmentShader: SNOW_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: this.pixelRatio },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uSnowColor: { value: new THREE.Color('#eef5fc') }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.snowPoints = new THREE.Points(geom, this.snowMat);
    this.scene.add(this.snowPoints);
  }

  buildFireworkSystem() {
    const n = this.maxFwParticles;
    this.fwPos = new Float32Array(n * 3);
    this.fwCol = new Float32Array(n * 3);
    this.fwSize = new Float32Array(n);
    this.fwAlpha = new Float32Array(n);
    this.fwParticles = [];

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(this.fwPos, 3));
    geom.setAttribute('aColor', new THREE.BufferAttribute(this.fwCol, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(this.fwSize, 1));
    geom.setAttribute('aAlpha', new THREE.BufferAttribute(this.fwAlpha, 1));

    this.fwMat = new THREE.ShaderMaterial({
      vertexShader: FIREWORK_VERT,
      fragmentShader: FIREWORK_FRAG,
      uniforms: { uPixelRatio: { value: this.pixelRatio } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.fwPoints = new THREE.Points(geom, this.fwMat);
    this.fwPoints.frustumCulled = false;
    this.scene.add(this.fwPoints);
  }

  launchFirework(worldPos) {
    const palette = [
      new THREE.Color('#fff0c8'),
      new THREE.Color('#b6deff'),
      new THREE.Color('#ffb4d2'),
      new THREE.Color('#8ef4d4'),
      new THREE.Color('#ffffff')
    ];
    const baseCol = palette[Math.floor(Math.random() * palette.length)];
    const secCol = palette[(palette.indexOf(baseCol) + 1) % palette.length];
    const count = 140;
    for (let i = 0; i < count; i++) {
      if (this.fwParticles.length >= this.maxFwParticles) this.fwParticles.shift();
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 1.3 + Math.random() * 2.4;
      const c = Math.random() < 0.72 ? baseCol : secCol;
      this.fwParticles.push({
        x: worldPos.x, y: worldPos.y, z: worldPos.z,
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.cos(phi) * speed,
        vz: Math.sin(phi) * Math.sin(theta) * speed,
        r: c.r, g: c.g, b: c.b,
        life: 0,
        maxLife: 1.15 + Math.random() * 0.75,
        size: 0.048 + Math.random() * 0.048
      });
    }
    if (this.onFirework) this.onFirework();
  }

  launchCelebrationBurst() {
    this.launchFirework(new THREE.Vector3(0, 2.2, 0.5));
  }

  // Delicate diamond-star Wish Lanterns nestled harmoniously inside the boughs
  setWishes(wishes) {
    this.wishes = Array.isArray(wishes) ? wishes : [];
    while (this.wishGroup.children.length) {
      const ch = this.wishGroup.children.pop();
      if (ch.material) ch.material.dispose();
    }
    const shape = this.params.shape || 'classic';
    this.wishes.forEach((w, idx) => {
      const u = 0.18 + ((idx * 0.21) % 0.62);
      const y = -3.0 + u * 7.0;
      const r = this.treeRadiusAt(u, shape) * 0.96 + 0.08;
      const ang = idx * 2.25 + 0.65;
      const mat = new THREE.SpriteMaterial({
        map: this.lanternTex,
        color: new THREE.Color(w.color || '#ffe8b4'),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      sp.scale.setScalar(0.28);
      sp.userData = { hitType: 'wish', wish: w, phase: idx * 1.4 };
      this.wishGroup.add(sp);
    });
  }

  addWishAnimated(wish) {
    const next = [...this.wishes, wish];
    this.setWishes(next);
    const added = this.wishGroup.children[this.wishGroup.children.length - 1];
    if (added) {
      const target = added.position.clone();
      const worldTarget = target.clone().applyMatrix4(this.treeGroup.matrixWorld);
      this.flyingComets.push({
        start: new THREE.Vector3(0, -2.5, 4.5),
        end: target,
        sprite: added,
        t: 0,
        worldBurst: worldTarget
      });
      added.scale.setScalar(0.01);
    }
  }

  setPhotos(photos) {
    this.photos = Array.isArray(photos) ? photos.slice(0, 6) : [];
    while (this.photoGroup.children.length) {
      const ch = this.photoGroup.children.pop();
      ch.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (o.material.map) o.material.map.dispose();
          o.material.dispose();
        }
      });
    }

    const shape = this.params.shape || 'classic';
    const loader = new THREE.TextureLoader();

    this.photos.forEach((p, idx) => {
      const u = 0.22 + (idx / Math.max(1, this.photos.length)) * 0.52;
      const y = -3.0 + u * 7.0;
      const r = this.treeRadiusAt(u, shape) * 1.08 + 0.18;
      const ang = idx * ((Math.PI * 2) / Math.max(3, this.photos.length)) + 0.4;

      const card = new THREE.Group();
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.82, 0.028),
        new THREE.MeshStandardMaterial({ color: 0xf9f5ed, roughness: 0.72, metalness: 0.05 })
      );
      const tex = loader.load(p.dataUrl);
      tex.colorSpace = THREE.SRGBColorSpace;
      const photoPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.58, 0.60),
        new THREE.MeshBasicMaterial({ map: tex })
      );
      photoPlane.position.set(0, 0.05, 0.018);

      const pin = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xf2cd74, emissive: 0xf2cd74, emissiveIntensity: 0.4, metalness: 0.82, roughness: 0.18 })
      );
      pin.position.set(0, 0.42, 0.01);

      const hitData = { hitType: 'photo', photoIndex: idx };
      frame.userData = hitData;
      photoPlane.userData = hitData;
      card.add(frame, photoPlane, pin);
      card.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      card.lookAt(Math.cos(ang) * (r + 5), y, Math.sin(ang) * (r + 5));
      card.userData = { baseRotZ: (idx % 2 === 0 ? 1 : -1) * 0.07, phase: idx * 1.7 };
      this.photoGroup.add(card);
    });
  }

  applyParams(next, rebuildGeometry = false) {
    const prevShape = this.params.shape;
    const prevTopper = this.params.topper;
    const prevLoops = this.params.ribbonLoops;
    const prevRibW = this.params.ribbonWidth;
    const prevBaubles = JSON.stringify(this.params.baubleColors || []);

    this.params = { ...this.params, ...next };
    const p = this.params;

    this.skyMat.uniforms.uTopColor.value.set(p.bgTop || '#020306');
    this.skyMat.uniforms.uBottomColor.value.set(p.bgBottom || '#070e18');
    this.skyMat.uniforms.uHazeColor.value.set(p.hazeColor || '#4e6886');
    this.skyMat.uniforms.uHazeOpacity.value = p.hazeOpacity ?? 0.26;
    this.skyMat.uniforms.uAuroraOpacity.value = p.auroraOpacity ?? 0;

    this.treeMat.uniforms.uDeepCoreColor.value.set(p.deepCoreColor || '#365880');
    this.treeMat.uniforms.uBodyColor.value.set(p.bodyColor || '#cde4fb');
    this.treeMat.uniforms.uAccentColor.value.set(p.accentColor || '#f5fbff');
    this.treeMat.uniforms.uLightColor.value.set(p.lightColor || '#ffffff');
    this.treeMat.uniforms.uPointScale.value = (Number(p.pointSize) || 82) / 100;
    this.treeMat.uniforms.uBrightness.value = (Number(p.brightness) || 102) / 100;

    this.groundMat.uniforms.uGroundColor.value.set(p.groundColor || p.bodyColor || '#b8d3ec');
    this.groundMat.uniforms.uLightColor.value.set(p.lightColor || '#ffffff');
    this.groundMat.uniforms.uBrightness.value = (Number(p.brightness) || 102) / 100;

    this.snowMat.uniforms.uSnowColor.value.set(p.snowColor || '#eef5fc');

    this.ribbonMat.uniforms.uRibbonColor.value.set(p.ribbonColor || '#dff0ff');
    this.ribbonMat.uniforms.uLightColor.value.set(p.lightColor || '#ffffff');
    this.ribbonMat.uniforms.uGlow.value = (Number(p.ribbonGlow) || 86) / 100;
    this.ribbonDustMat.uniforms.uRibbonColor.value.set(p.ribbonColor || '#dff0ff');
    this.ribbonDustMat.uniforms.uLightColor.value.set(p.lightColor || '#ffffff');
    this.ribbonDustMat.uniforms.uGlow.value = (Number(p.ribbonGlow) || 86) / 100;
    this.ribbonGroup.visible = p.ribbon !== false;

    if (rebuildGeometry || p.shape !== prevShape) {
      this.buildTreeParticles();
      this.buildRibbons();
      this.buildOrnaments();
      this.setWishes(this.wishes);
      this.setPhotos(this.photos);
    } else {
      if (p.ribbonLoops !== prevLoops || p.ribbonWidth !== prevRibW) {
        this.buildRibbons();
      }
      if (JSON.stringify(p.baubleColors || []) !== prevBaubles) {
        this.buildOrnaments();
      }
    }

    if (rebuildGeometry || p.topper !== prevTopper) {
      this.buildTopper();
    }
    if (this.topperMat) {
      this.topperMat.color.set(p.topperColor || '#eaf6ff');
      this.topperMat.emissive.set(p.topperColor || '#eaf6ff');
      this.topperMat.emissiveIntensity = 0.34 * ((Number(p.topperGlow) || 88) / 100);
    }
    if (this.topperFlareMat) {
      this.topperFlareMat.uniforms.uColor.value.set(p.topperColor || '#eaf6ff');
    }
    this.rimLight.color.set(p.bodyColor || '#bcdfff');
  }

  replay() {
    this.buildTime = 0;
    this.buildNotified = false;
    this.paused = false;
  }

  skipBuildToDone() {
    this.buildTime = 9.0;
    this.buildNotified = true;
  }

  setPaused(flag) {
    this.paused = !!flag;
  }

  setActive(flag) {
    this.active = !!flag;
    if (flag) {
      this.resize();
      this.lastFrameTs = performance.now();
    }
  }

  setBeatEnergy(val) {
    this.beatEnergy = Math.max(0, Math.min(1, val || 0));
  }

  captureSnapshot() {
    this.renderFrame();
    return this.canvas.toDataURL('image/png');
  }

  bindEvents() {
    const el = this.canvas;
    const getXY = e => (e.touches && e.touches[0]) ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY };

    const onDown = e => {
      if (e.touches && e.touches.length > 1) return;
      const p = getXY(e);
      this.dragging = true;
      this.dragMoved = false;
      this.lastPtr = p;
    };

    const onMove = e => {
      const p = getXY(e);
      const rect = el.getBoundingClientRect();
      this.pointerNDC.x = ((p.x - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      this.pointerNDC.y = -((p.y - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      if (!this.dragging) return;
      const dx = p.x - this.lastPtr.x;
      const dy = p.y - this.lastPtr.y;
      if (Math.hypot(dx, dy) > 4) this.dragMoved = true;
      this.targetYaw += dx * 0.0068;
      this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dy * 0.0042, -0.18, 0.56);
      this.lastPtr = p;
    };

    const onUp = e => {
      if (!this.dragging) return;
      this.dragging = false;
      if (!this.dragMoved) {
        const pt = (e.changedTouches && e.changedTouches[0]) ? { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY } : { x: e.clientX, y: e.clientY };
        this.handleTap(pt.x, pt.y);
      }
    };

    const onWheel = e => {
      e.preventDefault();
      this.targetDistance = THREE.MathUtils.clamp(this.targetDistance + e.deltaY * 0.008, 8.2, 24.5);
    };

    const onKey = e => {
      if (!this.active || document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowLeft') this.targetYaw -= 0.24;
      else if (e.key === 'ArrowRight') this.targetYaw += 0.24;
    };

    el.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    el.addEventListener('touchstart', onDown, { passive: true });
    el.addEventListener('touchmove', onMove, { passive: true });
    el.addEventListener('touchend', onUp, { passive: true });
    el.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', () => this.resize());
  }

  handleTap(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
      -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1
    );
    this.raycaster.setFromCamera(ndc, this.camera);

    const photoHits = this.raycaster.intersectObjects(this.photoGroup.children, true);
    if (photoHits.length > 0 && photoHits[0].object.userData?.hitType === 'photo') {
      if (this.onPhotoClick) this.onPhotoClick(photoHits[0].object.userData.photoIndex);
      return;
    }

    const wishHits = this.raycaster.intersectObjects(this.wishGroup.children, false);
    if (wishHits.length > 0 && wishHits[0].object.userData?.hitType === 'wish') {
      if (this.onWishClick) this.onWishClick(wishHits[0].object.userData.wish);
      return;
    }

    const ray = this.raycaster.ray;
    const tPlane = (0 - ray.origin.z) / (Math.abs(ray.direction.z) > 0.05 ? ray.direction.z : -1);
    const target = ray.origin.clone().addScaledVector(ray.direction, THREE.MathUtils.clamp(tPlane, 6, 16));
    target.y = THREE.MathUtils.clamp(target.y, -1.2, 6.2);
    this.launchFirework(target);
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    if (w < 2 || h < 2) return;
    this.isMobile = w < 768;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    const aspect = w / h;
    const idealDist = aspect < 0.85 ? Math.min(21.5, Math.max(17.5, 9.5 / aspect)) : 15.5;
    this.targetDistance = idealDist;
    this.distance = idealDist;
    this.bloom.resize(Math.floor(w * this.pixelRatio), Math.floor(h * this.pixelRatio));
    this.treeMat.uniforms.uPixelRatio.value = this.pixelRatio;
    this.groundMat.uniforms.uPixelRatio.value = this.pixelRatio;
    this.ribbonDustMat.uniforms.uPixelRatio.value = this.pixelRatio;
    this.snowMat.uniforms.uPixelRatio.value = this.pixelRatio;
    this.fwMat.uniforms.uPixelRatio.value = this.pixelRatio;
  }

  updateChoreography(dt) {
    const speedMul = (Number(this.params.speed) || 100) / 100;
    this.elapsed += dt;
    this.buildTime += dt * speedMul;
    const bt = this.buildTime;

    if (bt >= 7.8 && !this.buildNotified) {
      this.buildNotified = true;
      if (this.onBuildComplete) this.onBuildComplete();
    }

    // Stage 1: Starlight drop + dual shockwave across snowfield
    if (bt < 0.65) {
      const p = THREE.MathUtils.clamp(bt / 0.55, 0, 1);
      this.dropFlare.visible = true;
      this.dropFlare.position.set(0, THREE.MathUtils.lerp(7.5, -3.15, p * p), 0);
      this.dropFlareMat.uniforms.uIntensity.value = Math.sin(p * Math.PI) * 1.9 + 0.4;
    } else {
      this.dropFlare.visible = false;
    }

    if (bt >= 0.48 && bt <= 1.95) {
      const rp = (bt - 0.48) / 1.45;
      this.groundRing.visible = true;
      this.groundRingMat.uniforms.uProgress.value = rp;
      this.groundRingMat.uniforms.uOpacity.value = 1.0 - rp;
    } else {
      this.groundRing.visible = false;
    }

    // Stage 2: Spiraling silver-gold comet ascending tree outline with spark embers
    if (bt >= 1.05 && bt <= 3.55) {
      const cp = THREE.MathUtils.clamp((bt - 1.05) / 2.35, 0, 1);
      const y = -3.14 + cp * 7.45;
      const r = this.ribbonRadiusAt(cp, this.params.shape || 'classic') * 1.08 + 0.16 * (1 - cp);
      const loops = Number(this.params.ribbonLoops) || 5.8;
      const ang = cp * loops * Math.PI * 2;
      this.cometHead.visible = true;
      this.cometHead.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      this.cometMat.uniforms.uIntensity.value = 1.65 * Math.sin(Math.min(1, cp * 5) * Math.PI * 0.5) * (1 - Math.max(0, (cp - 0.92) / 0.08));
      this.cometMat.uniforms.uTime.value = this.elapsed;

      if (Math.random() < 0.88 && this.fwParticles.length < this.maxFwParticles) {
        const wp = this.cometHead.position.clone().applyMatrix4(this.treeGroup.matrixWorld);
        this.fwParticles.push({
          x: wp.x, y: wp.y, z: wp.z,
          vx: (Math.random() - 0.5) * 0.5,
          vy: -0.22 - Math.random() * 0.36,
          vz: (Math.random() - 0.5) * 0.5,
          r: 0.92, g: 0.96, b: 1.0,
          life: 0, maxLife: 0.55 + Math.random() * 0.35,
          size: 0.036 + Math.random() * 0.028
        });
      }
    } else {
      this.cometHead.visible = false;
    }

    // Stage 4: Feathered light ribbon + stardust sweep up the tree + jewel ornaments appear
    const ribReveal = THREE.MathUtils.clamp((bt - 4.95) / 1.95, 0, 1);
    this.ribbonMat.uniforms.uReveal.value = ribReveal;
    this.ribbonMat.uniforms.uTime.value = this.elapsed;
    this.ribbonMat.uniforms.uBeat.value = this.beatEnergy;
    this.ribbonDustMat.uniforms.uReveal.value = ribReveal;
    this.ribbonDustMat.uniforms.uTime.value = this.elapsed;

    for (const item of this.ornamentItems) {
      const op = THREE.MathUtils.clamp((bt - item.delay) / 0.48, 0, 1);
      const elastic = op <= 0 ? 0.0001 : (op >= 1 ? 1 : 1 + Math.sin(op * Math.PI * 1.4) * 0.22 * (1 - op));
      item.obj.scale.setScalar(Math.max(0.0001, item.baseScale * elastic * Math.min(1, op * 2.2)));
    }

    // Stage 5: Crystalline faceted star + razor-sharp optical starburst ignition
    const topProg = THREE.MathUtils.clamp((bt - 6.95) / 0.65, 0, 1);
    const topSize = (Number(this.params.topperSize) || 90) / 100;
    const topGlow = (Number(this.params.topperGlow) || 88) / 100;
    const topPop = topProg <= 0 ? 0.0001 : (topProg < 1 ? (1 - Math.pow(1 - topProg, 3)) * (1 + Math.sin(topProg * Math.PI) * 0.32) : 1);
    this.topperGroup.scale.setScalar(Math.max(0.0001, topPop * topSize));
    if (this.topperMesh) {
      // Gently shimmer around front-facing angle (+-18 deg) so 5-point star / heart NEVER turns thin edge-on!
      this.topperMesh.rotation.y = -this.treeGroup.rotation.y + this.yaw + Math.sin(this.elapsed * 0.9) * 0.28;
    }
    if (this.topperFlareMat) {
      const burstFlash = bt >= 6.95 && bt <= 7.85 ? Math.sin(((bt - 6.95) / 0.9) * Math.PI) * 0.95 : 0;
      this.topperFlareMat.uniforms.uTime.value = this.elapsed;
      this.topperFlareMat.uniforms.uIntensity.value = (0.92 + burstFlash + this.beatEnergy * 0.28) * topGlow * Math.min(1, topProg * 2);
    }

    if (bt >= 7.0 && bt <= 8.15) {
      const cp = (bt - 7.0) / 1.15;
      this.climaxRing.visible = true;
      this.climaxRing.lookAt(this.camera.position);
      this.climaxRingMat.uniforms.uProgress.value = cp;
      this.climaxRingMat.uniforms.uOpacity.value = (1.0 - cp) * 0.72;
    } else {
      this.climaxRing.visible = false;
    }

    // Wish diamond glints gently pulse
    const wishVis = THREE.MathUtils.clamp((bt - 6.4) / 0.8, 0, 1);
    for (const sp of this.wishGroup.children) {
      const pulse = 0.26 + 0.07 * Math.sin(this.elapsed * 2.6 + (sp.userData.phase || 0)) + this.beatEnergy * 0.08;
      sp.scale.setScalar(Math.max(0.001, pulse * wishVis));
    }

    // Newly hung wish comets
    for (let i = this.flyingComets.length - 1; i >= 0; i--) {
      const fc = this.flyingComets[i];
      fc.t += dt * 1.35;
      const p = Math.min(1, fc.t);
      const ease = 1 - Math.pow(1 - p, 3);
      const cur = new THREE.Vector3().lerpVectors(fc.start, fc.end, ease);
      cur.y += Math.sin(p * Math.PI) * 1.35;
      fc.sprite.position.copy(cur);
      fc.sprite.scale.setScalar(0.24 + 0.25 * ease);
      if (p >= 1) {
        fc.sprite.position.copy(fc.end);
        this.launchFirework(fc.worldBurst);
        this.flyingComets.splice(i, 1);
      }
    }

    const photoVis = THREE.MathUtils.clamp((bt - 6.2) / 0.8, 0, 1);
    for (const card of this.photoGroup.children) {
      card.scale.setScalar(Math.max(0.001, photoVis));
      card.rotation.z = (card.userData.baseRotZ || 0) + Math.sin(this.elapsed * 1.15 + (card.userData.phase || 0)) * 0.045;
    }

    this.skyMat.uniforms.uTime.value = this.elapsed;
    this.treeMat.uniforms.uTime.value = this.elapsed;
    this.treeMat.uniforms.uBuildTime.value = bt;
    this.treeMat.uniforms.uBeat.value = this.beatEnergy;
    this.groundMat.uniforms.uTime.value = this.elapsed;
    this.groundMat.uniforms.uBuildTime.value = bt;
    this.snowMat.uniforms.uTime.value = this.elapsed;
    this.snowMat.uniforms.uPointer.value.lerp(this.pointerNDC, 0.06);

    // Fireworks update
    let alive = 0;
    for (let i = this.fwParticles.length - 1; i >= 0; i--) {
      const fp = this.fwParticles[i];
      fp.life += dt;
      if (fp.life >= fp.maxLife) {
        this.fwParticles.splice(i, 1);
        continue;
      }
      fp.vx *= 0.975;
      fp.vy = fp.vy * 0.975 - 1.45 * dt;
      fp.vz *= 0.975;
      fp.x += fp.vx * dt;
      fp.y += fp.vy * dt;
      fp.z += fp.vz * dt;
    }
    const n = this.fwParticles.length;
    for (let i = 0; i < this.maxFwParticles; i++) {
      if (i < n) {
        const fp = this.fwParticles[i];
        const fade = 1.0 - fp.life / fp.maxLife;
        this.fwPos[i * 3] = fp.x;
        this.fwPos[i * 3 + 1] = fp.y;
        this.fwPos[i * 3 + 2] = fp.z;
        this.fwCol[i * 3] = fp.r;
        this.fwCol[i * 3 + 1] = fp.g;
        this.fwCol[i * 3 + 2] = fp.b;
        this.fwSize[i] = fp.size * (0.5 + 0.5 * fade);
        this.fwAlpha[i] = fade * fade;
        alive++;
      } else {
        this.fwAlpha[i] = 0;
      }
    }
    this.fwPoints.geometry.attributes.position.needsUpdate = true;
    this.fwPoints.geometry.attributes.aColor.needsUpdate = true;
    this.fwPoints.geometry.attributes.aSize.needsUpdate = true;
    this.fwPoints.geometry.attributes.aAlpha.needsUpdate = true;
    this.fwPoints.visible = alive > 0;

    if (this.params.rotate !== false && !this.dragging) {
      this.treeGroup.rotation.y += dt * 0.18;
    }

    this.yaw += (this.targetYaw - this.yaw) * 0.08;
    this.pitch += (this.targetPitch - this.pitch) * 0.08;
    this.distance += (this.targetDistance - this.distance) * 0.08;

    const targetY = this.isMobile ? 0.72 : 0.76;
    this.camera.position.set(
      Math.sin(this.yaw) * Math.cos(this.pitch) * this.distance,
      targetY + Math.sin(this.pitch) * this.distance,
      Math.cos(this.yaw) * Math.cos(this.pitch) * this.distance
    );
    this.camera.lookAt(0, targetY, 0);
  }

  renderFrame() {
    const glowNorm = THREE.MathUtils.clamp((Number(this.params.glow) || 52) / 100, 0, 1);
    this.bloom.render(this.scene, this.camera, glowNorm);
  }

  loop(now) {
    this.rafId = requestAnimationFrame(this.loop);
    if (!this.active) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTs) / 1000));
    this.lastFrameTs = now;
    if (!this.paused) {
      this.updateChoreography(dt);
    }
    this.renderFrame();
  }

  dispose() {
    cancelAnimationFrame(this.rafId);
    this.bloom.dispose();
    this.renderer.dispose();
  }
}
