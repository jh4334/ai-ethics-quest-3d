import type { Art } from "./art";
import { handset } from "./film4";
import { nameCircle } from "./film5";
import { opensToday, type State } from "./story6";

type Pen = CanvasRenderingContext2D;
type Progress = (seconds: number, start?: number) => number;
const type = 'px "Malgun Gothic", sans-serif';

function shape(p: Pen, path: Path2D, color: string) {
  p.fillStyle = color;
  p.fill(path);
  p.stroke(path);
}

function panel(p: Pen, x: number, y: number, w: number, h: number, color: string, radius = 7) {
  const path = new Path2D();
  path.roundRect(x - w / 2, y - h / 2, w, h, radius);
  shape(p, path, color);
}

// 알림 목록과 금요일 화면은 같은 봉투를 다른 크기로 그린다.
export function mail(p: Pen, x: number, y: number, width: number, open = 0) {
  p.save();
  p.translate(x, y);
  p.scale(width / 200, width / 200);
  p.lineWidth = Math.max(3, 280 / width);
  p.lineJoin = "round";
  p.strokeStyle = "#a6dcf4";
  panel(p, 0, 0, 200, 140, "#112b46");
  const flap = new Path2D("M-98 -68 L0 " + (14 - open * 162) + " L98 -68 Z");
  if (open > 0.5) shape(p, flap, "#2a5479");
  if (open > 0) {
    p.save();
    p.globalAlpha *= Math.min(1, 2 * open);
    panel(p, 0, -10 - 50 * open, 156, 102, "#dff4ff");
    p.fillStyle = "#6993ad";
    for (let i = 0; i < 3; i++) p.fillRect(-58, -42 - 50 * open + i * 18, i === 2 ? 67 : 116, 5);
    p.restore();
  }
  shape(p, new Path2D("M-99 -65 L0 17 L99 -65 V65 Q99 70 93 70 H-93 Q-99 70 -99 65 Z"), "#244d72");
  p.stroke(new Path2D("M-94 67 L-21 0 M94 67 L21 0"));
  if (open <= 0.5) shape(p, flap, "#35638b");
  p.restore();
}

// 자물쇠 고리의 오른쪽 끝이 단추가 풀리면 몸체에서 떨어진다.
export function approval(p: Pen, x: number, y: number, width: number, locked: boolean) {
  p.save();
  p.translate(x, y);
  p.scale(width / 240, width / 240);
  p.strokeStyle = locked ? "#91b3ce" : "#c7f1ff";
  p.lineWidth = 2;
  panel(p, 0, 0, 240, 96, locked ? "#19334e" : "#305d80", 12);
  p.strokeStyle = p.fillStyle = locked ? "#c4daeb" : "#f2fcff";
  p.lineWidth = 5;
  p.lineCap = "round";
  p.beginPath();
  p.moveTo(-68, 0);
  const top = locked ? -14 : -19;
  p.arc(-55, top, 13, Math.PI, 2 * Math.PI);
  p.lineTo(-42, locked ? 0 : -16);
  p.stroke();
  p.beginPath();
  p.roundRect(-76, -5, 42, 32, 5);
  p.fill();
  p.font = "600 41" + type;
  p.textAlign = "center";
  p.textBaseline = "middle";
  p.fillText("승인", 32, 1);
  p.restore();
}

// 닫힌 상자의 내용만 비춰 볼 때와 뚜껑을 열고 손글씨를 꺼낼 때를 구별한다.
function papers(p: Pen, art: Art, amount: number) {
  for (const side of [-1, 1]) {
    p.save();
    p.translate(side * (30 + 15 * amount), 4 - 104 * amount);
    p.rotate(side * (0.07 + 0.12 * amount));
    p.strokeStyle = "#d5b683";
    p.lineWidth = 2;
    // 두 원본에서 손과 도장이 없는 글씨 부분만 쓴다.
    const crop: [number, number, number, number] =
      side < 0 ? [381, 182, 286, 372] : [708, 170, 405, 504];
    p.drawImage(art.original.twoPapers, ...crop, -42, -56, 84, 112);
    p.strokeRect(-42, -56, 84, 112);
    p.restore();
  }
}

function box(p: Pen, art: Art, x: number, width: number, open = 0, inside = false) {
  p.save();
  p.translate(x, 14);
  p.scale(width / 240, width / 240);
  p.lineJoin = "round";
  p.lineWidth = 3;
  p.strokeStyle = "#e2c99e";
  shape(p, new Path2D("M-107 -40 L-86 -80 H86 L107 -40 V76 H-107 Z"), "#554638");
  const lift = Math.min(1, open * 1.65);
  const top = -46 - 102 * lift;
  const lid = new Path2D("M-119 " + top + " L-95 -89 H95 L119 " + top + " Z");
  if (top < -89) shape(p, lid, "#8d7453");
  if (open > 0) papers(p, art, Math.max(0, (open - 0.3) / 0.7));
  if (inside) {
    papers(p, art, 0);
    p.globalAlpha *= 0.31;
  }
  p.drawImage(art.original.boxOpen, 540, 709, 214, 116, -107, -40, 214, 116);
  p.strokeRect(-107, -40, 214, 116);
  if (!inside) panel(p, 0, 22, 64, 16, "#3d3b39", 8);
  if (top >= -89) shape(p, lid, "#ead1a5");
  if (lift < 1) panel(p, 0, top + 13 * (1 - lift), 238, 28 * (1 - lift), "#b89b71", 2);
  p.restore();
}

function chair(p: Pen, x: number, width: number) {
  p.save();
  p.translate(x, 0);
  p.scale(width / 100, width / 100);
  p.strokeStyle = "#cef2ff";
  p.lineWidth = 5;
  p.stroke(new Path2D("M-29 -30 V4 L-40 19 V46 M29 -30 V4 L40 19 V46 M-29 4 V36 M29 4 V36"));
  panel(p, 0, -30, 72, 32, "#3a6380");
  shape(p, new Path2D("M-29 2 H29 L40 18 H-40 Z"), "#3a6380");
  p.restore();
}

function reply(p: Pen, i: number, x: number, size: number, calling: boolean) {
  p.save();
  p.translate(x, 0);
  p.font = "600 " + size + type;
  if (i === 2) {
    p.fillStyle = "#c7e5fa";
    p.fillText("읽지 않음", 0, 0);
    if (calling) handset(p, 0, size * 2.3, size / 80);
  } else {
    p.strokeStyle = "#8cc7e9";
    const width = size * 6.25;
    panel(p, 0, 0, width, size * (i ? 3 : 2.1), "#234d73", size * 0.6);
    const left = -width / 2;
    p.strokeStyle = "#234d73";
    shape(
      p,
      new Path2D("M" + left + " 0 l" + -size * 0.5 + " 0 l" + size * 0.5 + " " + size * 0.46),
      "#234d73",
    );
    p.fillStyle = "#effcff";
    if (i === 0) p.fillText("다녀요.", 0, 0);
    else {
      p.fillText("지난달에", 0, -size * 0.6);
      p.fillText("전학 갔어요.", 0, size * 0.6);
    }
  }
  p.restore();
}

function tags(p: Pen, x: number, w: number, gap: number, step: State["step"], progress: Progress) {
  const ask = step === "replies" || step === "ring" || step === "noCall";
  const font = Math.min(40, w * (step === "three" ? 0.21 : 0.33), gap * 0.43);
  for (const [i, label] of [..."가나다"].entries()) {
    p.save();
    const unfold = step === "open" ? progress(0.55, 0.42 * i) : 1;
    const light = step === "openRead" ? progress(0.64, 0.44 * i) : 1;
    p.translate(x, (i - 1) * gap - (1 - unfold) * 21);
    p.globalAlpha *= unfold * (0.36 + 0.64 * light);
    p.strokeStyle = "#78b6d9";
    panel(p, 0, 0, w, gap * 0.8, "#173b5d");
    nameCircle(p, -w * (step === "three" ? 0.34 : 0.21), Math.min(font * 0.85, w * 0.15));
    p.fillStyle = "#f0fcff";
    p.font = "600 " + font + type;
    p.fillText(label, w * (step === "three" ? -0.05 : 0.17), 0);
    if (step === "three") {
      p.fillStyle = "#c0daef";
      p.font = font * 0.8 + type;
      p.fillText("0건", w * 0.26, 0);
    }
    if (step === "chair" && i === 1) chair(p, w * 0.91, gap);
    if (ask) {
      const size = Math.min(w * 0.273, gap * 0.26);
      reply(p, i, w / 2 + 3.96 * size, size, step === "ring");
    }
    p.restore();
  }
}

function transfer(p: Pen, W: number, step: State["step"], progress: Progress, art: Art) {
  const beside = step === "closedBox";
  const w = Math.min(W * 0.89, beside ? 1150 : 680);
  const width = beside ? w * 0.57 : w;
  const height = Math.min(588, width * 1.63);
  const x = (width - w) / 2;
  p.translate(W / 2, 413);
  p.strokeStyle = "#94c8e7";
  panel(p, x, 0, width, height, "#112b48");
  p.font = "600 " + Math.min(41, width * 0.11) + type;
  p.fillStyle = "#d1f4ff";
  p.fillText("전출 처리", x, -height * 0.4);
  tags(p, x, width * 0.78, height * 0.162, step, progress);
  approval(p, x, height * 0.36, Math.min(width * 0.61, 251), true);
  if (beside) box(p, art, w * 0.306, w * 0.315);
}

export function simulation(p: Pen, W: number, state: State, progress: Progress, art: Art) {
  const { step, rule } = state;
  p.save();
  p.textAlign = "center";
  p.textBaseline = "middle";
  p.lineWidth = 2;
  if (step === "open" || step === "closedBox") transfer(p, W, step, progress, art);
  else if (step === "chair") {
    p.translate(W / 2, 415);
    const w = Math.min(W * 0.54, 438);
    tags(p, -w * 0.29, w, Math.min(w * 0.38, 130), step, progress);
  } else if (step === "blankList") {
    const w = Math.min(W * 0.78, 490);
    p.translate(W / 2, 411);
    p.fillStyle = "#fff9ed";
    p.fillRect(-w / 2, -303, w, 606);
    p.strokeStyle = "#8a9299";
    p.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) p.strokeRect(-w * 0.41, -205 + 56 * i, w * 0.82, 56);
    p.strokeRect(-w * 0.41, -205, w * 0.18, 448);
  } else {
    const choice = step === "chooseFix";
    const above = choice && W <= 1000;
    const w = Math.min(1300, W * (choice && !above ? 0.45 : 0.94));
    p.translate(choice && !above ? W * 0.25 : W / 2, above ? 250 : 399);
    const ask = step === "replies" || step === "ring" || step === "noCall";
    const column = ask ? w * 0.248 : w / 3;
    const gap = Math.min(above ? 62 : 100, w * 0.16);
    const font = Math.min(above ? 24 : 36, w * 0.046);
    const mailX = (column - w) / 2;
    const boxX = mailX + column;
    const tagsX = ask ? w * 0.088 : boxX + column;
    const detail = ["three", "offLeft", "offStill", "openRead", "openLocked", "still"].includes(
      step,
    )
      ? 2
      : ["twoPapers", "offRead", "offClosed", "openBox"].includes(step)
        ? 1
        : ["alert", "next", "vice", "later"].includes(step)
          ? 0
          : -1;
    const start = step === "three" || step === "twoPapers";
    const opening = step === "next" || step === "vice";
    const opened = !start && step !== "alert" && opensToday(state);
    const reviewed = step === "review" || choice;
    const read = step === "offLeft" || (reviewed && opened && rule === "off");
    const icon = Math.min(above ? 151 : 280, column * 0.72);
    const header = -Math.max(gap * 2.1, icon * 0.79 + font);
    for (const [i, title] of ["알림함", "서류 상자", "이름표"].entries()) {
      const x = mailX + i * column;
      p.save();
      if (detail >= 0 && i !== detail) p.globalAlpha = 0.58;
      p.fillStyle = "#c1ecff";
      p.font = "600 " + font + type;
      p.fillText(title, x, header);
      if (i < 2) {
        p.fillStyle = "#9fdaff40";
        p.fillRect(x + column / 2, header - font * 0.5, 1.5, -header + gap * 1.5);
      }
      if (i === 0) {
        const open = opening ? progress(1) : opened ? 1 : 0;
        mail(p, mailX, 12, icon * 0.86, open);
        if (!start && open < 1) {
          p.globalAlpha *= 1 - open;
          p.beginPath();
          p.arc(mailX + icon * 0.38, 12 - icon * 0.31, font * 0.76, 0, Math.PI * 2);
          p.fillStyle = "#c8eaff";
          p.fill();
          p.fillStyle = "#102a43";
          p.fillText("1", mailX + icon * 0.38, 12 - icon * 0.31);
        }
      } else if (i === 1) {
        box(
          p,
          art,
          boxX,
          icon,
          step === "offRead" ? progress(1.4) : read ? 1 : 0,
          step === "twoPapers",
        );
      } else tags(p, tagsX, ask ? w * 0.14 : column * 0.85, gap, step, progress);
      p.restore();
    }
    if (rule === "open") approval(p, 0, gap * 2.42, Math.min(260, gap * 2.5), !opened || opening);
  }
  p.restore();
}
