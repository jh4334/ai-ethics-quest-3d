import { useEffect, useRef } from "react";
import * as THREE from "three";

import { img } from "@/haru/img";
import { card, clamp01, ease, loop, pinSpots, rain } from "./kit";
import { useLook } from "./look";
import { LookUI } from "./LookUI";

/** 박자마다 고개 방향(도), 올려보기(도), 화각 */
const VIEW: Record<string, [yaw: number, pitch: number, fov: number]> = {
  intro0: [0, 4, 65],
  intro1: [0, 4, 65],
  intro2: [-6, 10, 62],
  intro3: [-6, 10, 62],
  intro4: [-9, 14, 52],
  intro5: [0, 4, 65],
  "clue-tag": [-9, 2, 38],
  "clue-bag": [12, -2, 40],
  "clue-list": [-34, 8, 34],
  outro0: [-4, 10, 58],
  outro1: [0, 4, 65],
  outro2: [0, 20, 75],
  done: [0, 20, 75],
};
const rad = THREE.MathUtils.degToRad;
const dir = (yaw: number) => new THREE.Vector3(-Math.sin(rad(yaw)), 0, -Math.cos(rad(yaw)));

/** 2안: 360° 방. 도트의 눈으로 교문 앞을 둘러본다. 끌어서 고개를 돌린다. */
export default function LookPano() {
  const g = useLook();
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const live = useRef(g);
  live.current = g;

  useEffect(() => {
    if (!canvas.current || !root.current) return;
    return buildPano(canvas.current, root.current, live);
  }, []);

  return (
    <div className="pg pg-3d lk-pano" ref={root} data-phase={g.phase} data-testid="look2">
      <canvas ref={canvas} className="pg-canvas" />
      <div className="lk-eye" aria-hidden="true" />
      {g.line?.who === "화면" && <div className="lk-screen">{g.line.say}</div>}
      <p className="lk-help">끌어서 둘러보기 · 뒤쪽은 임시 그림(생성 한도)</p>
      <LookUI
        g={g}
        here="#/look2"
        spots={["tag", "bag", "list"]}
        hint="끌어서 둘러보고 물음표를 눌러 살펴보자."
      />
    </div>
  );
}

function buildPano(
  canvas: HTMLCanvasElement,
  root: HTMLElement,
  live: { current: ReturnType<typeof useLook> },
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65, 1, 0.05, 100);
  camera.rotation.order = "YXZ";

  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(30, 96, 48),
    // 안쪽 면을 그린다. x를 뒤집어 그림이 거울처럼 보이지 않게 한다
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.BackSide }),
  );
  sphere.scale.x = -1;
  sphere.rotation.y = -Math.PI / 2;
  scene.add(sphere);
  new THREE.TextureLoader().load(img("pano_gate_tmp.jpg"), (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const m = sphere.material;
    m.map = t;
    m.needsUpdate = true;
  });

  // 도트(나)는 키가 작다. 눈높이 y=0, 땅 y=-0.9
  const haru = card("haru_wary.webp", 2.3, { shadow: false, border: 12 });
  const sol = card("sol_cold.webp", 1.05, { border: 14 });
  const HOME = {
    haru: dir(-9).multiplyScalar(2.1).setY(-1.75),
    sol: dir(13).multiplyScalar(2.3).setY(-0.9),
  };
  for (const [c, p] of [
    [haru, HOME.haru],
    [sol, HOME.sol],
  ] as const) {
    c.g.position.copy(p);
    c.g.lookAt(0, p.y, 0);
    scene.add(c.g);
  }
  const stepRain = rain(scene, 900, 9, 0xe2e9f3, 9, 5);

  // 끌어서 둘러보기
  const view = { yaw: 180, pitch: 4, fov: 65 };
  const want = { yaw: 180, pitch: 4, fov: 65 };
  let drag: { x: number; y: number } | null = null;
  const down = (e: PointerEvent) => {
    drag = { x: e.clientX, y: e.clientY };
  };
  const move = (e: PointerEvent) => {
    if (!drag) return;
    const k = view.fov / canvas.clientHeight;
    want.yaw += (e.clientX - drag.x) * k;
    want.pitch = THREE.MathUtils.clamp(want.pitch + (e.clientY - drag.y) * k, -4, 35);
    drag = { x: e.clientX, y: e.clientY };
  };
  const up = () => (drag = null);
  canvas.addEventListener("pointerdown", down);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);

  const spotAt: Record<string, THREE.Vector3 | null> = {
    tag: HOME.haru.clone().setY(-0.75),
    bag: HOME.sol.clone().setY(-0.45),
    list: dir(-34).multiplyScalar(14).setY(2.1),
  };

  let lastKey = "";
  let since = 0;
  let solFace = "cold";
  const stop = loop(canvas, renderer, camera, scene, (dt, t) => {
    const g = live.current;
    if (g.key !== lastKey) {
      lastKey = g.key;
      since = 0;
      const v = VIEW[g.key];
      if (v) {
        // 가장 가까운 쪽으로 돌도록 각도를 맞춘다
        const d = ((((v[0] - want.yaw) % 360) + 540) % 360) - 180;
        want.yaw += d;
        want.pitch = v[1];
        want.fov = v[2];
      } else want.fov = 65;
    }
    since += dt;
    // 첫 박자: 뒤를 보고 있다가 천천히 교문 쪽으로 돈다
    const k = 1 - Math.exp(-(g.key === "intro0" ? 0.7 : 2.2) * dt);
    view.yaw += (want.yaw - view.yaw) * k;
    view.pitch += (want.pitch - view.pitch) * k;
    view.fov += (want.fov - view.fov) * k;
    camera.rotation.set(rad(view.pitch), rad(view.yaw), 0);
    if (Math.abs(camera.fov - view.fov) > 0.01) {
      camera.fov = view.fov;
      camera.updateProjectionMatrix();
    }
    // 화면에 '명단에 없음'이 뜨면 시야가 살짝 흔들린다
    if (g.line?.who === "화면") camera.rotation.z = Math.sin(t * 50) * 0.004;

    const n = Number(g.key.replace(/\D/g, "")) || 0;
    const introAt = g.key.startsWith("intro") ? n : 99;
    const pop = (c: typeof haru, delay: number) => {
      const p = introAt >= 1 ? ease.outBack(clamp01((introAt > 1 ? 9 : since - delay) / 0.8)) : 0;
      c.hinge.scale.setScalar(Math.max(0.001, p));
    };
    pop(haru, 0.1);
    pop(sol, 0.45);
    haru.hinge.rotation.z = Math.sin(t * 1.3) * 0.012;
    sol.hinge.rotation.z = solFace === "cold" ? Math.sin(t * 40) * 0.01 : Math.sin(t * 1.6) * 0.02;
    const wantSol = g.looked.includes("bag") && g.phase !== "clue" ? "smile" : "cold";
    if (wantSol !== solFace) {
      solFace = wantSol;
      sol.swap(`sol_${wantSol}.webp`);
    }
    pinSpots(root, camera, spotAt);
    stepRain(dt, camera.position);
  });
  return () => {
    stop();
    canvas.removeEventListener("pointerdown", down);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
  };
}
