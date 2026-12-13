import * as T from "three";
import { clamp01, ease, pinSpots } from "@/proto/look/kit";
import { caneShot, spots, type Direction } from "./direction";
import { scenery, gateSet, sheetSet, release } from "./scenery";
import { players } from "./puppets";
import { hallSet } from "./hall";
import { paperSet } from "./paperSet";
import { classroom, closingChair } from "./classroom";
import { passMs } from "./cane";

// 한 묶음의 삼각형으로 빗방울 수와 폭을 함께 바꾼다.
function shower(scene: T.Group) {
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

  const curtains = scenery(scene);
  const actors = players(scene, redraw);
  function install(cue: Direction) {
    const set = new T.Group();
    scene.add(set);
    const entry = cue.id === "1-1" ? gateSet(set, redraw) : null;
    const rain = entry ? shower(set) : null;
    const hall = cue.id === "1-2" ? hallSet(set) : null;
    const room = cue.id === "1-3" ? classroom(set) : null;
    const closing = cue.id === "end" && cue.bg === "bg_classroom.jpg" ? closingChair(set) : null;
    const props = paperSet(set, redraw);
    const back = entry?.gate ?? sheetSet(set, cue.bg, redraw);
    return {
      paper: back.paper,
      draw(cue: Direction, t: number, dt: number, still: boolean, blend: number, p: number) {
        if (entry) {
          const { gate, book, clues } = entry;
          const action = cue.exit?.action;
          clues.visible = cue.looking;
          gate.flatten(clamp01((5.8 - camera.position.z) / 2.5));
          gate.open(
            action === "pass" || action === "turn" || action === "alone"
              ? ease.inOut(clamp01(departure * 2.5))
              : 0,
          );
          book.visible = action === "run" && departure > 0.15;
          const fall = ease.inOut(clamp01((departure - 0.15) * 2));
          book.position.set(0.15 + fall * 0.65, 1.57 - fall * 0.85, -0.26);
          book.rotation.set(-fall * 0.54, 0, 0.35 - fall * 0.56);
          rain?.(t, cue.rain);
        }
        hall?.(cue, dt, still, p, ease.inOut(together), approach, sweep);
        room?.(cue, p, blend);
        closing?.(cue, dt, still);
        props(cue, dt, still);
      },
      dispose() {
        back.dispose();
        release(set);
      },
    };
  }
  let set = install(initial);
  const pins = Object.fromEntries(
    Object.entries(spots).map(([id, pos]) => [id, new T.Vector3(...pos)]),
  );
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let cue = initial,
    pending: Direction | undefined;
  let elapsed = 0,
    departure = 0,
    together = 0,
    curtain = 0;
  let finish: (() => void) | undefined;
  const target = new T.Vector3(),
    pos = new T.Vector3();
  const tint = new T.Color(),
    light = new T.Color();
  const cold = new T.Color(0xb3d3ff),
    warm = new T.Color(0xffdfad);
  const wash = new T.Color(0xb9d4fb),
    paper = new T.Color(0xfff9ef);
  let started = false;
  let since = performance.now(),
    approach = 0,
    sweep = 0;
  function apply(next: Direction) {
    if (cue.moment !== next.moment) since = performance.now();
    if (cue.bg !== next.bg) {
      set.dispose();
      set = install(next);
      started = false;
    }
    actors.update(next, cue);
    cue = next;
    if (!cue.exit) departure = 0;
    if (!cue.leaveTogether) together = 0;
    if (cue.opening) started = false;
  }
  function update(next: Direction, done?: () => void) {
    finish = done;
    redraw();
    if (next.phase === "look") root.classList.add("s1-moving");
    if (next.bg !== cue.bg) pending = next;
    else {
      pending = undefined;
      apply(next);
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

    if (pending || cue.closing) {
      curtain = still ? 1 : clamp01(curtain + dt * (pending ? 4.2 : 1.56));
      if (pending && curtain === 1) {
        apply(pending);
        pending = undefined;
        if (still) curtain = 0;
      }
    } else curtain = still ? 0 : clamp01(curtain - dt * 2.85);
    curtains(ease.inOut(curtain));
    const { shot, exit, focus } = cue;
    const [x, y, h, w] = still && cue.moment ? caneShot : shot;
    const age = Math.max(0, (now - since) / 1000);
    const follow = !still && cue.moment === "drop" ? ease.inOut(clamp01(age / 3.6)) : 0;
    const creep = !still && cue.moment === "pick" ? clamp01(age / 20) : 0;
    const base = Math.max(h, w / camera.aspect);
    const height = base * (1 - follow * 0.115 - creep * 0.07);
    // 화면이 넓어져도 단서가 무대 틀 바깥으로 밀리지 않도록 양옆의 여백을 맞춘다.
    const limit = Math.max(0, 5.08 - height * camera.aspect * 0.5);
    target.set(
      T.MathUtils.clamp(x - follow * 0.2, -limit, limit),
      y - follow * 0.29,
      height / (2 * Math.tan(Math.PI / 10)),
    );
    pos.lerp(target, started ? blend : 1);
    started = true;
    camera.position.copy(pos);
    camera.updateMatrixWorld();
    if (cue.phase === "look" && !pending) {
      pinSpots(root, camera, pins);
      root.classList.toggle("s1-moving", curtain > 0.08 || pos.distanceToSquared(target) > 0.12);
    }
    if (exit) departure = still ? 1 : clamp01(departure + dt / exit.duration);
    if (cue.leaveTogether && departure === 1) together = still ? 1 : clamp01(together + dt * 1.37);
    const progress = ease.inOut(departure);
    const dark =
      exit?.action === "shut" ? progress * 0.81 : exit?.action === "chair" ? progress * 0.51 : 0;
    // 보건실의 긴장은 솔이 기운과 무관하다. 인물 종이는 배경보다 밝게 둔다.
    approach =
      !cue.moment || still
        ? cue.threat
        : T.MathUtils.lerp(approach, cue.threat, 1 - Math.exp(-dt * 1.65));
    if (cue.moment !== "record")
      sweep = cue.sweep && !still ? ease.inOut(clamp01((age * 1000) / passMs)) : 0;
    const chill = cue.moment ? approach * 0.25 : cue.cold ? 1 : (3 - cue.energy) * 0.29;
    lamp.target.position.x = T.MathUtils.lerp(lamp.target.position.x, cue.light, blend);
    lamp.target.position.y = 1.6;
    lamp.position.x = T.MathUtils.lerp(lamp.position.x, cue.light - 1.8, blend);
    lamp.color.lerp(tint.copy(warm).lerp(cold, chill), blend);
    lamp.intensity = 52 * (1 - dark - approach * 0.1);
    sky.intensity = 1.84 - dark * 1.56;
    light.copy(paper).lerp(wash, chill);
    tint
      .copy(light)
      .multiplyScalar(
        (1 - 0.032 * cue.rain) *
          (cue.moment ? 1 - approach * 0.1 : focus ? 0.83 : 1) *
          (1 - dark * 0.92),
      );
    set.paper.color.lerp(tint, blend);
    actors.draw(
      cue,
      t,
      dt,
      still,
      blend,
      progress,
      light,
      dark,
      ease.inOut(together),
      approach,
      sweep,
      age,
    );
    set.draw(cue, t, dt, still, blend, progress);
    renderer.render(scene, camera);
    // 실제 마지막 프레임이 그려진 뒤 한 번만 다음 카드나 흐름도로 넘어간다.
    if (
      finish &&
      !pending &&
      (cue.closing ? curtain === 1 : cue.leaveTogether ? together === 1 : departure === 1)
    ) {
      const done = finish;
      finish = undefined;
      done();
    }
  };
  raf = requestAnimationFrame(frame);
  return {
    update,
    dispose() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      motion.removeEventListener("change", redraw);
      actors.clear();
      set.dispose();
      release(scene);
      renderer.dispose();
    },
  };
}
