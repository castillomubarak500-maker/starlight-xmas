// Starlight Letter · Original WebGL2 HDR Bloom 3D Particle Christmas Tree Engine
// Built cleanly on MIT-licensed Three.js — 100% original shaders, choreography & geometry.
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
  vec3 col = hdr + (tight * 0.68 + wide * 0.52) * uBloomStrength;
  col *= uExposure;
  col = acesToneMap(col);
  // Subtle cinematic dark vignette
  vec2 q = vUv - 0.5;
  float vig = 1.0 - dot(q, q) * 0.42;
  col *= clamp(vig, 0.72, 1.0);
  // Linear to sRGB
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
  vec3 col = mix(uBottomColor, uTopColor, pow(grad, 0.78));

  // Subtle horizon frost mist glow
  float horizon = exp(-pow((vUv.y - 0.18) * 3.6, 2.0));
  col += (uBottomColor - uTopColor) * horizon * 0.45;

  // Flowing Aurora Borealis veil (visible in Aurora Pine & subtly in Pink Gold)
  if (uAuroraOpacity > 0.01) {
    vec2 p = vec2(vUv.x * 2.6, vUv.y * 1.4);
    float wave = sin(p.x * 2.1 + uTime * 0.28) * 0.14 + sin(p.x * 4.3 - uTime * 0.19) * 0.06;
    float band1 = exp(-pow((vUv.y - 0.68 - wave) * 5.2, 2.0));
    float band2 = exp(-pow((vUv.y - 0.78 + wave * 0.7) * 6.4, 2.0));
    float curtains = vnoise(vec2(p.x * 3.5 + uTime * 0.12, p.y * 1.8)) * 0.65
                   + vnoise(vec2(p.x * 7.2 - uTime * 0.16, p.y * 3.1)) * 0.35;
    float verticalRibs = 0.55 + 0.45 * sin(vUv.x * 26.0 + curtains * 5.0 + uTime * 0.35);
    vec3 aurCol1 = vec3(0.14, 0.88, 0.68);
    vec3 aurCol2 = vec3(0.42, 0.52, 0.96);
    vec3 aurora = (aurCol1 * band1 + aurCol2 * band2 * 0.72) * curtains * verticalRibs;
    col += aurora * uAuroraOpacity * 0.46;
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

const TREE_PARTICLE_VERT = /* glsl */ `
precision highp float;
attribute vec3 aSwirlPos;
attribute float aHeightNorm;
attribute float aSeed;
attribute float aSize;
attribute float aRole; // 0 = core needle, 1 = diamond glint, 2 = inner warm glow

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
varying float vHeightNorm;

float easeOutCubic(float t) {
  float inv = 1.0 - t;
  return 1.0 - inv * inv * inv;
}

void main() {
  // Stage 3: 2.85s -> 6.0s bottom-to-top convergence from outer stardust vortex
  float startT = 2.80 + aHeightNorm * 1.95 + aSeed * 0.38;
  float rawProg = clamp((uBuildTime - startT) / 1.12, 0.0, 1.0);
  float prog = easeOutCubic(rawProg);

  // Swirling entry arc
  float swirlAngle = (1.0 - prog) * (2.6 + aSeed * 2.2);
  float cs = cos(swirlAngle);
  float sn = sin(swirlAngle);
  vec3 startPos = aSwirlPos;
  vec3 rotatedStart = vec3(
    startPos.x * cs - startPos.z * sn,
    startPos.y,
    startPos.x * sn + startPos.z * cs
  );

  vec3 pos = mix(rotatedStart, position, prog);

  // Subtle organic breathing shimmer after settling
  float live = smoothstep(0.75, 1.0, prog);
  float breeze = sin(uTime * 1.35 + aSeed * 18.0 + pos.y * 1.4) * 0.022 * live;
  pos.x += breeze;
  pos.z += cos(uTime * 1.15 + aSeed * 14.0 + pos.y) * 0.018 * live;

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPos;

  float tw = 0.55 + 0.45 * sin(uTime * (2.2 + aSeed * 3.8) + aSeed * 42.0);
  float beatBoost = 1.0 + uBeat * (aRole > 0.5 ? 0.55 : 0.22);
  float sizeBase = aSize * uPointScale * (0.76 + 0.42 * tw) * beatBoost;
  // Slight burst enlargement as particle snaps into place
  float pop = 1.0 + sin(prog * 3.14159) * 0.45;
  gl_PointSize = clamp((sizeBase * pop * uPixelRatio * 290.0) / max(-mvPos.z, 0.8), 1.2, 46.0);

  vAlpha = smoothstep(0.0, 0.28, rawProg) * (0.48 + 0.52 * tw) * uBrightness;
  vSparkle = tw * beatBoost;
  vRole = aRole;
  vSeed = aSeed;
  vHeightNorm = aHeightNorm;
}
`;

const TREE_PARTICLE_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uBodyColor;
uniform vec3 uAccentColor;
uniform vec3 uLightColor;

varying float vAlpha;
varying float vSparkle;
varying float vRole;
varying float vSeed;
varying float vHeightNorm;

void main() {
  if (vAlpha < 0.01) discard;
  vec2 uv = gl_PointCoord - 0.5;
  float r2 = dot(uv, uv);
  if (r2 > 0.25) discard;

  // Razor-sharp diamond core + delicate soft optical halo
  float core = exp(-r2 * 44.0);
  float halo = exp(-r2 * 10.5) * 0.42;
  float shape = core + halo;

  // Delicate 4-point crystalline cross flare on bright diamond glints
  if (vRole > 0.5 && vRole < 1.5) {
    float crossX = exp(-abs(uv.y) * 28.0) * exp(-abs(uv.x) * 6.5);
    float crossY = exp(-abs(uv.x) * 28.0) * exp(-abs(uv.y) * 6.5);
    shape += (crossX + crossY) * 0.55 * vSparkle;
  }

  vec3 baseCol = mix(uBodyColor, uAccentColor, smoothstep(0.15, 0.92, vSeed));
  if (vRole > 1.5) {
    // Inner warm luminous core
    baseCol = mix(uBodyColor, uAccentColor, 0.65);
    shape = exp(-r2 * 11.0) * 0.72;
  } else if (vRole > 0.5) {
    // Bright specular diamond glints pushed into HDR > 1.0 for UnrealBloom
    baseCol = mix(uAccentColor, uLightColor, 0.78) * (1.35 + vSparkle * 0.85);
  } else {
    // Subtle vertical frost gradient toward spire tip
    baseCol = mix(baseCol, uLightColor, vHeightNorm * 0.28 + core * 0.35);
    baseCol *= (0.95 + core * 0.55);
  }

  float a = clamp(shape * vAlpha, 0.0, 1.0);
  gl_FragColor = vec4(baseCol * shape * vAlpha, a);
}
`;

const GROUND_VERT = /* glsl */ `
precision highp float;
attribute float aSeed;
attribute float aSize;
attribute float aRadius;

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

  // Stage 1 (0.45s - 1.6s): dual expanding shockwave rings lighting up snow floor
  float ring1T = clamp((uBuildTime - 0.52) / 1.15, 0.0, 1.4);
  float ring2T = clamp((uBuildTime - 0.76) / 1.25, 0.0, 1.4);
  float r1 = ring1T * 11.5;
  float r2 = ring2T * 9.0;
  float w1 = exp(-pow((aRadius - r1) * 1.55, 2.0)) * (1.0 - smoothstep(0.8, 1.3, ring1T));
  float w2 = exp(-pow((aRadius - r2) * 1.85, 2.0)) * (1.0 - smoothstep(0.8, 1.3, ring2T));
  float shock = (w1 + w2 * 0.75) * step(0.45, uBuildTime);

  // Stage 5 (7.0s - 8.1s): golden climax pulse across the snow floor
  float finT = clamp((uBuildTime - 7.0) / 1.1, 0.0, 1.3);
  float finWave = exp(-pow((aRadius - finT * 12.5) * 1.2, 2.0)) * (1.0 - smoothstep(0.7, 1.2, finT)) * step(7.0, uBuildTime);

  float tw = 0.42 + 0.58 * sin(uTime * (1.6 + aSeed * 2.8) + aSeed * 35.0);
  float radialFade = (1.0 - smoothstep(3.2, 15.0, aRadius));
  float reveal = smoothstep(0.35, 1.45, uBuildTime);

  gl_PointSize = clamp((aSize * (1.0 + shock * 0.9 + finWave * 0.7) * uPixelRatio * 240.0) / max(-mvPos.z, 1.0), 1.0, 18.0);
  vAlpha = (radialFade * (0.44 + 0.65 * tw) * reveal + shock * 0.95 + finWave * 0.85) * uBrightness;
  vBoost = shock * 1.4 + finWave * 1.3;
}
`;

const GROUND_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uGroundColor;
uniform vec3 uAccentColor;
varying float vAlpha;
varying float vBoost;
void main() {
  if (vAlpha < 0.01) discard;
  vec2 uv = gl_PointCoord - 0.5;
  float r2 = dot(uv, uv);
  if (r2 > 0.25) discard;
  float shape = exp(-r2 * 36.0) + exp(-r2 * 9.0) * 0.35;
  vec3 col = mix(uGroundColor, uAccentColor * 1.6, clamp(vBoost, 0.0, 1.0));
  gl_FragColor = vec4(col * shape * vAlpha * (1.0 + vBoost * 0.8), clamp(shape * vAlpha, 0.0, 1.0));
}
`;

const RIBBON_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewDir;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNormalView = normalize(normalMatrix * normal);
  vViewDir = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`;

const RIBBON_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uRibbonColor;
uniform vec3 uAccentColor;
uniform float uTime;
uniform float uReveal;
uniform float uGlow;
uniform float uBeat;

varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewDir;

void main() {
  if (vUv.x > uReveal) discard;
  float tipFade = smoothstep(0.0, 0.03, vUv.x) * smoothstep(1.0, 0.95, vUv.x);
  float headGlow = exp(-pow((uReveal - vUv.x) * 28.0, 2.0)) * step(uReveal, 0.995) * 1.8;

  // Flowing silky specular shimmer traveling up the helical ribbon
  float stream = 0.65 + 0.35 * sin(vUv.x * 36.0 - uTime * 3.4);
  float sparkle = pow(0.5 + 0.5 * sin(vUv.x * 110.0 + uTime * 5.2), 4.0) * 0.55;
  float core = 0.55 + 0.45 * abs(dot(vNormalView, vViewDir));

  vec3 col = mix(uRibbonColor, uAccentColor, sparkle * 0.5 + headGlow * 0.4);
  float intensity = (1.18 + stream * 0.55 + sparkle + headGlow + uBeat * 0.35) * uGlow;
  float alpha = tipFade * (0.72 + 0.28 * core);
  gl_FragColor = vec4(col * intensity * alpha, clamp(alpha, 0.0, 1.0));
}
`;

const SNOW_VERT = /* glsl */ `
precision highp float;
attribute float aSeed;
attribute float aSize;
attribute float aLayer; // 0 = distant fine, 1 = mid crisp, 2 = foreground soft bokeh

uniform float uTime;
uniform float uPixelRatio;
uniform vec2 uPointer;

varying float vLayer;
varying float vAlpha;

void main() {
  vec3 pos = position;
  float speed = 0.45 + aSeed * 0.55 + aLayer * 0.28;
  // Continuous wrap fall in Y [-4.2, +9.8]
  pos.y = mod(pos.y - uTime * speed + 4.2, 14.0) - 4.2;
  // Gentle wind drift + subtle pointer swirl
  pos.x += sin(uTime * (0.45 + aSeed * 0.4) + aSeed * 24.0) * (0.38 + aLayer * 0.25) + uPointer.x * (0.35 + aLayer * 0.55);
  pos.z += cos(uTime * (0.38 + aSeed * 0.35) + aSeed * 19.0) * 0.32 + uPointer.y * (0.18 + aLayer * 0.25);

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mvPos;

  float sz = aSize * (aLayer > 1.5 ? 2.8 : (aLayer > 0.5 ? 1.15 : 0.72));
  gl_PointSize = clamp((sz * uPixelRatio * 260.0) / max(-mvPos.z, 1.2), 1.4, 58.0);

  float yFade = smoothstep(-4.2, -2.8, pos.y) * smoothstep(9.8, 7.6, pos.y);
  vLayer = aLayer;
  vAlpha = yFade * (aLayer > 1.5 ? 0.34 : (aLayer > 0.5 ? 0.88 : 0.68));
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
    // Cinematic soft out-of-focus foreground bokeh disc
    shape = smoothstep(0.5, 0.12, r) * (0.72 + 0.28 * smoothstep(0.28, 0.44, r));
  } else {
    shape = exp(-r * r * 24.0) + smoothstep(0.48, 0.08, r) * 0.38;
  }
  gl_FragColor = vec4(uSnowColor * shape * vAlpha, shape * vAlpha);
}
`;

const FLARE_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  // Billboard in view space around mesh origin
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

  // Razor-sharp optical diffraction rays (crisp cross flare without blown-out fog)
  float hRay = exp(-abs(p.y) * 58.0) * exp(-abs(p.x) * 2.5);
  float vRay = exp(-abs(p.x) * 58.0) * exp(-abs(p.y) * 2.8);
  vec2 d = vec2(p.x + p.y, p.x - p.y) * 0.7071;
  float diag1 = exp(-abs(d.y) * 68.0) * exp(-abs(d.x) * 4.8) * 0.42;
  float diag2 = exp(-abs(d.x) * 68.0) * exp(-abs(d.y) * 4.8) * 0.42;
  float core = exp(-r * r * 42.0) * 0.82 + exp(-r * r * 11.0) * 0.16;

  float shimmer = 0.9 + 0.1 * sin(uTime * 3.1);
  float val = (core + hRay * 1.15 + vRay * 0.92 + diag1 + diag2) * shimmer * uIntensity;
  float edge = smoothstep(1.0, 0.74, r);
  gl_FragColor = vec4(uColor * val * edge, clamp(val * edge, 0.0, 1.0));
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
  float ring = exp(-pow((r - uProgress) * 18.0, 2.0));
  float innerRing = exp(-pow((r - uProgress * 0.74) * 24.0, 2.0)) * 0.55;
  float a = (ring + innerRing) * uOpacity * smoothstep(1.0, 0.72, uProgress);
  gl_FragColor = vec4(uColor * a * 2.2, clamp(a, 0.0, 1.0));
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
  gl_PointSize = clamp((aSize * uPixelRatio * 220.0) / max(-mvPos.z, 0.8), 1.5, 32.0);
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
  float shape = exp(-r2 * 26.0) + exp(-r2 * 7.5) * 0.45;
  gl_FragColor = vec4(vColor * shape * vAlpha * 1.9, clamp(shape * vAlpha, 0.0, 1.0));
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

// Create a sculpted 3D faceted 5-point crystalline star geometry
function createFacetedStarGeometry(outerR = 0.56, innerR = 0.23, depth = 0.16) {
  const positions = [];
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 + Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const front = [0, 0, depth];
  const back = [0, 0, -depth];
  for (let i = 0; i < 10; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % 10];
    // Front facet
    positions.push(front[0], front[1], front[2], p1[0], p1[1], 0, p2[0], p2[1], 0);
    // Back facet
    positions.push(back[0], back[1], back[2], p2[0], p2[1], 0, p1[0], p1[1], 0);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.computeVertexNormals();
  return geom;
}

// Create a sculpted 3D heart topper geometry
function createHeartGeometry(scale = 0.46) {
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
    bevelSize: 0.08 * scale,
    bevelThickness: 0.08 * scale
  });
  geom.center();
  return geom;
}

// Procedural delicate gold filigree bell texture (for luxury ornaments like cover.png)
function createBellTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.strokeStyle = '#ffd98a';
  ctx.fillStyle = 'rgba(255, 224, 152, 0.22)';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = '#ffd27d';
  ctx.shadowBlur = 10;

  // Bell top loop & bow
  ctx.beginPath();
  ctx.arc(64, 24, 7, 0, Math.PI * 2);
  ctx.stroke();

  // Bell silhouette
  ctx.beginPath();
  ctx.moveTo(64, 30);
  ctx.bezierCurveTo(42, 32, 34, 58, 30, 82);
  ctx.quadraticCurveTo(25, 96, 20, 100);
  ctx.lineTo(108, 100);
  ctx.quadraticCurveTo(103, 96, 98, 82);
  ctx.bezierCurveTo(94, 58, 86, 32, 64, 30);
  ctx.fill();
  ctx.stroke();

  // Filigree cross lines & clapper
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(35, 80); ctx.quadraticCurveTo(64, 88, 93, 80);
  ctx.moveTo(42, 62); ctx.quadraticCurveTo(64, 68, 86, 62);
  ctx.stroke();

  ctx.fillStyle = '#fff0c4';
  ctx.beginPath();
  ctx.arc(64, 105, 7, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural crystalline 6-point snowflake ornament texture
function createSnowflakeTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  ctx.translate(64, 64);
  ctx.strokeStyle = '#d8ecff';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.shadowColor = '#a8d6ff';
  ctx.shadowBlur = 10;
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, -48);
    ctx.moveTo(0, -20); ctx.lineTo(-10, -30);
    ctx.moveTo(0, -20); ctx.lineTo(10, -30);
    ctx.moveTo(0, -34); ctx.lineTo(-8, -42);
    ctx.moveTo(0, -34); ctx.lineTo(8, -42);
    ctx.stroke();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural wish star lantern sprite texture
function createLanternTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 58);
  g.addColorStop(0, 'rgba(255,255,244,1)');
  g.addColorStop(0.24, 'rgba(255,232,164,0.92)');
  g.addColorStop(0.55, 'rgba(255,198,108,0.28)');
  g.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  // Crisp 4-point diamond star in center
  ctx.fillStyle = '#fffdf4';
  ctx.beginPath();
  ctx.moveTo(64, 18); ctx.lineTo(72, 56); ctx.lineTo(110, 64);
  ctx.lineTo(72, 72); ctx.lineTo(64, 110); ctx.lineTo(56, 72);
  ctx.lineTo(18, 64); ctx.lineTo(56, 56); ctx.closePath();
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
        uThreshold: { value: 0.72 },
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
        uBloomStrength: { value: 0.92 },
        uExposure: { value: 1.08 }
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

  render(scene, camera, glowNorm = 0.7) {
    const r = this.renderer;
    // 1. Render main 3D scene into HDR buffer
    r.setRenderTarget(this.sceneRT);
    r.clear(true, true, false);
    r.render(scene, camera);

    // 2. Bright-pass extract
    this.quadMesh.material = this.brightMat;
    this.brightMat.uniforms.tDiffuse.value = this.sceneRT.texture;
    this.brightMat.uniforms.uThreshold.value = THREE.MathUtils.lerp(1.05, 0.56, glowNorm);
    r.setRenderTarget(this.brightRT);
    r.render(this.quadScene, this.orthoCam);

    // 3. Tight Gaussian blur (1/2 res, H + V)
    const hw = this.blurTightA.width;
    const hh = this.blurTightA.height;
    this.quadMesh.material = this.blurMat;
    this.blurMat.uniforms.tDiffuse.value = this.brightRT.texture;
    this.blurMat.uniforms.uTexelStep.value.set(1.35 / hw, 0);
    r.setRenderTarget(this.blurTightA);
    r.render(this.quadScene, this.orthoCam);

    this.blurMat.uniforms.tDiffuse.value = this.blurTightA.texture;
    this.blurMat.uniforms.uTexelStep.value.set(0, 1.35 / hh);
    r.setRenderTarget(this.blurTightB);
    r.render(this.quadScene, this.orthoCam);

    // 4. Wide Gaussian blur (1/4 res, 2 iterations for creamy luxury bloom)
    const qw = this.blurWideA.width;
    const qh = this.blurWideA.height;
    this.blurMat.uniforms.tDiffuse.value = this.blurTightB.texture;
    this.blurMat.uniforms.uTexelStep.value.set(1.65 / qw, 0);
    r.setRenderTarget(this.blurWideA);
    r.render(this.quadScene, this.orthoCam);

    this.blurMat.uniforms.tDiffuse.value = this.blurWideA.texture;
    this.blurMat.uniforms.uTexelStep.value.set(0, 1.65 / qh);
    r.setRenderTarget(this.blurWideB);
    r.render(this.quadScene, this.orthoCam);

    this.blurMat.uniforms.tDiffuse.value = this.blurWideB.texture;
    this.blurMat.uniforms.uTexelStep.value.set(2.2 / qw, 0);
    r.setRenderTarget(this.blurWideA);
    r.render(this.quadScene, this.orthoCam);

    this.blurMat.uniforms.tDiffuse.value = this.blurWideA.texture;
    this.blurMat.uniforms.uTexelStep.value.set(0, 2.2 / qh);
    r.setRenderTarget(this.blurWideB);
    r.render(this.quadScene, this.orthoCam);

    // 5. Final ACES Filmic composite to screen
    this.quadMesh.material = this.compMat;
    this.compMat.uniforms.tScene.value = this.sceneRT.texture;
    this.compMat.uniforms.tBloomTight.value = this.blurTightB.texture;
    this.compMat.uniforms.tBloomWide.value = this.blurWideB.texture;
    this.compMat.uniforms.uBloomStrength.value = 0.25 + glowNorm * 1.12;
    this.compMat.uniforms.uExposure.value = 1.06;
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
    this.onGiftClick = opts.onGiftClick || null;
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

    // Camera orbit state — auto-framed so topper star & ground snowfield breathe luxuriously
    this.yaw = 0.22;
    this.pitch = 0.13;
    this.targetYaw = 0.22;
    this.targetPitch = 0.13;
    const initAspect = (canvas.clientWidth || window.innerWidth) / Math.max(1, canvas.clientHeight || window.innerHeight);
    this.distance = initAspect < 0.85 ? Math.min(22.0, Math.max(17.8, 9.6 / initAspect)) : 15.6;
    this.targetDistance = this.distance;
    this.pointerNDC = new THREE.Vector2(0, 0);
    this.dragging = false;
    this.dragMoved = false;
    this.lastPtr = { x: 0, y: 0 };

    // Fireworks & flying wish comets
    this.fireworks = [];
    this.flyingComets = [];
    this.maxFwParticles = 1600;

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
    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.1, 80);

    // Subtle lights for metallic topper, baubles, gifts & photo frames
    this.ambientLight = new THREE.AmbientLight(0xdce8ff, 0.65);
    this.scene.add(this.ambientLight);
    this.keyLight = new THREE.DirectionalLight(0xfff4df, 1.65);
    this.keyLight.position.set(5, 8, 6);
    this.scene.add(this.keyLight);
    this.rimLight = new THREE.PointLight(0xa8d8ff, 2.2, 24);
    this.rimLight.position.set(-4.5, 4.2, -3.5);
    this.scene.add(this.rimLight);
    this.topperLight = new THREE.PointLight(0xffe8b0, 3.0, 14);
    this.topperLight.position.set(0, 4.35, 0);
    this.scene.add(this.topperLight);

    // Fullscreen sky + aurora background mesh
    this.skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      uniforms: {
        uTopColor: { value: new THREE.Color('#020409') },
        uBottomColor: { value: new THREE.Color('#081220') },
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

    // Root rotating tree group
    this.treeGroup = new THREE.Group();
    this.scene.add(this.treeGroup);

    // Build all layers
    this.buildTreeParticles();
    this.buildGroundField();
    this.buildIntroFx();
    this.buildRibbons();
    this.buildTopper();
    this.buildOrnaments();
    this.buildGiftBoxes();
    this.buildSnowfall();
    this.buildFireworkSystem();

    // Dynamic containers
    this.wishGroup = new THREE.Group();
    this.treeGroup.add(this.wishGroup);
    this.photoGroup = new THREE.Group();
    this.treeGroup.add(this.photoGroup);
    this.lanternTex = createLanternTexture();
  }

  // Computes elegant flared pine radius at height u in [0, 1]
  treeRadiusAt(u, shape = 'classic') {
    const baseR = 2.95;
    if (shape === 'fir') {
      // 7 scalloped evergreen bough tiers sweeping out gracefully
      const tier = (u * 7.2) % 1;
      const bough = 0.78 + 0.34 * Math.pow(1 - tier, 1.35);
      return baseR * Math.pow(1 - u, 1.12) * bough;
    }
    if (shape === 'spiral') {
      return baseR * Math.pow(1 - u, 1.24) * (0.94 + 0.1 * Math.sin(u * Math.PI * 10));
    }
    // 'classic': iconic concave-flared haute-couture silhouette like cover.png
    const flare = Math.pow(1 - u, 1.22);
    const whisper = 1.0 + 0.085 * Math.sin(u * Math.PI * 14) * (1 - u);
    return baseR * flare * whisper;
  }

  buildTreeParticles() {
    if (this.treePoints) {
      this.treeGroup.remove(this.treePoints);
      this.treePoints.geometry.dispose();
    }
    const count = this.isMobile ? 12800 : 18500;
    const shape = this.params.shape || 'classic';
    const rand = mulberry32(20261225);

    const positions = new Float32Array(count * 3);
    const swirlPos = new Float32Array(count * 3);
    const heightNorm = new Float32Array(count);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    const roles = new Float32Array(count);

    const yMin = -3.2;
    const height = 7.45;

    for (let i = 0; i < count; i++) {
      // Bias slightly more particles toward the lush wider lower half so density stays uniform
      const u = 1.0 - Math.pow(rand(), 0.62);
      const y = yMin + u * height;
      const maxR = this.treeRadiusAt(u, shape);

      let angle;
      if (shape === 'spiral') {
        angle = u * Math.PI * 14 + (i % 3) * ((Math.PI * 2) / 3) + (rand() - 0.5) * 0.55;
      } else {
        angle = rand() * Math.PI * 2;
      }

      const roll = rand();
      let role = 0;
      let radialFrac;
      let size;

      if (roll < 0.16) {
        // Diamond specular glints on outer contour
        role = 1;
        radialFrac = 0.86 + rand() * 0.22;
        size = 0.056 + rand() * 0.064;
      } else if (roll < 0.30) {
        // Warm luminous inner volume glow
        role = 2;
        radialFrac = 0.16 + rand() * 0.68;
        size = 0.072 + rand() * 0.054;
      } else {
        // Ultra-fine crisp diamond pine stardust needles
        role = 0;
        radialFrac = 0.56 + Math.pow(rand(), 0.45) * 0.46;
        // Occasional airy stardust mist around boughs
        if (rand() < 0.09) radialFrac += rand() * 0.24;
        size = 0.026 + Math.pow(rand(), 1.65) * 0.048;
      }

      const r = maxR * radialFrac;
      const px = Math.cos(angle) * r;
      const pz = Math.sin(angle) * r;
      const py = y + (rand() - 0.5) * 0.16 * (1 - u * 0.5);

      positions[i * 3] = px;
      positions[i * 3 + 1] = py;
      positions[i * 3 + 2] = pz;

      // Outer cosmic stardust vortex origin for Stage 3 convergence
      const vortexR = 5.4 + rand() * 6.5;
      const vortexA = angle + (rand() - 0.5) * 1.4;
      swirlPos[i * 3] = Math.cos(vortexA) * vortexR;
      swirlPos[i * 3 + 1] = yMin + (rand() - 0.15) * 5.2;
      swirlPos[i * 3 + 2] = Math.sin(vortexA) * vortexR;

      heightNorm[i] = u;
      seeds[i] = rand();
      sizes[i] = size;
      roles[i] = role;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aSwirlPos', new THREE.BufferAttribute(swirlPos, 3));
    geom.setAttribute('aHeightNorm', new THREE.BufferAttribute(heightNorm, 1));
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
          uPointScale: { value: 1.0 },
          uBeat: { value: 0 },
          uBrightness: { value: 1.05 },
          uBodyColor: { value: new THREE.Color('#c4dcf6') },
          uAccentColor: { value: new THREE.Color('#fff4dc') },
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

  buildGroundField() {
    const count = this.isMobile ? 4200 : 6800;
    const rand = mulberry32(991225);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    const radii = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const r = 0.25 + Math.pow(rand(), 0.72) * 14.8;
      const a = rand() * Math.PI * 2;
      const ripple = Math.sin(r * 1.45) * 0.04;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = -3.26 + ripple + (rand() - 0.5) * 0.06;
      positions[i * 3 + 2] = Math.sin(a) * r;
      seeds[i] = rand();
      sizes[i] = 0.026 + Math.pow(rand(), 1.8) * 0.052;
      radii[i] = r;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geom.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1));

    this.groundMat = new THREE.ShaderMaterial({
      vertexShader: GROUND_VERT,
      fragmentShader: GROUND_FRAG,
      uniforms: {
        uTime: { value: 0 },
        uBuildTime: { value: 0 },
        uPixelRatio: { value: this.pixelRatio },
        uBrightness: { value: 1.0 },
        uGroundColor: { value: new THREE.Color('#a6c6ea') },
        uAccentColor: { value: new THREE.Color('#fff2d2') }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.groundPoints = new THREE.Points(geom, this.groundMat);
    this.scene.add(this.groundPoints);
  }

  buildIntroFx() {
    // Stage 1: Falling golden starlight drop + dual ground shockwave rings
    this.dropFlareMat = new THREE.ShaderMaterial({
      vertexShader: FLARE_VERT,
      fragmentShader: FLARE_FRAG,
      uniforms: {
        uColor: { value: new THREE.Color('#ffe8a8') },
        uTime: { value: 0 },
        uIntensity: { value: 0 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this.dropFlare = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), this.dropFlareMat);
    this.dropFlare.position.set(0, 8.5, 0);
    this.scene.add(this.dropFlare);

    this.groundRingMat = new THREE.ShaderMaterial({
      vertexShader: RING_VERT,
      fragmentShader: RING_FRAG,
      uniforms: {
        uColor: { value: new THREE.Color('#ffe6a8') },
        uProgress: { value: 0 },
        uOpacity: { value: 0 }
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    this.groundRing = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 11.5), this.groundRingMat);
    this.groundRing.rotation.x = -Math.PI / 2;
    this.groundRing.position.y = -3.22;
    this.scene.add(this.groundRing);

    // Stage 2: Spiraling golden comet head + ember trail
    this.cometMat = new THREE.ShaderMaterial({
      vertexShader: FLARE_VERT,
      fragmentShader: FLARE_FRAG,
      uniforms: {
        uColor: { value: new THREE.Color('#ffe29c') },
        uTime: { value: 0 },
        uIntensity: { value: 0 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this.cometHead = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), this.cometMat);
    this.treeGroup.add(this.cometHead);

    // Stage 5: Topper climax shockwave ring
    this.climaxRingMat = new THREE.ShaderMaterial({
      vertexShader: RING_VERT,
      fragmentShader: RING_FRAG,
      uniforms: {
        uColor: { value: new THREE.Color('#fff0c0') },
        uProgress: { value: 0 },
        uOpacity: { value: 0 }
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    this.climaxRing = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), this.climaxRingMat);
    this.climaxRing.position.set(0, 4.35, 0);
    this.scene.add(this.climaxRing);
  }

  buildRibbons() {
    if (this.ribbonGroup) {
      this.treeGroup.remove(this.ribbonGroup);
      this.ribbonGroup.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    }
    this.ribbonGroup = new THREE.Group();
    const loops = Number(this.params.ribbonLoops) || 5.4;
    const widthScale = (Number(this.params.ribbonWidth) || 100) / 100;
    const shape = this.params.shape || 'classic';

    if (!this.ribbonMat) {
      this.ribbonMat = new THREE.ShaderMaterial({
        vertexShader: RIBBON_VERT,
        fragmentShader: RIBBON_FRAG,
        uniforms: {
          uRibbonColor: { value: new THREE.Color('#e4f0ff') },
          uAccentColor: { value: new THREE.Color('#fff5dc') },
          uTime: { value: 0 },
          uReveal: { value: 0 },
          uGlow: { value: 1.05 },
          uBeat: { value: 0 }
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
    }

    const makeRibbonMesh = (phaseOffset, radiusMul, tubeR) => {
      const pts = [];
      const segs = 260;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const y = -3.14 + u * 7.38;
        const r = this.treeRadiusAt(u, shape) * radiusMul + 0.08 * (1 - u);
        const ang = u * loops * Math.PI * 2 + phaseOffset;
        pts.push(new THREE.Vector3(Math.cos(ang) * r, y, Math.sin(ang) * r));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const geom = new THREE.TubeGeometry(curve, segs, tubeR, 6, false);
      return new THREE.Mesh(geom, this.ribbonMat);
    };

    // Primary luminous silky ribbon + fine companion starlight thread (delicate jewelry gauge)
    this.ribbonPrimary = makeRibbonMesh(0, 1.07, 0.0125 * widthScale);
    this.ribbonSecondary = makeRibbonMesh(Math.PI, 1.04, 0.0065 * widthScale);
    this.ribbonGroup.add(this.ribbonPrimary, this.ribbonSecondary);
    this.treeGroup.add(this.ribbonGroup);
  }

  buildTopper() {
    if (this.topperGroup) {
      this.treeGroup.remove(this.topperGroup);
      this.topperGroup.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    }
    this.topperGroup = new THREE.Group();
    this.topperGroup.position.set(0, 4.42, 0);

    const kind = this.params.topper || 'star';
    if (kind !== 'none') {
      const geom = kind === 'heart' ? createHeartGeometry(0.48) : createFacetedStarGeometry(0.56, 0.22, 0.16);
      this.topperMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(this.params.topperColor || '#f5fbff'),
        emissive: new THREE.Color(this.params.topperColor || '#f5fbff'),
        emissiveIntensity: 0.92,
        metalness: 0.65,
        roughness: 0.14
      });
      this.topperMesh = new THREE.Mesh(geom, this.topperMat);
      this.topperGroup.add(this.topperMesh);

      this.topperFlareMat = new THREE.ShaderMaterial({
        vertexShader: FLARE_VERT,
        fragmentShader: FLARE_FRAG,
        uniforms: {
          uColor: { value: new THREE.Color(this.params.topperColor || '#f5fbff') },
          uTime: { value: 0 },
          uIntensity: { value: 1.05 }
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      this.topperFlare = new THREE.Mesh(new THREE.PlaneGeometry(2.85, 2.85), this.topperFlareMat);
      this.topperGroup.add(this.topperFlare);
    } else {
      this.topperMesh = null;
      this.topperFlare = null;
    }

    this.treeGroup.add(this.topperGroup);
  }

  buildOrnaments() {
    if (this.ornamentGroup) {
      this.treeGroup.remove(this.ornamentGroup);
    }
    this.ornamentGroup = new THREE.Group();
    this.ornamentItems = [];

    const rand = mulberry32(771225);
    const sphereGeom = new THREE.SphereGeometry(0.068, 16, 16);
    const colors = this.params.baubleColors || ['#c82436', '#e2b858', '#d43040'];
    const mats = colors.map(hex => new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex),
      emissive: new THREE.Color(hex),
      emissiveIntensity: 0.36,
      metalness: 0.78,
      roughness: 0.16
    }));

    const bellTex = createBellTexture();
    const flakeTex = createSnowflakeTexture();
    const bellMat = new THREE.SpriteMaterial({
      map: bellTex, transparent: true, opacity: 0.80, depthWrite: false, blending: THREE.AdditiveBlending
    });
    const flakeMat = new THREE.SpriteMaterial({
      map: flakeTex, transparent: true, opacity: 0.68, depthWrite: false, blending: THREE.AdditiveBlending
    });

    const shape = this.params.shape || 'classic';
    const totalBaubles = 24;
    for (let i = 0; i < totalBaubles; i++) {
      const u = 0.08 + (i / totalBaubles) * 0.78;
      const y = -3.15 + u * 7.35;
      const r = this.treeRadiusAt(u, shape) * (0.86 + rand() * 0.16);
      const ang = i * 2.39996 + rand() * 0.35; // Golden angle distribution
      const mesh = new THREE.Mesh(sphereGeom, mats[i % mats.length]);
      mesh.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      const baseScale = 0.76 + rand() * 0.44;
      mesh.scale.setScalar(0.001);
      this.ornamentGroup.add(mesh);
      this.ornamentItems.push({ obj: mesh, baseScale, delay: 5.05 + (i / totalBaubles) * 1.55, isSprite: false });
    }

    // 6 filigree gold bells + 6 crystalline snowflakes nestled delicately in the diamond cloud
    for (let i = 0; i < 12; i++) {
      const isBell = i % 2 === 0;
      const u = 0.15 + (i / 12) * 0.64;
      const y = -3.1 + u * 7.25;
      const r = this.treeRadiusAt(u, shape) * (0.80 + rand() * 0.14);
      const ang = i * 2.39996 + 1.1;
      const sp = new THREE.Sprite(isBell ? bellMat : flakeMat);
      sp.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      const baseScale = isBell ? 0.30 : 0.26;
      sp.scale.setScalar(0.001);
      this.ornamentGroup.add(sp);
      this.ornamentItems.push({ obj: sp, baseScale, delay: 5.2 + (i / 14) * 1.45, isSprite: true });
    }

    this.treeGroup.add(this.ornamentGroup);
  }

  buildGiftBoxes() {
    this.giftGroup = new THREE.Group();
    this.giftMeshes = [];
    const specs = [
      { pos: [-1.25, -3.02, 1.55], size: [0.42, 0.38, 0.42], rot: 0.35, color: '#a82032', ribbon: '#f4cf7a', delay: 7.12 },
      { pos: [1.32, -3.05, 1.38], size: [0.36, 0.32, 0.36], rot: -0.42, color: '#1b4965', ribbon: '#f8dfa0', delay: 7.28 },
      { pos: [0.14, -3.07, 1.92], size: [0.32, 0.28, 0.32], rot: 0.18, color: '#24523c', ribbon: '#ffd98a', delay: 7.42 }
    ];

    specs.forEach((s, idx) => {
      const g = new THREE.Group();
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(s.size[0], s.size[1], s.size[2]),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(s.color),
          emissive: new THREE.Color(s.color),
          emissiveIntensity: 0.25,
          roughness: 0.36,
          metalness: 0.22
        })
      );
      const ribMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(s.ribbon),
        emissive: new THREE.Color(s.ribbon),
        emissiveIntensity: 0.55,
        metalness: 0.72,
        roughness: 0.2
      });
      const rib1 = new THREE.Mesh(new THREE.BoxGeometry(s.size[0] * 1.03, s.size[1] * 1.03, s.size[2] * 0.16), ribMat);
      const rib2 = new THREE.Mesh(new THREE.BoxGeometry(s.size[0] * 0.16, s.size[1] * 1.03, s.size[2] * 1.03), ribMat);
      const bow = new THREE.Mesh(new THREE.TorusKnotGeometry(s.size[0] * 0.15, 0.025, 28, 6), ribMat);
      bow.position.y = s.size[1] * 0.55;
      bow.scale.y = 0.6;

      g.add(box, rib1, rib2, bow);
      g.position.set(s.pos[0], s.pos[1], s.pos[2]);
      g.rotation.y = s.rot;
      g.userData = { giftIndex: idx, baseY: s.pos[1], delay: s.delay, hitType: 'gift' };
      box.userData = g.userData;
      rib1.userData = g.userData;
      rib2.userData = g.userData;
      g.scale.setScalar(0.001);
      this.giftGroup.add(g);
      this.giftMeshes.push(g);
    });

    this.treeGroup.add(this.giftGroup);
  }

  buildSnowfall() {
    const count = this.isMobile ? 750 : 1200;
    const rand = mulberry32(551225);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    const layers = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const r = rand();
      const layer = r < 0.10 ? 2 : (r < 0.52 ? 1 : 0);
      const spread = layer === 2 ? 9.5 : (layer === 1 ? 15.0 : 22.0);
      positions[i * 3] = (rand() - 0.5) * spread * 1.5;
      positions[i * 3 + 1] = -4.2 + rand() * 14.0;
      positions[i * 3 + 2] = layer === 2 ? (3.5 + rand() * 5.0) : ((rand() - 0.5) * spread);
      seeds[i] = rand();
      sizes[i] = 0.055 + rand() * 0.075;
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
        uSnowColor: { value: new THREE.Color('#eef6ff') }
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
      new THREE.Color('#ffe094'),
      new THREE.Color('#a8dcff'),
      new THREE.Color('#ff9ec4'),
      new THREE.Color('#78f2cc'),
      new THREE.Color('#ffffff')
    ];
    const baseCol = palette[Math.floor(Math.random() * palette.length)];
    const secCol = palette[(palette.indexOf(baseCol) + 1) % palette.length];
    const count = 130;
    for (let i = 0; i < count; i++) {
      if (this.fwParticles.length >= this.maxFwParticles) this.fwParticles.shift();
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 1.4 + Math.random() * 2.4;
      const c = Math.random() < 0.72 ? baseCol : secCol;
      this.fwParticles.push({
        x: worldPos.x, y: worldPos.y, z: worldPos.z,
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.cos(phi) * speed,
        vz: Math.sin(phi) * Math.sin(theta) * speed,
        r: c.r, g: c.g, b: c.b,
        life: 0,
        maxLife: 1.15 + Math.random() * 0.75,
        size: 0.065 + Math.random() * 0.06
      });
    }
    if (this.onFirework) this.onFirework();
  }

  launchCelebrationBurst() {
    const spots = [
      new THREE.Vector3(-3.2, 3.6, -1.5),
      new THREE.Vector3(3.1, 4.1, -1.2),
      new THREE.Vector3(0.4, 5.2, -2.0)
    ];
    spots.forEach((p, idx) => setTimeout(() => this.launchFirework(p), idx * 240));
  }

  // Hang glowing 3D Wish Star Lanterns on the tree
  setWishes(wishes) {
    this.wishes = Array.isArray(wishes) ? wishes : [];
    while (this.wishGroup.children.length) {
      const ch = this.wishGroup.children.pop();
      if (ch.material) ch.material.dispose();
    }
    const shape = this.params.shape || 'classic';
    this.wishes.forEach((w, idx) => {
      const u = 0.16 + ((idx * 0.23) % 0.68);
      const y = -3.05 + u * 7.1;
      const r = this.treeRadiusAt(u, shape) * 1.09 + 0.16;
      const ang = idx * 2.15 + 0.55;
      const mat = new THREE.SpriteMaterial({
        map: this.lanternTex,
        color: new THREE.Color(w.color || '#ffe09c'),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      sp.scale.setScalar(0.56);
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

  // Hang up to 6 Polaroid photo ornaments around the 3D tree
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
      const r = this.treeRadiusAt(u, shape) * 1.12 + 0.24;
      const ang = idx * ((Math.PI * 2) / Math.max(3, this.photos.length)) + 0.4;

      const card = new THREE.Group();
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 0.92, 0.032),
        new THREE.MeshStandardMaterial({ color: 0xf9f5ed, roughness: 0.72, metalness: 0.05 })
      );
      const tex = loader.load(p.dataUrl);
      tex.colorSpace = THREE.SRGBColorSpace;
      const photoPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(0.66, 0.68),
        new THREE.MeshBasicMaterial({ map: tex })
      );
      photoPlane.position.set(0, 0.06, 0.02);

      // Small gold pin at top
      const pin = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xf2cd74, emissive: 0xf2cd74, emissiveIntensity: 0.45, metalness: 0.8, roughness: 0.2 })
      );
      pin.position.set(0, 0.47, 0.01);

      const hitData = { hitType: 'photo', photoIndex: idx };
      frame.userData = hitData;
      photoPlane.userData = hitData;
      card.add(frame, photoPlane, pin);
      card.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      card.lookAt(Math.cos(ang) * (r + 5), y, Math.sin(ang) * (r + 5));
      card.userData = { baseRotZ: (idx % 2 === 0 ? 1 : -1) * 0.08, phase: idx * 1.7 };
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

    this.skyMat.uniforms.uTopColor.value.set(p.bgTop || '#020409');
    this.skyMat.uniforms.uBottomColor.value.set(p.bgBottom || '#081220');
    this.skyMat.uniforms.uAuroraOpacity.value = p.auroraOpacity ?? 0;

    this.treeMat.uniforms.uBodyColor.value.set(p.bodyColor || '#c4dcf6');
    this.treeMat.uniforms.uAccentColor.value.set(p.accentColor || '#fff4dc');
    this.treeMat.uniforms.uLightColor.value.set(p.lightColor || '#ffffff');
    this.treeMat.uniforms.uPointScale.value = (Number(p.pointSize) || 100) / 100;
    this.treeMat.uniforms.uBrightness.value = (Number(p.brightness) || 105) / 100;

    this.groundMat.uniforms.uGroundColor.value.set(p.groundColor || p.bodyColor || '#a6c6ea');
    this.groundMat.uniforms.uAccentColor.value.set(p.accentColor || '#fff2d2');
    this.groundMat.uniforms.uBrightness.value = (Number(p.brightness) || 105) / 100;

    this.snowMat.uniforms.uSnowColor.value.set(p.snowColor || '#eef6ff');

    this.ribbonMat.uniforms.uRibbonColor.value.set(p.ribbonColor || '#e4f0ff');
    this.ribbonMat.uniforms.uAccentColor.value.set(p.accentColor || '#fff5dc');
    this.ribbonMat.uniforms.uGlow.value = (Number(p.ribbonGlow) || 105) / 100;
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
      this.topperMat.color.set(p.topperColor || '#f5fbff');
      this.topperMat.emissive.set(p.topperColor || '#f5fbff');
      this.topperMat.emissiveIntensity = 1.15 * ((Number(p.topperGlow) || 110) / 100);
    }
    if (this.topperFlareMat) {
      this.topperFlareMat.uniforms.uColor.value.set(p.topperColor || '#f5fbff');
    }
    this.topperLight.color.set(p.topperColor || '#ffe8b0');
    this.rimLight.color.set(p.bodyColor || '#a8d8ff');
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
      this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dy * 0.0042, -0.22, 0.56);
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

    // 1. Check Photo Ornaments
    const photoHits = this.raycaster.intersectObjects(this.photoGroup.children, true);
    if (photoHits.length > 0 && photoHits[0].object.userData?.hitType === 'photo') {
      if (this.onPhotoClick) this.onPhotoClick(photoHits[0].object.userData.photoIndex);
      return;
    }

    // 2. Check Wish Lanterns
    const wishHits = this.raycaster.intersectObjects(this.wishGroup.children, false);
    if (wishHits.length > 0 && wishHits[0].object.userData?.hitType === 'wish') {
      if (this.onWishClick) this.onWishClick(wishHits[0].object.userData.wish);
      return;
    }

    // 3. Check Gift Boxes
    const giftHits = this.raycaster.intersectObjects(this.giftGroup.children, true);
    if (giftHits.length > 0 && giftHits[0].object.userData?.hitType === 'gift') {
      const hitPos = giftHits[0].point.clone();
      this.launchFirework(hitPos.add(new THREE.Vector3(0, 0.5, 0)));
      if (this.onGiftClick) this.onGiftClick(giftHits[0].object.userData.giftIndex);
      return;
    }

    // 4. Open Night Sky -> Launch 3D HDR Particle Firework!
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
    const idealDist = aspect < 0.85 ? Math.min(22.0, Math.max(17.8, 9.6 / aspect)) : 15.6;
    this.targetDistance = idealDist;
    this.distance = idealDist;
    this.bloom.resize(Math.floor(w * this.pixelRatio), Math.floor(h * this.pixelRatio));
    this.treeMat.uniforms.uPixelRatio.value = this.pixelRatio;
    this.groundMat.uniforms.uPixelRatio.value = this.pixelRatio;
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

    // Stage 1 (0.0 - 1.2s): Golden starlight drop + expanding dual shockwave ring
    if (bt < 0.65) {
      const p = THREE.MathUtils.clamp(bt / 0.55, 0, 1);
      const ease = p * p;
      this.dropFlare.visible = true;
      this.dropFlare.position.set(0, THREE.MathUtils.lerp(7.5, -3.15, ease), 0);
      this.dropFlareMat.uniforms.uIntensity.value = Math.sin(p * Math.PI) * 2.2 + 0.5;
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

    // Stage 2 (1.1 - 3.4s): Golden comet spiraling upward around tree cone with spark trail
    if (bt >= 1.05 && bt <= 3.55) {
      const cp = THREE.MathUtils.clamp((bt - 1.05) / 2.35, 0, 1);
      const y = -3.14 + cp * 7.45;
      const r = this.treeRadiusAt(cp, this.params.shape || 'classic') * 1.09 + 0.1;
      const loops = Number(this.params.ribbonLoops) || 5.4;
      const ang = cp * loops * Math.PI * 2;
      this.cometHead.visible = true;
      this.cometHead.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
      this.cometMat.uniforms.uIntensity.value = 2.0 * Math.sin(Math.min(1, cp * 5) * Math.PI * 0.5) * (1 - Math.max(0, (cp - 0.92) / 0.08));
      this.cometMat.uniforms.uTime.value = this.elapsed;

      // Emit delicate comet sparks into firework particle pool
      if (Math.random() < 0.85 && this.fwParticles.length < this.maxFwParticles) {
        const wp = this.cometHead.position.clone().applyMatrix4(this.treeGroup.matrixWorld);
        this.fwParticles.push({
          x: wp.x, y: wp.y, z: wp.z,
          vx: (Math.random() - 0.5) * 0.55,
          vy: -0.25 - Math.random() * 0.4,
          vz: (Math.random() - 0.5) * 0.55,
          r: 1.0, g: 0.86, b: 0.58,
          life: 0, maxLife: 0.55 + Math.random() * 0.35,
          size: 0.045 + Math.random() * 0.035
        });
      }
    } else {
      this.cometHead.visible = false;
    }

    // Stage 4 (5.0 - 7.0s): Luminous ribbons ignite bottom-to-top + ornaments spring onto branches
    const ribReveal = THREE.MathUtils.clamp((bt - 4.95) / 1.95, 0, 1);
    this.ribbonMat.uniforms.uReveal.value = ribReveal;
    this.ribbonMat.uniforms.uTime.value = this.elapsed;
    this.ribbonMat.uniforms.uBeat.value = this.beatEnergy;

    for (const item of this.ornamentItems) {
      const op = THREE.MathUtils.clamp((bt - item.delay) / 0.45, 0, 1);
      // Elastic overshoot pop-in
      const elastic = op <= 0 ? 0.0001 : (op >= 1 ? 1 : 1 + Math.sin(op * Math.PI * 1.5) * 0.28 * (1 - op));
      const s = item.baseScale * elastic * Math.min(1, op * 2.2);
      item.obj.scale.setScalar(Math.max(0.0001, s));
    }

    // Stage 5 (7.0 - 8.0s): Topper star/heart supernova ignite + shockwave + bouncing gifts
    const topProg = THREE.MathUtils.clamp((bt - 6.95) / 0.65, 0, 1);
    const topSize = (Number(this.params.topperSize) || 100) / 100;
    const topGlow = (Number(this.params.topperGlow) || 110) / 100;
    const topPop = topProg <= 0 ? 0.0001 : (topProg < 1 ? (1 - Math.pow(1 - topProg, 3)) * (1 + Math.sin(topProg * Math.PI) * 0.42) : 1);
    this.topperGroup.scale.setScalar(Math.max(0.0001, topPop * topSize));
    if (this.topperMesh) {
      this.topperMesh.rotation.y = this.elapsed * 0.72;
    }
    if (this.topperFlareMat) {
      const burstFlash = bt >= 6.95 && bt <= 7.85 ? Math.sin(((bt - 6.95) / 0.9) * Math.PI) * 1.15 : 0;
      this.topperFlareMat.uniforms.uTime.value = this.elapsed;
      this.topperFlareMat.uniforms.uIntensity.value = (0.88 + burstFlash + this.beatEnergy * 0.32) * topGlow * Math.min(1, topProg * 2);
    }

    if (bt >= 7.0 && bt <= 8.15) {
      const cp = (bt - 7.0) / 1.15;
      this.climaxRing.visible = true;
      this.climaxRing.lookAt(this.camera.position);
      this.climaxRingMat.uniforms.uProgress.value = cp;
      this.climaxRingMat.uniforms.uOpacity.value = 1.0 - cp;
    } else {
      this.climaxRing.visible = false;
    }

    // Bouncing luxury gifts at base
    for (const g of this.giftMeshes) {
      const gp = THREE.MathUtils.clamp((bt - g.userData.delay) / 0.65, 0, 1);
      if (gp <= 0) {
        g.scale.setScalar(0.0001);
      } else {
        const bounce = gp < 1 ? Math.abs(Math.sin(gp * Math.PI * 2.2)) * (1 - gp) * 0.95 : 0;
        const hover = gp >= 1 ? Math.sin(this.elapsed * 1.9 + g.userData.giftIndex * 1.7) * 0.03 : 0;
        g.scale.setScalar(Math.min(1, gp * 2.4));
        g.position.y = g.userData.baseY + bounce + hover;
      }
    }

    // Wish lanterns pulse delicately after Stage 4
    const wishVis = THREE.MathUtils.clamp((bt - 6.4) / 0.8, 0, 1);
    for (const sp of this.wishGroup.children) {
      const pulse = 0.34 + 0.08 * Math.sin(this.elapsed * 2.8 + (sp.userData.phase || 0)) + this.beatEnergy * 0.09;
      sp.scale.setScalar(Math.max(0.001, pulse * wishVis));
    }

    // Flying newly-added wish comets
    for (let i = this.flyingComets.length - 1; i >= 0; i--) {
      const fc = this.flyingComets[i];
      fc.t += dt * 1.35;
      const p = Math.min(1, fc.t);
      const ease = 1 - Math.pow(1 - p, 3);
      const cur = new THREE.Vector3().lerpVectors(fc.start, fc.end, ease);
      cur.y += Math.sin(p * Math.PI) * 1.4;
      fc.sprite.position.copy(cur);
      fc.sprite.scale.setScalar(0.3 + 0.45 * ease);
      if (p >= 1) {
        fc.sprite.position.copy(fc.end);
        this.launchFirework(fc.worldBurst);
        this.flyingComets.splice(i, 1);
      }
    }

    // Photo ornaments gentle sway
    const photoVis = THREE.MathUtils.clamp((bt - 6.2) / 0.8, 0, 1);
    for (const card of this.photoGroup.children) {
      card.scale.setScalar(Math.max(0.001, photoVis));
      card.rotation.z = (card.userData.baseRotZ || 0) + Math.sin(this.elapsed * 1.2 + (card.userData.phase || 0)) * 0.05;
    }

    // Update GPU shader uniforms
    this.skyMat.uniforms.uTime.value = this.elapsed;
    this.treeMat.uniforms.uTime.value = this.elapsed;
    this.treeMat.uniforms.uBuildTime.value = bt;
    this.treeMat.uniforms.uBeat.value = this.beatEnergy;
    this.groundMat.uniforms.uTime.value = this.elapsed;
    this.groundMat.uniforms.uBuildTime.value = bt;
    this.snowMat.uniforms.uTime.value = this.elapsed;
    this.snowMat.uniforms.uPointer.value.lerp(this.pointerNDC, 0.06);

    // Update fireworks particles
    let alive = 0;
    for (let i = this.fwParticles.length - 1; i >= 0; i--) {
      const fp = this.fwParticles[i];
      fp.life += dt;
      if (fp.life >= fp.maxLife) {
        this.fwParticles.splice(i, 1);
        continue;
      }
      fp.vx *= 0.975;
      fp.vy = fp.vy * 0.975 - 1.55 * dt;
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

    // Auto-rotate tree gently when enabled and not dragging
    if (this.params.rotate !== false && !this.dragging) {
      this.treeGroup.rotation.y += dt * 0.22;
    }

    // Smooth camera orbit interpolation
    this.yaw += (this.targetYaw - this.yaw) * 0.08;
    this.pitch += (this.targetPitch - this.pitch) * 0.08;
    this.distance += (this.targetDistance - this.distance) * 0.08;

    const targetY = this.isMobile ? 0.85 : 0.96;
    this.camera.position.set(
      Math.sin(this.yaw) * Math.cos(this.pitch) * this.distance,
      targetY + Math.sin(this.pitch) * this.distance,
      Math.cos(this.yaw) * Math.cos(this.pitch) * this.distance
    );
    this.camera.lookAt(0, targetY, 0);
  }

  renderFrame() {
    const glowNorm = THREE.MathUtils.clamp((Number(this.params.glow) || 68) / 100, 0, 1);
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
