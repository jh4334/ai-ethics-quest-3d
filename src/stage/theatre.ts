import * as T from "three";
import { clamp01, ease, pinSpots, sticker } from "@/proto/look/kit";
import { spots, type Direction } from "./direction";
import { scenery } from "./scenery";

const home: Record<string, [number, number, number, number]> = {
  haru: [-0.65, -0.04, -0.41, 2.78],
  sol: [0.86, 0.43, -0.49, 1.96],
  dot: [2.24, 0.54, -0.58, 1.84],
};

function puppet(key: string, height: number) {
  const group = new T.Group();
  const paper = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  const face = new T.Mesh(
    paper,
    new T.MeshBasicMaterial({
      transparent: true,
      alphaTest: 0.04,
      side: T.DoubleSide,
    }),
  );
  const shadow = new T.Mesh(
    paper,
    new T.MeshBasicMaterial({
      color: 0x291a20,
      transparent: true,
      opacity: 0.21,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  shadow.position.set(0.056, -0.055, -0.035);
  const rod = new T.Mesh(
    new T.CylinderGeometry(0.03, 0.03, 2, 8),
    new T.MeshLambertMaterial({ color: 0x96512e }),
  );
  rod.position.set(0, -0.87, -0.025);
  group.add(rod, shadow, face);
  group.visible = false;
  if (key === "haru") {
    const badge = new T.Mesh(
      new T.BoxGeometry(0.43, 0.22, 0.018),
      new T.MeshBasicMaterial({ color: 0xffedbe }),
    );
    badge.position.set(0, 1.07, 0.022);
    badge.rotation.z = -0.1;
    const ink = new T.MeshBasicMaterial({ color: 0x757790 });
    for (const [x, y, w] of [
      [-0.045, 0.025, 0.23],
      [0.04, -0.035, 0.19],
    ] as const) {
      const mark = new T.Mesh(new T.PlaneGeometry(w, 0.023), ink);
      mark.position.set(x, y, 0.012);
      badge.add(mark);
    }
    group.add(badge);
  }
  return { group, face, shadow, height, src: "" };
}

/** 인형이 바뀔 때만 반 해상도로 번진 그림자를 만든다. */
function softShadow(source: HTMLCanvasElement) {
  const sheet = document.createElement("canvas");
  sheet.width = Math.ceil(source.width / 2);
  sheet.height = Math.ceil(source.height / 2);
  const p = sheet.getContext("2d")!;
  p.filter = "blur(4px)";
  p.drawImage(source, 0, 0, sheet.width, sheet.height);
  return new T.CanvasTexture(sheet);
}

// 한 묶음의 삼각형으로 빗방울 수와 폭을 함께 바꾼다.
function shower(scene: T.Scene) {
  const drops = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ color: 0xe1eeff, transparent: true, depthWrite: false }),
    360,
  );
  drops.frustumCulled = false;
  scene.add(drops);
  const seeds = Array.from(
    { length: drops.count },
    () => [Math.random() * 9 - 4.5, Math.random() * 5, Math.random()] as const,
  );
  const drop = new T.Object3D();
  drop.rotation.z = 0.115;
  return (time: number, level: number) => {
    drops.count = 90 + level * 90;
    drops.material.opacity = 0.28 + level * 0.06;
    for (let i = 0; i < drops.count; i++) {
      const [x, y, z] = seeds[i]!;
      const h = 5 - ((time * (3.8 + z * 2.6) + y) % 5);
      drop.position.set(x + 0.115 * h, h, -1.85 + 1.32 * z);
      drop.scale.set(0.008 + 0.004 * level, 0.105 + 0.14 * z + level * 0.055, 1);
      drop.updateMatrix();
      drops.setMatrixAt(i, drop.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;
  };
}

export function buildStage(canvas: HTMLCanvasElement, root: HTMLElement, initial: Direction) {
  const context = canvas.getContext("webgl2", { antialias: true, alpha: false });
  if (!context) return null;
  const renderer = new T.WebGLRenderer({ canvas, context, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene = new T.Scene();
  scene.background = new T.Color(0x151b33);
  const camera = new T.PerspectiveCamera(36, 1, 0.1, 60);
  const sky = new T.HemisphereLight(0xfff7ea, 0xb1a7bf, 1.84);
  const lamp = new T.SpotLight(0xffdfad, 52, 18, 0.72, 0.82, 1.35);
  lamp.position.set(-2, 6.5, 5.6);
  scene.add(sky, lamp, lamp.target);
  let dirty = true;
  const redraw = () => {
    dirty = true;
  };
  const { gate, book, clues } = scenery(scene, redraw);
  const rain = shower(scene);
  const actors = new Map<string, ReturnType<typeof puppet>>();
  for (const [name, pose] of Object.entries(home)) {
    const actor = puppet(name, pose[3]);
    actors.set(name, actor);
    scene.add(actor.group);
  }
  const pins = Object.fromEntries(
    Object.entries(spots).map(([id, pos]) => [id, new T.Vector3(...pos)]),
  );
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let disposed = false;
  let cue = initial;
  let elapsed = 0,
    departure = 0,
    rise = 0,
    dot = 0;
  const target = new T.Vector3();
  const tint = new T.Color();
  const cold = new T.Color(0xb3d3ff),
    warm = new T.Color(0xffdfad);
  const wash = new T.Color(0xb9d4fb),
    paper = new T.Color(0xfff9ef);
  const pos = new T.Vector3();
  let started = false;
  let turning = 0;

  // 새 그림이 늦게 도착해도 이전 표정이 덮어쓰지 않게 한다.
  function update(next: Direction) {
    cue = next;
    redraw();
    if (cue.opening) {
      rise = 0;
      dot = 0;
      started = false;
    }
    if (!cue.exit) departure = 0;
    if (cue.phase === "look") root.classList.add("s1-moving");
    clues.visible = cue.phase === "look" || cue.phase === "clue";
    for (const fig of cue.cast) {
      const actor = actors.get(fig.key)!;
      if (actor.src === fig.src) continue;
      actor.src = fig.src;
      void sticker(fig.src, 9).then(({ tex, aspect }) => {
        if (disposed || actor.src !== fig.src) {
          tex.dispose();
          return;
        }
        redraw();
        actor.face.material.map?.dispose();
        actor.shadow.material.map?.dispose();
        for (const mesh of [actor.face, actor.shadow]) {
          mesh.material.map =
            mesh === actor.face ? tex : softShadow(tex.image as HTMLCanvasElement);
          mesh.material.needsUpdate = true;
          // 도트의 원화는 오른쪽을 본다. 평소에는 왼쪽 아이들을 바라본다.
          mesh.scale.set(actor.height * aspect * (fig.key === "dot" ? -1 : 1), actor.height, 1);
        }
      });
    }
  }
  update(initial);
  const resize = () => {
    redraw();
    const w = Math.max(1, root.clientWidth),
      h = Math.max(1, root.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  motion.addEventListener("change", redraw);
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  resize();
  let last = performance.now(),
    raf = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const still = motion.matches;
    if (still ? !dirty : now - last < 1000 / 48) return;
    dirty = false;
    const dt = Math.min((now - last) / 1000, 0.09);
    last = now;
    if (!still) elapsed += dt;
    const t = still ? 0 : elapsed;
    const blend = still ? 1 : 1 - Math.exp(-dt * 4.1);
    const { shot, exit, focus } = cue;
    const [x, y, h, w] = shot;
    const distance = Math.max(h, w / camera.aspect) / (2 * Math.tan(Math.PI / 10));
    target.set(x, y, distance);
    pos.lerp(target, started ? blend : 1);
    started = true;
    camera.position.copy(pos);
    camera.updateMatrixWorld();
    if (cue.phase === "look") {
      pinSpots(root, camera, pins);
      root.classList.toggle("s1-moving", pos.distanceToSquared(target) > 0.12);
    }

    if (!cue.opening) rise = still ? 1 : Math.min(1, rise + dt * 0.85);
    dot = T.MathUtils.lerp(dot, Number(cue.dot), blend);
    if (exit) departure = still ? 1 : clamp01(departure + dt / exit.duration);
    const progress = ease.inOut(departure);
    const dark = exit?.action === "shut" ? progress : 0;
    const through = exit?.action === "pass" || exit?.action === "turn" || exit?.action === "alone";
    gate.open(through ? ease.inOut(clamp01(departure * 2.5)) : 0);
    lamp.target.position.x = T.MathUtils.lerp(lamp.target.position.x, cue.light, blend);
    lamp.target.position.y = 1.6;
    lamp.position.x = T.MathUtils.lerp(lamp.position.x, cue.light - 1.8, blend);
    lamp.color.lerp(cue.cold ? cold : warm, blend);
    lamp.intensity = 52 * (1 - dark);
    sky.intensity = 1.84 - dark * 1.56;
    tint
      .copy(cue.cold ? wash : paper)
      .multiplyScalar((1 - 0.032 * cue.rain) * (focus ? 0.83 : 1) * (1 - dark * 0.92));
    gate.paper.color.lerp(tint, blend);

    for (const fig of cue.cast) {
      const { group, face, shadow } = actors.get(fig.key)!;
      const [baseX, baseY, baseZ] = home[fig.key]!;
      const isDot = fig.key === "dot";
      const up = isDot
        ? dot
        : ease.outBack(clamp01((rise - (fig.key === "sol" ? 0.18 : 0)) / 0.82));
      const move = fig.exit ? progress : 0;
      const inside = fig.exit === "in" && through ? move : 0;
      const side = fig.exit === "left" ? -1 : fig.exit === "right" ? 1 : 0;
      const running = exit?.action === "run";
      const step = side && !still ? Math.sin(move * (running ? 30 : 21)) : 0;
      group.position.set(
        baseX * (1 - inside * 0.68) + move * side * 6.2 + (isDot ? (1 - dot) * 2.65 : 0),
        baseY - (1 - up) * (isDot ? 0.6 : 3.35) + Math.abs(step) * 0.09 - inside * 0.23,
        baseZ - inside * 1.26,
      );
      group.scale.setScalar(1 - inside * 0.52);
      group.rotation.z =
        step * 0.044 + (still ? 0 : Math.sin(t * (fig.key === "sol" ? 11 : 1.75)) * 0.013);
      if (isDot) {
        turning = cue.turn ? Math.min(1, turning + (still ? 1 : dt * 1.55)) : 0;
        group.rotation.y = Math.PI * ease.inOut(turning);
        shadow.visible = turning < 0.5;
      }
      const opacity = (isDot ? dot : 1) * (1 - clamp01((move - 0.67) * 3.1));
      group.visible = !!face.material.map && up > 0.01 && opacity > 0.025;
      face.material.opacity = opacity;
      shadow.material.opacity = opacity * 0.23;
      const bright = focus && focus !== fig.key ? 0.69 : 1;
      tint.copy(cue.cold ? wash : paper).multiplyScalar(bright * (1 - dark * 0.86));
      face.material.color.lerp(tint, blend);
    }
    book.visible = exit?.action === "run" && departure > 0.15;
    const fall = ease.inOut(clamp01((departure - 0.15) * 2));
    book.position.set(0.15 + fall * 0.65, 1.57 - fall * 0.85, -0.26);
    book.rotation.set(-fall * 0.54, 0, 0.35 - fall * 0.56);
    rain(t, cue.rain);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);
  return {
    update,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      motion.removeEventListener("change", redraw);
      gate.dispose();
      // 여러 인형이 공유하는 그림과 도형은 한 번씩만 반납한다.
      const geometries = new Set<T.BufferGeometry>();
      const materials = new Set<T.Material>();
      const textures = new Set<T.Texture>();
      scene.traverse((o) => {
        if (!(o instanceof T.Mesh)) return;
        if (o instanceof T.InstancedMesh) o.dispose();
        geometries.add(o.geometry);
        materials.add(o.material);
        if (o.material.map) textures.add(o.material.map);
      });
      for (const item of [...geometries, ...materials, ...textures]) item.dispose();
      renderer.dispose();
    },
  };
}
