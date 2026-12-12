import * as T from "three";
import { img } from "@/haru/img";
import { spots } from "./direction";

export function paint(width: number, height: number, draw: (p: CanvasRenderingContext2D) => void) {
  const page = document.createElement("canvas");
  page.width = width;
  page.height = height;
  draw(page.getContext("2d")!);
  const map = new T.CanvasTexture(page);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

export function blocks() {
  const cube = new T.BoxGeometry();
  const block = (
    parent: T.Object3D,
    m: T.Material,
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
  ) => {
    const box = new T.Mesh(cube, m);
    box.scale.set(w, h, d);
    box.position.set(x, y, z);
    parent.add(box);
    return box;
  };

  return block;
}

export function scenery(scene: T.Scene) {
  const wood = new T.MeshLambertMaterial({
    map: paint(1024, 128, (p) => {
      p.fillStyle = "#9e5936";
      p.fillRect(0, 0, 1024, 128);
      for (let y = 0; y < 135; y++) {
        p.beginPath();
        p.moveTo(0, y);
        p.bezierCurveTo(270, y + 12 * Math.sin(y / 10), 820, y - 18 * Math.cos(y / 14), 1024, y);
        p.strokeStyle = y % 3 ? "#562a1c22" : "#ffdc9255";
        p.stroke();
      }
    }),
  });
  const matte = (color: number) => new T.MeshLambertMaterial({ color });
  const umber = matte(0x553220);
  const gold = matte(0xeab257);
  const ivory = matte(0xffe9b7);

  const block = blocks();
  // 앞턱과 기둥 바로 뒤에 가림막을 세워 막대와 수채화가 틀 밖으로 나오지 않게 한다.
  const mask = new T.MeshBasicMaterial({ color: scene.background as T.Color });
  block(scene, mask, 20, 6, 0.04, 0, -3, -0.16);
  block(scene, mask, 20, 6, 0.04, 0, 7.66, -0.16);
  for (const side of [-1, 1]) block(scene, mask, 6, 7, 0.04, side * 7.63, 2.2, -0.16);
  // 나뭇결은 기둥을 따라 세로로, 앞턱을 따라 가로로 놓는다.
  block(scene, umber, 10.48, 6.1, 0.4, 0, 2.2, -3.55);
  block(scene, umber, 10.42, 0.85, 0.54, 0, 4.83, -0.04);
  block(scene, wood, 10.25, 0.64, 0.58, 0, 4.83, 0);
  block(scene, wood, 10.36, 1.03, 0.48, 0, -0.24, 0.07);
  block(scene, umber, 10.58, 0.14, 0.63, 0, -0.72, 0.08);
  block(scene, gold, 10.34, 0.038, 0.06, 0, 0.13, 0.32);
  block(scene, ivory, 10.43, 0.09, 0.54, 0, 0.31, 0.1);
  block(scene, gold, 10.38, 0.045, 0.12, 0, 4.99, 0.27);
  block(scene, wood, 10.6, 0.13, 0.7, 0, 5.18, 0);
  for (const side of [-1, 1]) {
    block(scene, umber, 0.3, 5.1, 3.5, side * 4.9, 2.2, -1.76);
    block(scene, wood, 4.22, 0.74, 0.49, side * 4.76, 2.4, 0).rotation.z = Math.PI / 2;
    block(scene, gold, 0.055, 4.18, 0.12, side * 4.44, 2.4, 0.24);
    for (const y of [0.55, 4.32]) block(scene, umber, 0.87, 0.18, 0.58, side * 4.75, y, 0);
  }

  // 천 끝과 금실이 같은 주름을 따라가도록 한 장의 천을 구부린다.
  const velvet = matte(0x304272);
  velvet.side = T.DoubleSide;
  const ribbon = matte(0xe8b458);
  ribbon.side = T.DoubleSide;
  function fabric(horizontal: boolean, side: number, trim: boolean) {
    const geo = new T.PlaneGeometry(1, 1, horizontal ? 144 : 44, horizontal ? 4 : 24);
    const pos = geo.attributes.position!;
    const uv = geo.attributes.uv!;
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i);
      const ridge = Math.sin(u * Math.PI * (horizontal ? 36 : 9));
      if (horizontal) {
        const hem = 4.48 - 0.39 * Math.abs(Math.sin(u * Math.PI * 5));
        pos.setXYZ(
          i,
          (u - 0.5) * 8.88,
          hem + v * (trim ? 0.048 : 4.78 - hem),
          0.145 + ridge * 0.048 + (trim ? 0.012 : 0),
        );
      } else {
        const width = 0.65 + 1.96 * (v - 0.38) ** 2;
        const x = 4.46 - (1 - u) * width;
        pos.setXYZ(i, side * x, 0.3 + 4.3 * v, 0.012 + ridge * 0.089);
      }
    }
    geo.computeVertexNormals();
    scene.add(new T.Mesh(geo, trim ? ribbon : velvet));
  }
  fabric(true, 1, false);
  fabric(true, 1, true);
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 0.48 : 1;
    const x = r * Math.sin(a),
      y = r * Math.cos(a);
    if (i) star.lineTo(x, y);
    else star.moveTo(x, y);
  }
  star.closePath();
  const cut = new T.ExtrudeGeometry(star, { depth: 0.055, bevelEnabled: false });
  for (const side of [-1, 1]) {
    fabric(false, side, false);
    block(scene, gold, 0.56, 0.085, 0.14, side * 4.08, 1.95, 0.08).rotation.z = side * 0.12;
    for (const [x, y, r] of [
      [3.38, 3.67, 0.145],
      [3.05, 3.98, 0.092],
      [4.07, 1.93, 0.19],
    ] as const) {
      if (x < 4) block(scene, ivory, 0.013, 4.56 - y, 0.01, x * side, (4.56 + y) / 2, 0.08);
      const charm = new T.Mesh(cut, gold);
      charm.position.set(side * x, y, 0.17);
      charm.scale.setScalar(r);
      charm.rotation.z = side * 0.2;
      scene.add(charm);
    }
  }

  // 마지막 막과 배경 전환에 함께 쓰는 두 폭의 주름 커튼.
  const curtains = [-1, 1].map((side) => {
    const cloth = new T.PlaneGeometry(4.5, 4.17, 96, 1).translate(-side * 2.25, 0, 0);
    const pos = cloth.attributes.position!;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.074 * Math.cos(pos.getX(i) * 14));
    cloth.computeVertexNormals();
    const half = new T.Mesh(cloth, velvet);
    half.position.set(side * 4.45, 2.35, -0.095);
    scene.add(half);
    return half;
  });
  return (amount: number) => {
    for (const half of curtains) {
      half.visible = amount > 0;
      half.scale.x = amount;
    }
  };
}

export function gateSet(scene: T.Group, redraw: () => void) {
  const block = blocks();
  const ink = new T.MeshLambertMaterial({ color: 0x243352 });
  const ivory = new T.MeshLambertMaterial({ color: 0xffe9b7 });
  const gold = new T.MeshLambertMaterial({ color: 0xeab257 });
  const umber = new T.MeshLambertMaterial({ color: 0x553220 });
  // 살펴볼 서류와 카메라, 달아난 아이가 떨어뜨린 스케치북.
  const clues = new T.Group();
  scene.add(clues);
  for (const id of ["list", "log", "cam"]) {
    const prop = new T.Group();
    clues.add(prop);
    prop.position.set(...spots[id]!);
    prop.rotation.z = id === "list" ? 0.09 : -0.12;
    if (id === "cam") {
      block(prop, ink, 0.58, 0.23, 0.19, 0, 0, 0);
      block(prop, ivory, 0.48, 0.18, 0.04, -0.06, 0, 0.11);
      block(prop, ink, 0.09, 0.22, 0.06, 0, 0.2, 0);
      block(prop, gold, 0.06, 0.065, 0.03, 0.115, 0, 0.15);
    } else {
      block(prop, id === "list" ? umber : ink, 0.78, 0.94, 0.05, 0, 0, 0);
      const list = id === "list";
      const sheet = paint(380, 456, (p) => {
        p.fillStyle = list ? "#fff5d7" : "#e1edf1";
        p.fillRect(0, 0, 380, 456);
        p.fillStyle = "#343952";
        p.font = "bold 41px sans-serif";
        p.fillText(list ? "5-2  명단" : "방문 기록", 48, 96);
        p.font = "35px sans-serif";
        for (let i = 0; i < 5; i++) {
          const y = 133 + i * 60;
          if (list && i === 2) {
            p.fillStyle = "#f7ca65";
            p.fillRect(24, y - 6, 332, 53);
          }
          p.fillStyle = "#505979";
          if (list) p.fillText(String(15 + i), 44, y + 34);
          p.fillRect(30, y + 47, 320, 2);
          if (!list || i !== 2) p.fillRect(list ? 130 : 46, y + 18, 108 + (i % 3) * 32, 7);
        }
        if (!list) {
          p.strokeStyle = "#bb503d";
          p.lineWidth = 9;
          p.beginPath();
          p.arc(284, 322, 53, 0, Math.PI * 2);
          p.stroke();
          p.font = "bold 36px sans-serif";
          p.fillStyle = p.strokeStyle;
          p.fillText("확인", 248, 335);
        }
      });
      block(prop, new T.MeshBasicMaterial({ map: sheet }), 0.705, 0.87, 0.02, 0, 0, 0.04);
      if (list) block(prop, gold, 0.33, 0.105, 0.06, 0, 0.414, 0.065);
      else
        for (let j = 0; j < 6; j++)
          block(prop, ink, 0.12, 0.035, 0.09, -0.36, 0.34 - j * 0.135, 0.055);
    }
  }
  const book = new T.Group();
  scene.add(book);
  block(book, ink, 1.02, 0.72, 0.06, 0, 0, 0);
  block(book, ivory, 0.965, 0.66, 0.045, 0, 0, 0.05);
  block(book, gold, 0.61, 0.13, 0.02, 0, 0, 0.085);
  for (let i = 0; i < 8; i++) block(book, ink, 0.04, 0.13, 0.085, i * 0.12 - 0.42, 0.335, 0.06);
  return { clues, book, gate: backdrop(scene, redraw) };
}

/** 교문은 같은 시점에서 수채화의 각 점을 깊이 방향으로만 옮겨 만든다. */
function backdrop(scene: T.Group, redraw: () => void) {
  const geo = new T.PlaneGeometry(1, 1, 144, 81);
  const pos = geo.attributes.position!,
    uv = geo.attributes.uv!;
  const loader = new T.TextureLoader();
  const paper = new T.MeshBasicMaterial({ color: 0xffffff });
  const panel = new T.Mesh(geo, paper);
  panel.visible = false;
  scene.add(panel);
  let disposed = false;
  const map = loader.load(img("bg_gate.jpg"), () => {
    if (disposed) return;
    panel.visible = true;
    yard.map = paint(306, 214, (p) => {
      p.drawImage(map.image, 487, 250, 306, 63, 0, 0, 306, 67);
      p.drawImage(map.image, 487, 262, 306, 49, 0, 67, 306, 42);
      // 가로살과 세로살이 없는 작은 구간을 이어 운동장의 수채화 결을 살린다.
      for (let i = 0; i < 34; i++) {
        const x = 550 + Math.round((i % 5) * 14.25);
        p.drawImage(map.image, x, 444, 7, 45, i * 9, 109, 9, 105);
      }
      p.fillStyle = "#fff5d8aa";
      p.beginPath();
      p.moveTo(129, 109);
      p.lineTo(177, 109);
      p.lineTo(258, 214);
      p.lineTo(48, 214);
      p.fill();
      const sun = p.createLinearGradient(0, 0, 0, 214);
      sun.addColorStop(0, "#fff1ca18");
      sun.addColorStop(0.5, "#fff3c5aa");
      sun.addColorStop(1, "#ffeab519");
      p.fillStyle = sun;
      p.fillRect(0, 0, 306, 214);
    });
    yard.needsUpdate = true;
    redraw();
  });
  map.colorSpace = T.SRGBColorSpace;
  paper.map = map;
  // 문짝과 같은 부분은 평평하게 두어 문이 열릴 때 가장자리가 어긋나지 않는다.
  function carve(depth?: Uint8ClampedArray) {
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i),
        v = 1 - uv.getY(i);
      const sample = (depth?.[4 * (Math.round(v * 161) * 289 + Math.round(u * 288))] ?? 128) / 255;
      const weight = T.MathUtils.smoothstep(
        Math.max(Math.abs(u - 0.5) - 0.13, Math.abs(v - 0.58) - 0.16),
        0,
        0.12,
      );
      const scale = 1 + (0.5 - sample) * 0.16 * weight;
      pos.setXYZ(i, (u - 0.5) * 14 * scale, 2.2 + (0.5 - v) * 7.875 * scale, 7.2 - 9.6 * scale);
    }
    pos.needsUpdate = true;
    geo.computeBoundingSphere();
    redraw();
  }
  carve();
  // 가까이 갈수록 깊이를 줄여 화면 가장자리의 건물 선이 휘지 않게 한다.
  geo.morphAttributes.position = [pos.clone()];
  panel.updateMorphTargets();
  const depth = new Image();
  depth.onload = () => {
    const c = document.createElement("canvas");
    c.width = 289;
    c.height = 162;
    const p = c.getContext("2d")!;
    p.drawImage(depth, 0, 0, c.width, c.height);
    carve(p.getImageData(0, 0, c.width, c.height).data);
  };
  depth.src = img("bg_gate_depth.png");

  // 닫힌 철문 부분을 원본에서 그대로 떠서 두 장의 종이 경첩에 붙인다.
  const doors = new T.Group();
  scene.add(doors);
  doors.position.set(0, 2.2 - ((420 - 360) * 14) / 1280, -2.38);
  const width = (306 * 14) / 1280,
    height = (214 * 14) / 1280;
  // 원본의 윗층 창문과 철살 사이로 보이는 운동장을 이어 문 뒤쪽을 채운다.
  const yard = new T.MeshBasicMaterial();
  doors.add(new T.Mesh(new T.PlaneGeometry(width, height), yard));
  const leaves = [-1, 1].map((side) => {
    const leaf = new T.PlaneGeometry(width / 2, height).translate((-side * width) / 4, 0, 0);
    const coords = leaf.attributes.uv!;
    for (let i = 0; i < coords.count; i++)
      coords.setXY(
        i,
        (side < 0 ? 487 : 640) / 1280 + (coords.getX(i) * 153) / 1280,
        (193 + coords.getY(i) * 214) / 720,
      );
    const hinge = new T.Mesh(leaf, paper);
    hinge.position.set((side * width) / 2, 0, 0.01);
    doors.add(hinge);
    return hinge;
  });
  return {
    paper,
    flatten(amount: number) {
      panel.morphTargetInfluences![0] = amount;
    },
    open(amount: number) {
      doors.visible = amount > 0;
      leaves[0]!.rotation.y = -amount * 1.04;
      leaves[1]!.rotation.y = amount * 1.04;
    },
    dispose() {
      disposed = true;
      depth.onload = null;
    },
  };
}

// 세트 안에서 공유한 도형과 그림은 한 번만 반납한다.
export function release(root: T.Object3D) {
  root.removeFromParent();
  const resources = new Set<T.BufferGeometry | T.Material | T.Texture | T.InstancedMesh>();
  root.traverse((o) => {
    if (!(o instanceof T.Mesh)) return;
    if (o instanceof T.InstancedMesh) resources.add(o);
    resources.add(o.geometry);
    resources.add(o.material);
    if (o.material.map) resources.add(o.material.map);
  });
  for (const item of resources) item.dispose();
}

export function sheetSet(parent: T.Group, bg: string, redraw: () => void) {
  const paper = new T.MeshBasicMaterial();
  const panel = new T.Mesh(new T.PlaneGeometry(1, 1), paper);
  panel.visible = false;
  parent.add(panel);
  const width = bg === "ch1_end.jpg" ? 9.7 : 10.6;
  panel.position.set(0, bg === "ch1_end.jpg" ? 2.17 : 1.96, -1.55);
  let active = true;
  paper.map = new T.TextureLoader().load(img(bg), (map) => {
    if (!active) return;
    panel.scale.set(width, (width * map.image.height) / map.image.width, 1);
    panel.visible = true;
    redraw();
  });
  paper.map.colorSpace = T.SRGBColorSpace;
  return {
    paper,
    dispose() {
      active = false;
    },
  };
}
