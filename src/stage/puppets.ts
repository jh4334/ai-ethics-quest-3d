import * as T from "three";
import { clamp01, ease, sticker } from "@/proto/look/kit";
import type { Direction } from "./direction";
import { separateCane } from "./hall";
import { paint, release } from "./scenery";

type Pose = [number, number, number, number];
const places: Record<string, Record<string, Pose>> = {
  "1-1": {
    haru: [-0.65, -0.04, -0.41, 2.78],
    sol: [0.86, 0.43, -0.49, 1.96],
    dot: [2.24, 0.54, -0.58, 1.84],
  },
  "1-2": {
    haru: [-1.57, -0.04, -0.46, 2.79],
    sol: [-0.04, 0.42, -0.62, 1.94],
    jiwoo: [1.72, 0.38, -0.59, 2.62],
    dot: [2.06, 0.79, -1.23, 1.62],
  },
  "1-3": { minseo: [1.58, -0.06, -0.47, 2.91], seojun: [-1.82, 0.37, -0.58, 2.62] },
};

function puppet(key: string, height: number, sceneId: string) {
  const gate = sceneId === "1-1";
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
  if (gate && key === "haru") {
    const badge = new T.Mesh(
      new T.BoxGeometry(0.46, 0.235, 0.018),
      new T.MeshBasicMaterial({
        map: paint(360, 184, (p) => {
          p.fillStyle = "#ffedbe";
          p.fillRect(0, 0, 360, 184);
          p.lineWidth = 4;
          p.strokeStyle = "#cf9b60";
          p.strokeRect(10, 10, 340, 164);
          // 손으로 쓴 '하루'가 빗물에 번졌다. 사람은 겨우 읽지만 도트는 읽지 못한다.
          p.fillStyle = "#46558c";
          p.textAlign = "center";
          p.font = "bold 112px sans-serif";
          for (const [blur, alpha, drop] of [
            [9, 0.5, 16],
            [5, 0.5, 7],
            [2, 0.8, 0],
          ] as const) {
            p.filter = `blur(${blur}px)`;
            p.globalAlpha = alpha;
            p.fillText("하루", 180, 130 + drop);
          }
        }),
      }),
    );
    badge.position.set(0, 1.07, 0.022);
    badge.rotation.z = -0.1;
    group.add(badge);
  }
  let patch: T.Mesh | undefined;
  if (gate && key === "sol") {
    patch = new T.Mesh(
      new T.PlaneGeometry(0.115, 0.115),
      new T.MeshBasicMaterial({
        transparent: true,
        map: paint(120, 120, (p) => {
          p.fillStyle = "#fff5d8";
          p.beginPath();
          p.arc(60, 60, 55, 0, Math.PI * 2);
          p.fill();
          p.fillStyle = "#334779";
          p.font = "bold 92px sans-serif";
          p.fillText("1", 34, 93);
        }),
      }),
    );
    patch.position.set(-0.035, 0.91, 0.018);
    group.add(patch);
  }
  const labels = [];
  if (sceneId === "1-2" && key === "haru") {
    for (const pass of [false, true]) {
      const label = new T.Mesh(
        new T.PlaneGeometry(pass ? 0.76 : 1.94, 0.37),
        new T.MeshBasicMaterial({
          map: paint(pass ? 320 : 840, 160, (p) => {
            const w = p.canvas.width;
            p.fillStyle = pass ? "#fff385" : "#fff5d9";
            p.fillRect(0, 0, w, 160);
            p.strokeStyle = pass ? "#e9b334" : "#355984";
            p.lineWidth = 7;
            p.strokeRect(9, 9, w - 18, 142);
            p.font = "bold 79px sans-serif";
            p.fillStyle = "#203556";
            p.textAlign = "center";
            p.fillText(pass ? "하루" : "외부인 기록과 일치", w / 2, 109, w - 52);
          }),
        }),
      );
      label.position.set(0, 1.02, 0.06);
      label.rotation.z = pass ? -0.08 : 0.042;
      label.visible = false;
      group.add(label);
      labels.push(label);
    }
  }
  return { group, face, shadow, rod, height, patch, labels, src: "" };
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

export function players(scene: T.Scene, redraw: () => void) {
  const actors = new Map<string, ReturnType<typeof puppet>>();
  let walk = 1,
    pickup = 1,
    patrol = 0,
    turning = 0,
    rise = 0,
    dot = 0,
    retreat = 0,
    close = 0;
  function clear() {
    for (const actor of actors.values()) release(actor.group);
    actors.clear();
  }
  function update(cue: Direction, prior: Direction) {
    if (cue.id !== prior.id) clear();
    if (cue.opening) {
      rise = 0;
      dot = 0;
    }
    if (cue.walk !== prior.walk || cue.carry !== prior.carry) walk = cue.walk ? 0 : 1;
    if (!cue.patrol || cue.walk !== prior.walk) patrol = 0;
    if (cue.cane !== prior.cane) pickup = 0;
    for (const [key, actor] of actors)
      actor.group.visible = cue.cast.some((f) => f.key === key) && !!actor.face.material.map;
    for (const fig of cue.cast) {
      const key = fig.key;
      const actor = actors.get(key) ?? puppet(key, places[cue.id]![key]![3], cue.id);
      if (!actors.has(key)) {
        actors.set(key, actor);
        scene.add(actor.group);
      }
      for (const label of actor.labels) label.visible = false;
      if (cue.badge && actor.labels.length)
        actor.labels[cue.badge === "pass" ? 1 : 0]!.visible = true;
      if (actor.src === fig.src) continue;
      actor.src = fig.src;
      void sticker(fig.src, 9).then(({ tex, aspect }) => {
        if (actors.get(key) !== actor || actor.src !== fig.src) {
          tex.dispose();
          return;
        }
        // 1학년 표시는 신발주머니를 가슴에 안은 원화에만 단다.
        if (actor.patch) actor.patch.visible = fig.src === "sol_cold.webp";
        const sheet = tex.image as HTMLCanvasElement;
        if (key === "jiwoo") separateCane(sheet, fig.src === "jiwoo_smile.webp");
        for (const mesh of [actor.face, actor.shadow]) {
          mesh.material.map?.dispose();
          mesh.material.map = mesh === actor.face ? tex : softShadow(sheet);
          mesh.material.needsUpdate = true;
          mesh.scale.set(actor.height * aspect * (key === "dot" ? -1 : 1), actor.height, 1);
        }
        redraw();
      });
    }
  }
  const tint = new T.Color();
  function draw(
    cue: Direction,
    t: number,
    dt: number,
    still: boolean,
    blend: number,
    progress: number,
    light: T.Color,
    dark: number,
    together: number,
    approach: number,
    sweep: number,
    age: number,
  ) {
    const { focus, exit } = cue;
    const action = exit?.action;
    if (!cue.opening || cue.id !== "1-1") rise = still ? 1 : Math.min(1, rise + dt * 0.85);
    const hiding = cue.cane === "leave";
    const backed =
      hiding || cue.moment === "sweep" || (cue.cane === "tell" && cue.moment === "record");
    retreat = T.MathUtils.lerp(retreat, Number(backed), blend);
    close = T.MathUtils.lerp(close, Number(!!cue.moment && cue.moment !== "drop"), blend);
    const silhouette =
      !!cue.moment && !cue.corner && !hiding && cue.moment !== "record" && approach > 2.01;
    dot = cue.moment
      ? Number(cue.corner || (hiding && cue.threat > 0) || silhouette)
      : T.MathUtils.lerp(dot, Number(cue.dot), blend);
    walk = still ? 1 : clamp01(walk + dt * 0.78);
    pickup = still ? 1 : clamp01(pickup + dt * cue.pickupSpeed);
    patrol = still ? 0.27 : clamp01(patrol + dt * 0.24);
    for (const fig of cue.cast) {
      const { group, face, shadow, rod } = actors.get(fig.key)!;
      let [x, y, z] = places[cue.id]![fig.key]!;
      const isDot = fig.key === "dot",
        sol = fig.key === "sol",
        haru = fig.key === "haru";
      const up = isDot
        ? dot
        : cue.id === "1-1"
          ? ease.outBack(clamp01((rise - (sol ? 0.18 : 0)) / 0.82))
          : 1;
      let bend = 0,
        opacity = isDot ? dot : 1,
        scale = 1,
        step = 0;
      if (cue.id === "1-1") {
        const move = fig.exit ? progress : 0;
        const inside = fig.exit === "in" ? move : 0;
        const side = fig.exit === "left" ? -1 : fig.exit === "right" ? 1 : 0;
        step = side && !still ? Math.sin(move * (action === "run" ? 30 : 21)) : 0;
        x = x * (1 - inside * 0.68) + move * side * 6.2 + (isDot ? (1 - dot) * 2.65 : 0);
        y -= (1 - up) * (isDot ? 0.6 : 3.35) + inside * 0.23;
        z -= inside * 1.26;
        scale -= inside * 0.52;
        opacity *= 1 - clamp01((move - 0.67) * 3.1);
      } else if (cue.id === "1-2") {
        if (isDot && cue.shadow === "umbrella") {
          x = 1.23 + 1.65 * (1 - dot);
          z = -0.76;
          scale = 0.83;
        } else if (isDot && cue.moment) {
          const pass = cue.moment === "pass" && !still ? ease.inOut(clamp01((age - 1.2) / 2.6)) : 0;
          const travel = hiding ? sweep : pass;
          x = 3.1 - travel * 8;
          y = 0.65;
          z = hiding ? -0.035 : -0.75;
          scale = 0.82;
          opacity *= 1 - clamp01((travel - 0.79) * 5);
          if (silhouette) {
            const grow = clamp01(approach - 2);
            x = 3.32 - sweep * 8.4;
            y = 1.23;
            z = -1.45;
            scale = 0.82 + 0.59 * grow;
            opacity = grow * 0.59 * (1 - clamp01((sweep - 0.82) * 6));
          }
        } else if (isDot && cue.patrol) {
          // 이야기에서 받은 발각 결과와 도트의 대사에 맞춰 멈춘다.
          const stop = cue.seen || focus === "dot";
          x = stop ? 1.82 : 3.37 - patrol * 7.94;
          if (!stop) opacity *= 1 - clamp01((patrol - 0.86) * 8);
          y = 1.87;
          z = -1.36;
          scale = 0.92;
        } else if (haru || sol) {
          const stride = action === "home" ? progress : walk;
          const frequency = sol && !cue.carry ? 8 + cue.energy * 3 : 17;
          step = still ? 0 : Math.sin(stride * frequency) * Math.sin(stride * Math.PI);
          if (!cue.walk && !action && !cue.shadow) x += 0.67;
          if (cue.carry) {
            x = sol ? -0.4 : -0.95;
            if (sol) {
              y = 1.25;
              z = -0.94;
            }
          }
          if (cue.walk) x -= 1.06 * (1 - ease.inOut(walk));
          if (cue.moment) {
            if (sol) x -= close * 0.52;
            x -= retreat * (haru ? 1.04 : hiding ? 2.03 : 1.09);
            if (hiding && sol) {
              y -= 0.36 * retreat;
              z = -0.39;
            }
            if (haru && cue.cane === "give") {
              const reach = Math.sin(Math.PI * pickup);
              x += 0.74 * reach;
              bend = -0.24 * reach;
              y -= 0.18 * reach;
            }
          }
          if (cue.hiding) {
            x -= 0.62;
            y -= 0.33;
          }
          x -= together * 5.5;
          if (action === "shelter") x += progress * (haru ? 0.49 : -0.08);
          if (action === "home") x += 1.55 * (0.58 - progress);
          if (action === "hide" || action === "escort" || action === "meet" || action === "open") {
            if (haru && fig.exit) x -= progress * 4.1;
            if (sol) {
              x += progress * (action === "escort" ? 1.04 : -0.89);
              z -= progress * 0.69;
              scale -= progress * 0.28;
              opacity *= 1 - clamp01((progress - 0.65) * 3);
            }
          }
        } else if (fig.key === "jiwoo") {
          if (!cue.showJiwoo) opacity = 0;
          else if (action === "escort") {
            x += progress * 1.6;
            step = still ? 0 : Math.sin(progress * 13) * Math.sin(progress * Math.PI);
            opacity *= 1 - clamp01((progress - 0.65) * 3);
          } else if (cue.cane === "tell" || cue.cane === "leave") {
            // 지우가 먼저 한 걸음 다가가 몸을 숙이고 지팡이를 들어 올린다.
            const reach = Math.sin(pickup * Math.PI);
            x -= 0.44 * reach;
            bend = 0.19 * reach;
            y -= 0.07 * reach;
          }
        }
      } else if (cue.id === "1-3") {
        if (cue.board || (cue.clue && cue.clue !== fig.key)) opacity = 0;
        else if (fig.key === "minseo") {
          if (cue.looking) opacity = 0;
          if (action === "teacher") x = 0.94 + progress * 0.53;
          if (action === "chair") y -= progress * 3.2;
          if (action === "pair") x -= progress * 0.64;
          if (action === "snap") x -= progress * 0.56;
        } else if (action === "pair") x += progress * 0.92;
        else if (action && action !== "class") opacity = 1 - progress;
      }
      group.position.set(x, y + Math.abs(step) * 0.12, z);
      group.scale.setScalar(scale);
      const speed = sol ? (cue.id === "1-1" ? 11 : 1.1 + cue.energy * 1.8) : 1.75;
      group.rotation.z =
        bend + step * 0.048 + (still || (isDot && silhouette) ? 0 : Math.sin(t * speed) * 0.013);
      if (isDot) {
        // 같은 원화의 알파만 벽에 남긴다. 얼굴과 인형 막대는 비치지 않는다.
        face.visible = rod.visible = !silhouette;
        shadow.material.color.setHex(silhouette ? 0x000000 : 0x291a20);
        turning = cue.turn ? Math.min(1, turning + (still ? 1 : dt * 1.55)) : 0;
        group.rotation.y = Math.PI * ease.inOut(turning);
        shadow.visible = turning < 0.5;
      }
      group.visible = !!face.material.map && up > 0.01 && opacity > 0.025;
      face.material.opacity = opacity;
      shadow.material.opacity = opacity * (isDot && silhouette ? 1 : 0.23);
      const background = (cue.clue === "bag" && haru) || (cue.clue === "tag" && sol);
      const bright = cue.moment ? 1 : background ? 0.43 : focus && focus !== fig.key ? 0.69 : 1;
      tint.copy(light).multiplyScalar(bright * (1 - dark * 0.86));
      if (cue.corner && (haru || sol)) tint.setHex(0xb9eaff);
      face.material.color.lerp(tint, blend);
    }
  }
  return { update, draw, clear };
}
