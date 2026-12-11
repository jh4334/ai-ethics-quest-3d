import * as THREE from "three";

import { img } from "@/haru/img";

/** 그림 파일을 불러와 흰 종이 테두리(스티커)를 두른 텍스처로 만든다. */
export function sticker(
  file: string,
  border = 10,
): Promise<{ tex: THREE.Texture; aspect: number }> {
  return new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      const p = border * 2;
      const c = document.createElement("canvas");
      c.width = im.width + p * 2;
      c.height = im.height + p * 2;
      const x = c.getContext("2d")!;
      // 테두리: 그림을 둥글게 여러 번 찍은 뒤 흰색으로 채운다
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 12)
        x.drawImage(im, p + Math.cos(a) * border, p + Math.sin(a) * border);
      x.globalCompositeOperation = "source-in";
      x.fillStyle = "#fffaf0";
      x.fillRect(0, 0, c.width, c.height);
      x.globalCompositeOperation = "source-over";
      x.drawImage(im, p, p);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      ok({ tex, aspect: c.width / c.height });
    };
    im.src = img(file);
  });
}

/** 바닥에 서는 종이 인물. 발이 원점, 높이 h. */
export function card(file: string, h: number, opts: { border?: number; shadow?: boolean } = {}) {
  const g = new THREE.Group();
  const hinge = new THREE.Group(); // 이 축으로 눕혔다 세운다(팝업)
  g.add(hinge);
  const mat = new THREE.MeshBasicMaterial({
    transparent: true,
    alphaTest: 0.04,
    side: THREE.DoubleSide,
    fog: true,
  });
  const geo = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.set(h * 0.6, h, 1);
  hinge.add(mesh);
  void sticker(file, opts.border ?? 10).then(({ tex, aspect }) => {
    mat.map = tex;
    mat.needsUpdate = true;
    mesh.scale.set(h * aspect, h, 1);
  });
  if (opts.shadow !== false) {
    const s = new THREE.Mesh(
      new THREE.CircleGeometry(0.5, 24),
      new THREE.MeshBasicMaterial({
        color: 0x0b1020,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      }),
    );
    s.rotation.x = -Math.PI / 2;
    s.position.y = 0.01;
    s.scale.set(h * 0.28, h * 0.12, 1);
    g.add(s);
  }
  const swap = (file: string) =>
    void sticker(file, opts.border ?? 10).then(({ tex, aspect }) => {
      mat.map?.dispose();
      mat.map = tex;
      mat.needsUpdate = true;
      mesh.scale.set(h * aspect, h, 1);
    });
  return { g, hinge, mesh, mat, swap };
}

/** 카메라 주위에 내리는 비 */
export function rain(
  scene: THREE.Scene,
  n = 1400,
  area = 24,
  color = 0xcfd8e6,
  areaZ = area,
  top = 12,
) {
  const pos = new Float32Array(n * 6);
  const seed = () =>
    [(Math.random() - 0.5) * area, Math.random() * top, (Math.random() - 0.5) * areaZ] as const;
  for (let i = 0; i < n; i++) {
    const [x, y, z] = seed();
    pos.set([x, y, z, x + 0.04, y - 0.45, z], i * 6);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  scene.add(lines);
  return (dt: number, at: THREE.Vector3) => {
    for (let i = 0; i < n; i++) {
      const j = i * 6;
      let y = pos[j + 1]! - 16 * dt;
      if (y < 0) y += top;
      pos[j + 1] = y;
      pos[j + 4] = y - 0.45;
    }
    geo.attributes["position"]!.needsUpdate = true;
    lines.position.set(at.x, 0, at.z);
  };
}

/** 목표 위치·시선으로 부드럽게 따라가는 카메라 */
export function rig(
  camera: THREE.PerspectiveCamera,
  pos: THREE.Vector3Tuple,
  look: THREE.Vector3Tuple,
) {
  const want = { pos: new THREE.Vector3(...pos), look: new THREE.Vector3(...look) };
  const cur = { look: new THREE.Vector3(...look) };
  camera.position.copy(want.pos);
  camera.lookAt(cur.look);
  let speed = 1.6;
  return {
    to(p: THREE.Vector3Tuple, l: THREE.Vector3Tuple, s = 1.6) {
      want.pos.set(...p);
      want.look.set(...l);
      speed = s;
    },
    step(dt: number, sway = 0) {
      const k = 1 - Math.exp(-speed * dt);
      camera.position.lerp(want.pos, k);
      cur.look.lerp(want.look, k);
      camera.lookAt(cur.look.x + sway, cur.look.y + sway * 0.4, cur.look.z);
    },
  };
}

/** data-spot 단추를 3D 위치에 붙인다 */
export function pinSpots(
  root: HTMLElement,
  camera: THREE.Camera,
  at: Record<string, THREE.Vector3 | null>,
) {
  const v = new THREE.Vector3();
  root.querySelectorAll<HTMLElement>("[data-spot]").forEach((el) => {
    const p = at[el.dataset["spot"] ?? ""];
    if (!p) {
      el.classList.add("off");
      return;
    }
    v.copy(p).project(camera);
    const off = v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1;
    el.classList.toggle("off", off);
    el.style.left = `${(v.x * 0.5 + 0.5) * 100}%`;
    el.style.top = `${(-v.y * 0.5 + 0.5) * 100}%`;
  });
}

/** 캔버스 크기 맞추기와 렌더 루프. 정리 함수를 돌려준다. */
export function loop(
  canvas: HTMLCanvasElement,
  renderer: THREE.WebGLRenderer,
  camera: THREE.PerspectiveCamera,
  scene: THREE.Scene,
  tick: (dt: number, t: number) => void,
) {
  let raf = 0;
  let last = performance.now();
  const fit = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  };
  fit();
  window.addEventListener("resize", fit);
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    tick(dt, now / 1000);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", fit);
    renderer.dispose();
  };
}

export const ease = {
  outBack: (t: number) => {
    const c = 1.7;
    const u = t - 1;
    return 1 + (c + 1) * u * u * u + c * u * u;
  },
  inOut: (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
};
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
