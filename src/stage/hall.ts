import * as T from "three";
import { clamp01, ease } from "@/proto/look/kit";
import type { Direction } from "./direction";
import { blocks } from "./scenery";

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
  const door = new T.Group();
  scene.add(door);
  const wood = new T.MeshLambertMaterial({ color: 0xa76743 });
  const trim = new T.MeshLambertMaterial({ color: 0x693931 });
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
    age = 0;
  return (cue: Direction, dt: number, still: boolean, progress: number, together: number) => {
    if (previous !== cue.cane) {
      previous = cue.cane;
      age = 0;
    }
    age = still ? 1 : clamp01(age + dt * 1.4);
    const a = ease.inOut(age);
    const smile = cue.cast.some((f) => f.src === "jiwoo_smile.webp");
    const action = cue.exit?.action;
    cane.visible = cue.showJiwoo && (action !== "escort" || progress < 0.85);
    const held =
      cue.cane === "drop"
        ? 1 - a
        : cue.cane === "tell" || cue.cane === "leave"
          ? ease.inOut(clamp01((age - 0.4) / 0.6))
          : cue.cane === "give"
            ? a
            : 1;
    const x = (smile ? 1.41 : 1.23) + (action === "escort" ? progress * 1.6 : 0);
    const y = smile ? 0.933 : 0.94;
    cane.position.set(
      T.MathUtils.lerp(0.43, x, held),
      T.MathUtils.lerp(0.54, y, held) + (cue.cane === "give" ? 0.42 * Math.sin(a * Math.PI) : 0),
      -0.32,
    );
    cane.rotation.z = T.MathUtils.lerp(-Math.PI / 2, smile ? -0.31 : -0.58, held);
    door.visible = cue.cane === "leave" || action === "hide" || action === "open";
    door.position.set(
      cue.cane === "leave"
        ? -4.58 + a * 2.78
        : action === "open"
          ? -0.84 - progress * 2.38
          : -2.71 + progress * 1.74,
      1.96,
      cue.cane === "leave" ? -0.24 : -1.22,
    );
    blanket.visible = action === "shelter";
    blanket.position.set(-0.12 - together * 5.5, -0.13 + progress * 1.16, -0.22);
    blanket.rotation.z = 0.09;
  };
}
