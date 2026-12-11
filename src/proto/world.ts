import * as THREE from "three";

import { img } from "@/haru/img";
import { tier, type ClueId, type EndId, type Who } from "./gate";

/** 화면(React)이 3D 세계에 알려 주는 지금 상태 */
export type Live = {
  phase: string;
  rain: number;
  who: Who;
  clue: ClueId | null;
  end: EndId | null;
  trust: number;
  looked: ClueId[];
};
export type Near = { clue: ClueId | null; gate: boolean };

type XZ = [x: number, z: number];
/** 살펴볼 곳: 도트가 서는 자리와 표시가 뜨는 자리 */
const SPOT: Record<ClueId, { at: XZ; mark: [number, number, number] }> = {
  tag: { at: [0.9, -1.4], mark: [0.7, 2.05, 0.45] },
  bag: { at: [-0.8, -1.4], mark: [-0.5, 1.55, 0.45] },
  list: { at: [-5, -4.2], mark: [-5, 2.3, -5] },
  log: { at: [5, -3.8], mark: [5, 3.1, -2.6] },
  cam: { at: [-10, -2.2], mark: [-10, 3.6, -0.9] },
};
const HOME = { haru: [0.7, 0.45] as XZ, sol: [-0.5, 0.45] as XZ };
/** 결말마다 문이 열리는 정도와 아이들이 가는 곳 */
const END: Record<EndId, { gate: number; haru: XZ; sol: XZ; dot?: XZ; cam: number[] }> = {
  a: { gate: 1, haru: [0.7, -1.7], sol: [-0.4, -2], cam: [-4.2, 2.4, -6.2, 0, 1, -0.6] },
  b: { gate: 0.5, haru: [1.6, 0.8], sol: [-0.9, -2.2], cam: [-3.6, 2.2, -5.6, 0, 1, -0.4] },
  c: { gate: 0, haru: [-9, 1.3], sol: [-10, 1.5], cam: [3.5, 3.2, -4.5, -5, 0.8, 1] },
  d: { gate: 0, haru: [2.2, 15], sol: [1.4, 15.5], cam: [-2.6, 2.4, -3, 1, 0.3, 3.5] },
  e: {
    gate: 0.6,
    haru: [0.4, -3.4],
    sol: [-0.6, -3.8],
    dot: [6.5, -7],
    cam: [-5, 3, -7.5, 0.5, 1, -1],
  },
  f: { gate: 1, haru: [0.5, -2.2], sol: [-0.4, -2.5], cam: [-4.2, 2.4, -6.2, 0, 1, -1] },
};

const INK = 0x26324f;

export function buildWorld(
  canvas: HTMLCanvasElement,
  live: { current: Live },
  onNear: (n: Near) => void,
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const SKY = new THREE.Color(0x93a0ad);
  scene.background = SKY;
  const fog = new THREE.FogExp2(SKY, 0.03);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 120);

  scene.add(new THREE.HemisphereLight(0xdfe7f2, 0x55594f, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 0.9);
  sun.position.set(-6, 12, -5);
  scene.add(sun);

  const mat = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra });
  const box = (
    w: number,
    h: number,
    d: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = scene,
  ) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const flat = (w: number, d: number, m: THREE.Material, x: number, y: number, z: number) => {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m);
    o.rotation.x = -Math.PI / 2;
    o.position.set(x, y, z);
    scene.add(o);
    return o;
  };

  // ---------- 땅 ----------
  flat(140, 140, mat(0x6f7d68), 0, 0, 0); // 풀
  flat(34, 22, mat(0xcdbf9f), 0, 0.01, -11.2); // 운동장
  flat(46, 9, mat(0x4d535c, { roughness: 0.35, metalness: 0.25 }), 0, 0.01, 6); // 젖은 길
  flat(6, 1.6, mat(0x9a8f80, { roughness: 0.5 }), 0, 0.02, 0.6); // 문 앞 디딤돌
  const puddle = mat(0x3d4d63, { roughness: 0.08, metalness: 0.6 });
  for (const [x, z, r] of [
    [-2.5, -3.5, 0.9],
    [3, -6, 1.2],
    [-7, -7, 1],
    [1.5, 3.5, 1.3],
    [-4, 5, 1],
  ] as const) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(r, 24), puddle);
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, 0.025, z);
    p.scale.z = 0.6;
    scene.add(p);
  }

  // ---------- 담과 교문 ----------
  const brick = mat(0x9c5f4a);
  const stone = mat(0xbdb3a2);
  for (const side of [-1, 1]) {
    box(22, 1.5, 0.4, brick, side * 14.3, 0.75, 0);
    box(22.2, 0.16, 0.56, stone, side * 14.3, 1.58, 0);
    const pillar = box(0.7, 2.7, 0.7, stone, side * 3.1, 1.35, 0);
    box(0.9, 0.18, 0.9, stone, 0, 1.44, 0, pillar);
  }
  const iron = mat(0x252c33, { roughness: 0.5, metalness: 0.5 });
  const leaves = [-1, 1].map((side) => {
    const leaf = new THREE.Group();
    leaf.position.set(side * 1.375, 0, 0);
    box(2.7, 0.45, 0.07, iron, 0, 0.3, 0, leaf);
    box(2.7, 0.08, 0.07, iron, 0, 1.25, 0, leaf);
    box(2.7, 0.08, 0.07, iron, 0, 2.05, 0, leaf);
    for (let i = 0; i < 10; i++) box(0.05, 1.75, 0.05, iron, -1.25 + i * 0.278, 1.3, 0, leaf);
    scene.add(leaf);
    return { leaf, side };
  });

  // ---------- 경비 초소, 명단 화면, 뒷담 카메라 ----------
  box(1.9, 2.3, 1.9, mat(0xc9bda6), 5, 1.15, -1.6);
  box(2.5, 0.2, 2.5, mat(0x4b4f58), 5, 2.4, -1.6);
  box(1.1, 0.7, 0.05, new THREE.MeshBasicMaterial({ color: 0xffd98a }), 5, 1.45, -2.56);
  const lamp = new THREE.PointLight(0xffc56b, 14, 9);
  lamp.position.set(5, 1.6, -3.2);
  scene.add(lamp);

  box(0.12, 1.3, 0.12, iron, -5, 0.65, -5);
  const screen = box(
    1.5,
    0.95,
    0.08,
    new THREE.MeshBasicMaterial({ color: 0x8fd0ff }),
    -5,
    1.55,
    -5,
  );
  screen.rotation.x = 0.25;
  const screenGlow = new THREE.PointLight(0x7cc7ff, 6, 6);
  screenGlow.position.set(-5, 1.6, -4.4);
  scene.add(screenGlow);

  box(0.12, 3.2, 0.12, iron, -10, 1.6, -0.5);
  box(0.45, 0.25, 0.3, iron, -10, 3.1, -0.75);
  box(0.5, 0.03, 0.3, mat(0x5b4638), -10, 1.0, -0.23).rotation.z = 0.5; // 벽돌의 신발 자국

  // ---------- 학교와 나무 ----------
  box(26, 7.5, 7, mat(0xb9826b), 0, 3.75, -27);
  box(8, 9, 7.4, mat(0xc18c74), 0, 4.5, -27);
  box(27, 0.4, 7.6, stone, 0, 7.6, -27);
  const win = new THREE.MeshBasicMaterial({ color: 0xf5e6b8 });
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 10; c++) {
      if (c === 4 || c === 5) continue;
      box(1.4, 1.3, 0.05, win, -11.2 + c * 2.5, 2.3 + r * 2.8, -23.45);
    }
  box(2.2, 2.8, 0.06, mat(0x4a3b33), 0, 1.4, -23.25);
  const leaf = mat(0x58785a);
  const trunk = mat(0x5e4838);
  for (const [x, z, s] of [
    [-13, -3, 1.3],
    [-16, 3, 1.5],
    [11, -4, 1.2],
    [14, 3, 1.6],
    [-9, -15, 1.1],
    [10, -16, 1.2],
  ] as const) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.3 * s, 2.4 * s, 8), trunk);
    t.position.set(x, 1.2 * s, z);
    const top = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9 * s, 1), leaf);
    top.position.set(x, 3.4 * s, z);
    scene.add(t, top);
  }

  // 길 건너 동네
  const roof = mat(0x4b4f58);
  for (const [x, w, h, c] of [
    [-19, 7, 5, 0xd8cdb8],
    [-11, 6, 7, 0xc9a58c],
    [-3, 7, 4.5, 0xbfc7cf],
    [5, 6, 6.5, 0xd8cdb8],
    [12.5, 7, 5, 0xc9b0a0],
    [20, 6, 7.5, 0xbfc7cf],
  ] as const) {
    box(w, h, 6, mat(c), x, h / 2, 17);
    box(w + 0.5, 0.35, 6.5, roof, x, h + 0.17, 17);
    for (let i = 0; i < 3; i++) box(0.9, 1, 0.05, win, x - w / 3 + (i * w) / 3, h - 1.6, 13.97);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 3, 8), trunk);
    t.position.set(x + 3.6, 1.5, 11.5);
    const top = new THREE.Mesh(new THREE.IcosahedronGeometry(2.3, 1), leaf);
    top.position.set(x + 3.6, 4.2, 11.5);
    scene.add(t, top);
  }
  box(0.14, 4.2, 0.14, iron, -4.5, 2.1, 2.2);
  box(0.9, 0.12, 0.3, iron, -4.1, 4.2, 2.2);
  const street = new THREE.PointLight(0xffd9a0, 18, 10);
  street.position.set(-3.8, 3.9, 2.2);
  scene.add(street);

  // ---------- 인물: 그림을 세운다 ----------
  const loader = new THREE.TextureLoader();
  const tex = (file: string) => {
    const t = loader.load(img(file));
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const figure = (file: string, h: number, lift: number) => {
    const m = new THREE.SpriteMaterial({ map: tex(file) });
    const sp = new THREE.Sprite(m);
    sp.center.set(0.5, 0);
    sp.scale.set(h * 0.6, h, 1);
    loader.load(img(file), (t) => sp.scale.set((h * t.image.width) / t.image.height, h, 1));
    const g = new THREE.Group();
    sp.position.y = lift;
    g.add(sp);
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.36, 20),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    g.add(shadow);
    scene.add(g);
    return { g, sp, m };
  };
  const dot = figure("body_dot_worried.webp", 1.05, 0.45);
  const glow = new THREE.PointLight(0xffe08a, 5, 5);
  glow.position.y = 1.2;
  dot.g.add(glow);
  dot.g.position.set(0, 0, -6);

  const haru = figure("haru_wary.webp", 0.9, 0.62);
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.66, 10), mat(INK));
  legs.position.y = 0.33;
  haru.g.add(legs);
  const haruFace = {
    low: tex("haru_hurt.webp"),
    mid: haru.m.map,
    high: tex("haru_relieved.webp"),
  };
  const sol = figure("sol_cold.webp", 1.02, 0);
  const solSmile = tex("sol_smile.webp");
  const solCold = sol.m.map;
  haru.g.position.set(HOME.haru[0], 0, HOME.haru[1]);
  sol.g.position.set(HOME.sol[0], 0, HOME.sol[1]);

  // 결말에만 나오는 것
  const book = box(0.42, 0.05, 0.32, mat(0xf2c14e), 1.1, 0.05, 2.2);
  book.rotation.y = 0.5;
  book.visible = false;
  const stranger = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 1.2, 4, 10), mat(0x2b2f38));
  stranger.position.set(0.3, 0.9, 9);
  stranger.visible = false;
  scene.add(stranger);

  // ---------- 살펴볼 곳 표시 ----------
  const markMat = new THREE.MeshBasicMaterial({ color: 0xffd34d });
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: 0.7 });
  const marks = (Object.keys(SPOT) as ClueId[]).map((id) => {
    const s = SPOT[id];
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), markMat);
    gem.position.set(...s.mark);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(s.at[0], 0.04, s.at[1]);
    scene.add(gem, ring);
    return { id, gem, ring, y: s.mark[1] };
  });
  const goal = new THREE.Mesh(
    new THREE.RingGeometry(0.2, 0.3, 24),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }),
  );
  goal.rotation.x = -Math.PI / 2;
  goal.visible = false;
  scene.add(goal);

  // ---------- 비 ----------
  const DROPS = 1400;
  const rainPos = new Float32Array(DROPS * 6);
  for (let i = 0; i < DROPS; i++) {
    const x = (Math.random() - 0.5) * 30;
    const y = Math.random() * 12;
    const z = (Math.random() - 0.5) * 30;
    rainPos.set([x, y, z, x + 0.03, y - 0.5, z], i * 6);
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xe6f0fa,
    transparent: true,
    opacity: 0.35,
  });
  const rain = new THREE.LineSegments(rainGeo, rainMat);
  rain.frustumCulled = false;
  scene.add(rain);

  // ---------- 조작: 누른 곳으로 간다 ----------
  const target = new THREE.Vector3(0, 0, -6);
  const ray = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  const clampIn = (v: THREE.Vector3) => {
    v.x = Math.max(-12, Math.min(8, v.x));
    v.z = Math.max(-11, Math.min(-1.2, v.z));
  };
  const onDown = (e: PointerEvent) => {
    if (live.current.phase !== "look") return;
    const r = canvas.getBoundingClientRect();
    const p = new THREE.Vector2(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      -((e.clientY - r.top) / r.height) * 2 + 1,
    );
    ray.setFromCamera(p, camera);
    if (!ray.ray.intersectPlane(ground, hit)) return;
    target.copy(hit);
    clampIn(target);
    goal.position.set(target.x, 0.05, target.z);
    goal.visible = true;
  };
  const keys = new Set<string>();
  const onKey = (e: KeyboardEvent) => {
    if (e.type === "keydown") keys.add(e.key.toLowerCase());
    else keys.delete(e.key.toLowerCase());
  };
  canvas.addEventListener("pointerdown", onDown);
  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKey);

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 68 : 50; // 세로 화면에서는 넓게 본다
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // ---------- 매 장면 ----------
  const camPos = new THREE.Vector3(0, 3.4, -12);
  const camAt = new THREE.Vector3(0, 1, -3);
  const wantPos = new THREE.Vector3();
  const wantAt = new THREE.Vector3();
  camera.position.copy(camPos);
  const clock = new THREE.Clock();
  let near: Near = { clue: null, gate: false };
  let gateOpen = 0;
  let endTime = 0;
  let raf = 0;
  const TALK = ["ask", "pick", "reply", "decide"];

  const walk = (g: THREE.Group, to: XZ, speed: number, dt: number) => {
    const dx = to[0] - g.position.x;
    const dz = to[1] - g.position.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.02) return;
    const step = Math.min(d, speed * dt);
    g.position.x += (dx / d) * step;
    g.position.z += (dz / d) * step;
  };

  const tick = () => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;
    const L = live.current;
    const end = L.end ? END[L.end] : null;
    const talking = TALK.includes(L.phase);

    // 도트
    if (L.phase === "look") {
      const kx =
        (keys.has("arrowright") || keys.has("d") ? 1 : 0) -
        (keys.has("arrowleft") || keys.has("a") ? 1 : 0);
      const kz =
        (keys.has("arrowup") || keys.has("w") ? 1 : 0) -
        (keys.has("arrowdown") || keys.has("s") ? 1 : 0);
      if (kx || kz) {
        // 카메라가 문 쪽(+z)을 보므로 화면 오른쪽은 -x다
        target.set(dot.g.position.x - kx * 0.6, 0, dot.g.position.z + kz * 0.6);
        clampIn(target);
        goal.visible = false;
      }
    } else if (talking) target.set(0.1, 0, -1.9);
    else if (end?.dot) target.set(end.dot[0], 0, end.dot[1]);
    walk(dot.g, [target.x, target.z], 3.6, dt);
    if (Math.hypot(target.x - dot.g.position.x, target.z - dot.g.position.z) < 0.05)
      goal.visible = false;
    dot.sp.position.y = 0.45 + Math.sin(t * 2.2) * 0.07;

    // 아이들
    if (end) {
      endTime += dt;
      const fast = L.end === "d" ? 4.5 : 1.5;
      if (L.phase !== "end" || endTime > 0.6) {
        walk(haru.g, end.haru, fast, dt);
        walk(sol.g, end.sol, fast * 0.95, dt);
      }
      book.visible = L.end === "d" && endTime > 1.2;
      stranger.visible = L.end === "e" && endTime > 5;
      if (stranger.visible) stranger.position.z = Math.max(-2.5, stranger.position.z - dt * 1.3);
    } else {
      endTime = 0;
      haru.g.position.set(HOME.haru[0], 0, HOME.haru[1]);
      sol.g.position.set(HOME.sol[0], 0, HOME.sol[1]);
      book.visible = false;
      stranger.visible = false;
      stranger.position.z = 9;
    }
    haru.m.map = haruFace[tier(L.trust)];
    const warm = L.end === "a" || L.end === "e";
    sol.m.map = warm ? solSmile : solCold;
    // 볼수록 솔이가 더 떤다
    sol.sp.position.x = warm ? 0 : Math.sin(t * 38) * 0.006 * (1 + L.rain * 1.6);

    // 교문
    gateOpen += ((end?.gate ?? 0) - gateOpen) * Math.min(1, dt * 1.6);
    for (const { leaf: lf, side } of leaves) lf.position.x = side * (1.375 + gateOpen * 2.6);

    // 표시
    const canLook = L.phase === "look" && L.looked.length < 3;
    let best: ClueId | null = null;
    let bestD = 1.7;
    for (const m of marks) {
      const show = canLook && !L.looked.includes(m.id);
      m.gem.visible = m.ring.visible = show;
      if (!show) continue;
      m.gem.position.y = m.y + Math.sin(t * 3) * 0.1;
      m.gem.rotation.y = t * 2;
      const d = Math.hypot(
        m.ring.position.x - dot.g.position.x,
        m.ring.position.z - dot.g.position.z,
      );
      if (d < bestD) {
        bestD = d;
        best = m.id;
      }
    }
    const atGate = L.phase === "look" && Math.hypot(dot.g.position.x, dot.g.position.z + 1.6) < 2.4;
    if (best !== near.clue || atGate !== near.gate) {
      near = { clue: best, gate: atGate };
      onNear(near);
    }

    // 비와 안개: 볼 때마다 거세진다
    const lv = Math.min(3, L.rain);
    rainGeo.setDrawRange(0, Math.round(DROPS * (0.4 + lv * 0.2)) * 2);
    rainMat.opacity = 0.3 + lv * 0.1;
    fog.density = 0.03 + lv * 0.006;
    for (let i = 0; i < DROPS; i++) {
      const j = i * 6;
      let y = rainPos[j + 1]! - (15 + lv * 2) * dt;
      if (y < 0) y += 12;
      rainPos[j + 1] = y;
      rainPos[j + 4] = y - 0.5;
    }
    rainGeo.attributes["position"]!.needsUpdate = true;
    rain.position.set(camAt.x, 0, camAt.z);

    // 카메라: 따라가기, 단서 보기, 마주 보는 대화, 결말
    const d = dot.g.position;
    const far = camera.aspect < 1 ? 1.25 : 1;
    if (end && (L.phase === "end" || L.phase === "card")) {
      const c = end.cam;
      wantPos.set(c[0]!, c[1]!, c[2]!);
      wantAt.set(c[3]!, c[4]!, c[5]!);
    } else if (L.phase === "clue" && L.clue) {
      const s = SPOT[L.clue];
      wantAt.set(s.mark[0], s.mark[1] - 1.4, s.mark[2]);
      // 도트의 어깨 옆에서 본다(도트가 대상을 가리지 않게)
      const dx = s.at[0] - s.mark[0];
      const dz = s.at[1] - s.mark[2];
      const n = Math.hypot(dx, dz) || 1;
      wantPos.set(
        s.at[0] + (dx / n) * 1.3 - (dz / n) * 1.2,
        1.7,
        s.at[1] + (dz / n) * 1.3 + (dx / n) * 1.2,
      );
    } else if (talking && (L.who === "하루" || L.who === "솔")) {
      wantPos.set(-1.1 * far, 1.45, -2.5 * far);
      wantAt.set(L.who === "솔" ? -0.3 : 0.4, 1.0, 0.45);
    } else if (L.phase === "ask" || L.phase === "reply") {
      // 문살 사이로 도트를 본다
      wantPos.set(1.7 * far, 1.5, 1.4 * far);
      wantAt.set(d.x, 1.0, d.z);
    } else if (talking) {
      wantPos.set(d.x - 1.5, 2.1, d.z - 2.6 * far);
      wantAt.set(0.1, 1.0, 0.45);
    } else {
      wantPos.set(d.x, 3.4 * far, d.z - 6.2 * far);
      wantAt.set(d.x, 1.0, d.z + 2.5);
    }
    const k = 1 - Math.exp(-dt * 3.2);
    camPos.lerp(wantPos, k);
    camAt.lerp(wantAt, k);
    camera.position.copy(camPos);
    camera.lookAt(camAt);
    renderer.render(scene, camera);
  };
  tick();

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    canvas.removeEventListener("pointerdown", onDown);
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("keyup", onKey);
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mm = m.material as THREE.Material | THREE.Material[] | undefined;
      (Array.isArray(mm) ? mm : mm ? [mm] : []).forEach((x) => x.dispose());
    });
    renderer.dispose();
  };
}
