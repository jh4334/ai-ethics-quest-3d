import * as T from "three";
import { clamp01, ease } from "@/proto/look/kit";
import type { Direction } from "./direction";
import { blocks, paint } from "./scenery";
import { caneSound } from "@/haru/raise/sound";

// 원화 손잡이 아래로 뻗은 부분만 오려 내고 같은 자리에 무대 지팡이를 단다.
// 양쪽 표정에서 손과 발의 위치가 달라서 각각의 종이 윤곽을 따른다.
export function separateCane(sheet: HTMLCanvasElement, smile: boolean) {
  const p = sheet.getContext("2d")!;
  p.save();
  p.translate(18, 18);
  p.beginPath();
  p.moveTo(-18, smile ? 330 : 324);
  p.lineTo(smile ? 83 : 153, smile ? 330 : 324);
  p.lineTo(smile ? 48 : 104, smile ? 452 : 513);
  p.lineTo(smile ? 38 : 114, 538);
  p.lineTo(-18, 538);
  p.closePath();
  p.clip();
  p.clearRect(-18, 0, sheet.width, sheet.height);
  p.restore();
}

export function hallSet(scene: T.Group) {
  const block = blocks();
  const cane = new T.Group();
  scene.add(cane);
  const white = new T.MeshBasicMaterial({ color: 0xfffbee });
  const dark = new T.MeshBasicMaterial({ color: 0x3b3850 });
  const red = new T.MeshBasicMaterial({ color: 0xcf4e41 });
  block(cane, dark, 0.072, 1.16, 0.04, 0, 0, 0);
  block(cane, white, 0.051, 0.87, 0.03, 0, 0.05, 0.032);
  block(cane, red, 0.057, 0.24, 0.03, 0, -0.39, 0.034);
  block(cane, white, 0.071, 0.071, 0.045, 0, -0.56, 0.036);
  // 굴러갈 때 뒤쪽에서도 흰 몸통과 붉은 띠가 보인다.
  const reverse = new T.Group();
  cane.add(reverse);
  block(reverse, white, 0.051, 0.87, 0.03, 0, 0.05, -0.032);
  block(reverse, red, 0.057, 0.24, 0.03, 0, -0.39, -0.034);
  block(reverse, white, 0.071, 0.071, 0.045, 0, -0.56, -0.036);
  const glow = paint(256, 256, (p) => {
    const gradient = p.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, "#b9f4ff");
    gradient.addColorStop(0.45, "#69caffcc");
    gradient.addColorStop(1, "#2474ed00");
    p.fillStyle = gradient;
    p.fillRect(0, 0, 256, 256);
  });
  const wall = new T.Mesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({
      map: glow,
      transparent: true,
      depthWrite: false,
    }),
  );
  const floor = new T.Mesh(wall.geometry, wall.material.clone());
  const contact = new T.Mesh(wall.geometry, wall.material.clone());
  contact.material.color.setHex(0x000000);
  contact.scale.set(1.85, 0.17, 1);
  scene.add(wall, floor, contact);
  floor.rotation.z = 0.09;
  const door = new T.Group();
  scene.add(door);
  const wood = new T.MeshLambertMaterial({ color: 0xa76743 });
  const trim = new T.MeshLambertMaterial({ color: 0x693931 });
  const jamb = block(scene, trim, 1.3, 3.56, 0.12, -3.69, 1.99, -0.28);
  block(door, wood, 1.82, 3.43, 0.09, 0, 0, 0);
  block(door, trim, 1.52, 1.37, 0.052, 0, 0.77, 0.065);
  block(door, new T.MeshLambertMaterial({ color: 0xc5dbde }), 1.39, 1.25, 0.03, 0, 0.77, 0.107);
  for (const side of [-1, 1]) block(door, trim, 0.05, 1.46, 0.05, side * 0.66, -0.88, 0.08);
  block(door, dark, 0.23, 0.07, 0.08, 0.64, -0.08, 0.14);
  block(door, white, 0.7, 0.7, 0.03, 0, 0.73, 0.14);
  block(door, red, 0.13, 0.5, 0.02, 0, 0.73, 0.17);
  block(door, red, 0.5, 0.13, 0.02, 0, 0.73, 0.17);
  const blanket = new T.Group();
  scene.add(blanket);
  const plaid = new T.MeshLambertMaterial({ color: 0x8eb5ab });
  block(blanket, plaid, 1.18, 1, 0.04, 0, 0, 0);
  for (let j = -2; j <= 2; j++) {
    block(blanket, white, 0.02, 1, 0.025, j * 0.24, 0, 0.04);
    block(blanket, white, 1.18, 0.02, 0.025, 0, j * 0.22, 0.04);
  }
  let previous: Direction["cane"],
    age = 0,
    fall = 0;
  const start = new T.Vector3();
  let angle = 0,
    spin = 0,
    rotation = 0;
  return (
    cue: Direction,
    dt: number,
    still: boolean,
    progress: number,
    together: number,
    approach: number,
    sweep: number,
  ) => {
    if (previous !== cue.cane) {
      previous = cue.cane;
      age = 0;
      fall = 0;
      start.copy(cane.position);
      angle = cane.rotation.z;
      spin = cane.rotation.y;
      rotation = 0;
    }
    age = still ? 1 : clamp01(age + dt * cue.pickupSpeed);
    const a = ease.inOut(age);
    const smile = cue.smile;
    const action = cue.exit?.action;
    cane.visible = cue.showJiwoo && (action !== "escort" || progress < 0.85);
    const held =
      cue.cane === "tell" || cue.cane === "leave"
        ? ease.inOut(clamp01((age - 0.4) / 0.6))
        : cue.cane === "give"
          ? a
          : 1;
    const x = (smile ? 1.41 : 1.23) + (action === "escort" ? progress * 1.6 : 0);
    const y = smile ? 0.933 : 0.94;
    reverse.visible = !!cue.moment;
    contact.visible = cue.cane === "drop";
    if (cue.cane === "drop") {
      const before = fall;
      fall = still ? 3.8 : Math.min(3.8, fall + dt * (cue.moment === "drop" ? 1 : 2.6));
      const down = clamp01((fall - 0.16) / 0.57) ** 2;
      const hop = clamp01((fall - 0.73) / 0.36);
      const skip = clamp01((fall - 1.09) / 0.22);
      const bounce = 0.52 * hop * (1 - hop) + 0.18 * skip * (1 - skip);
      const roll = 1 - (1 - clamp01((fall - 0.73) / 3.07)) ** 2;
      if (!still) {
        if (before < 0.73 && fall >= 0.73) caneSound(1);
        else if (before < 1.09 && fall >= 1.09) caneSound(0.55);
        else if (before < 1.31 && fall >= 1.31) caneSound(0.32);
        else if (fall > 1.31 && roll < 1 && Math.floor(roll * 18) > Math.floor(rotation * 18))
          caneSound(0.38 * (1 - roll), true);
      }
      rotation = roll;
      cane.position.set(x - 0.17 * down - 2.01 * roll, y - (y - 0.43) * down + bounce, -0.32);
      cane.rotation.set(
        0,
        -Math.PI * 4 * roll,
        T.MathUtils.lerp(smile ? -0.31 : -0.58, -Math.PI / 2, down) + bounce * 0.82,
        "ZYX",
      );
      contact.position.set(cane.position.x, 0.39, -0.38);
      contact.material.opacity = down * (0.64 - bounce * 3);
    } else {
      cane.position.set(
        T.MathUtils.lerp(start.x, x, held),
        T.MathUtils.lerp(start.y, y, held) +
          (cue.cane === "give" ? 0.56 * Math.sin(a * Math.PI) : 0),
        -0.32,
      );
      cane.rotation.set(
        0,
        (spin % (Math.PI * 2)) * (1 - held),
        T.MathUtils.lerp(angle, smile ? -0.31 : -0.58, held),
        "ZYX",
      );
    }
    const beam = cue.corner || cue.badge ? -1 : 4.58 - 0.53 * approach - sweep * 8.6;
    wall.visible = floor.visible = approach > 0.01;
    wall.position.set(beam, 2.03, -1.5);
    wall.scale.set(2.75 + approach * 1.13, 5.6, 1);
    wall.material.opacity = 0.26 * approach;
    floor.position.set(beam - 0.84, 0.63, -1.34);
    floor.scale.set(3.9 + approach * 1.24, 0.98, 1);
    floor.material.opacity = 0.31 * approach;
    door.visible = cue.cane === "leave" || action === "hide" || action === "open";
    door.position.set(
      cue.cane === "leave"
        ? -4.76 + a * 3.21
        : action === "open"
          ? -0.84 - progress * 2.38
          : -2.71 + progress * 1.74,
      1.96,
      cue.cane === "leave" ? -0.24 : -1.22,
    );
    jamb.visible = cue.cane === "leave";
    blanket.visible = action === "shelter";
    blanket.position.set(-0.12 - together * 5.5, -0.13 + progress * 1.16, -0.22);
    blanket.rotation.z = 0.09;
  };
}
