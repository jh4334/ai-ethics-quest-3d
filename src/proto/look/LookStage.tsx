import { useEffect, useRef } from "react";
import * as THREE from "three";

import { img } from "@/haru/img";
import { card, clamp01, ease, loop, pinSpots, rain, rig } from "./kit";
import { useLook } from "./look";
import { LookUI } from "./LookUI";

type V3 = THREE.Vector3Tuple;
/** 장면 박자마다 카메라 자리와 시선 */
const SHOT: Record<string, [V3, V3, number?]> = {
  intro0: [[0, 3.4, 14], [0, 2, 0], 0.5],
  intro1: [
    [0.2, 2.3, 8],
    [0, 1.7, -1],
  ],
  intro2: [
    [-1.3, 2.1, 6.3],
    [1.1, 1.3, -1],
  ],
  intro3: [
    [-0.9, 2.2, 6.8],
    [0.8, 1.6, -1],
  ],
  intro4: [
    [0.9, 1.7, 4.4],
    [0.4, 1.2, -0.6],
  ],
  intro5: [
    [0, 2.2, 6.8],
    [0, 1.4, -0.6],
  ],
  look: [
    [0, 2.2, 6.8],
    [0, 1.4, -0.6],
  ],
  "clue-tag": [
    [0.7, 1.2, 3],
    [0.5, 0.8, -0.6],
  ],
  "clue-bag": [
    [-0.9, 1.1, 3],
    [-0.6, 0.7, -0.6],
  ],
  outro0: [
    [2.6, 1.8, 4.2],
    [1.8, 1.1, -1.2],
  ],
  outro1: [
    [3.2, 2.5, 6],
    [0, 1.3, -1],
  ],
  outro2: [[0, 3.6, 15], [0, 2, 0], 0.6],
  done: [[0, 3.6, 15], [0, 2, 0], 0.6],
};

/** 1안: 종이 무대. 깊이를 준 교문 그림 앞에 막대 인형처럼 인물이 올라온다. */
export default function LookStage() {
  const g = useLook();
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const live = useRef(g);
  live.current = g;

  useEffect(() => {
    if (!canvas.current || !root.current) return;
    return buildStage(canvas.current, root.current, live);
  }, []);

  return (
    <div className="pg pg-3d" ref={root} data-phase={g.phase} data-testid="look1">
      <canvas ref={canvas} className="pg-canvas" />
      {g.line?.who === "화면" && <div className="lk-screen">{g.line.say}</div>}
      <LookUI g={g} here="#/look1" spots={["tag", "bag"]} hint="물음표를 눌러 살펴보자." />
    </div>
  );
}

function buildStage(
  canvas: HTMLCanvasElement,
  root: HTMLElement,
  live: { current: ReturnType<typeof useLook> },
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x15182a);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  const cam = rig(camera, SHOT["intro0"]![0], SHOT["intro0"]![1]);

  // ---------- 방과 조명 ----------
  scene.add(new THREE.HemisphereLight(0xffe9c7, 0x20243a, 0.7));
  const lamp = new THREE.SpotLight(0xffd59a, 90, 30, 0.55, 0.6, 1.4);
  lamp.position.set(-3, 9, 8);
  lamp.target.position.set(0, 1.5, 0);
  lamp.castShadow = true;
  scene.add(lamp, lamp.target);
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a3c, roughness: 0.7 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x4a2f22, roughness: 0.8 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xf3e6c8, roughness: 0.95 });
  const box = (
    w: number,
    h: number,
    d: number,
    m: THREE.Material,
    x: number,
    y: number,
    z: number,
  ) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    o.castShadow = o.receiveShadow = true;
    scene.add(o);
    return o;
  };
  // 책상
  box(26, 0.4, 14, darkWood, 0, -1.25, 1);

  // ---------- 무대 틀(무대 입구 8 x 4.5, 바닥 y=0, 입구 z=0) ----------
  box(10.4, 0.9, 0.5, wood, 0, 5.0, 0.1); // 위 틀
  box(1.1, 6.4, 0.5, wood, -4.65, 1.95, 0.1); // 왼쪽 기둥
  box(1.1, 6.4, 0.5, wood, 4.65, 1.95, 0.1);
  box(10.4, 1.4, 0.5, wood, 0, -0.35, 0.15); // 앞턱(인물 아래를 가린다)
  box(8.2, 0.08, 0.06, cream, 0, 0.36, 0.42); // 앞턱 위 종이 띠
  box(8.6, 0.12, 0.6, cream, 0, 4.56, 0.2);
  box(10.4, 6.8, 0.3, darkWood, 0, 2.0, -4.3); // 뒤판
  for (const s of [-1, 1]) box(0.3, 6.6, 4.4, darkWood, s * 5.05, 2.0, -2.1); // 옆판
  // 커튼: 주름 진 남색 천
  const curtainGeo = new THREE.PlaneGeometry(1.3, 4.6, 24, 1);
  const cp = curtainGeo.attributes["position"]!;
  for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 14) * 0.06);
  curtainGeo.computeVertexNormals();
  const cloth = new THREE.MeshStandardMaterial({
    color: 0x2b3a6b,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  for (const s of [-1, 1]) {
    const c = new THREE.Mesh(curtainGeo, cloth);
    c.position.set(s * 3.55, 2.3, 0.02);
    scene.add(c);
  }
  // 위 장식(노란 연필 띠, 톱니 모양)
  const valGeo = new THREE.PlaneGeometry(8.4, 0.55, 40, 1);
  const vp = valGeo.attributes["position"]!;
  for (let i = 0; i < vp.count; i++)
    if (vp.getY(i) < 0) vp.setY(i, -0.27 - Math.abs(Math.sin(vp.getX(i) * 3.8)) * 0.16);
  const val = new THREE.Mesh(
    valGeo,
    new THREE.MeshStandardMaterial({ color: 0xf2c14e, roughness: 0.8, side: THREE.DoubleSide }),
  );
  val.position.set(0, 4.3, 0.06);
  scene.add(val);

  // ---------- 배경 그림: 깊이 지도로 입체를 준다 ----------
  const C0 = new THREE.Vector3(0, 2.25, 7);
  const FAR = 11;
  const HP = 7.6;
  const WP = (HP * 16) / 9;
  const dist = (d: number) => FAR - 3.2 * d; // d=0 → 11, d=1 → 7.8
  const SX = 160;
  const SY = 90;
  const bgGeo = new THREE.PlaneGeometry(1, 1, SX, SY);
  const bgMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const bg = new THREE.Mesh(bgGeo, bgMat);
  bg.frustumCulled = false;
  scene.add(bg);
  const placePicture = (depth: (u: number, v: number) => number) => {
    const p = bgGeo.attributes["position"]!;
    const uv = bgGeo.attributes["uv"]!;
    const dir = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i);
      const v = uv.getY(i);
      dir.set((u - 0.5) * WP, (v - 0.5) * HP, -FAR).divideScalar(FAR);
      const q = dir.multiplyScalar(dist(depth(u, 1 - v))).add(C0);
      p.setXYZ(i, q.x, q.y, q.z);
    }
    p.needsUpdate = true;
  };
  placePicture(() => 0);
  new THREE.TextureLoader().load(img("bg_gate.jpg"), (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    bgMat.map = t;
    bgMat.needsUpdate = true;
  });
  const dm = new Image();
  dm.onload = () => {
    const c = document.createElement("canvas");
    c.width = 320;
    c.height = 180;
    const x = c.getContext("2d")!;
    x.drawImage(dm, 0, 0, c.width, c.height);
    const px = x.getImageData(0, 0, c.width, c.height).data;
    placePicture((u, v) => {
      const ix = Math.min(c.width - 1, Math.round(u * (c.width - 1)));
      const iy = Math.min(c.height - 1, Math.round(v * (c.height - 1)));
      return px[(iy * c.width + ix) * 4]! / 255;
    });
  };
  dm.src = img("bg_gate_depth.png");

  // ---------- 막대 인형 ----------
  const stick = (parent: THREE.Object3D, h: number) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, h, 8), darkWood);
    s.position.y = -h / 2 + 0.05;
    parent.add(s);
  };
  const haru = card("haru_wary.webp", 2.05, { shadow: false, border: 12 });
  const sol = card("sol_cold.webp", 1.3, { shadow: false, border: 14 });
  const dot = card("body_dot_happy.webp", 1.35, { shadow: false, border: 14 });
  for (const c of [haru, sol, dot]) {
    stick(c.hinge, 2.2);
    scene.add(c.g);
  }
  const POS = {
    haru: new THREE.Vector3(0.55, -0.22, -0.6),
    sol: new THREE.Vector3(-0.7, 0.12, -0.5),
  };
  haru.g.position.copy(POS.haru).setY(-3);
  sol.g.position.copy(POS.sol).setY(-3);
  dot.g.position.set(6.5, 0.15, -1.2);

  const stepRain = rain(scene, 500, 7.6, 0xd7e1ef, 3.6, 4.3);
  const spotAt: Record<string, THREE.Vector3 | null> = { tag: null, bag: null, list: null };

  let lastKey = "";
  let since = 0;
  let dotFace = "happy";
  let solFace = "cold";
  return loop(canvas, renderer, camera, scene, (dt, t) => {
    const g = live.current;
    if (g.key !== lastKey) {
      lastKey = g.key;
      since = 0;
      const shot = SHOT[g.key] ?? SHOT["look"]!;
      cam.to(shot[0], shot[1], shot[2] ?? 1.6);
    }
    since += dt;
    const k = g.key;
    const n = (s: string) => Number(s.replace(/\D/g, "")) || 0;
    const introAt = k.startsWith("intro") ? n(k) : k.startsWith("outro") || k === "done" ? 99 : 6;

    // 아이들이 앞턱 뒤에서 올라온다
    const rise = (o: { g: THREE.Group }, home: THREE.Vector3, delay: number) => {
      const p = introAt >= 1 ? ease.outBack(clamp01((introAt > 1 ? 9 : since - delay) / 0.9)) : 0;
      o.g.position.set(home.x, THREE.MathUtils.lerp(-3, home.y, p), home.z);
    };
    rise(haru, POS.haru, 0.2);
    rise(sol, POS.sol, 0.55);
    // 숨 쉬듯 흔들림, 솔이는 추워서 떤다
    haru.hinge.rotation.z = Math.sin(t * 1.3) * 0.015;
    sol.hinge.rotation.z = solFace === "cold" ? Math.sin(t * 40) * 0.012 : Math.sin(t * 1.6) * 0.02;
    // 도트가 오른쪽에서 굴러 들어온다
    const dotIn = introAt >= 2 ? ease.inOut(clamp01((introAt > 2 ? 9 : since) / 1.4)) : 0;
    dot.g.visible = introAt >= 2;
    dot.g.position.x = THREE.MathUtils.lerp(4.6, 1.95, dotIn);
    dot.g.position.y = 0.15 + Math.abs(Math.sin(t * 6)) * 0.05 * (dotIn < 1 ? 1 : 0.2);
    dot.hinge.rotation.z =
      dotIn < 1 && dotIn > 0 ? Math.sin(t * 12) * 0.08 : Math.sin(t * 2) * 0.02;
    const wantDot = introAt >= 3 ? "worried" : "happy";
    if (wantDot !== dotFace) {
      dotFace = wantDot;
      dot.swap(`body_dot_${wantDot}.webp`);
    }
    const wantSol = g.looked.includes("bag") ? "smile" : "cold";
    if (wantSol !== solFace && g.phase !== "clue") {
      solFace = wantSol;
      sol.swap(`sol_${wantSol}.webp`);
    }
    // 화면에 이름이 없다고 뜰 때 무대 조명이 차가워진다
    const cold = g.line?.who === "화면" ? 1 : 0;
    lamp.color.lerp(new THREE.Color(cold ? 0x9fc6ff : 0xffd59a), 1 - Math.exp(-3 * dt));

    spotAt["tag"] = new THREE.Vector3(0.62, 0.85, -0.5);
    spotAt["bag"] = new THREE.Vector3(-0.55, 0.62, -0.4);
    pinSpots(root, camera, spotAt);
    cam.step(dt, Math.sin(t * 0.4) * 0.05);
    stepRain(dt, new THREE.Vector3(0, 0, -2.3));
  });
}
