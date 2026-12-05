import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { journey } from "../engine/store.js";
import { STOPS } from "../data/stations.js";
import { mixSky } from "./skies.js";
import SceneryCanvas from "./SceneryCanvas.jsx";
import { SCENERY_FRAG, SCENERY_VERT, SEASON_3D, SEASON_BG_URLS } from "./shaders3d.js";

/**
 * 60fps WebGL Painted Panorama & Living Atmosphere Compositor (Three.js + Custom GLSL).
 *
 * Streams and caches the 6 Makoto Shinkai / Studio Ghibli painted seasonal backdrops on GPU,
 * smoothly crossfading between seasons as the Rose Express travels across 2026 while adding
 * subtle live water shimmer, soft breathing sunbeams, twinkling night stars, gentle parallax,
 * and calm visual restraint so Rose's gallery frames and copy remain the hero.
 */

const colorA = new THREE.Color();
const colorB = new THREE.Color();
function lerpHex(target, hexA, hexB, t) {
  colorA.set(hexA);
  colorB.set(hexB);
  target.copy(colorA).lerp(colorB, t);
  return target;
}

/** Tiny 2x2 pastel placeholder texture shown for the first ~20ms while the JPG decodes. */
function createFallbackTexture(hex = "#d9c4de") {
  const c = new THREE.Color(hex);
  const data = new Uint8Array([
    Math.round(c.r * 255),
    Math.round(c.g * 255),
    Math.round(c.b * 255),
    255,
  ]);
  const tex = new THREE.DataTexture(data, 1, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export default function Scenery3D({ scenicMode = false }) {
  const ref = useRef(null);
  const scenicRef = useRef(scenicMode);
  const [fallback2d, setFallback2d] = useState(false);

  useEffect(() => {
    scenicRef.current = scenicMode;
  }, [scenicMode]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      const id = requestAnimationFrame(() => setFallback2d(true));
      return () => cancelAnimationFrame(id);
    }

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // Preload all 6 seasonal painted worlds cleanly with seamless mirrored horizontal repeat
    const loader = new THREE.TextureLoader();
    const fallbackTex = createFallbackTexture("#d9c4de");
    const textures = {};
    let imgAspect = 16 / 9;

    for (const [seasonId, url] of Object.entries(SEASON_BG_URLS)) {
      const tex = loader.load(url, (loaded) => {
        if (loaded.image?.width && loaded.image?.height) {
          imgAspect = loaded.image.width / loaded.image.height;
          uniforms.uImgAspect.value = imgAspect;
        }
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      textures[seasonId] = tex;
    }

    const uniforms = {
      uTexA: { value: textures.spring ?? fallbackTex },
      uTexB: { value: textures.spring ?? fallbackTex },
      uMix: { value: 0 },
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uAspect: { value: innerWidth / Math.max(1, innerHeight) },
      uImgAspect: { value: imgAspect },
      uTrackFrac: { value: innerWidth <= 860 ? 0.165 : 0.19 },
      uNight: { value: 0 },
      uSun: { value: 0.35 },
      uCalm: { value: 0.3 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uTint: { value: new THREE.Color("#2f2042") },
      uLight: { value: new THREE.Color("#fff5ec") },
      uWaterTint: { value: new THREE.Color("#ffd9e8") },
    };

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      vertexShader: SCENERY_VERT,
      fragmentShader: SCENERY_FRAG,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });
    const quad = new THREE.Mesh(geo, mat);
    quad.frustumCulled = false;
    scene.add(quad);

    let ptrX = 0;
    let ptrY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let smoothCalm = 0.24;

    const onPointerMove = (e) => {
      ptrX = (e.clientX / Math.max(1, innerWidth) - 0.5) * 2;
      ptrY = (e.clientY / Math.max(1, innerHeight) - 0.5) * 2;
    };
    addEventListener("pointermove", onPointerMove, { passive: true });

    const resize = () => {
      const w = Math.max(1, innerWidth);
      const h = Math.max(1, innerHeight);
      renderer.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
      renderer.setSize(w, h, false);
      uniforms.uAspect.value = w / h;
      uniforms.uTrackFrac.value = w <= 860 ? 0.165 : 0.19;
    };
    resize();
    addEventListener("resize", resize);

    let elapsed = 0;

    const renderFrame = (s, dt, sample) => {
      if (!reduce) elapsed += dt;

      const fromStop = sample?.from ?? STOPS[s.activeStopIdx] ?? STOPS[0];
      const toStop = sample?.to ?? fromStop;
      const localT = sample?.localT ?? 0;

      const sky = mixSky(fromStop.sky, toStop.sky, fromStop.sky === toStop.sky ? 0 : localT);
      const night = Math.max(0, Math.min(1, (0.3 - sky.sun) / 0.9));
      const sameSeason = fromStop.season === toStop.season;
      const st = sameSeason ? 0 : localT;

      const pA = SEASON_3D[fromStop.season] ?? SEASON_3D.spring;
      const pB = sameSeason ? pA : (SEASON_3D[toStop.season] ?? pA);

      // Smooth pointer parallax & calm restraint transition (lifts gently in Scenery Mode!)
      smoothPtrX += (ptrX - smoothPtrX) * 0.05;
      smoothPtrY += (ptrY - smoothPtrY) * 0.05;
      const targetCalm = (pA.calm + (pB.calm - pA.calm) * st) * (scenicRef.current ? 0.28 : 1.0);
      smoothCalm += (targetCalm - smoothCalm) * 0.08;

      uniforms.uTexA.value = textures[fromStop.season] ?? fallbackTex;
      uniforms.uTexB.value = textures[toStop.season] ?? uniforms.uTexA.value;
      uniforms.uMix.value = st;
      uniforms.uTime.value = elapsed;
      uniforms.uProgress.value = sample?.progress ?? s.progress ?? 0;
      uniforms.uNight.value = night;
      uniforms.uSun.value = sky.sun;
      uniforms.uCalm.value = smoothCalm;
      uniforms.uPointer.value.set(smoothPtrX, smoothPtrY);
      lerpHex(uniforms.uTint.value, pA.tint, pB.tint, st);
      lerpHex(uniforms.uLight.value, pA.light, pB.light, st);
      lerpHex(uniforms.uWaterTint.value, pA.waterTint, pB.waterTint, st);

      renderer.render(scene, camera);
    };

    const s0 = journey.get();
    const stop0 = STOPS[s0.activeStopIdx] ?? STOPS[0];
    renderFrame(s0, 0, { from: stop0, to: stop0, localT: 0, progress: s0.progress });

    const offFrame = journey.onFrame((s, dt, sample) => renderFrame(s, dt, sample));

    return () => {
      offFrame();
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onPointerMove);
      geo.dispose();
      mat.dispose();
      fallbackTex.dispose();
      Object.values(textures).forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  if (fallback2d) return <SceneryCanvas />;
  return <canvas ref={ref} className="rx-scenery-canvas" aria-hidden="true" />;
}
