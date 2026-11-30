// Las letras "XR" en 3D (three.js): vidrio con relieve que gira apenas con el mouse y se balancea solo.
// Las letras se arman con formas propias (no hay tipografía de terceros): una X de dos barras y una R de
// tallo, panza y pierna, extruidas con bisel. Decorativo; con "reducir movimiento" se dibuja un cuadro quieto.

export async function createXRMark(canvas: HTMLCanvasElement) {
  const THREE = await import("three");

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 2, 0.1, 50);
  camera.position.set(0, 0, 3.15);

  // luces de estudio finas (destellos en los bordes del vidrio)
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x8fa2d8); // entorno claro y azulado: el vidrio no se ve gris
  const panel = (w: number, h: number, pos: [number, number, number], gain: number, color: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(gain), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    envScene.add(m);
  };
  panel(9, 2.2, [0, 11, 2], 7, 0xffffff);
  panel(1.4, 13, [-11, 0, 4], 9, 0xffffff);
  panel(1.4, 13, [11, 1, -3], 8, 0xbcd6ff);
  panel(8, 0.9, [0, -7, 6], 5, 0xffe9d2);
  panel(0.9, 11, [7, 3, 11], 11, 0xffffff);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(envScene, 0.02);
  scene.environment = envRT.texture;

  // ---- las letras ----
  const T = 0.2; // grosor del trazo
  const X = new THREE.Shape();
  // dos barras cruzadas, como un solo contorno
  const xs: [number, number][] = [
    [0, 0], [T, 0], [0.5, 0.42], [1 - T, 0], [1, 0], [0.64, 0.5], [1, 1], [1 - T, 1], [0.5, 0.58], [T, 1], [0, 1], [0.36, 0.5],
  ];
  X.moveTo(xs[0][0], xs[0][1]);
  for (let i = 1; i < xs.length; i++) X.lineTo(xs[i][0], xs[i][1]);
  X.closePath();

  const stem = new THREE.Shape();
  stem.moveTo(0, 0); stem.lineTo(T, 0); stem.lineTo(T, 1); stem.lineTo(0, 1); stem.closePath();

  const bowl = new THREE.Shape();
  const cx = 0.5, cy = 0.74, rOut = 0.26, rIn = rOut - T;
  bowl.moveTo(T, 1);
  bowl.lineTo(cx, 1);
  bowl.absarc(cx, cy, rOut, Math.PI / 2, -Math.PI / 2, true);
  bowl.lineTo(T, cy - rOut);
  bowl.closePath();
  const hole = new THREE.Path();
  hole.moveTo(T, cy + rIn);
  hole.lineTo(cx, cy + rIn);
  hole.absarc(cx, cy, rIn, Math.PI / 2, -Math.PI / 2, true);
  hole.lineTo(T, cy - rIn);
  hole.closePath();
  bowl.holes.push(hole);

  const leg = new THREE.Shape();
  leg.moveTo(0.34, cy - rOut + 0.02); leg.lineTo(0.34 + T * 1.05, cy - rOut + 0.02); leg.lineTo(0.86, 0); leg.lineTo(0.86 - T * 1.15, 0); leg.closePath();

  const opts = { depth: 0.22, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.04, bevelOffset: -0.02, bevelSegments: 5, curveSegments: 18 };
  const geos = [X, stem, bowl, leg].map((sh) => new THREE.ExtrudeGeometry(sh, opts));

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xcfe0ff,
    metalness: 0,
    roughness: 0.04,
    transparent: true,
    opacity: 0.82,
    ior: 1.55,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.2,
    emissive: new THREE.Color(0x8d9bff),
    emissiveIntensity: 0.22,
    iridescence: 1,
    iridescenceIOR: 1.4,
    iridescenceThicknessMinimum: 160,
    iridescenceThicknessMaximum: 520,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const group = new THREE.Group();
  const meshes: InstanceType<typeof THREE.Mesh>[] = [];
  const addMesh = (g: InstanceType<typeof THREE.ExtrudeGeometry>, x: number) => {
    const m = new THREE.Mesh(g, glass);
    m.position.set(x, 0, 0);
    meshes.push(m);
    group.add(m);
  };
  addMesh(geos[0], 0); // X
  addMesh(geos[1], 1.3); // tallo de la R
  addMesh(geos[2], 1.3);
  addMesh(geos[3], 1.3);
  // centrar: ancho total ~2.16, alto 1
  group.position.set(-1.08, -0.5, 0);
  const pivot = new THREE.Group();
  pivot.add(group);
  scene.add(pivot);

  const applyTheme = () => {
    const dark = document.documentElement.dataset.theme === "dark";
    glass.color.set(dark ? 0xe6eeff : 0xbcd2ff);
    glass.opacity = dark ? 0.78 : 0.85;
    glass.envMapIntensity = dark ? 3 : 2.6;
  };
  applyTheme();
  const themeObs = new MutationObserver(applyTheme);
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(2, canvas.clientWidth);
    const h = Math.max(2, canvas.clientHeight);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const onMove = (e: PointerEvent) => {
    ptr.tx = (e.clientX / window.innerWidth) * 2 - 1;
    ptr.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true;
  const io = new IntersectionObserver((es) => {
    visible = es[0]?.isIntersecting ?? true;
  });
  io.observe(canvas);

  let raf = 0;
  let t = 0;
  let last = performance.now();
  const draw = () => {
    ptr.x += (ptr.tx - ptr.x) * 0.06;
    ptr.y += (ptr.ty - ptr.y) * 0.06;
    pivot.rotation.y = Math.sin(t * 0.5) * 0.28 + ptr.x * 0.4;
    pivot.rotation.x = Math.sin(t * 0.37 + 1) * 0.1 + ptr.y * 0.22;
    pivot.rotation.z = Math.sin(t * 0.3) * 0.03;
    renderer.render(scene, camera);
  };
  const loop = () => {
    const now = performance.now();
    t += Math.min((now - last) / 1000, 0.1);
    last = now;
    if (visible) draw();
    raf = requestAnimationFrame(loop);
  };
  const start = () => {
    cancelAnimationFrame(raf);
    if (reduce.matches) {
      t = 0.8;
      draw();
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
      window.removeEventListener("pointermove", onMove);
      themeObs.disconnect();
      ro.disconnect();
      io.disconnect();
      geos.forEach((g) => g.dispose());
      glass.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
