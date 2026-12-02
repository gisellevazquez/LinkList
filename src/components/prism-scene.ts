// Prismas de cristal 3D (three.js).
// - UNA sola fuente de luz, que se mueve sola (da una vuelta lenta alrededor de la pantalla); el mouse NO
//   interviene. La luz NO se ve como un haz: solo se ve donde pega en un prisma (el destello de entrada,
//   el rayo dentro del cristal y el arcoíris al salir). Así la escena no se llena de líneas.
// - Los prismas flotan solos en todas las direcciones (derivan en x, y, z y se inclinan), sin seguir al cursor.
// - Seis grados de libertad: cada prisma se mueve en x, y, z y gira sobre los tres ejes. La
//   refracción se calcula en 3D en cada cuadro (Snell vectorial, índice que depende de la longitud
//   de onda).
// - Tres clases de prismas: principales (en los márgenes), lejanos (chicos, flotando) y "tirados"
//   (los que suelta el botón: caen rápido y se van de la escena para siempre).
// - Materiales: oscuro = vidrio físico con transmisión sobre un canvas negro opaco, con haces opacos de
//   mezcla aditiva; claro = vidrio casi transparente con irisación. Sin líneas de borde.

export type PrismSpec = {
  x: number; // posición en fracciones del ancho visible (-1 a 1), en el plano z = 0
  y: number; // idem, en alto
  z: number; // profundidad en unidades del mundo (negativo = más lejos)
  scale: number; // radio del triángulo
  phase: number;
  speed: number; // multiplica todas las velocidades
  fall?: boolean; // cae despacio de arriba a abajo y vuelve a empezar
  far?: boolean; // prisma lejano: más chico y con luz más tenue
};

export type PrismSceneOptions = {
  prisms: PrismSpec[];
  onRemoved?: () => void; // se llama cuando un prisma tirado sale de la escena
  basePath?: string; // prefijo del sitio (para cargar el LUT)
};

// Índice de refracción (Cauchy). B algo exagerado para que el arcoíris se abra bien.
const A = 1.5;
const B = 0.03;
const nOf = (lamNm: number) => A + B / (lamNm / 1000) ** 2;
const FAN_N = 30;
const LAM_MIN = 400;
const LAM_MAX = 700;
const R = 1; // radio circunscripto del triángulo (en unidades locales)
const IN_R = R / 2; // radio inscripto
const DEPTH = 1.1; // largo del prisma (eje z local)

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export async function createPrismScene(canvas: HTMLCanvasElement, opts: PrismSceneOptions) {
  const THREE = await import("three");
  const { EffectComposer } = await import("three/examples/jsm/postprocessing/EffectComposer.js");
  const { RenderPass } = await import("three/examples/jsm/postprocessing/RenderPass.js");
  const { UnrealBloomPass } = await import("three/examples/jsm/postprocessing/UnrealBloomPass.js");
  const { OutputPass } = await import("three/examples/jsm/postprocessing/OutputPass.js");
  const { LUTPass } = await import("three/examples/jsm/postprocessing/LUTPass.js");
  const { LUTCubeLoader } = await import("three/examples/jsm/loaders/LUTCubeLoader.js");
  type V3 = InstanceType<typeof THREE.Vector3>;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "default" });
  const scene = new THREE.Scene();
  const CAM_Z = 60;
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 300);
  camera.position.z = CAM_Z;
  const HALF_H = Math.tan((30 * Math.PI) / 360) * CAM_Z;

  // ---------------- óptica 3D ----------------
  const planes: { n: V3; off: number }[] = [];
  for (let k = 0; k < 3; k++) {
    const a = Math.PI / 2 + (k * 2 * Math.PI) / 3 + Math.PI / 3;
    planes.push({ n: new THREE.Vector3(Math.cos(a), Math.sin(a), 0), off: IN_R });
  }
  planes.push({ n: new THREE.Vector3(0, 0, 1), off: DEPTH / 2 });
  planes.push({ n: new THREE.Vector3(0, 0, -1), off: DEPTH / 2 });

  const tmp = new THREE.Vector3();
  const refract3 = (d: V3, nAgainst: V3, eta: number, out: V3): V3 | null => {
    const c = -d.dot(nAgainst);
    const k = 1 - eta * eta * (1 - c * c);
    if (k < 0) return null;
    return out.copy(d).multiplyScalar(eta).addScaledVector(nAgainst, eta * c - Math.sqrt(k));
  };

  type Hit = { entry: V3; exit: V3 | null; dir: V3 | null };
  const entryP = new THREE.Vector3();
  const d1 = new THREE.Vector3();
  const nIn = new THREE.Vector3();
  const traceLocal = (O: V3, D: V3, lam: number, out: Hit): boolean => {
    let tE = -Infinity, tX = Infinity;
    let nE: V3 | null = null;
    for (const p of planes) {
      const den = p.n.dot(D);
      const dist = p.n.dot(O) - p.off;
      if (Math.abs(den) < 1e-9) {
        if (dist > 0) return false;
        continue;
      }
      const t = -dist / den;
      if (den < 0) {
        if (t > tE) {
          tE = t;
          nE = p.n;
        }
      } else if (t < tX) tX = t;
    }
    if (!nE || tE > tX || tE <= 0) return false;
    entryP.copy(O).addScaledVector(D, tE);
    out.entry.copy(entryP);
    out.exit = null;
    out.dir = null;
    const n = nOf(lam);
    if (!refract3(D, nE, 1 / n, d1)) return true;
    let tOut = Infinity;
    let nX: V3 | null = null;
    for (const p of planes) {
      const den = p.n.dot(d1);
      if (den <= 1e-9) continue;
      const t = (p.off - p.n.dot(entryP)) / den;
      if (t > 1e-6 && t < tOut) {
        tOut = t;
        nX = p.n;
      }
    }
    if (!nX) return true;
    out.exit = (out.exit ?? new THREE.Vector3()).copy(entryP).addScaledVector(d1, tOut);
    nIn.copy(nX).negate();
    const d2 = refract3(d1, nIn, n, tmp);
    if (!d2) {
      out.exit = null; // reflexión total interna
      return true;
    }
    out.dir = (out.dir ?? new THREE.Vector3()).copy(d2);
    return true;
  };

  // ---------------- luces de estudio finas (destellos del cristal) ----------------
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x03040a);
  const panel = (w: number, h: number, pos: [number, number, number], gain: number, color: number) => {
    const c = new THREE.Color(color).multiplyScalar(gain);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    envScene.add(m);
  };
  panel(9, 2.2, [0, 11, 2], 9, 0xffffff);
  panel(1.4, 13, [-11, 0, 4], 12, 0xffffff);
  panel(1.4, 13, [11, 1, -3], 10, 0xbcd6ff);
  panel(8, 0.9, [0, -7, 6], 6, 0xffe9d2);
  panel(0.9, 11, [7, 3, 11], 14, 0xffffff);
  panel(0.9, 11, [-6, -2, 12], 10, 0xffffff);
  panel(0.9, 9, [3, 2, -12], 9, 0xd8e6ff);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(envScene, 0.02);
  scene.environment = envRT.texture;

  // ---------------- geometría: triángulo extruido con bisel redondeado ----------------
  const shape = new THREE.Shape();
  for (let k = 0; k < 3; k++) {
    const a = Math.PI / 2 + (k * 2 * Math.PI) / 3;
    if (k === 0) shape.moveTo(Math.cos(a) * R, Math.sin(a) * R);
    else shape.lineTo(Math.cos(a) * R, Math.sin(a) * R);
  }
  shape.closePath();
  const BEV = 0.07;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: DEPTH - BEV * 2,
    bevelEnabled: true,
    bevelSize: BEV,
    bevelThickness: BEV,
    bevelOffset: -BEV,
    bevelSegments: 6,
    curveSegments: 1,
  });
  geo.translate(0, 0, -(DEPTH - BEV * 2) / 2);
  geo.computeVertexNormals();

  const darkGlass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0,
    transmission: 1,
    thickness: 0.9,
    ior: 1.5,
    dispersion: 4,
    clearcoat: 1,
    clearcoatRoughness: 0,
    envMapIntensity: 1.3,
    toneMapped: false,
  });
  const lightGlass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.02,
    transparent: true,
    opacity: 0.2,
    ior: 1.5,
    clearcoat: 1,
    clearcoatRoughness: 0.01,
    envMapIntensity: 2.4,
    iridescence: 0.9,
    iridescenceIOR: 1.35,
    iridescenceThicknessMinimum: 140,
    iridescenceThicknessMaximum: 460,
    specularIntensity: 1,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // ---------------- luz: destellos, rayo interior y arcoíris ----------------
  const rayVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
  const rayFrag = /* glsl */ `
    precision mediump float;
    varying vec2 vUv;
    uniform vec3 uColor; uniform float uAlpha; uniform float uGain; uniform float uHead; uniform float uTail; uniform float uSharp;
    void main(){
      float across = vUv.y * 2.0 - 1.0;
      float g = exp(-across * across * uSharp);
      float f = smoothstep(0.0, max(uHead, 0.0001), vUv.x) * (1.0 - smoothstep(1.0 - uTail, 1.0, vUv.x));
      gl_FragColor = vec4(uColor * uGain, g * f * uAlpha);
    }`;
  const glowFrag = /* glsl */ `
    precision mediump float;
    varying vec2 vUv;
    uniform vec3 uColor; uniform float uAlpha; uniform float uGain;
    void main(){
      vec2 q = vUv * 2.0 - 1.0;
      float d = length(q);
      float g = exp(-d * d * 5.0);
      float star = exp(-abs(q.x) * 14.0) * exp(-abs(q.y) * 1.6) + exp(-abs(q.y) * 14.0) * exp(-abs(q.x) * 1.6);
      gl_FragColor = vec4(uColor * uGain, (g * 0.8 + star * 0.7) * uAlpha);
    }`;
  const fanVert = /* glsl */ `
    attribute vec3 aColor; attribute float aAlong; attribute float aSide;
    varying vec3 vColor; varying float vAlong; varying float vSide;
    void main(){ vColor = aColor; vAlong = aAlong; vSide = aSide; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
  const fanFrag = /* glsl */ `
    precision mediump float;
    varying vec3 vColor; varying float vAlong; varying float vSide;
    uniform float uAlpha; uniform float uGain;
    void main(){
      float edge = smoothstep(0.0, 0.1, vSide) * (1.0 - smoothstep(0.9, 1.0, vSide));
      float a = pow(1.0 - vAlong, 1.35) * smoothstep(0.0, 0.05, vAlong);
      gl_FragColor = vec4(vColor * uGain, a * edge * uAlpha);
    }`;

  type ShaderMat = InstanceType<typeof THREE.ShaderMaterial>;
  type Lit = { mat: ShaderMat; base: number; gain: number };
  const allLit = new Set<Lit>();
  let dark = false;
  const baseMat = (frag: string, uniforms: Record<string, { value: unknown }>, vert = rayVert) => {
    const m = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, transparent: !dark, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, uniforms });
    // oscuro: OPACOS con mezcla aditiva (entran al pase de transmisión, así el vidrio los refracta)
    m.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    return m;
  };

  type Ribbon = Lit & { mesh: InstanceType<typeof THREE.Mesh>; pos: Float32Array; geo: InstanceType<typeof THREE.BufferGeometry> };
  const makeRibbon = (color: number, alpha: number, head: number, tail: number, sharp: number): Ribbon => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(12);
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 1, 0, 1, 1]), 2));
    g.setIndex([0, 1, 2, 1, 3, 2]);
    const mat = baseMat(rayFrag, {
      uColor: { value: new THREE.Color(color) },
      uAlpha: { value: alpha },
      uGain: { value: 1 },
      uHead: { value: head },
      uTail: { value: tail },
      uSharp: { value: sharp },
    });
    const mesh = new THREE.Mesh(g, mat);
    mesh.frustumCulled = false;
    const r: Ribbon = { mesh, mat, base: alpha, gain: 1, pos, geo: g };
    allLit.add(r);
    return r;
  };
  const setRibbon = (r: Ribbon, a: V3, b: V3, width: number) => {
    const dx = b.x - a.x, dy = b.y - a.y;
    const l = Math.hypot(dx, dy) || 1;
    const sx = (-dy / l) * (width / 2), sy = (dx / l) * (width / 2);
    r.pos.set([a.x - sx, a.y - sy, a.z, a.x + sx, a.y + sy, a.z, b.x - sx, b.y - sy, b.z, b.x + sx, b.y + sy, b.z]);
    (r.geo.getAttribute("position") as InstanceType<typeof THREE.BufferAttribute>).needsUpdate = true;
    r.mesh.visible = true;
  };

  const glowGeo = new THREE.PlaneGeometry(1, 1);
  type Glow = Lit & { mesh: InstanceType<typeof THREE.Mesh> };
  const makeGlow = (alpha: number): Glow => {
    const mat = baseMat(glowFrag, { uColor: { value: new THREE.Color(0xffffff) }, uAlpha: { value: alpha }, uGain: { value: 1 } });
    const g: Glow = { mesh: new THREE.Mesh(glowGeo, mat), mat, base: alpha, gain: 1 };
    allLit.add(g);
    return g;
  };

  const spectrumColor = (lam: number) => new THREE.Color().setHSL(((LAM_MAX - lam) / (LAM_MAX - LAM_MIN)) * 0.78, 1, 0.55);

  const makeFan = () => {
    const pos = new Float32Array(FAN_N * 2 * 3);
    const col = new Float32Array(FAN_N * 2 * 3);
    const along = new Float32Array(FAN_N * 2);
    const side = new Float32Array(FAN_N * 2);
    const index: number[] = [];
    for (let i = 0; i < FAN_N; i++) {
      along[i * 2] = 0;
      along[i * 2 + 1] = 1;
      side[i * 2] = side[i * 2 + 1] = i / (FAN_N - 1);
      if (i < FAN_N - 1) {
        const a = i * 2;
        index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aAlong", new THREE.BufferAttribute(along, 1));
    g.setAttribute("aSide", new THREE.BufferAttribute(side, 1));
    g.setIndex(index);
    const mat = baseMat(fanFrag, { uAlpha: { value: 1 }, uGain: { value: 1 } }, fanVert);
    const mesh = new THREE.Mesh(g, mat);
    mesh.frustumCulled = false;
    const lit: Lit = { mat, base: 1, gain: 1 };
    allLit.add(lit);
    return { mesh, geo: g, pos, lit };
  };

  // ---------------- los prismas ----------------
  // prisma tirado: entra con impulso, se dispersa rápido hacia su lugar (resorte pesado) y flota
  // un rato con la misma física que los demás, pero más lento; después se va para siempre.
  type Thrown = { px: number; py: number; pz: number; vx: number; vy: number; vz: number; ax: number; ay: number; az: number; wx: number; wy: number; wz: number; delay: number; age: number; blend: number; leaving: boolean };
  type P = {
    spec: PrismSpec;
    thrown: Thrown | null;
    body: InstanceType<typeof THREE.Mesh>;
    inner: Ribbon;
    entryGlow: Glow;
    exitGlow: Glow;
    fan: ReturnType<typeof makeFan>;
    fanOn: number; // 0..1, qué tan visible está el arcoíris (se apaga con reflexión total)
    fade: number;
    dim: number; // luz más tenue para los lejanos
  };
  const prisms: P[] = [];

  const styleFan = (p: P) => {
    const col = p.fan.geo.getAttribute("aColor") as InstanceType<typeof THREE.BufferAttribute>;
    for (let i = 0; i < FAN_N; i++) {
      const c = spectrumColor(LAM_MIN + (i / (FAN_N - 1)) * (LAM_MAX - LAM_MIN));
      if (!dark) c.lerp(new THREE.Color(0xffffff), 0.14);
      col.setXYZ(i * 2, c.r, c.g, c.b);
      col.setXYZ(i * 2 + 1, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
  };
  const styleLight = (p: P) => {
    p.body.material = dark ? darkGlass : lightGlass;
    p.fan.lit.base = (dark ? 0.9 : 0.55) * p.dim;
    p.fan.lit.gain = dark ? 1.5 : 1;
    p.inner.base = 0.7 * p.dim;
    p.inner.gain = dark ? 1.6 : 1;
    p.entryGlow.base = 0.9 * p.dim;
    p.entryGlow.gain = dark ? 2 : 1;
    p.exitGlow.base = 0.6 * p.dim;
    p.exitGlow.gain = dark ? 1.5 : 1;
    styleFan(p);
  };

  const addPrism = (spec: PrismSpec, thrown: Thrown | null = null): P => {
    const body = new THREE.Mesh(geo, lightGlass);
    body.renderOrder = 10; // el vidrio se dibuja al final
    body.scale.setScalar(spec.scale);
    body.visible = false;
    scene.add(body);
    const fan = makeFan();
    const inner = makeRibbon(0xffffff, 0.55, 0.0, 0.0, 6);
    const entryGlow = makeGlow(0.9);
    const exitGlow = makeGlow(0.6);
    [fan.mesh, inner.mesh, entryGlow.mesh, exitGlow.mesh].forEach((m) => scene.add(m));
    const p: P = { spec, thrown, body, inner, entryGlow, exitGlow, fan, fanOn: 0, fade: 1, dim: spec.far ? 0.7 : 1 };
    styleLight(p);
    prisms.push(p);
    return p;
  };
  const removePrism = (p: P) => {
    scene.remove(p.body, p.fan.mesh, p.inner.mesh, p.entryGlow.mesh, p.exitGlow.mesh);
    for (const l of [p.fan.lit, p.inner, p.entryGlow, p.exitGlow] as Lit[]) {
      l.mat.dispose();
      allLit.delete(l);
    }
    p.fan.geo.dispose();
    p.inner.geo.dispose();
    const i = prisms.indexOf(p);
    if (i >= 0) prisms.splice(i, 1);
  };

  // ---------------- composición: bloom leve solo en oscuro ----------------
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.4, 0.35, 0.85);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  // LUT cinematográfico (propio, ver public/luts/cinematic-blue.cube): sombras azul-petróleo y curva S.
  // Solo gradúa el canvas de los prismas, en modo oscuro.
  const lutPass = new LUTPass({ intensity: 0.85 });
  lutPass.enabled = false;
  composer.addPass(lutPass);
  new LUTCubeLoader().load(`${opts.basePath ?? ""}/luts/cinematic-blue.cube`, (res) => {
    lutPass.lut = res.texture3D;
    lutPass.enabled = dark;
  });

  const applyTheme = (isDark: boolean) => {
    dark = isDark;
    scene.background = isDark ? new THREE.Color(0x000000) : null; // oscuro: negro opaco para que el vidrio transmita
    renderer.setClearColor(0x000000, isDark ? 1 : 0);
    for (const p of prisms) styleLight(p);
    for (const l of allLit) {
      l.mat.transparent = !isDark;
      l.mat.blending = isDark ? THREE.AdditiveBlending : THREE.NormalBlending;
      l.mat.needsUpdate = true;
    }
    bloom.strength = isDark ? 0.4 : 0;
    lutPass.enabled = isDark && !!lutPass.lut;
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(2, canvas.clientWidth);
    const h = Math.max(2, canvas.clientHeight);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  // ---------------- la fuente de luz (invisible): se mueve sola ----------------
  const S = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const quatT = new THREE.Quaternion();
  const SPRING_K = 8; // rigidez del resorte de los tirados (llegan rápido)
  const SPRING_D = 3.6; // amortiguación (subamortiguado: se pasan un poco y se asientan)
  const THROWN_LIFE = 32; // segundos que se quedan flotando antes de irse
  const quatInv = new THREE.Quaternion();
  const qx = new THREE.Quaternion();
  const qy = new THREE.Quaternion();
  const qz = new THREE.Quaternion();
  const eu = new THREE.Euler();
  const AX_X = new THREE.Vector3(1, 0, 0);
  const AX_Y = new THREE.Vector3(0, 1, 0);
  const AX_Z = new THREE.Vector3(0, 0, 1);
  const TH0 = (-30 * Math.PI) / 180; // orientación respecto del haz donde sale un arcoíris completo
  const SWING = (22 * Math.PI) / 180;
  const TILT = 0.62; // inclinación máxima (radianes, unos 35°)
  const LIGHT_SPEED = 0.06; // rad/s de la vuelta de la luz
  const DRIFT_X = 0.16; // cuánto se alejan flotando de su lugar, en fracción del ancho visible
  const DRIFT_Y = 0.18; // ... y del alto
  const DRIFT_Z = 5; // ... y en profundidad (unidades del mundo)
  const C = new THREE.Vector3();
  const Dw = new THREE.Vector3();
  const Ol = new THREE.Vector3();
  const Dl = new THREE.Vector3();
  const entryW = new THREE.Vector3();
  const exitW = new THREE.Vector3();
  const dirW = new THREE.Vector3();
  const tipW = new THREE.Vector3();
  const white: Hit = { entry: new THREE.Vector3(), exit: null, dir: null };
  const ray: Hit = { entry: new THREE.Vector3(), exit: null, dir: null };

  const update = (t: number, dt: number) => {
    const halfW = HALF_H * camera.aspect;
    // la luz da una vuelta lenta por fuera de la pantalla (unos 100 s), con un vaivén para que no sea un círculo exacto
    const la = t * LIGHT_SPEED + 0.8;
    S.set(halfW * (1.12 * Math.cos(la) + 0.1 * Math.sin(la * 2.3)), HALF_H * (1.12 * Math.sin(la) + 0.1 * Math.cos(la * 1.7)), 2);

    for (const p of [...prisms]) {
      const { spec, body } = p;
      const th = p.thrown;
      let fade = 1;

      if (th) {
        th.age += dt;
        if (th.age < th.delay) {
          body.visible = false;
          p.fan.mesh.visible = p.inner.mesh.visible = p.entryGlow.mesh.visible = p.exitGlow.mesh.visible = false;
          continue;
        }
        const a = th.age - th.delay;
        const s = t * spec.speed + spec.phase;
        const persp = (CAM_Z - spec.z) / CAM_Z;
        // el mismo flotado que los demás, pero más lento y con menos vaivén (más peso)
        const tx = spec.x * halfW * persp + Math.sin(s * 0.61) * 0.5;
        const ty = spec.y * HALF_H * persp + Math.cos(s * 0.47) * 0.5;
        const tz = spec.z + Math.sin(s * 0.37 + 1.7) * 1.2;
        if (!th.leaving && a > THROWN_LIFE) th.leaving = true;
        if (!th.leaving) {
          // resorte subamortiguado: llega rápido, se pasa un poco y se asienta
          th.vx += (SPRING_K * (tx - th.px) - SPRING_D * th.vx) * dt;
          th.vy += (SPRING_K * (ty - th.py) - SPRING_D * th.vy) * dt;
          th.vz += (SPRING_K * (tz - th.pz) - SPRING_D * th.vz) * dt;
        } else {
          th.vy = Math.max(th.vy - 14 * dt, -22); // se suelta y cae, ya sin volver
          th.vx *= 1 - Math.min(1, dt * 0.6);
        }
        th.px += th.vx * dt;
        th.py += th.vy * dt;
        th.pz += th.vz * dt;
        // el giro libre se amortigua con rapidez (peso) y se mezcla con la orientación de flotado
        const damp = Math.exp(-1.1 * dt);
        th.wx *= damp;
        th.wy *= damp;
        th.wz *= damp;
        th.ax += th.wx * dt;
        th.ay += th.wy * dt;
        th.az += th.wz * dt;
        const wantBlend = th.leaving ? 0 : smooth(0.9, 3.2, a);
        th.blend += (wantBlend - th.blend) * Math.min(1, dt * 2);
        if (th.leaving && th.py < -HALF_H * 1.6) {
          removePrism(p);
          opts.onRemoved?.();
          continue;
        }
        C.set(th.px, th.py, th.pz);
        eu.set(th.ax, th.ay, th.az);
        quatT.setFromEuler(eu);
      } else {
        const s = t * spec.speed + spec.phase;
        const persp = (CAM_Z - spec.z) / CAM_Z; // para que la posición en pantalla no cambie con la profundidad
        // cada prisma deriva solo, con dos ondas lentas por eje (frecuencias distintas): recorre su zona en todas las direcciones
        const ph = spec.phase;
        let x = spec.x * halfW * persp + halfW * persp * DRIFT_X * (Math.sin(s * 0.61 + ph) + 0.6 * Math.sin(s * 0.27 + ph * 2.3));
        let y = spec.y * HALF_H * persp + HALF_H * persp * DRIFT_Y * (Math.cos(s * 0.47 + ph * 1.4) + 0.6 * Math.sin(s * 0.31 + ph * 0.7));
        const z = spec.z + DRIFT_Z * (Math.sin(s * 0.37 + 1.7 + ph) + 0.4 * Math.sin(s * 0.19 + ph * 3.1));
        if (spec.fall) {
          const period = 85;
          const u = ((t + spec.phase * 13) % period) / period;
          y = HALF_H * 1.3 * persp - u * HALF_H * 2.6 * persp;
          x += Math.sin(u * 6.28) * 1.2;
          fade = smooth(0, 0.08, u) * (1 - smooth(0.92, 1, u));
        }
        C.set(x, y, z);
      }
      body.position.copy(C);
      p.fade = fade;
      body.visible = fade > 0.01;

      // seis grados de libertad: se mueve en x, y, z y gira sobre los tres ejes:
      //  - eje z (el del prisma): sigue la dirección de la luz y oscila para abrir el arcoíris
      //  - ejes x e y: se inclina y se balancea, a velocidades distintas
      {
        const s = t * spec.speed + spec.phase;
        Dw.subVectors(C, S).normalize();
        const spin = Math.atan2(Dw.y, Dw.x) + TH0 + Math.sin(s * 0.9) * SWING;
        qz.setFromAxisAngle(AX_Z, spin);
        qx.setFromAxisAngle(AX_X, TILT * Math.sin(s * 0.53 + spec.phase));
        qy.setFromAxisAngle(AX_Y, TILT * Math.sin(s * 0.71 + spec.phase * 2));
        quat.copy(qx).multiply(qy).multiply(qz);
        if (th) quat.copy(quatT).slerp(quat, th.blend);
      }
      body.quaternion.copy(quat);

      // rayo de la fuente al prisma, en coordenadas locales del prisma
      quatInv.copy(quat).invert();
      Dw.subVectors(C, S).normalize();
      Ol.subVectors(S, C).applyQuaternion(quatInv).divideScalar(spec.scale);
      Dl.copy(Dw).applyQuaternion(quatInv);

      p.inner.mesh.visible = p.entryGlow.mesh.visible = p.exitGlow.mesh.visible = false;
      let target = 0;
      if (fade > 0.01 && traceLocal(Ol, Dl, 540, white)) {
        entryW.copy(white.entry).multiplyScalar(spec.scale).applyQuaternion(quat).add(C);
        p.entryGlow.mesh.position.copy(entryW);
        p.entryGlow.mesh.scale.setScalar(Math.max(0.45, spec.scale * 0.9));
        p.entryGlow.mesh.visible = true;
        if (white.exit) {
          exitW.copy(white.exit).multiplyScalar(spec.scale).applyQuaternion(quat).add(C);
          setRibbon(p.inner, entryW, exitW, 0.06 * Math.max(0.6, spec.scale));
          p.exitGlow.mesh.position.copy(exitW);
          p.exitGlow.mesh.scale.setScalar(Math.max(0.35, spec.scale * 0.65));
          p.exitGlow.mesh.visible = true;
        }
        // arcoíris: una salida por cada longitud de onda; solo si TODAS salen
        const fanLen = 3 + 5 * spec.scale;
        const pos = p.fan.pos;
        let ok = true;
        for (let i = 0; i < FAN_N && ok; i++) {
          const lam = LAM_MIN + (i / (FAN_N - 1)) * (LAM_MAX - LAM_MIN);
          if (!traceLocal(Ol, Dl, lam, ray) || !ray.exit || !ray.dir) {
            ok = false;
            break;
          }
          exitW.copy(ray.exit).multiplyScalar(spec.scale).applyQuaternion(quat).add(C);
          dirW.copy(ray.dir).applyQuaternion(quat);
          tipW.copy(exitW).addScaledVector(dirW, fanLen);
          pos[i * 6] = exitW.x;
          pos[i * 6 + 1] = exitW.y;
          pos[i * 6 + 2] = exitW.z;
          pos[i * 6 + 3] = tipW.x;
          pos[i * 6 + 4] = tipW.y;
          pos[i * 6 + 5] = tipW.z;
        }
        if (ok) {
          (p.fan.geo.getAttribute("position") as InstanceType<typeof THREE.BufferAttribute>).needsUpdate = true;
          target = 1;
        }
      }
      p.fanOn += (target - p.fanOn) * Math.min(1, dt * 5);
      p.fan.mesh.visible = p.fanOn > 0.02;

      for (const l of [p.inner, p.entryGlow, p.exitGlow]) {
        l.mat.uniforms.uAlpha.value = l.base * fade;
        l.mat.uniforms.uGain.value = l.gain;
      }
      p.fan.lit.mat.uniforms.uAlpha.value = p.fan.lit.base * fade * p.fanOn;
      p.fan.lit.mat.uniforms.uGain.value = p.fan.lit.gain;
    }
    if (dark) composer.render();
    else renderer.render(scene, camera);
  };

  // prismas iniciales (principales y lejanos)
  applyTheme(document.documentElement.dataset.theme === "dark");
  for (const spec of opts.prisms) addPrism(spec);

  // los que tira el botón: entran por arriba con impulso, se dispersan rápido y flotan con peso
  const throwPrisms = (n: number): number => {
    const halfW = HALF_H * camera.aspect;
    let done = 0;
    for (let i = 0; i < n; i++) {
      const z = -6 + Math.random() * 9;
      const persp = (CAM_Z - z) / CAM_Z;
      const scale = 0.55 + Math.random() * 0.3;
      // destino: los márgenes y los espacios libres (evita el centro, donde está el contenido)
      const side = Math.random() < 0.5 ? -1 : 1;
      const x = side * (0.5 + Math.random() * 0.47);
      const y = (Math.random() * 2 - 1) * 0.9;
      const spec: PrismSpec = { x, y, z, scale, phase: Math.random() * 6, speed: 0.22 };
      addPrism(spec, {
        px: (Math.random() * 1.6 - 0.8) * halfW * persp,
        py: HALF_H * persp * 1.25 + i * 1.5,
        pz: z,
        vx: (Math.random() - 0.5) * 6,
        vy: -(14 + Math.random() * 6), // entran con impulso hacia abajo
        vz: (Math.random() - 0.5) * 3,
        ax: Math.random() * 6,
        ay: Math.random() * 6,
        az: Math.random() * 6,
        wx: (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 3),
        wy: (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 3),
        wz: (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 3),
        delay: i * 0.16 + Math.random() * 0.1,
        age: 0,
        blend: 0,
        leaving: false,
      });
      done++;
    }
    return done;
  };

  resize();
  const themeObs = new MutationObserver(() => applyTheme(document.documentElement.dataset.theme === "dark"));
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let raf = 0;
  let t = 0;
  let last = performance.now();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const frame = () => {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    t += dt;
    update(t, dt);
  };
  const loop = () => {
    try {
      frame();
    } catch (e) {
      if (process.env.NODE_ENV !== "production") console.error("prism-loop", e);
    }
    raf = requestAnimationFrame(loop);
  };
  const start = () => {
    cancelAnimationFrame(raf);
    if (reduce.matches) {
      t = 2;
      for (let i = 0; i < 12; i++) frame(); // un cuadro quieto (con el arcoíris ya encendido)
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
    throwPrisms,
    reducedMotion: () => reduce.matches,
    dispose() {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", start);
      reduce.removeEventListener("change", start);
      themeObs.disconnect();
      ro.disconnect();
      for (const p of [...prisms]) removePrism(p);
      geo.dispose();
      glowGeo.dispose();
      darkGlass.dispose();
      lightGlass.dispose();
      envRT.dispose();
      pmrem.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
}
