/**
 * WebGL GLSL Shaders & Seasonal Atmospheric Config for Rose Express 2026 (Three.js).
 *
 * Renders the 6 cohesive Makoto Shinkai / Studio Ghibli seasonal panoramic paintings on GPU
 * at a locked 60fps with:
 *  - Clamp-to-edge aspect-correct `cover` framing (ZERO mirror seams, ZERO double moons!)
 *  - Smooth cinematic horizontal camera pan across the painting linked to journey progress
 *  - Silky GPU seasonal crossfade (`mix(texA, texB, uMix)`)
 *  - Whisper-subtle living water micro-ripples, gentle dusk stars, and calm visual restraint
 *    so Rose's gallery frames and typography remain the undisputed focal hero.
 */

export const SEASON_BG_URLS = {
  spring: "/rose-recap/bg-spring.jpg",
  summer: "/rose-recap/bg-summer.jpg",
  rain: "/rose-recap/bg-rain.jpg",
  autumn: "/rose-recap/bg-autumn.jpg",
  winter: "/rose-recap/bg-winter.jpg",
  bloom: "/rose-recap/bg-bloom.jpg",
};

export const SEASON_3D = {
  spring: { tint: "#2f2042", light: "#fff5ec", waterTint: "#ffd9e8", calm: 0.3 },
  summer: { tint: "#1a314d", light: "#fffbe6", waterTint: "#c8ecff", calm: 0.34 },
  rain: { tint: "#182e3d", light: "#e3f7fc", waterTint: "#b5e6f0", calm: 0.28 },
  autumn: { tint: "#2d1c30", light: "#ffe6c9", waterTint: "#ffd2ba", calm: 0.26 },
  winter: { tint: "#121733", light: "#e8efff", waterTint: "#c4d6ff", calm: 0.14 },
  bloom: { tint: "#30182e", light: "#ffe6f0", waterTint: "#ffc8de", calm: 0.3 },
};

export const SCENERY_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const SCENERY_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;

uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform float uMix;
uniform float uTime;
uniform float uProgress;
uniform float uAspect;
uniform float uImgAspect;
uniform float uTrackFrac;
uniform float uNight;
uniform float uSun;
uniform float uCalm;
uniform vec2 uPointer;
uniform vec3 uTint;
uniform vec3 uLight;
uniform vec3 uWaterTint;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

void main() {
  // Align the painted lake shoreline cleanly right above the railway deck
  float stageY = clamp((vUv.y - uTrackFrac * 0.62) / (1.0 - uTrackFrac * 0.62), 0.0, 1.0);

  // Aspect-safe cover framing with gentle zoom headroom so horizontal pan stays strictly in [0, 1]
  // (ZERO mirroring, ZERO warped ridges, ZERO duplicate moons!)
  float zoom = 1.14;
  vec2 uv = vec2(vUv.x, stageY);
  if (uAspect > uImgAspect) {
    float scaleY = uImgAspect / uAspect;
    uv.y = (uv.y - 0.34) * (scaleY / zoom) + 0.34;
    uv.x = (uv.x - 0.5) / zoom + 0.5;
  } else {
    float scaleX = uAspect / uImgAspect;
    uv.x = (uv.x - 0.5) * (scaleX / zoom) + 0.5;
    uv.y = (uv.y - 0.34) * (1.0 / zoom) + 0.34;
  }

  // Smooth bounded panoramic camera pan across the painting + whisper-subtle cursor parallax
  float panX = (uProgress - 0.5) * 0.095 + uPointer.x * 0.008;
  float panY = uPointer.y * 0.006;
  uv.x = clamp(uv.x + panX, 0.004, 0.996);
  uv.y = clamp(uv.y + panY, 0.004, 0.996);

  // Whisper-subtle natural horizontal water shimmer in the painted valley lake band (zero harsh lines!)
  float waterMask = smoothstep(0.20, 0.05, stageY) * smoothstep(0.0, 0.03, stageY);
  if (waterMask > 0.005) {
    float ripple = sin(stageY * 210.0 - uTime * 1.9 + uv.x * 18.0) * 0.00075
                 + sin(stageY * 340.0 + uTime * 1.3 - uv.x * 29.0) * 0.0004;
    uv.x = clamp(uv.x + ripple * waterMask, 0.004, 0.996);
  }

  // Silky GPU seasonal crossfade between the 6 hand-painted worlds
  vec3 colA = texture2D(uTexA, uv).rgb;
  vec3 colB = texture2D(uTexB, uv).rgb;
  vec3 col = mix(colA, colB, smoothstep(0.0, 1.0, uMix));

  // Delicate soft water luminescence (no zigzag stripes!)
  if (waterMask > 0.01) {
    float breathe = 0.5 + 0.5 * sin(uTime * 1.1 + stageY * 40.0);
    float centerGlow = exp(-pow((vUv.x - 0.56) * 2.0, 2.0));
    col += uWaterTint * breathe * waterMask * centerGlow * 0.045;
  }

  // Delicate twinkling starlight dust over winter/dusk upper sky
  if (uNight > 0.16 && stageY > 0.42) {
    vec2 sp = vec2(vUv.x * uAspect, stageY) * 72.0;
    vec2 sid = floor(sp);
    vec2 sf = fract(sp) - 0.5;
    float rnd = hash21(sid);
    if (rnd > 0.982) {
      vec2 jitter = (vec2(hash21(sid + 4.1), hash21(sid + 11.7)) - 0.5) * 0.52;
      float d = length(sf - jitter);
      float tw = 0.35 + 0.65 * sin(uTime * (1.6 + rnd * 2.8) + rnd * 36.0);
      float star = smoothstep(0.10, 0.015, d) * tw;
      col += uLight * star * uNight * smoothstep(0.42, 0.72, stageY) * 0.42;
    }
  }

  // Serene calm-down glaze in normal work mode so Rose's photos & text are always the clear hero
  // (and lifts smoothly to full airy painting clarity in Scenery Mode)
  float workBand = smoothstep(0.10, 0.54, stageY) * 0.86 + 0.14;
  float luma = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(col, vec3(luma), uCalm * 0.22);
  col = mix(col, uTint, uCalm * workBand);

  // Soft horizon transition right behind the railway track edge
  float railSoft = smoothstep(0.11, 0.0, vUv.y);
  col = mix(col, uTint * 0.72, railSoft * 0.5);

  gl_FragColor = vec4(col, 1.0);
}
`;
