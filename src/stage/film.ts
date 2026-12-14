import * as T from "three";
import { caneSound } from "@/haru/raise/sound";
import { clamp01, ease } from "@/proto/look/kit";
import { passMs, hideMs, type Cut } from "./cane";
import { loadFilmArt, type FilmArt } from "./filmArt";
import type { Direction } from "./direction";

type Art = keyof FilmArt;
type View = Direction["view"];

// 화면 높이가 거리와 같은 화각. 중심은 화면 비율, 폭과 높이는 화면 높이 단위다.
// 같은 구도를 잡아도 카메라가 움직일 때 가까운 종이가 더 많이 움직인다.
export function createFilm(redraw: () => void) {
  const assets = loadFilmArt(redraw);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera((2 * Math.atan(0.5) * 180) / Math.PI, 1, 0.05, 10);
  const plane = new T.PlaneGeometry();
  const sheets = Array.from({ length: 32 }, (_, order) => {
    const mesh = new T.Mesh(
      plane,
      new T.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false }),
    );
    mesh.renderOrder = order;
    scene.add(mesh);
    return mesh;
  });
  let art: FilmArt,
    aspect = 1,
    portrait = false,
    n = 0,
    time = 0,
    still = false;
  let lastImpact = -1,
    lastDistance = 0;
  function layer(
    key: Art,
    x: number,
    y: number,
    h: number,
    d: number,
    w = 0,
    color = 0xffffff,
    opacity = 1,
  ) {
    const mesh = sheets[n++]!;
    const tex = art[key];
    mesh.visible = true;
    mesh.material.map = tex;
    mesh.material.color.setHex(color);
    mesh.material.opacity = opacity;
    mesh.scale.set((w || (h * tex.image.width) / tex.image.height) * d, h * d, 1);
    mesh.position.set((x - 0.5) * aspect * d, (0.5 - y) * d, -d);
    mesh.rotation.set(0, 0, 0);
    return mesh;
  }
  function background(key: Art, focus = 0.5, color = 0xffffff, zoom = 1.06) {
    const h = zoom * Math.max(1, (aspect * 9) / 16);
    const w = (h * 16) / 9;
    return layer(key, 0.5 + (0.5 - focus) * (w / aspect - 1), 0.5, h, 4, w, color);
  }
  function glow(x: number, y: number, h: number, w: number, amount: number) {
    layer("glow", x, y, h, 3, w, 0xffffff, amount);
  }
  function shade(x: number, y: number, w: number, h: number, alpha = 0.6) {
    return layer("glow", x, y, h, 2.6, w, 0x090f26, alpha);
  }
  function shoulder(held: boolean) {
    background("nurse", 0.58, 0xe6ecff, 1.18);
    const x = portrait ? 0.668 : 0.69;
    const h = portrait ? 0.483 : 0.685;
    const foot = portrait ? 0.754 : 0.802;
    shade(x + 0.043, foot - 0.012, h * 0.55, 0.07);
    if (held) layer("smile", x, foot - h / 2, h, 2.5, 0, 0xf6f5ff);
    else {
      layer("emptyHand", x, foot - h / 2, (h * 556) / 520, 2.5, 0, 0xf6f5ff);
      const drop = still ? 1 : clamp01((time - 0.35) / 0.95) ** 2;
      const a = 0.98 * (1 - drop) + 0.16 * drop;
      const length = 0.46 * h;
      const gripX = x - (0.045 * h) / aspect;
      const gripY = foot - 0.39 * h;
      const cx = gripX - (length * (0.46 * Math.cos(a) + drop * 0.09)) / aspect;
      const cy = gripY + length * 0.46 * Math.sin(a) + drop * h * 0.32;
      layer("cane", cx, cy, length / 16, 2.45, length).rotation.z = a;
    }
    const size = portrait ? 0.96 : 1.14;
    layer("back", portrait ? 0.052 : 0.118, 0.51, size, 1.35, 0, 0xadb8d2);
    layer(
      "cling",
      portrait ? 0.4 : 0.318,
      portrait ? 0.684 : 0.716,
      portrait ? 0.509 : 0.84,
      1.26,
      0,
      0xf3e5da,
    );
  }
  function floor() {
    background("floor", portrait ? 0.297 : 0.28, 0xfff9f5);
    const t = still ? 4 : time;
    const fall = clamp01(t / 0.24);
    const hop = clamp01((t - 0.24) / 0.27),
      tap = clamp01((t - 0.51) / 0.17);
    const lift = 0.19 * (1 - fall * fall) + 0.21 * hop * (1 - hop) + 0.08 * tap * (1 - tap);
    const travel = 1 - (1 - clamp01((t - 0.24) / 2.64)) ** 2;
    const roll = travel / (1.86 - 0.86 * travel);
    const len = aspect * (0.245 + 0.36 * roll);
    const x = 0.82 - (portrait ? 0.205 : 0.213) * roll;
    const y = 0.498 + (portrait ? 0.222 : 0.198) * roll;
    const angle = 0.15 - 0.06 * roll + 0.19 * (1 - fall);
    shade(x, y + 0.009, len * 1.29, len * 0.055, 0.84 - lift * 3).rotation.z = angle;
    layer("cane", x, y - lift, len / 16, 2.48, len).rotation.z = angle;
    if (!still && lastImpact < t) {
      if (lastImpact < 0.24 && t >= 0.24) caneSound(1);
      else if (lastImpact < 0.51 && t >= 0.51) caneSound(0.55);
      else if (lastImpact < 0.68 && t >= 0.68) caneSound(0.32);
      else if (t > 0.68 && roll < 1 && Math.floor(roll * 14) > Math.floor(lastDistance * 14))
        caneSound(0.4 * (1 - roll), true);
    }
    lastImpact = t;
    lastDistance = roll;
  }
  function corner(level: number, amount: number, shadow: number, arrived = false) {
    background(arrived ? "floorCorner" : "corner", portrait ? 0.628 : 0.69, 0xc5cfef);
    const x = portrait ? 0.72 : 0.696;
    const scale = level * amount;
    glow(x, 0.45, 1.16, 0.35 + scale * 0.43, Math.min(0.88, 0.55 * scale ** 0.7));
    glow(x - 0.05, 0.88, 0.24, 0.65 + scale * 0.35, Math.min(0.9, 0.38 * scale));
    if (shadow > 0)
      layer(
        "shadow",
        portrait ? 0.52 : 0.525,
        portrait ? 0.36 : 0.37,
        0.27 + (portrait ? 0.244 : 0.323) * shadow,
        2.9,
        0,
        0xffffff,
        0.6 * shadow,
      );
  }
  function face(key: "startle" | "resolve" | "hesitate" | "jiwoo" | "fear" | "badge" | "caught") {
    const jiwoo = key === "jiwoo",
      wait = key === "fear",
      badge = key === "badge" || key === "caught";
    if (wait) {
      background("corner", portrait ? 0.55 : 0.07, 0x9bb2db, 1.48);
      glow(0.83, 0.39, 1.3, 1.42, 0.92);
      layer(
        "shadow",
        portrait ? 0.776 : 0.727,
        portrait ? 0.242 : 0.321,
        portrait ? 0.302 : 0.49,
        3,
        0,
        0xffffff,
        0.71,
      );
    } else {
      background(jiwoo ? "softNurse" : "softHall", jiwoo ? 0.4 : 0.64, jiwoo ? 0xe7dccf : 0xabbddf);
      if (!jiwoo) glow(0.93, 0.39, 1.5, 1.48, badge ? 0.92 : 0.44);
    }
    const height = portrait ? (wait ? 0.553 : 0.582) : 1.09;
    const x = portrait
      ? wait
        ? 0.222
        : 0.429
      : jiwoo
        ? 0.56
        : wait || key === "hesitate"
          ? 0.233
          : 0.415;
    const y = portrait ? 0.454 : 0.495;
    layer(
      badge ? "fear" : key,
      x,
      y + height / 4,
      height * 1.5,
      1.5,
      0,
      badge ? 0xb7dcff : jiwoo ? 0xfff7ed : 0xe6edff,
    );
    if (badge) {
      glow(portrait ? 0.56 : 0.66, 0.62, 0.43, 0.62, 0.53);
      const w = key === "badge" ? 0.155 : Math.min(aspect * 0.78, 0.48);
      layer(
        key,
        portrait ? 0.5 : 0.758,
        portrait ? 0.694 : 0.629,
        w * (key === "badge" ? 0.55 : 0.166),
        1,
        w,
      );
    }
  }
  function dot(x: number, y: number, h: number) {
    shade(x, y + h * 0.5, h * 0.78, 0.067);
    layer("dot", x, y, h, 2, 0, 0xd7ebff);
  }
  function wall() {
    const p = still ? 0.48 : ease.inOut(clamp01((time * 1000) / (passMs - hideMs)));
    background("hall", 0.37, 0xbacff8, 1.14);
    const x = portrait ? 1.54 - p * 1.42 : 1.29 - p * 1.16;
    glow(x, 0.49, 1.46, 1.3, 0.94 * Math.sin(Math.PI * p));
    layer("shadow", x, 0.45, portrait ? 0.302 : 0.61, 2.7, 0, 0xffffff, 0.74);
    // 정면을 막는 벽을 광원과 두 아이 사이에 둔다.
    const edge = portrait ? 0.609 : 0.528;
    layer("wall", edge / 2 - 0.02, 0.5, 1.14, 1.85, (edge + 0.04) * aspect, 0xbfb5c6);
    const h = portrait ? 0.464 : 0.967;
    layer(
      "pair",
      edge - (h * 0.305) / aspect,
      (portrait ? 0.595 : 0.565) + h / 4,
      h * 1.5,
      1.43,
      0,
      0xadb3ce,
    );
  }
  function door(found: boolean) {
    background("nurse", 0.57, 0xb8cbe0, 1.16);
    if (found) {
      shade(0.531, 0.739, 0.32, 0.059);
      layer("smile", 0.5, portrait ? 0.508 : 0.47, portrait ? 0.48 : 0.55, 2.45, 0, 0xd7eaff);
    } else {
      const p = still ? 0.49 : ease.inOut(clamp01((time * 1000) / passMs));
      const x = 1.1 - 1.2 * p;
      glow(x, 0.39, 1.48, 1.12, 0.92 * Math.sin(Math.PI * p));
      dot(x, portrait ? 0.57 : 0.548, portrait ? 0.31 : 0.385);
    }
    const gap = portrait ? 0.486 : 0.205;
    const w = (1 - gap) / 2;
    layer("door", w / 2 - 0.02, 0.5, 1.1, 1.55, (w + 0.04) * aspect, 0x71647a);
    layer("door", 1 - w / 2 + 0.02, 0.5, 1.1, 1.55, -(w + 0.04) * aspect, 0x827985);
    if (!found)
      layer(
        "fear",
        w - (portrait ? 0.462 : 0.432 / aspect),
        portrait ? 0.64 : 0.77,
        (portrait ? 0.5 : 1.086) * 1.5,
        1.32,
        0,
        0x747497,
        0.47,
      );
  }

  function box(tag: Art, x: number, top: number, w: number, h: number, delay: number) {
    const a = still ? 1 : clamp01((time - delay) / 0.33);
    const line = 0.0022;
    const half = (0.5 * w) / aspect;
    layer("solid", x - half, top + h / 2, h, 1, line, 0xe0fbff, a);
    layer("solid", x + half, top + h / 2, h, 1, line, 0xe0fbff, a);
    layer("solid", x, top, line, 1, w, 0xe0fbff, a);
    layer("solid", x, top + h, line, 1, w, 0xe0fbff, a);
    layer(tag, x, top - 0.022, 0.046, 1, 0, 0xffffff, a);
  }
  function record(view: View) {
    background("blueRoom", 0.47, 0x8eb6d2, 1.18).rotation.x = -0.15;
    const alone = view === "alone";
    const size = portrait ? 0.286 : 0.46;
    const x = alone ? 0.52 : portrait ? 0.815 : 0.733;
    const foot = portrait ? 0.615 : 0.673;
    const blue = 0xb8e2ff;
    shade(x, foot, 0.33, 0.06);
    layer("blueJiwoo", x, foot - size * 0.5, size, 2, 0, blue);
    const haru = portrait ? 0.202 : 0.25,
      sol = portrait ? 0.526 : 0.467;
    if (!alone) {
      layer(
        view === "pass" ? "blueWary" : "blueHurt",
        haru,
        portrait ? 0.58 : 0.578,
        portrait ? 0.286 : 0.614,
        2,
        0,
        blue,
      );
      shade(sol, foot + 0.055, 0.27, 0.06);
      layer("blueSol", sol, foot + 0.055 - size * 0.47, size * 0.94, 2, 0, blue);
    }
    box("jiwooTag", x, foot - size - 0.015, size * 0.45, size + 0.03, 0.13);
    if (!alone) {
      box(
        view === "pass" ? "haruTag" : "anon",
        haru,
        portrait ? 0.42 : 0.255,
        portrait ? 0.16 : 0.41,
        portrait ? 0.309 : 0.462,
        0.64,
      );
      box(
        view === "pass" ? "solTag" : "anon",
        sol,
        foot + 0.036 - size * 0.94,
        size * 0.393,
        size * 0.94 + 0.034,
        1.13,
      );
    }
  }

  function draw(
    renderer: T.WebGLRenderer,
    cut: Cut,
    view: View,
    ratio: number,
    ms: number,
    reduced: boolean,
  ) {
    if (!assets.art) return false;
    art = assets.art;
    aspect = ratio;
    portrait = aspect < 1;
    still = reduced;
    n = 0;
    const key = cut[1];
    time = Math.max(0, ms - cut[0]) / 1000;
    if (key !== "floor") lastImpact = -1;
    const pan =
      still || key === "record"
        ? 0
        : key === "fear"
          ? Math.sin(time * 1.19) * 0.004
          : key === "shadow"
            ? 1
            : clamp01(time / (key === "approach" ? 4 : 6.5));
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    camera.position.set(
      pan * 0.024 * aspect,
      pan * 0.006,
      -pan * (key === "hesitate" ? 0.087 : 0.044),
    );
    const progress = still ? 1 : ease.inOut(clamp01(time / 3));
    switch (key) {
      case "shoulder":
      case "lift":
        shoulder(key === "lift");
        break;
      case "floor":
        floor();
        break;
      case "corner":
        corner(1, 0.34 + 0.66 * progress, 0);
        break;
      case "approach":
        corner(2, 0.56 + 0.44 * progress, 0);
        break;
      case "shadow":
        corner(2 + progress, 1, progress);
        break;
      case "sleeve":
        if (portrait) layer("tallSleeve", 0.58, 0.354, Math.max(1.38, aspect * 1.85), 4);
        else background("sleeve", 0.74, 0xf6f1ff, 1.18);
        break;
      case "hands":
        if (portrait) layer("tallHands", 0.5, 0.439, Math.max(1.15, aspect * 1.5), 4);
        else background("hands");
        break;
      case "dot":
      case "away": {
        const p = key === "away" ? progress : 0;
        corner(3, 1 - p, 0, true);
        dot((portrait ? 0.58 : 0.666) - p * 1.02, 0.586, 0.393);
        break;
      }
      case "door":
      case "found":
        door(key === "found");
        break;
      case "wall":
        wall();
        break;
      case "record":
        record(view);
        break;
      default:
        face(key);
    }
    for (let i = n; i < sheets.length; i++) sheets[i]!.visible = false;
    renderer.render(scene, camera);
    return true;
  }
  return {
    draw,
    dispose() {
      assets.dispose();
      plane.dispose();
      for (const sheet of sheets) sheet.material.dispose();
    },
  };
}
