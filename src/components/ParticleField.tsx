"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Campo de partículas 3D de fondo (three.js, cargado solo cuando hace falta).
// - Es decorativo: no recibe clics, no tapa nada y se ignora para lectores de pantalla.
// - Reacciona al mouse (se apartan suavemente) y al scroll (parallax lento).
// - Con "reducir movimiento" se dibuja un solo cuadro quieto.
// - Se pausa cuando la pestaña no se ve.
// En modo oscuro las partículas toman los colores del espectro; en modo claro son burbujas suaves.

const VERT = /* glsl */ `
uniform float uTime;
uniform vec2 uMouse;
uniform float uPx;
uniform float uScroll;
uniform float uH;
attribute float aSeed;
attribute float aSize;
varying float vHue;
varying float vAlpha;
void main() {
  vec3 p = position;
  float t = uTime * 0.05;
  p.x += sin(t * 1.3 + aSeed * 6.283) * 3.0 + sin(t * 0.7 + p.y * 0.05) * 2.0;
  p.y += cos(t * 1.1 + aSeed * 12.566) * 3.0;
  p.z += sin(t * 0.9 + aSeed * 20.0) * 4.0;
  p.y = mod(p.y + uScroll + uH * 0.5, uH) - uH * 0.5;
  vec2 d = p.xy - uMouse;
  float r = length(d);
  p.xy += normalize(d + 1e-4) * smoothstep(20.0, 0.0, r) * 6.0;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uPx * (60.0 / -mv.z);
  vHue = fract(aSeed * 7.13 + uTime * 0.003 + p.x * 0.002);
  vAlpha = 0.35 + 0.65 * fract(aSeed * 13.7);
}`;

const FRAG = /* glsl */ `
precision mediump float;
uniform float uDark;
varying float vHue;
varying float vAlpha;
vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float d = length(q);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.0, d);
  a *= a;
  vec3 dark = hsv2rgb(vec3(vHue * 0.8, 0.55, 1.0));
  vec3 light = mix(vec3(0.72, 0.75, 0.94), vec3(0.68, 0.84, 0.94), vHue);
  vec3 col = mix(light, dark, uDark);
  gl_FragColor = vec4(col, a * mix(0.42, 0.3, uDark) * vAlpha);
}`;

export default function ParticleField({ routes }: { routes: string[] }) {
  const pathname = usePathname() ?? "";
  const active = routes.some((r) => pathname === r || pathname === r.replace(/\/$/, ""));

  useEffect(() => {
    if (!active) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (disposed) return;

      const canvas = document.createElement("canvas");
      canvas.className = "particle-canvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.prepend(canvas);

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
      } catch {
        canvas.remove(); // sin WebGL: quedan las burbujas de CSS
        return;
      }
      document.documentElement.classList.add("has-particles");

      const small = matchMedia("(pointer: coarse)").matches || innerWidth < 700;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)");
      const COUNT = small ? 300 : 560;
      const W = 150, H = 84, D = 60;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(50, 1, 1, 400);
      camera.position.z = 60;

      const pos = new Float32Array(COUNT * 3);
      const seed = new Float32Array(COUNT);
      const size = new Float32Array(COUNT);
      for (let i = 0; i < COUNT; i++) {
        pos[i * 3] = (Math.random() - 0.5) * W;
        pos[i * 3 + 1] = (Math.random() - 0.5) * H;
        pos[i * 3 + 2] = (Math.random() - 0.5) * D;
        seed[i] = Math.random();
        size[i] = 1.2 + Math.random() * 3.2;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      geo.setAttribute("aSize", new THREE.BufferAttribute(size, 1));

      const isDark = () => document.documentElement.dataset.theme === "dark";
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uMouse: { value: new THREE.Vector2(999, 999) },
          uPx: { value: 1 },
          uScroll: { value: 0 },
          uH: { value: H },
          uDark: { value: isDark() ? 1 : 0 },
        },
      });
      const applyTheme = () => {
        mat.uniforms.uDark.value = isDark() ? 1 : 0;
        mat.blending = isDark() ? THREE.AdditiveBlending : THREE.NormalBlending;
        mat.needsUpdate = true;
      };
      applyTheme();
      const themeObserver = new MutationObserver(applyTheme);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

      const points = new THREE.Points(geo, mat);
      scene.add(points);

      const resize = () => {
        const dpr = Math.min(devicePixelRatio || 1, 1.5);
        renderer.setPixelRatio(dpr);
        renderer.setSize(innerWidth, innerHeight, false);
        camera.aspect = innerWidth / innerHeight;
        camera.updateProjectionMatrix();
        mat.uniforms.uPx.value = dpr * (innerHeight / 900) * 6;
      };
      resize();

      // Puntero y scroll, suavizados
      const target = new THREE.Vector2(999, 999);
      let px = 0, py = 0, scrollTarget = 0, scroll = 0;
      const halfH = Math.tan((50 * Math.PI) / 360) * 60;
      const onMove = (e: PointerEvent) => {
        const nx = (e.clientX / innerWidth) * 2 - 1, ny = -((e.clientY / innerHeight) * 2 - 1);
        target.set(nx * halfH * camera.aspect, ny * halfH);
        px = nx;
        py = ny;
      };
      const onScroll = () => {
        scrollTarget = scrollY * 0.02;
      };
      const onLeave = () => target.set(999, 999);
      addEventListener("pointermove", onMove, { passive: true });
      addEventListener("scroll", onScroll, { passive: true });
      addEventListener("resize", resize);
      document.addEventListener("pointerleave", onLeave);

      let raf = 0;
      let last = performance.now();
      let time = 0;
      const frame = () => {
        const now = performance.now();
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        time += dt;
        scroll += (scrollTarget - scroll) * Math.min(1, dt * 3);
        const m = mat.uniforms.uMouse.value as InstanceType<typeof THREE.Vector2>;
        m.x += (target.x - m.x) * Math.min(1, dt * 6);
        m.y += (target.y - m.y) * Math.min(1, dt * 6);
        mat.uniforms.uTime.value = time;
        mat.uniforms.uScroll.value = scroll;
        camera.position.x += (px * 2 - camera.position.x) * Math.min(1, dt * 1.5);
        camera.position.y += (py * 1.2 - camera.position.y) * Math.min(1, dt * 1.5);
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
      };
      const loop = () => {
        frame();
        raf = requestAnimationFrame(loop);
      };
      const start = () => {
        cancelAnimationFrame(raf);
        if (reduce.matches) {
          frame(); // un cuadro quieto
          return;
        }
        if (!document.hidden) {
          last = performance.now();
          raf = requestAnimationFrame(loop);
        }
      };
      const onVisible = () => start();
      document.addEventListener("visibilitychange", onVisible);
      reduce.addEventListener("change", start);
      start();

      cleanup = () => {
        cancelAnimationFrame(raf);
        removeEventListener("pointermove", onMove);
        removeEventListener("scroll", onScroll);
        removeEventListener("resize", resize);
        document.removeEventListener("pointerleave", onLeave);
        document.removeEventListener("visibilitychange", onVisible);
        reduce.removeEventListener("change", start);
        themeObserver.disconnect();
        geo.dispose();
        mat.dispose();
        renderer.dispose();
        canvas.remove();
        document.documentElement.classList.remove("has-particles");
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, [active]);

  return null;
}
