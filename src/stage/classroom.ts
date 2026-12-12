import * as T from "three";
import { spots, type Direction } from "./direction";
import { blocks, paint } from "./scenery";

// 앞턱에 꽂은 종이 아이들. 뒤와 옆모습을 따로 그려 접듯이 돌린다.
function audience(scene: T.Group) {
  const children = [-3.16, 2.92, -2.21, 2, -1.28, 1.08].map((x, i) => {
    const head = new T.Group();
    scene.add(head);
    head.position.set(x, -0.05, 0.52);
    const hair = ["#3e3543", "#54414a", "#34354c"][i % 3]!;
    const coat = ["#657da2", "#ae7063", "#6d8e86"][i % 3]!;
    const sides = [false, true].map((turned) => {
      const map = paint(180, 460, (p) => {
        const oval = (x: number, y: number, w: number, h: number, color: string) => {
          p.fillStyle = color;
          p.beginPath();
          p.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
          p.fill();
        };
        p.fillStyle = coat;
        p.fillRect(10, 166, 156, 294);
        oval(88, 166, 78, 48, coat);
        oval(88, 124, 30, 15, "#f2dfbf");
        oval(88, 74, 57, 61, hair);
        if (i % 2) oval(35, 91, 22, 34, hair);
        if (turned) {
          oval(110, 85, 44, 44, "#f6d3af");
          oval(114, 49, 34, 15, hair);
          oval(83, 67, 16, 28, hair);
          oval(125, 85, 4, 6, hair);
          oval(118, 99, 9, 4, "#e89c83");
          oval(94, 93, 10, 11, "#f6d3af");
        }
        if (i % 2) oval(46, 69, 9, 7, "#e3af52");
      });
      const cut = new T.Mesh(
        new T.PlaneGeometry(0.91, 2.326),
        new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.1 }),
      );
      cut.position.y = -0.278;
      if (x > 0) cut.scale.x = -1;
      head.add(cut);
      return cut;
    });
    return { head, sides, turn: 0 };
  });
  return (n: number, blend: number) => {
    children.forEach((c, i) => {
      c.turn = T.MathUtils.lerp(c.turn, Number(i < n), blend);
      c.sides[0]!.visible = c.turn < 0.5;
      c.sides[1]!.visible = c.turn >= 0.5;
      c.head.scale.x = 1 - 0.78 * Math.sin(c.turn * Math.PI);
      c.head.position.y = -0.1 + (i % 3) * 0.035 + c.turn * 0.1;
    });
  };
}

const label = (text: string, size = 54) =>
  new T.MeshBasicMaterial({
    map: paint(420, 200, (p) => {
      p.fillStyle = "#fff5d9";
      p.fillRect(0, 0, 420, 200);
      p.fillStyle = "#303752";
      p.textAlign = "center";
      p.font = "bold " + size + "px sans-serif";
      p.fillText(text, 210, 122);
    }),
  });
function makeChair(scene: T.Group) {
  const block = blocks();
  const matte = (color: number) => new T.MeshLambertMaterial({ color });
  const wood = matte(0xba703d),
    honey = matte(0xf0b365),
    edge = matte(0x694332);
  // 의자는 교실 그림 속 빈 책상 앞에 세우고, 시선이 몰려도 가운데를 비워 둔다.
  const chair = new T.Group();
  chair.position.set(0, 0.34, -0.95);
  scene.add(chair);
  chair.rotation.y = -0.28;
  for (const side of [-1, 1]) {
    for (const z of [-0.33, 0.33]) {
      const back = z < 0;
      block(
        chair,
        edge,
        0.074,
        back ? 1.74 : 0.8,
        0.08,
        side * 0.51,
        back ? 0.87 : 0.4,
        z,
      ).rotation.z = side * 0.045;
    }
    block(chair, wood, 0.07, 0.07, 0.73, side * 0.51, 0.38, 0);
  }
  block(chair, wood, 1.27, 0.13, 0.95, 0, 0.83, 0);
  block(chair, honey, 1.26, 0.045, 0.93, 0, 0.92, 0);
  block(chair, wood, 1.32, 0.53, 0.1, 0, 1.61, -0.32);
  block(chair, honey, 1.25, 0.45, 0.055, 0, 1.62, -0.25);
  block(chair, label("17", 127), 0.43, 0.26, 0.02, 0, 1.63, -0.21);
  const slip = block(chair, label("유령 자리", 74), 1.05, 0.46, 0.02, 0, 1.28, -0.12);
  slip.rotation.z = -0.1;
  slip.visible = false;
  return { chair, slip };
}

export function closingChair(scene: T.Group) {
  const { chair, slip } = makeChair(scene);
  let travel = 0;
  return (cue: Direction, dt: number, still: boolean) => {
    chair.visible = cue.chairOut;
    slip.visible = cue.ghostSeat;
    if (!cue.chairOut) return;
    travel = still ? 1 : Math.min(1, travel + dt * 0.54);
    const t = travel * travel * (3 - 2 * travel);
    chair.position.set(-0.45 + 3.15 * t, 0.42 + Math.sin(t * Math.PI) * 0.38, -0.4);
    chair.rotation.y = -0.28 + 0.89 * t;
    chair.rotation.z = 0.11 * Math.sin(t * Math.PI);
    chair.scale.setScalar(1.4);
  };
}

export function classroom(scene: T.Group) {
  const { chair } = makeChair(scene);
  const block = blocks();
  const matte = (color: number) => new T.MeshLambertMaterial({ color });
  const wood = matte(0xba703d),
    honey = matte(0xf0b365),
    edge = matte(0x694332),
    ink = matte(0x303752),
    cream = matte(0xfff0c9);
  const group = (x: number, y: number, z: number) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    scene.add(g);
    return g;
  };
  const light = new T.PointLight(0xffdc8e, 0, 3, 1.6);
  light.position.set(0, 2.25, 0.39);
  scene.add(light);
  const glow = new T.Mesh(
    new T.PlaneGeometry(4, 4),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      map: paint(256, 256, (p) => {
        const g = p.createRadialGradient(128, 128, 20, 128, 128, 128);
        g.addColorStop(0, "#ffecaf");
        g.addColorStop(1, "#ffdd8700");
        p.fillStyle = g;
        p.fillRect(0, 0, 256, 256);
      }),
    }),
  );
  glow.position.set(0, 1.48, -1.4);
  scene.add(glow);
  const tablet = group(...spots.tablet!);
  tablet.rotation.z = 0.12;
  block(tablet, ink, 1.11, 0.79, 0.065, 0, 0, 0);
  block(tablet, label("알림 47", 66), 0.94, 0.62, 0.02, 0, 0, 0.042);
  block(tablet, matte(0xdc6859), 0.2, 0.19, 0.03, 0.45, 0.32, 0.07);
  const desk = group(...spots.desk!);
  block(desk, wood, 1.95, 0.9, 0.3, 0, -0.87, 0);
  block(desk, edge, 2.08, 0.11, 0.44, 0, -0.38, 0);
  block(desk, honey, 1.66, 0.56, 0.08, 0, -0.83, 0.16);
  const roll = block(desk, ink, 1.38, 0.96, 0.065, 0, 0.05, 0);
  roll.rotation.z = -0.08;
  const cover = block(desk, label("출석부", 70), 1.25, 0.78, 0.035, 0, 0.06, 0.07);
  cover.rotation.z = -0.08;
  const phone = group(1.93, 1.71, -0.23);
  block(phone, ink, 0.59, 0.95, 0.07, 0, 0, 0);
  block(phone, cream, 0.5, 0.71, 0.02, 0, 0.03, 0.05);
  block(phone, label("17  하루", 82), 0.47, 0.25, 0.01, 0, 0.04, 0.066);
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      block(phone, honey, 0.1, 0.02, 0.03, x * 0.16, y * 0.25, 0.09);
      block(phone, honey, 0.02, 0.1, 0.03, x * 0.2, y * 0.21, 0.08);
    }
  const note = group(0.54, 0.96, -0.255);
  note.rotation.z = -0.08;
  block(note, edge, 1.95, 1.05, 0.04, 0, 0, 0);
  block(note, cream, 1.88, 0.97, 0.02, 0, 0, 0.04);
  for (let i = 0; i < 7; i++) block(note, ink, 0.035, 0.13, 0.05, -0.74 + i * 0.25, 0.49, 0.06);
  const writing = block(
    note,
    label("17번 하루. 월요일. 없음.", 36),
    1.78,
    0.74,
    0.025,
    0,
    0,
    0.074,
  );
  const pencil = block(note, honey, 0.075, 0.78, 0.045, 0.74, 0.3, 0.12);
  pencil.rotation.z = -0.6;
  const teacher = group(2.99, 1.8, -1.09);
  const silhouette = paint(220, 490, (p) => {
    p.fillStyle = "#4d4050";
    for (const [x, y, r] of [
      [124, 97, 76],
      [178, 52, 36],
      [87, 129, 58],
    ] as const) {
      p.beginPath();
      p.arc(x, y, r, 0, Math.PI * 2);
      p.fill();
    }
    p.fillStyle = "#786885";
    p.beginPath();
    p.roundRect(40, 169, 173, 340, 60);
    p.fill();
    p.fillStyle = "#fff0ca";
    p.fillRect(12, 241, 124, 164);
    p.fillStyle = "#ab845e";
    p.fillRect(40, 235, 66, 18);
  });
  teacher.add(
    new T.Mesh(
      new T.PlaneGeometry(1.44, 3.17),
      new T.MeshBasicMaterial({ map: silhouette, transparent: true, alphaTest: 0.05 }),
    ),
  );
  const turn = audience(scene);
  return (cue: Direction, p: number, blend: number) => {
    const action = cue.exit?.action;
    // 단서를 볼 때는 그 물건만 남긴다.
    const seen = () => cue.looking && !cue.clue;
    chair.visible = !cue.clue && !cue.board;
    tablet.visible = seen();
    desk.visible = seen() || action === "teacher" || action === "snap";
    phone.visible = action === "snap";
    phone.position.y = 1.21 + 0.51 * p;
    phone.rotation.z = -0.18 + 0.11 * p;
    phone.scale.setScalar(0.7 + 0.58 * p);
    note.visible = action === "write";
    writing.visible = p > 0.53;
    pencil.position.x = -0.45 + 1.53 * p;
    teacher.visible = action === "teacher";
    cover.visible = roll.visible = !teacher.visible;
    const shine = action === "chair" ? p : 0;
    glow.material.opacity = 0.15 + 0.8 * shine;
    light.intensity = 0.45 + 2.35 * shine;
    turn(action === "class" ? 6 : cue.eyes, blend);
  };
}
