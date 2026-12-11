import { useEffect, useRef } from "react";
import * as THREE from "three";

import { loop, pinSpots, rain, rig } from "./kit";
import { useLook, type SpotId } from "./look";
import { LookUI } from "./LookUI";

type V3 = THREE.Vector3Tuple;
const SHOT: Record<string, [V3, V3, number?]> = {
  intro0: [[0, 6.5, 14], [0, 1.6, -2], 0.45],
  intro1: [[-2.5, 2.4, 7.5], [0, 1, 1.4], 1.2],
  intro2: [
    [-2.2, 1.6, 4.6],
    [0.7, 0.8, 2.1],
  ],
  intro3: [
    [-1.2, 1.4, 4.4],
    [0.6, 1.0, 1.8],
  ],
  intro4: [
    [-0.45, 1.35, 3.25],
    [0.6, 1.2, 1.4],
  ],
  outro0: [
    [-1.7, 1.5, 4.5],
    [0.9, 0.8, 2.3],
  ],
  outro1: [
    [-1.8, 2.2, 5.4],
    [0.8, 0.8, 1.8],
  ],
  outro2: [[0, 9, 13], [0, 1, -3], 0.5],
  done: [[0, 9, 13], [0, 1, -3], 0.5],
};
const INK = 0x1f2a4a;

/** 3안: 걸어 다니는 3D. 코드로 지은 장난감 같은 교문 앞을 도트가 직접 굴러다닌다. */
export default function LookWalk() {
  const g = useLook();
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const live = useRef(g);
  live.current = g;
  const goTo = useRef<(id: SpotId) => void>(() => {});

  useEffect(() => {
    if (!canvas.current || !root.current) return;
    const w = buildWalk(canvas.current, root.current, live);
    goTo.current = w.goTo;
    return w.stop;
  }, []);

  return (
    <div className="pg pg-3d lk-walk" ref={root} data-phase={g.phase} data-testid="look3">
      <canvas ref={canvas} className="pg-canvas" />
      {g.line?.who === "화면" && <div className="lk-screen">{g.line.say}</div>}
      {g.phase === "look" && (
        <p className="lk-help">방향키·WASD 또는 땅을 눌러 이동 · 물음표를 누르면 그쪽으로 간다</p>
      )}
      <LookUI
        g={g}
        here="#/look3"
        spots={["tag", "bag", "list"]}
        hint="도트를 움직여 물음표 가까이 가 보자."
        onSpot={(id) => goTo.current(id)}
      />
    </div>
  );
}

function buildWalk(
  canvas: HTMLCanvasElement,
  root: HTMLElement,
  live: { current: ReturnType<typeof useLook> },
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const SKY = new THREE.Color(0xa9b6c6);
  scene.background = SKY;
  scene.fog = new THREE.Fog(SKY, 14, 46);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 120);
  const cam = rig(camera, SHOT["intro0"]![0], SHOT["intro0"]![1]);

  scene.add(new THREE.HemisphereLight(0xeef2fa, 0x5a5f55, 1.6));
  const sun = new THREE.DirectionalLight(0xfff3df, 1.5);
  sun.position.set(-8, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -14,
    right: 14,
    top: 14,
    bottom: -14,
    near: 1,
    far: 50,
  });
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  // ---------- 툰 재질과 잉크 윤곽선 ----------
  const grad = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat);
  grad.magFilter = grad.minFilter = THREE.NearestFilter;
  grad.needsUpdate = true;
  const toons = new Map<number, THREE.MeshToonMaterial>();
  const toon = (c: number) => {
    if (!toons.has(c)) toons.set(c, new THREE.MeshToonMaterial({ color: c, gradientMap: grad }));
    return toons.get(c)!;
  };
  // 윤곽선: 뒷면만 그리는 남색 복제본을 조금 크게(굵기 w만큼) 뒤에 둔다
  const inkBase = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
  const inkMat = (w: number) => Object.assign(inkBase.clone(), { userData: { w } });
  const INK_S = inkMat(0.022);
  const INK_M = inkMat(0.04);
  const ink = (geo: THREE.BufferGeometry, m: THREE.Material) => {
    const w = (m.userData["w"] as number) ?? 0.03;
    geo.computeBoundingBox();
    const s = geo.boundingBox!.getSize(new THREE.Vector3());
    const o = new THREE.Mesh(geo, m);
    o.scale.set(
      1 + (2 * w) / Math.max(s.x, 0.05),
      1 + (2 * w) / Math.max(s.y, 0.05),
      1 + (2 * w) / Math.max(s.z, 0.05),
    );
    return o;
  };
  const put = (
    geo: THREE.BufferGeometry,
    color: number,
    pos: V3,
    parent: THREE.Object3D = scene,
    outline: THREE.Material | null = INK_M,
  ) => {
    const m = new THREE.Mesh(geo, toon(color));
    m.position.set(...pos);
    m.castShadow = m.receiveShadow = true;
    if (outline) m.add(ink(geo, outline));
    parent.add(m);
    return m;
  };
  const B = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  const flat = (w: number, d: number, color: number, pos: V3) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), toon(color));
    m.rotation.x = -Math.PI / 2;
    m.position.set(...pos);
    m.receiveShadow = true;
    scene.add(m);
    return m;
  };

  // ---------- 땅: 운동장(안) · 보도 · 젖은 길 ----------
  const ground = flat(120, 120, 0x8a9a77, [0, 0, 0]);
  flat(40, 18, 0xd8c49a, [0, 0.01, -9.5]);
  flat(40, 3.2, 0xb79a88, [0, 0.012, 1.6]);
  for (let x = -19; x < 20; x += 1.2) flat(0.04, 3.2, 0x9c8172, [x, 0.014, 1.6]);
  put(B(40, 0.16, 0.3), 0xc9c3b8, [0, 0.08, 3.3], scene, null);
  const road = flat(40, 8, 0x4b525e, [0, 0.01, 7.4]);
  (road as THREE.Mesh).material = new THREE.MeshStandardMaterial({
    color: 0x4b525e,
    roughness: 0.35,
    metalness: 0.3,
  });
  for (let x = -18; x < 19; x += 3) flat(1.4, 0.16, 0xe8c45a, [x, 0.02, 7.4]);
  const puddle = new THREE.MeshStandardMaterial({
    color: 0x8a9bb5,
    roughness: 0.05,
    metalness: 0.8,
  });
  for (const [x, z, r] of [
    [-2.2, 5.6, 0.9],
    [3.4, 8.6, 1.2],
    [-6, 8.2, 1],
    [1.6, 2.2, 0.45],
    [-1.4, 1.1, 0.35],
  ] as const) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(r, 28), puddle);
    p.rotation.x = -Math.PI / 2;
    p.scale.y = 0.65;
    p.position.set(x, 0.022, z);
    scene.add(p);
  }

  // ---------- 담, 기둥, 철문, 경비실 ----------
  for (const s of [-1, 1]) {
    for (let x = 3.6; x < 18; x += 2.4) {
      put(B(2.3, 1.3, 0.45), 0xb0634a, [s * (x + 1.15), 0.65, 0]);
      put(B(2.4, 0.14, 0.6), 0xd9d0bf, [s * (x + 1.15), 1.37, 0], scene, INK_S);
      for (let b = 0.25; b < 2.3; b += 0.32)
        put(B(0.05, 0.75, 0.05), 0x2a3140, [s * (x + b), 1.8, 0], scene, null);
      put(B(2.4, 0.06, 0.06), 0x2a3140, [s * (x + 1.15), 2.15, 0], scene, null);
    }
    put(B(0.8, 2.7, 0.8), 0xcfc4b0, [s * 3.1, 1.35, 0]);
    put(B(0.95, 0.2, 0.95), 0xe2d9c6, [s * 3.1, 2.8, 0], scene, INK_S);
  }
  // 닫힌 쌍문: 둥근 윗선을 따라 살을 세운다
  const iron = 0x262d3a;
  for (let i = 0; i <= 26; i++) {
    const x = -2.6 + i * 0.2;
    const h = 1.9 + Math.cos((x / 2.7) * Math.PI * 0.5) * 0.45;
    put(B(0.06, h, 0.06), iron, [x, h / 2 + 0.05, 0], scene, null);
  }
  for (const y of [0.25, 1.0, 1.75]) put(B(5.3, 0.1, 0.08), iron, [0, y, 0], scene, null);
  put(B(0.08, 2.3, 0.1), iron, [0, 1.15, 0], scene, null);
  // 경비실
  const booth = new THREE.Group();
  booth.position.set(5.6, 0, 0.6);
  scene.add(booth);
  put(B(2.2, 2.2, 1.9), 0xc8b59a, [0, 1.1, 0], booth);
  const roof = put(new THREE.ConeGeometry(1.85, 0.9, 4), 0x5b5f6b, [0, 2.65, 0], booth);
  roof.rotation.y = Math.PI / 4;
  const win = new THREE.Mesh(
    B(1.3, 0.8, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x6f8fb0, emissive: 0x2a3d5a, roughness: 0.2 }),
  );
  win.position.set(0, 1.45, 0.97);
  booth.add(win);
  put(B(1.5, 0.08, 0.35), 0xe2d9c6, [0, 1.0, 1.1], booth, INK_S);
  put(B(0.5, 0.65, 0.04), 0xfff8e6, [-0.25, 1.38, 1.13], booth, INK_S); // 출입 명단

  // ---------- 학교 건물 ----------
  const school = new THREE.Group();
  school.position.set(0, 0, -17);
  scene.add(school);
  put(B(24, 7.2, 5), 0xc77d5c, [0, 3.6, 0], school);
  put(B(6, 8.4, 5.4), 0xd28a68, [0, 4.2, 0.3], school);
  const gable = put(
    new THREE.CylinderGeometry(3.3, 3.3, 5.4, 3, 1),
    0xe6dccb,
    [0, 8.9, 0.3],
    school,
  );
  gable.rotation.set(Math.PI / 2, 0, Math.PI / 2);
  gable.scale.set(1, 1, 0.42);
  for (let r = 0; r < 3; r++)
    for (let c = -5; c <= 5; c++) {
      if (Math.abs(c) <= 1 && r === 0) continue;
      put(
        B(1.3, 1.2, 0.1),
        0xeef3f6,
        [c * 2.05, 1.5 + r * 2.2, 2.55 + (Math.abs(c) <= 1 ? 0.25 : 0)],
        school,
        INK_S,
      );
      put(
        B(1.1, 1.0, 0.1),
        0x7d9bb8,
        [c * 2.05, 1.5 + r * 2.2, 2.6 + (Math.abs(c) <= 1 ? 0.25 : 0)],
        school,
        null,
      );
    }
  put(B(2.2, 2.4, 0.2), 0x6a4a3a, [0, 1.2, 2.95], school);

  // ---------- 나무와 길 건너 집 ----------
  const tree = (x: number, z: number, s: number) => {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    t.scale.setScalar(s);
    scene.add(t);
    put(new THREE.CylinderGeometry(0.16, 0.24, 2.2, 7), 0x6b4a33, [0, 1.1, 0], t);
    for (const [bx, by, bz, r] of [
      [0, 2.7, 0, 1.15],
      [0.7, 2.3, 0.2, 0.8],
      [-0.7, 2.4, -0.1, 0.85],
      [0.1, 3.4, 0.1, 0.8],
    ] as const) {
      // 면마다 각지게 보이도록 꼭짓점을 나눈다
      const leaf = new THREE.IcosahedronGeometry(r, 0);
      leaf.computeVertexNormals();
      put(leaf, 0x6e9a5a, [bx, by, bz], t, INK_S);
    }
  };
  for (const [x, z, s] of [
    [-9, -2.5, 1.4],
    [9.5, -3, 1.3],
    [-15, -4, 1.6],
    [15, -1.5, 1.2],
    [-4.5, -10, 1],
    [5, -11, 1.1],
    [-7, 12.5, 1.1],
    [8, 12.8, 1],
  ] as const)
    tree(x, z, s);
  const house = (x: number, c: number) => {
    const h = new THREE.Group();
    h.position.set(x, 0, 14.5);
    scene.add(h);
    put(B(4, 2.6, 3), c, [0, 1.3, 0], h);
    const r = put(new THREE.CylinderGeometry(2.4, 2.4, 3.2, 3, 1), 0x5d6475, [0, 3.05, 0], h);
    r.rotation.set(Math.PI / 2, 0, Math.PI / 2);
    r.scale.set(1, 1, 0.45);
    put(B(0.8, 0.8, 0.1), 0x7d9bb8, [-0.9, 1.5, -1.55], h, INK_S);
    put(B(0.8, 1.4, 0.1), 0x8a5a3c, [0.9, 0.7, -1.55], h, INK_S);
  };
  for (const [x, c] of [
    [-13, 0xe8d9b5],
    [-7.5, 0xc9d6c0],
    [-2, 0xe6c7b0],
    [3.5, 0xd9dfe8],
    [9, 0xeadcae],
    [14.5, 0xd8c3c9],
  ] as const)
    house(x, c);

  // ---------- 인물: 하루와 솔(둥근 장난감 인형) ----------
  const SKIN = 0xf6d9bd;
  const kid = (o: {
    size: number;
    coat: number;
    pants: number;
    shoes: number;
    hood?: number;
    hair: number;
  }) => {
    const g = new THREE.Group();
    const body = new THREE.Group();
    body.scale.setScalar(o.size);
    g.add(body);
    const legs: THREE.Group[] = [];
    for (const s of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(s * 0.1, 0.5, 0);
      body.add(leg);
      put(new THREE.CapsuleGeometry(0.075, 0.3, 4, 10), o.pants, [0, -0.22, 0], leg, INK_S);
      put(new THREE.SphereGeometry(0.1, 12, 8), o.shoes, [0, -0.45, 0.04], leg, INK_S).scale.set(
        1,
        0.6,
        1.4,
      );
      legs.push(leg);
    }
    put(new THREE.CapsuleGeometry(0.21, 0.32, 4, 14), o.coat, [0, 0.78, 0], body);
    const arms: THREE.Group[] = [];
    for (const s of [-1, 1]) {
      const arm = new THREE.Group();
      arm.position.set(s * 0.25, 0.92, 0);
      arm.rotation.z = s * 0.25;
      body.add(arm);
      put(new THREE.CapsuleGeometry(0.06, 0.28, 4, 8), o.coat, [0, -0.18, 0], arm, INK_S);
      put(new THREE.SphereGeometry(0.06, 10, 8), SKIN, [0, -0.37, 0], arm, INK_S);
      arms.push(arm);
    }
    const head = new THREE.Group();
    head.position.y = 1.32;
    body.add(head);
    put(new THREE.SphereGeometry(0.27, 24, 18), SKIN, [0, 0, 0], head);
    for (const s of [-1, 1]) {
      put(
        new THREE.SphereGeometry(0.035, 10, 8),
        INK,
        [s * 0.09, 0.01, 0.245],
        head,
        null,
      ).scale.set(1, 1.35, 0.5);
      put(
        new THREE.SphereGeometry(0.04, 10, 8),
        0xf0a0a0,
        [s * 0.15, -0.07, 0.21],
        head,
        null,
      ).scale.set(1, 0.6, 0.4);
    }
    return { g, body, head, legs, arms };
  };
  const haru = kid({ size: 1, coat: 0x3b4a7a, pants: 0x55607a, shoes: 0xeeeeee, hair: 0x15161c });
  // 단발머리와 앞머리, 연필 핀
  const hair = put(
    new THREE.SphereGeometry(0.3, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.42),
    0x15161c,
    [0, 0.02, -0.02],
    haru.head,
  );
  hair.scale.set(1.02, 1.05, 1.02);
  put(
    // 얼굴 앞(±54°)은 비우고 옆과 뒤만 감싼다
    new THREE.CylinderGeometry(0.31, 0.29, 0.28, 24, 1, true, Math.PI * 0.3, Math.PI * 1.4),
    0x15161c,
    [0, -0.12, -0.02],
    haru.head,
    null, // 열린 원통은 윤곽선 복제본이 안쪽에서 보여 얼굴을 가린다
  ).material = new THREE.MeshToonMaterial({
    color: 0x15161c,
    gradientMap: grad,
    side: THREE.DoubleSide,
  });
  const pencil = put(
    new THREE.CylinderGeometry(0.018, 0.018, 0.26, 8),
    0xf2c14e,
    [0.24, 0.1, 0.02],
    haru.head,
    INK_S,
  );
  pencil.rotation.z = 0.9;
  put(new THREE.BoxGeometry(0.16, 0.1, 0.02), 0xfff8e6, [0.09, 0.92, 0.21], haru.body, INK_S); // 이름표
  const sol = kid({ size: 0.72, coat: 0xf3c232, pants: 0xf3c232, shoes: 0xd0473b, hair: 0x4a3423 });
  put(
    new THREE.SphereGeometry(0.3, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.4),
    0xf3c232,
    [0, 0.05, -0.05],
    sol.head,
  );
  put(B(0.32, 0.36, 0.14), 0x4f7fc0, [0, 0.86, -0.24], sol.body); // 가방
  haru.g.position.set(-7, 0, 1.6);
  sol.g.position.set(-7.8, 0, 1.7);
  scene.add(haru.g, sol.g);

  // ---------- 도트: 남색 물방울 ----------
  const dot = new THREE.Group();
  const dotBody = new THREE.Group();
  dot.add(dotBody);
  const navy = 0x27356b;
  put(new THREE.SphereGeometry(0.36, 28, 20), navy, [0, 0.5, 0], dotBody);
  put(new THREE.ConeGeometry(0.3, 0.5, 28, 1, true), navy, [0, 0.95, 0], dotBody).scale.set(
    1,
    1,
    1,
  );
  const eyes: THREE.Mesh[] = [];
  for (const s of [-1, 1]) {
    put(
      new THREE.SphereGeometry(0.075, 14, 10),
      0xfff8e6,
      [s * 0.12, 0.6, 0.3],
      dotBody,
      INK_S,
    ).scale.set(1, 1.2, 0.5);
    const e = put(
      new THREE.SphereGeometry(0.035, 10, 8),
      INK,
      [s * 0.12, 0.59, 0.34],
      dotBody,
      null,
    );
    eyes.push(e);
    put(
      new THREE.SphereGeometry(0.05, 10, 8),
      0xf2a6a6,
      [s * 0.2, 0.47, 0.29],
      dotBody,
      null,
    ).scale.set(1, 0.5, 0.4);
  }
  const glow = new THREE.PointLight(0x9fd0ff, 0, 4);
  glow.position.set(0, 0.7, 0.4);
  dot.add(glow);
  const dotShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.34, 24),
    new THREE.MeshBasicMaterial({
      color: 0x0b1020,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    }),
  );
  dotShadow.rotation.x = -Math.PI / 2;
  dotShadow.position.y = 0.02;
  dot.add(dotShadow);
  dot.position.set(4.4, 0, 2.2);
  scene.add(dot);

  const stepRain = rain(scene, 1800, 22);

  // ---------- 조작 ----------
  const keys = new Set<string>();
  const kd = (e: KeyboardEvent) => keys.add(e.key.toLowerCase());
  const ku = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
  window.addEventListener("keydown", kd);
  window.addEventListener("keyup", ku);
  const ray = new THREE.Raycaster();
  let target: THREE.Vector3 | null = null;
  let pending: SpotId | null = null;
  const tap = (e: PointerEvent) => {
    if (live.current.phase !== "look") return;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(
      new THREE.Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1,
      ),
      camera,
    );
    const hit = ray.intersectObject(ground)[0];
    if (hit) {
      target = hit.point.setY(0);
      pending = null;
    }
  };
  canvas.addEventListener("pointerdown", tap);
  const HOME = { haru: new THREE.Vector3(0.6, 0, 1.4), sol: new THREE.Vector3(-0.35, 0, 1.55) };
  const STAND: Record<SpotId, THREE.Vector3> = {
    tag: new THREE.Vector3(0.75, 0, 2.35),
    bag: new THREE.Vector3(-0.6, 0, 2.5),
    list: new THREE.Vector3(5.2, 0, 2.3),
  };
  const spotAt: Record<string, THREE.Vector3 | null> = {
    tag: new THREE.Vector3(0.7, 1.15, 1.6),
    bag: new THREE.Vector3(-0.35, 0.75, 1.3),
    list: new THREE.Vector3(5.35, 1.55, 1.75),
  };
  const goTo = (id: SpotId) => {
    target = STAND[id].clone();
    pending = id;
  };

  let lastKey = "";
  let since = 0;
  const v = new THREE.Vector3();
  const walk = (
    k: ReturnType<typeof kid>,
    to: THREE.Vector3,
    dt: number,
    t: number,
    speed = 1.3,
  ) => {
    v.subVectors(to, k.g.position).setY(0);
    const d = v.length();
    const moving = d > 0.05;
    if (moving) {
      k.g.position.addScaledVector(v.normalize(), Math.min(d, speed * dt));
      k.g.rotation.y = Math.atan2(v.x, v.z);
    } else
      k.g.rotation.y +=
        (Math.atan2(dot.position.x - k.g.position.x, dot.position.z - k.g.position.z) -
          k.g.rotation.y) *
        0.05;
    const sw = moving ? Math.sin(t * 9) * 0.5 : 0;
    k.legs[0]!.rotation.x = sw;
    k.legs[1]!.rotation.x = -sw;
    k.arms[0]!.rotation.x = -sw * 0.8;
    k.arms[1]!.rotation.x = sw * 0.8;
    k.body.position.y = moving ? Math.abs(Math.sin(t * 9)) * 0.04 : Math.sin(t * 1.5) * 0.008;
  };

  const stop = loop(canvas, renderer, camera, scene, (dt, t) => {
    const g = live.current;
    if (g.key !== lastKey) {
      lastKey = g.key;
      since = 0;
      const shot = SHOT[g.key];
      if (shot) cam.to(shot[0], shot[1], shot[2] ?? 1.6);
    }
    since += dt;
    const n = Number(g.key.replace(/\D/g, "")) || 0;
    const introAt = g.key.startsWith("intro") ? n : 99;

    // 아이들이 왼쪽 보도에서 걸어와 교문 앞에 선다
    const arrive = introAt >= 1;
    walk(haru, arrive ? HOME.haru : haru.g.position, dt, t);
    walk(sol, arrive ? HOME.sol : sol.g.position, dt, t, 1.25);
    if (introAt > 1 && haru.g.position.distanceTo(HOME.haru) > 0.06) {
      haru.g.position.copy(HOME.haru);
      sol.g.position.copy(HOME.sol);
    }
    // 솔이는 춥다
    if (!g.looked.includes("bag")) sol.body.rotation.z = Math.sin(t * 40) * 0.02;
    else sol.body.rotation.z = 0;

    // 도트: 이야기 중에는 정해진 자리로, 살펴보기 때는 내가 움직인다
    let to: THREE.Vector3 | null = null;
    if (introAt >= 2 && introAt < 99) to = new THREE.Vector3(1.0, 0, 2.9);
    if (g.phase === "look") {
      const ix =
        (keys.has("arrowright") || keys.has("d") ? 1 : 0) -
        (keys.has("arrowleft") || keys.has("a") ? 1 : 0);
      const iz =
        (keys.has("arrowdown") || keys.has("s") ? 1 : 0) -
        (keys.has("arrowup") || keys.has("w") ? 1 : 0);
      if (ix || iz) {
        target = null;
        pending = null;
        v.set(ix, 0, iz).normalize();
        dot.position.addScaledVector(v, 2.4 * dt);
        dot.rotation.y = Math.atan2(v.x, v.z);
      }
      to = target;
      // 가까이 가면 물음표가 열린다
      for (const id of ["tag", "bag", "list"] as SpotId[])
        if (
          !g.looked.includes(id) &&
          dot.position.distanceTo(STAND[id]) < 0.45 &&
          (pending === id || (!target && (ix || iz)))
        ) {
          pending = null;
          target = null;
          g.lookAt(id);
          break;
        }
    }
    if (to) {
      v.subVectors(to, dot.position).setY(0);
      const d = v.length();
      if (d > 0.04) {
        dot.position.addScaledVector(v.normalize(), Math.min(d, 2.4 * dt));
        dot.rotation.y += (Math.atan2(v.x, v.z) - dot.rotation.y) * 0.2;
      } else if (g.phase === "look" && pending) {
        const id = pending;
        pending = null;
        target = null;
        g.lookAt(id);
      }
    }
    dot.position.x = THREE.MathUtils.clamp(dot.position.x, -12, 12);
    dot.position.z = THREE.MathUtils.clamp(dot.position.z, 0.7, 10);
    // 말할 때 마주 보기
    if (!to && g.phase !== "look")
      dot.rotation.y +=
        (Math.atan2(haru.g.position.x - dot.position.x, haru.g.position.z - dot.position.z) -
          dot.rotation.y) *
        0.08;
    dotBody.position.y = 0.12 + Math.sin(t * 3) * 0.05;
    dotShadow.scale.setScalar(1 - Math.sin(t * 3) * 0.08);
    const alarm = g.line?.who === "화면" ? 1 : 0;
    glow.intensity += ((alarm ? 6 : g.line?.who === "도트" ? 2 : 0) - glow.intensity) * 0.15;
    glow.color.set(alarm ? 0xff8a7a : 0x9fd0ff);
    for (const e of eyes) e.scale.y = Math.sin(t * 2.3) > 0.97 ? 0.15 : 1.35;

    const seen = g.clue ? spotAt[g.clue] : null;
    if (g.phase === "clue" && seen) {
      // 살펴보는 것을 비스듬히 가까이서(도트가 가리지 않게 옆에서)
      cam.to([seen.x - 0.9, seen.y + 0.75, seen.z + 3.1], [seen.x, seen.y - 0.35, seen.z], 2.5);
    } else if (g.phase === "look") {
      const p = dot.position;
      cam.to([p.x + 0.4, 3, p.z + 4.2], [p.x * 0.7, 0.7, p.z - 0.9], 3);
    }
    pinSpots(root, camera, g.phase === "look" ? spotAt : {});
    cam.step(dt, 0);
    stepRain(dt, camera.position);
  });
  return {
    goTo,
    stop: () => {
      stop();
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
      canvas.removeEventListener("pointerdown", tap);
    },
  };
}
