import type { Art, Picture } from "./art";
import type { Cut } from "./story2";

type Pen = CanvasRenderingContext2D;
type Progress = (duration: number, start?: number) => number;

// 원화에서 쓸 부분의 왼쪽, 위, 너비, 높이. 문은 언제나 복도에서 바라본다.
const views = {
  door: ["hallway", 0.29, 0.02, 0.58, 0.84],
  hall: ["hallway", 0.18, 0, 0.82, 1],
  far: ["hall3", 0, 0, 1, 1],
  floor: ["floor", 0.33, 0, 0.67, 0.76],
  corner: ["corner", 0.28, 0, 0.72, 1],
  stairs: ["stairs", 0.08, 0.06, 0.83, 0.87],
  room: ["emptySeat", 0, 0, 1, 1],
  gate: ["morning", 0.8, 0.12, 0.2, 0.58],
  lunch: ["rear", 0.09, 0.19, 0.49, 0.5],
} as const satisfies Record<string, [Picture, number, number, number, number]>;
type View = keyof typeof views;

// 한 층에 두 줄씩. 복도에 달린 카메라 중 문 앞을 비추는 것은 별도 칸이다.
export const feeds = [
  ["교문", "gate"],
  ["1층 복도", "hall"],
  ["중앙 계단", "stairs"],
  ["교무실 앞", "corner"],
  ["1층 동쪽 복도", "far"],
  ["급식실 앞", "lunch"],
  ["후문", "gate"],
  ["1층 서쪽 복도", "floor"],
  ["1학년 교실", "room"],
  ["서류 창고 앞", "door"],
  ["보건실 문", "door"],
  ["상담실 문", "door"],
  ["화장실 앞", "door"],
  ["1층 교실 앞 복도", "hall"],
  ["2학년 교실", "room"],
  ["2층 동쪽 계단", "stairs"],
  ["2층 복도", "hall"],
  ["도서실 앞", "door"],
  ["방송실 앞", "corner"],
  ["2층 동쪽 복도", "floor"],
  ["미술실 앞", "door"],
  ["2층 서쪽 계단", "stairs"],
  ["2층 서쪽 복도", "far"],
  ["3학년 교실", "room"],
  ["2층 교실 앞 복도", "hall"],
  ["음악실 앞", "door"],
  ["2층 중앙 계단", "stairs"],
  ["준비실 앞", "corner"],
  ["3층 복도", "far"],
  ["4학년 교실", "room"],
  ["3층 동쪽 계단", "stairs"],
  ["과학실 앞", "corner"],
  ["3층 동쪽 복도", "hall"],
  ["실습실 앞", "door"],
  ["5학년 교실", "room"],
  ["3층 서쪽 계단", "stairs"],
  ["컴퓨터실 앞", "door"],
  ["3층 서쪽 복도", "floor"],
  ["6학년 교실", "room"],
  ["3층 중앙 계단", "stairs"],
  ["3층 교실 앞 복도", "far"],
  ["자료실 앞", "corner"],
] as const satisfies readonly [string, View][];

function video(p: Pen, art: Art, view: View, w: number, h: number) {
  const [key, x, y, width, height] = views[view];
  const im = art.original[key];
  const scale = Math.min((width * im.width) / w, (height * im.height) / h);
  const sx = (x + width / 2) * im.width - (w * scale) / 2;
  const sy = (y + height / 2) * im.height - (h * scale) / 2;
  p.drawImage(im, sx, sy, w * scale, h * scale, 0, 0, w, h);
  p.globalCompositeOperation = "color";
  p.fillStyle = "#457ca2";
  p.fillRect(0, 0, w, h);
  p.globalCompositeOperation = "source-over";
  p.fillStyle = "#06264566";
  p.fillRect(0, 0, w, h);
}

function dot(p: Pen, x: number, y: number, r: number) {
  p.beginPath();
  p.arc(x, y, r, 0, Math.PI * 2);
  p.fillStyle = "#ff746d";
  p.strokeStyle = "#10283d";
  p.lineWidth = Math.max(1, r * 0.32);
  p.fill();
  p.stroke();
}

// 윤곽의 기준은 발밑이다. 영상의 크기와 관계없이 이름표는 마지막에 또렷하게 붙인다.
export function pupil(
  p: Pen,
  x: number,
  foot: number,
  h: number,
  lift = 0,
  stride = 0,
  badge = "",
) {
  p.save();
  p.translate(x, foot);
  p.scale(h / 100, h / 100);
  p.fillStyle = p.strokeStyle = "#102e4b";
  p.beginPath();
  p.arc(0, -88, 12, 0, 2 * Math.PI);
  p.fill();
  p.lineWidth = 23;
  p.lineCap = "round";
  p.beginPath();
  p.moveTo(0, -68);
  p.lineTo(0, -44);
  p.stroke();
  p.lineWidth = 9;
  p.beginPath();
  for (const side of [-1, 1]) {
    p.moveTo(side * 6, -39);
    p.lineTo(side * (8 + 5 * stride), -5);
    p.moveTo(side * 8, -70);
    const raise = side === 1 ? lift : 0;
    p.lineTo(side * (15 + 12 * raise), -57 - 13 * raise);
    p.lineTo(side * (17 + 17 * raise + 8 * stride * raise), -42 - 47 * raise);
  }
  p.stroke();
  p.restore();
  const w = badge ? h * 0.39 : Math.max(9, h * 0.29);
  const y = foot - h - w * 0.62;
  p.fillStyle = "#133455";
  p.fillRect(x - w / 2, y, w, w / 2);
  p.lineWidth = Math.max(1.2, w * 0.025);
  p.strokeStyle = "#dcfaff";
  p.strokeRect(x - w / 2, y, w, w / 2);
  if (badge) {
    p.font = "bold " + w * 0.34 + "px monospace";
    p.fillStyle = "#f3fdff";
    p.fillText(badge, x, y + w * 0.26);
  }
}

export function recordsCamera(cut: Cut, place: string) {
  if (["gridAll", "gridFound", "gridSaved", "allLog"].includes(cut)) return true;
  return ["gridHall", "gridPupils", "hallLog"].includes(cut) && place.endsWith("복도");
}

function grid(p: Pen, art: Art, cut: Cut, W: number, progress: Progress) {
  const looking = cut === "gridLook";
  const tall = W <= 1000;
  const width = looking && !tall ? W * 0.425 : Math.min(1580, W * 0.92);
  const height = Math.min(looking && tall ? 408 : 664, width * 1.18);
  const gap = Math.min(9, width / 97);
  const w = (width - gap * 6) / 7;
  const h = (height - gap * 5) / 6;
  const size = Math.min(21, h * 0.24, Math.max(13, w / 8));
  p.translate(
    looking && !tall ? W * 0.04 : (W - width) / 2,
    (looking && tall ? 295 : 425) - height / 2,
  );
  p.font = "600 " + size + 'px "Malgun Gothic", sans-serif';
  for (const [i, [place, view]] of feeds.entries()) {
    const on = recordsCamera(cut, place);
    const selected = cut === "gridFound" && place === "서류 창고 앞";
    const bright = cut === "gridDoors" && ["보건실 문", "상담실 문", "화장실 앞"].includes(place);
    const lit = on ? (cut === "gridAll" || cut === "gridHall" ? progress(0.14, i / 94) : 1) : 0;
    p.save();
    p.translate((i % 7) * (w + gap), Math.floor(i / 7) * (h + gap));
    p.fillStyle = "#0b2037";
    p.fillRect(0, 0, w, h);
    if (lit > 0) {
      const videoH = h - size * 1.43;
      p.globalAlpha = lit;
      video(p, art, view, w, videoH);
      if (selected || cut === "gridPupils") pupil(p, w * 0.53, videoH * 0.95, videoH * 0.66);
      const r = Math.min(6.5, w * 0.064);
      dot(p, w - r * 2.2, r * 2.2, r);
      p.globalAlpha = 1;
    }
    p.lineWidth = selected ? Math.min(gap * 0.75, 5) : 1.4;
    p.strokeStyle = selected ? "#f0ffff" : lit > 0 ? "#6aa9c8" : "#284861";
    p.strokeRect(0, 0, w, h);
    p.fillStyle = bright || selected ? "#fff" : lit > 0 ? "#def6ff" : "#7798b2";
    const label =
      w > size * 6
        ? place
        : place
            .replace("서류 ", "")
            .replace(" 교실 앞 ", "")
            .replace(/ (동쪽|서쪽|중앙) /, "")
            .replaceAll(" ", "");
    p.fillText(label, w / 2, lit > 0 ? h - size * 0.68 : h / 2, w * 0.94);
    p.restore();
  }
}

function closeUp(p: Pen, art: Art, cut: Cut, W: number, progress: Progress) {
  const door = cut === "wave" || cut === "rewind";
  const w = Math.min(1150, W * 0.9);
  const h = Math.min(660, w * 1.13);
  const size = Math.min(29, w * 0.052);
  p.translate((W - w) / 2, 422 - h / 2);
  video(p, art, door ? "door" : cut === "hallEnd" ? "far" : "hall", w, h);
  if (door) {
    const walk = cut === "rewind" ? 1 : progress(3.4);
    const lift = Math.min(1, walk * 2.2);
    // 가로 화면은 원화의 위아래가 잘려 문턱이 아래로 내려온다.
    const threshold = Math.max(0.76, 0.5 + (0.197 * w) / h);
    pupil(
      p,
      w * (0.73 - 0.29 * walk),
      h * (0.94 + (threshold - 0.94) * walk),
      h * (0.57 - 0.16 * walk),
      lift,
      Math.sin(6 * Math.PI * walk),
      "5-1",
    );
  } else if (cut === "hallEnd") {
    const walk = progress(3.4);
    pupil(
      p,
      w * (0.72 - 0.22 * walk),
      h * (0.92 - 0.29 * walk),
      h * (0.43 - 0.23 * walk),
      0,
      Math.sin(8 * Math.PI * walk),
    );
  } else {
    pupil(p, w * 0.43, h * 0.91, h * 0.5);
    pupil(p, w * 0.68, h * 0.77, h * 0.4);
  }
  p.lineWidth = 2;
  p.strokeStyle = "#add9ef";
  p.strokeRect(0, 0, w, h);
  p.fillStyle = "#0b243f";
  p.fillRect(0, 0, size * 7.4, size * 1.9);
  dot(p, size * 0.87, size * 0.95, size * 0.24);
  p.font = "600 " + size + 'px "Malgun Gothic", sans-serif';
  p.fillStyle = "#eeffff";
  p.fillText(door ? "상담실 문" : cut === "hallEnd" ? "3층 복도" : "1층 복도", size * 4.18, size);
  if (cut === "rewind") {
    p.fillStyle = "#0b243f";
    p.fillRect(w - size * 3.3, 0, size * 3.3, size * 1.9);
    p.fillStyle = "#eeffff";
    p.fillText("◀◀", w - size * 1.65, size);
  }
}

// 각 층에 흩어진 여섯 제보가 두 개씩 세 묶음으로 모인다.
function school(p: Pen, W: number, group: number) {
  const w = Math.min(1010, W * 0.86);
  const h = Math.min(160, w * 0.35);
  const r = Math.min(15, w * 0.027);
  p.translate((W - w) / 2, 440 - h * 1.5);
  p.lineWidth = 2.5;
  p.strokeStyle = "#71adcf";
  p.strokeRect(-w * 0.02, -h * 0.12, w * 1.04, h * 0.12);
  for (let i = 0; i < 3; i++) {
    p.fillStyle = "#102d4c";
    p.fillRect(0, 0, w, h);
    p.strokeRect(0, 0, w, h);
    p.fillStyle = "#6ea5c540";
    for (let j = 0; j < 8; j++) {
      const x = w * (0.15 + j * 0.105);
      p.fillRect(x, h * 0.2, w * 0.077, h * 0.53);
      p.fillRect(x + w * 0.037, h * 0.2, 2, h * 0.53);
    }
    p.fillStyle = "#b5deee";
    p.font = "bold " + 2.4 * r + "px monospace";
    p.fillText(String(3 - i), w * 0.074, h * 0.5);
    const center = w * [0.35, 0.75, 0.5][i]!;
    for (const side of [-1, 1]) {
      const from = w * (0.54 + side * (0.31 - i * 0.055));
      const x = from + group * (center + side * 1.55 * r - from);
      p.beginPath();
      p.arc(x, h * 0.5, r, 0, Math.PI * 2);
      p.fillStyle = "#ecfcff";
      p.fill();
    }
    p.globalAlpha = group;
    p.beginPath();
    p.roundRect(center - 3.4 * r, h * 0.5 - 1.85 * r, 6.8 * r, 3.7 * r, 1.85 * r);
    p.stroke();
    p.globalAlpha = 1;
    p.translate(0, h);
  }
}

export function cameras(p: Pen, art: Art, cut: Cut, W: number, progress: Progress) {
  p.save();
  p.fillStyle = "#06162b";
  p.fillRect(0, 0, W, 1000);
  p.textAlign = "center";
  p.textBaseline = "middle";
  if (cut === "reports" || cut === "groups") school(p, W, cut === "groups" ? progress(1.6) : 0);
  else if (["wave", "rewind", "hallEnd", "twoPupils"].includes(cut))
    closeUp(p, art, cut, W, progress);
  else grid(p, art, cut, W, progress);
  p.restore();
}
