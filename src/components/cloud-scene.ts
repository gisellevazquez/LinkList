// Nubes 3D (three.js): cúmulos redonditos y brillantes, hechos de esferas que se funden (metaballs con
// marching cubes), con un degradado de celeste a verde agua, como las del render de PedidosYa.
// Flotan despacio, cambian de forma muy de a poco y se desplazan un poco con el scroll.
// Decorativo. Con "reducir movimiento" se dibuja un cuadro quieto.

export type CloudSpec = { x: number; y: number; z: number; size: number; seed: number };

export async function createCloudScene(canvas: HTMLCanvasElement, clouds: CloudSpec[]) {
  const THREE = await import("three");
  const { MarchingCubes } = await import("three/examples/jsm/objects/MarchingCubes.js");

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const CAM_Z = 60;
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 300);
  camera.position.z = CAM_Z;
  const HALF_H = Math.tan((30 * Math.PI) / 360) * CAM_Z;

  // Material: degradado vertical + luz suave desde arriba a la izquierda + borde claro (como un render blando).
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTop: { value: new THREE.Color(0xcdf1fc) },
      uMid: { value: new THREE.Color(0x82cff0) },
      uBot: { value: new THREE.Color(0x62c4d8) },
      uRim: { value: new THREE.Color(0xe9fdff) },
      uOpacity: { value: 0.96 },
    },
    transparent: true,
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vV;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      precision mediump float;
      varying vec3 vN; varying vec3 vV;
      uniform vec3 uTop, uMid, uBot, uRim; uniform float uOpacity;
      void main(){
        vec3 n = normalize(vN);
        float up = n.y * 0.5 + 0.5;                      // 0 abajo, 1 arriba
        vec3 base = mix(uBot, uMid, smoothstep(0.0, 0.55, up));
        base = mix(base, uTop, smoothstep(0.5, 1.0, up));
        vec3 L = normalize(vec3(-0.5, 0.8, 0.6));
        float diff = max(dot(n, L), 0.0);
        float rim = pow(1.0 - max(dot(n, normalize(vV)), 0.0), 2.4);
        vec3 col = base * (0.72 + 0.4 * diff) + uRim * rim * 0.55;
        float spec = pow(max(dot(reflect(-L, n), normalize(vV)), 0.0), 28.0);
        col += vec3(1.0) * spec * 0.35;
        gl_FragColor = vec4(col, uOpacity);
      }`,
  });

  type Cl = { spec: CloudSpec; mc: InstanceType<typeof MarchingCubes>; root: InstanceType<typeof THREE.Group> };
  const RES = 36;
  const list: Cl[] = clouds.map((spec) => {
    const mc = new MarchingCubes(RES, mat, false, false, 12000);
    mc.isolation = 80;
    const root = new THREE.Group();
    root.add(mc);
    mc.scale.setScalar(spec.size);
    root.position.set(spec.x, spec.y, spec.z);
    scene.add(root);
    return { spec, mc, root };
  });

  // Un cúmulo: una "panza" de esferas grandes abajo y esferas más chicas arriba (siempre redondeado).
  const shape = (c: Cl, t: number) => {
    const { mc, spec } = c;
    mc.reset();
    const s = spec.seed;
    const balls: [number, number, number, number][] = [
      [0.5, 0.40, 0.5, 0.62],
      [0.34, 0.38, 0.5, 0.5],
      [0.66, 0.38, 0.5, 0.5],
      [0.42, 0.54, 0.5, 0.46],
      [0.6, 0.55, 0.5, 0.42],
      [0.5, 0.64, 0.5, 0.34],
    ];
    for (let i = 0; i < balls.length; i++) {
      const [x, y, z, k] = balls[i];
      const w = Math.sin(t * 0.25 + s + i * 1.7);
      const v = Math.cos(t * 0.21 + s * 1.3 + i * 2.1);
      c.mc.addBall(x + w * 0.03, y + v * 0.02, z, k * 1.5, 12);
    }
    mc.update();
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(2, canvas.clientWidth);
    const h = Math.max(2, canvas.clientHeight);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  const applyTheme = () => {
    const dark = document.documentElement.dataset.theme === "dark";
    mat.uniforms.uTop.value.set(dark ? 0x7bc9d6 : 0xcdf1fc);
    mat.uniforms.uMid.value.set(dark ? 0x3a9fb0 : 0x82cff0);
    mat.uniforms.uBot.value.set(dark ? 0x2b8c8a : 0x62c4d8);
    mat.uniforms.uOpacity.value = dark ? 0.9 : 0.96;
  };
  applyTheme();
  const themeObs = new MutationObserver(applyTheme);
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  let scrollTarget = window.scrollY;
  let scrollY = scrollTarget;
  const onScroll = () => (scrollTarget = window.scrollY);
  window.addEventListener("scroll", onScroll, { passive: true });
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  let frame = 0;
  const update = (t: number) => {
    const halfW = HALF_H * camera.aspect;
    scrollY += (scrollTarget - scrollY) * 0.12; // el seguimiento se suaviza
    const worldPerPx = (2 * HALF_H) / Math.max(1, canvas.clientHeight);
    for (const c of list) {
      const { spec, root } = c;
      const persp = (CAM_Z - spec.z) / CAM_Z;
      const drift = Math.sin(t * 0.12 + spec.seed) * 1.4;
      root.position.x = spec.x * halfW * persp + drift;
      // Siguen el scroll: suben con la página (las cercanas más rápido, las lejanas más lento) y, al salir por
      // arriba, vuelven a entrar por abajo, así hay nubes a lo largo de toda la página.
      const R = HALF_H * 1.4 * persp;
      const move = scrollY * worldPerPx * (0.55 + 0.45 * persp);
      let y = spec.y * HALF_H * persp + move;
      y = ((((y + R) % (2 * R)) + 2 * R) % (2 * R)) - R;
      root.position.y = y + Math.sin(t * 0.17 + spec.seed * 2) * 0.9;
      root.rotation.y = Math.sin(t * 0.1 + spec.seed) * 0.35;
      root.rotation.z = Math.sin(t * 0.08 + spec.seed * 3) * 0.06;
    }
    if (frame % 3 === 0) for (const c of list) shape(c, t);
    frame++;
    renderer.render(scene, camera);
  };

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0;
  let t = 0;
  let last = performance.now();
  const loop = () => {
    const now = performance.now();
    t += Math.min((now - last) / 1000, 0.1);
    last = now;
    update(t);
    raf = requestAnimationFrame(loop);
  };
  const start = () => {
    cancelAnimationFrame(raf);
    if (reduce.matches) {
      t = 3;
      frame = 0;
      update(t);
      return;
    }
    if (!document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
  };
  document.addEventListener("visibilitychange", start);
  reduce.addEventListener("change", start);
  start();

  return {
    dispose() {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", start);
      reduce.removeEventListener("change", start);
      window.removeEventListener("scroll", onScroll);
      themeObs.disconnect();
      ro.disconnect();
      for (const c of list) c.mc.geometry.dispose();
      mat.dispose();
      renderer.dispose();
    },
  };
}
