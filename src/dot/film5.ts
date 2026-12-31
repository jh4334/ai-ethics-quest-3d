import type { Art } from "./art";
import { frame } from "./film";
import { draw4, onPaper } from "./film4";
import { lineAt, lines, remaining, students, type Basis, type Cut } from "./story5";

type Pen = CanvasRenderingContext2D;
type View = ReturnType<typeof frame>;
const type = 'px "Malgun Gothic", sans-serif';
const hand = 'px "Nanum Pen Script", "Gungsuh", cursive';

// 사진이 없는 이름표에는 두 장 모두 같은 동그라미를 쓴다.
export function nameCircle(p: Pen, x: number, r: number) {
  const g = p.createRadialGradient(x, 0, 0, x, 0, r);
  g.addColorStop(0, "#c6eafab5");
  g.addColorStop(0.53, "#b6d9eb99");
  g.addColorStop(1, "#bce9ff00");
  p.fillStyle = g;
  p.fillRect(x - r, -r, r * 2, r * 2);
}

// 오른쪽 위의 작은 글씨는 소리 단추 아래에 둔다. 두 단추 모두 캔버스 속 그림이다.
export function recommendation(p: Pen, { W, M, tall, progress }: View, cut: Cut) {
  const near = cut === "recommendNear";
  const w = Math.min(near ? 1140 : 830, W * (near ? 0.9 : 0.78));
  const h = w * 0.266;
  p.save();
  p.translate(M, 424);
  p.beginPath();
  p.roundRect(-w / 2, -h / 2, w, h, h * 0.1);
  p.fillStyle = "#234969";
  p.strokeStyle = "#b3e5fa";
  p.lineWidth = 2;
  p.fill();
  p.stroke();
  p.textAlign = "center";
  p.textBaseline = "middle";
  p.fillStyle = "#effcff";
  p.font = "600 " + w * 0.084 + type;
  p.fillText("0건 모두 추천", 0, 0);
  p.textAlign = "right";
  p.font = (tall ? 21 : 28) + type;
  p.globalAlpha = 0.42 + (cut === "brighten" ? 0.58 * progress(1) : 0);
  p.fillText("펼쳐 보기", M - (tall ? 30 : 63), -304);
  p.restore();
}

export function nameList(
  p: Pen,
  view: View,
  cut: Cut,
  basis: Basis,
  highlight?: readonly number[],
) {
  const { tall, W, M, progress } = view;
  const choice = cut === "chooseBasis";
  const bottom = cut === "namesBottom";
  const near = cut === "jiho" || cut === "pullBack";
  const kept = remaining(basis);
  const changing = basis !== "form" && (cut === "dropNames" || cut === "keptNames");
  // 먼저 이름이 아래로 물러난 뒤에만 남은 줄의 간격을 바꾼다.
  const drop = !changing ? 0 : cut === "keptNames" ? 1 : progress(0.91);
  const settle = !changing ? 0 : cut === "keptNames" ? 1 : progress(0.84, 0.91);
  const pull = cut === "pullBack" ? progress(0.56) - progress(0.77, 0.65) : 0;
  const scan = cut === "scanNames" ? progress(5) : 0;
  const pan = cut === "scanEdges" ? Math.sin(progress(5) * Math.PI * 2) : 0;
  const dy = choice && tall ? 51 : bottom ? 66 : 72;
  const cx = choice && !tall ? W * 0.249 : M;
  const cy = choice && tall ? 304 : bottom ? 375 : 404;
  const width = Math.min(504, W * (choice && !tall ? 0.41 : tall ? 0.7 : 0.6));
  const room = Math.min(810, W * 0.88);
  const font = Math.min(tall ? 23 : 32, width / 12, dy * 0.45);
  p.save();
  p.textBaseline = "middle";
  p.textAlign = "center";
  p.translate(cx + pan * Math.min(94, W * 0.07), cy - scan * 40);
  for (const [i, student] of students.entries()) {
    const index = kept.indexOf(student);
    const leaving = changing && index < 0;
    if (leaving && drop === 1) continue;
    const jiho = near && student.name === "지호";
    const scale = jiho ? 1.17 : 1;
    const y = (i - 4) * dy;
    const to = (index - (kept.length - 1) / 2) * 122;
    const w = width + (room - width) * settle;
    const h = dy * 0.8 + (97 - dy * 0.8) * settle;
    const slide = jiho ? W * (tall ? 0.066 : 0.087) * pull : 0;
    p.save();
    if (leaving) {
      p.beginPath();
      p.rect(-w / 2 - 2, y - dy / 2, w + 4, dy);
      p.clip();
    }
    p.translate(slide, leaving ? y + 61 * drop : y + (to - y) * settle);
    p.scale(scale, scale);
    p.globalAlpha = leaving
      ? 1 - drop
      : near && !jiho
        ? 0.44
        : highlight && !highlight.includes(i)
          ? 0.32
          : 1;
    p.beginPath();
    p.roundRect(-w / 2, -h / 2, w, h, 7);
    p.fillStyle = jiho ? "#265175" : "#143554";
    p.strokeStyle = jiho ? "#cef4ff" : "#70b5d998";
    p.lineWidth = 1.6;
    p.fill();
    p.stroke();
    // 동그라미는 사진 대신 가장자리까지 번지게 그리고, 이름은 마지막에 또렷하게 쓴다.
    const start = -w / 2;
    const x = start + width * (0.17 - 0.064 * settle);
    const r = Math.min(h * 0.48, font * 1.02);
    nameCircle(p, x, r);
    p.fillStyle = "#b9dced";
    p.font = font * 0.87 + type;
    p.fillText(student.grade + "학년", x + width * (0.248 - 0.068 * settle), 0);
    p.fillStyle = "#f0fcff";
    p.font = "600 " + font + type;
    p.fillText(student.name, x + width * (0.547 - 0.177 * settle), 0);
    if (settle > 0) {
      p.globalAlpha = settle;
      const center = w * 0.245;
      const slot = w * 0.083;
      p.font = Math.min(font * 0.84, slot * 0.54) + type;
      p.fillStyle = "#cce7ff";
      if (basis === "gate") {
        p.strokeStyle = "#88c2df";
        const size = Math.min(36, slot * 0.72);
        for (const [j, day] of [..."월화수목금"].entries()) {
          const dx = center + slot * (j - 2);
          p.fillText(day, dx, -21);
          p.strokeRect(dx - size / 2, 17 - size / 2, size, size);
        }
      } else p.fillText("앱을 연 날: –", center, 0, w * 0.44);
    }
    p.restore();
  }
  if (bottom) {
    p.font = Math.min(23, W * 0.037) + type;
    p.fillStyle = "#b5d3e9";
    p.fillText(lines.automatic.text, 0, 342, W * 0.91);
  }
  p.restore();
}

// 같은 창을 모니터 안에 작게, 다음 컷에서 크게 그린다.
function transfer(p: Pen, count: number, light: number) {
  p.fillStyle = "#e6e7e9";
  p.fillRect(-300, -187, 600, 374);
  p.fillStyle = "#c6ccd2";
  p.fillRect(-300, -187, 600, 74);
  p.lineWidth = 2;
  p.strokeStyle = "#70767c";
  p.strokeRect(-300, -187, 600, 374);
  p.textBaseline = "middle";
  p.textAlign = "left";
  p.font = "600 34" + type;
  p.fillStyle = "#252e37";
  p.fillText("전출 처리", -266, -150);
  p.textAlign = "center";
  p.font = "40" + type;
  p.fillText("정리 " + count + "건", 0, -12);
  p.fillStyle = "#f6f7f8";
  p.fillRect(-105, 63, 210, 79);
  p.strokeRect(-105, 63, 210, 79);
  p.fillStyle = "#252e37";
  p.font = "600 34" + type;
  p.fillText("승인", 0, 102);
  p.font = "22" + type;
  p.textAlign = "right";
  p.globalAlpha = 0.35 + light * 0.65;
  p.fillText("펼쳐 보기", 269, -150);
}

function approvalHistory(p: Pen, { W, M, progress }: View, cut: Cut, basis: Basis) {
  const w = Math.min(W * 0.9, 1390);
  const fold = w < 850;
  const font = Math.min(36, w / (fold ? 18.6 : 36));
  const zoom = cut === "seconds" ? progress(3.25) : 0;
  p.save();
  p.translate(M, 410);
  // 확대할 때도 두 행의 시간 열은 같은 자리에 남는다.
  const scale = 1 + zoom * Math.min(0.18, W / w - 1.04);
  p.scale(scale, scale);
  p.textBaseline = "middle";
  for (const [index, step] of (["lastLog", "todayLog"] as const).entries()) {
    if (index && (cut === "lastLog" || cut === "lastNames")) break;
    const y = index ? 158 : -177;
    const line = lineAt(step, basis).text;
    const [first, second] = line.split(" 화면을");
    p.globalAlpha = index && cut === "todayLog" ? progress(0.8) : 1;
    p.fillStyle = "#729dc024";
    p.fillRect(-w / 2, y - 70, w, 140);
    p.fillStyle = "#89bcd7";
    p.fillRect(-w / 2, y - 70, 4, 140);
    p.fillStyle = "#dcf2ff";
    p.textAlign = "left";
    p.font = font + type;
    p.fillText(first!, -w * 0.46, y - (fold ? 26 : 0), w * (fold ? 0.92 : 0.566));
    p.textAlign = "right";
    const secondsX = w * 0.46;
    p.fillText(
      "화면을" + second!.slice(0, -3),
      secondsX - (2.15 + zoom * 0.34) * font,
      y + (fold ? 26 : 0),
    );
    p.font = "600 " + font * (1 + zoom * 0.16) + type;
    p.fillStyle = "#fff";
    p.fillText("2초.", secondsX, y + (fold ? 26 : 0));
    if (cut === "approvals") {
      // 전학 간 아이의 승인은 남긴다. 문·앱 기준 명단에는 한 명, 확인서 기준에는 두 명이 있다.
      const back = remaining(basis).length - (basis === "form" ? 2 : 1);
      p.font = "600 " + Math.min(font * 0.8, 28) + type;
      p.fillStyle = "#ffdc93";
      p.fillText(index ? "다니는 아이 " + back + "명 승인 취소함" : "승인 취소함", w * 0.5, y - 92);
    }
    if (!index && cut !== "lastLog") {
      const columns = fold ? 5 : 7;
      const cell = w / columns;
      const labels = ["5학년 하루", "1학년 솔"];
      p.font = Math.min(cell * 0.183, 24) + type;
      p.textAlign = "center";
      for (let i = 0; i < 13; i++) {
        const x = -w / 2 + cell * ((i % columns) + 0.5);
        const top = y + 88 + Math.floor(i / columns) * (fold ? 47 : 65);
        const h = fold ? 39 : 51;
        p.fillStyle = i < 2 ? "#bddeef" : "#35536f";
        p.fillRect(x - cell * 0.47, top, cell * 0.94, h);
        if (i < 2) {
          p.fillStyle = "#0c2745";
          p.fillText(labels[i]!, x, top + h / 2, cell * 0.88);
        }
      }
    }
  }
  p.restore();
}

// 바깥에서 본 교무실과 돌아온 하루의 눈에는 도트의 테두리를 씌우지 않는다.
const outside = new Set<Cut>([
  "officeFade",
  "officeGrab",
  "officeMonitor",
  "transfer",
  "memory",
  "officeClick",
  "officeEnvelope",
  "officeDoor",
  "doorMinseo",
  "transferBright",
  "teacherScreen",
  "lastLog",
  "lastNames",
  "todayLog",
  "seconds",
  "teacherNear",
  "restore",
  "restored",
  "teacherPhone",
  "approvals",
  "notification",
  "twoPapersWide",
  "solForm",
  "twoPapers",
  "papersNear",
  "fingertip",
  "roster",
  "signed",
  "sleeve",
  "sol",
  "returned",
  "grandma",
  "minseoFar",
  "minseoFarNear",
  "boxOutside",
  "doorTeacher",
]);

export function draw5(
  p: Pen,
  art: Art,
  cut: Cut,
  ms: number,
  reduced: boolean,
  basis: Basis = "gate",
) {
  if (cut === "end" || cut === "hallNight") return draw4(p, art, cut, ms, reduced);
  const natural = outside.has(cut);
  const view = frame(p, art, ms, reduced, cut === "basisLog", natural);
  const { W, M, tall, shot, bg, progress, fill, glow, box, nightScreen, finish } = view;
  const fit = (max: number, ratio: number) => Math.min(max, W * ratio);
  const focus = () => progress(1.07);

  // 낮에 그린 원화는 창 위의 보랏빛과 낮게 들어오는 햇빛을 함께 낮춘다.
  function dusk(amount = 1) {
    p.save();
    const g = p.createLinearGradient(0, 0, 0, 1000);
    g.addColorStop(0, "#c997c9");
    g.addColorStop(0.47, "#ffc38f");
    g.addColorStop(1, "#ce9d9b");
    p.globalCompositeOperation = "multiply";
    fill(g, amount);
    p.restore();
  }

  switch (cut) {
    case "counsel":
      shot("counsel", fit(1000, 0.775), 0.51, 0.47, 425);
      break;
    case "grandmaFocus":
    case "privateTalk":
      shot("counsel", fit(2060, 2.27), 0.34, 0.31, 392, cut === "grandmaFocus" ? focus() : 0);
      break;
    case "envelope":
      shot("counsel", fit(3120, 2.61), 0.513, 0.607, 423);
      break;
    case "copyDate":
    case "teacherFocus":
    case "teacherClear":
    case "grandmaHand": {
      const f =
        cut === "copyDate"
          ? shot("counselWarm", fit(3030, 2.84), 0.43, 0.562, 413)
          : cut === "grandmaHand"
            ? shot("counselWarm", fit(2990, 2.48), 0.628, 0.687, 426)
            : shot(
                "counselWarm",
                fit(1320, 0.97),
                0.466,
                0.412,
                413,
                cut === "teacherFocus" ? focus() : 1,
              );
      onPaper(p, f);
      p.translate(662, 562);
      p.rotate(-0.088);
      p.fillStyle = "#503b33";
      p.font = "31" + hand;
      p.fillText("11월 4일", 0, 0, 106);
      p.restore();
      break;
    }
    case "teacherSide":
      shot("counsel", fit(2170, 2.25), 0.69, 0.307, 391, [0, 1]);
      break;
    case "notebook":
    case "stamp": {
      const f =
        cut === "stamp"
          ? shot("notebook", fit(1780, 1.42), 0.522, 0.493, 431)
          : shot("notebook", fit(1000, 0.98), 0.503, 0.49, 418);
      onPaper(p, f);
      p.fillStyle = "#30405a";
      p.font = "56" + hand;
      p.fillText("돌봄교실 신청서", 824, 292, 442);
      p.fillText("1학년 솔", 681, 416, 224);
      p.translate(998, 501);
      p.rotate(-0.14);
      p.strokeStyle = p.fillStyle = "#a0472bdd";
      for (const r of [94, 84]) {
        p.beginPath();
        p.arc(0, 0, r, 0, Math.PI * 2);
        p.lineWidth = r === 94 ? 5 : 2;
        p.stroke();
      }
      p.font = "600 42" + type;
      p.fillText("화요일", 0, 0);
      p.restore();
      break;
    }
    case "schedule":
    case "five":
    case "failed":
    case "sent":
    case "confirmed":
    case "none": {
      nightScreen();
      const w = fit(1040, 0.89);
      const font = Math.min(41, w / (tall ? 14 : 23));
      const rows = tall
        ? lines[cut].text.split(/ (?=서류|추천을|다시 읽기 시작)/)
        : [lines[cut].text];
      const h = (rows.length + 1) * font * 1.6;
      p.save();
      p.fillStyle = "#5ba2dc35";
      p.fillRect(M - w / 2, 413 - h / 2, w, h);
      p.fillStyle = "#cef7ff";
      p.fillRect(M - w / 2, 413 - h / 2, 4, h);
      p.textAlign = "center";
      p.textBaseline = "middle";
      p.font = "600 " + font + type;
      for (const [i, row] of rows.entries())
        p.fillText(row, M, 413 + (i - (rows.length - 1) / 2) * font * 1.6, w * 0.91);
      p.restore();
      break;
    }
    case "glass":
    case "glassEvening":
      bg("glassSun", 0.529, 1.02);
      if (cut === "glassEvening") dusk();
      break;
    case "look":
      bg("hall3", 0.48);
      break;
    case "lockPanel": {
      const f = shot("lockDoor", fit(3980, 3.62), 0.889, 0.303, 428);
      onPaper(p, f);
      p.translate(1418, 275);
      p.transform(1, -0.08, 0, 1, 0, 0);
      p.font = "600 18" + type;
      p.fillStyle = "#d8faff";
      p.fillText("다음 열림:", 0, -38);
      p.fillText("오늘 17시.", 0, -9);
      p.fillText("다시 읽기 14분.", 0, 34, 145);
      p.restore();
      break;
    }
    case "lockDoor":
      shot("lockDoor", fit(1060, 1.09), 0.554, 0.407, 415);
      break;
    case "gym":
    case "gymEvening":
      shot("gymLight", fit(2420, 2.02), 0.549, 0.234, 409);
      if (cut === "gymEvening") dusk(0.78);
      break;
    case "gymWide":
      shot("gymLight", fit(1000, 1.36), 0.514, 0.415, 395);
      break;
    case "minseo":
    case "minseoNear":
      shot(
        "minseo",
        fit(1000, 1.26) * (1 + (cut === "minseoNear" ? progress(5.1) * 0.155 : 0)),
        0.488,
        0.497,
        422,
      );
      break;
    case "storeEnter":
      shot("storeEnter", fit(1070, 0.88), 0.553, 0.426, 413);
      break;
    case "officerFocus":
    case "officerClear":
      shot("storeEnter", fit(2990, 3.13), 0.773, 0.228, 395, cut === "officerFocus" ? focus() : 1);
      break;
    case "storeMinseo":
      shot("storeEnter", fit(3210, 4.18), tall ? 0.698 : 0.704, 0.339, 399);
      break;
    case "borrow":
      shot("storeEnter", fit(2050, 2.32), 0.763, 0.312, 419);
      break;
    case "boxOpen":
    case "boxOutside":
    case "boxLabels": {
      const f = shot("boxOpen", fit(1000, 0.728), 0.5, 0.464, 407);
      if (cut === "boxLabels") {
        box(f.left + f.w * 0.35, f.top + f.h * 0.178, 0, 0, "지난주 13");
        box(f.left + f.w * 0.68, f.top + f.h * 0.178, 0, 0, "이번 주 7");
      }
      break;
    }
    case "boxNear":
      shot("boxOpen", fit(1770, 1.18), 0.524, 0.523, 418);
      break;
    case "boxRight":
      shot("boxOpen", fit(1950, 1.63), 0.677, 0.561, 414);
      break;
    case "boxTop":
    case "boxTopNear": {
      const f =
        cut === "boxTop"
          ? shot("boxTop", fit(1000, 0.755), 0.492, 0.455, 423)
          : shot("boxTop", fit(1670, 1.23), 0.556, 0.427, 411);
      onPaper(p, f);
      if (cut === "boxTop") {
        p.save();
        p.translate(455, 283);
        p.rotate(-0.13);
        p.fillStyle = "#493932";
        p.font = "42" + hand;
        p.fillText("1학년 솔", 0, 0, 172);
        p.restore();
      }
      p.translate(863, 318);
      p.rotate(0.098);
      p.font = "49" + hand;
      p.fillStyle = "#493932";
      p.fillText("17 하루", -33, 0);
      p.fillText("11월 4일", -42, 130);
      p.restore();
      break;
    }
    case "panelGlow":
    case "minseoBack":
    case "officerAway": {
      const f =
        cut === "panelGlow"
          ? shot("officerAway", fit(2350, 2.32), 0.73, 0.343, 401)
          : cut === "minseoBack"
            ? shot("officerAway", fit(1270, 1.68), 0.701, 0.45, 410)
            : shot("officerAway", fit(1740, 2.08), 0.294, 0.448, 409);
      if (cut !== "officerAway") {
        const power = cut === "panelGlow" ? progress(1.28) : 1;
        onPaper(p, f);
        p.globalAlpha = power;
        p.fillStyle = "#4cb4e854";
        p.fill(
          new Path2D(
            "M1022 233 L1321 179 L1321 411 L1120 404 Q1112 312 1055 353 L1042 396 L1022 394 Z",
          ),
        );
        p.restore();
        glow(
          f.left + 0.743 * f.w,
          f.top + 0.34 * f.h,
          0.285 * f.h,
          "#6cdcff" +
            Math.round(164 * power)
              .toString(16)
              .padStart(2, "0"),
        );
      }
      break;
    }
    case "minseoFocus":
    case "minseoClear":
    case "minseoCloser":
      shot(
        "minseoSleeve",
        fit(1000, 1.46) * (1 + (cut === "minseoCloser" ? progress(5.5) * 0.245 : 0)),
        0.498,
        0.364,
        388,
        cut === "minseoFocus" ? focus() : 1,
      );
      break;
    case "sleeveHand":
      shot("minseoSleeve", fit(2460, 3.64), 0.53, 0.57, 400, 1);
      break;
    case "recommend":
    case "recommendNear":
    case "brighten":
    case "basisLog":
      nightScreen();
      recommendation(p, view, cut);
      break;
    case "namesBottom":
    case "names":
    case "scanNames":
    case "scanEdges":
    case "jiho":
    case "pullBack":
    case "chooseBasis":
    case "dropNames":
    case "keptNames":
      nightScreen();
      nameList(p, view, cut, basis);
      break;
    case "officeFade":
    case "officeGrab":
    case "memory":
      p.save();
      if (cut === "memory") p.filter = "blur(" + p.canvas.height * 0.004 + "px)";
      shot("officeGrab", fit(cut === "memory" ? 1040 : 1000, 0.867), 0.55, 0.468, 417);
      p.restore();
      if (cut === "officeFade") fill("#06152b", 1 - progress(2.65));
      if (cut === "memory") fill("#fff3dc", 0.27);
      break;
    case "officeMonitor":
    case "transfer":
    case "transferBright": {
      const small = cut === "officeMonitor";
      const f = shot("officeGrab", small ? fit(2810, 3.72) : fit(1880, 2.07), 0.796, 0.577, 435);
      // 모니터 안쪽 네 모서리는 (1209,443), (1374,416), (1339,630), (1184,603).
      if (small) {
        onPaper(p, f);
        p.translate(1277, 523);
        p.transform(0.245, 0, -0.045, 0.29, 0, 0);
      } else {
        fill("#131828", 0.38);
        p.save();
        p.translate(M, 416);
        const scale = fit(1000, 0.89) / 600;
        p.scale(scale, scale);
      }
      transfer(p, remaining(basis).length, cut === "transferBright" ? progress(1.05) : 0);
      p.restore();
      break;
    }
    case "officeClick":
      shot("officeClick", fit(1000, 0.664), 0.497, 0.46, 413);
      break;
    case "officeEnvelope":
      shot("officeClick", fit(1520, 1.058), 0.376, 0.476, 413);
      break;
    case "officeDoor":
      shot("officeDoor", fit(1000, 0.958), 0.457, 0.46, 413);
      break;
    case "doorMinseo":
      shot("officeDoor", fit(2380, 2.27), 0.48, 0.393, 400);
      break;
    case "doorTeacher":
      shot("officeDoor", fit(2420, 2.1), 0.512, 0.35, 408);
      break;
    case "teacherScreen":
    case "teacherNear": {
      const move = cut === "teacherNear" ? progress(5.24) : 0;
      shot("teacherScreen", fit(1000, 1.27) * (1 + move * 0.35), 0.49, 0.396, 413);
      break;
    }
    case "lastLog":
    case "lastNames":
    case "todayLog":
    case "seconds":
    case "approvals":
      nightScreen();
      approvalHistory(p, view, cut, basis);
      break;
    case "restore":
    case "restored": {
      nightScreen();
      const w = fit(910, 0.88);
      const font = Math.min(39, w / 15);
      p.save();
      p.translate(M, 412);
      p.textAlign = "left";
      p.textBaseline = "middle";
      p.font = "600 " + font + type;
      p.strokeStyle = "#80b8d9";
      p.lineWidth = 2;
      for (const [i, label] of ["16번", lines.unchecked.text, "18번"].entries()) {
        const y = (i - 1) * 144;
        p.strokeRect(-w / 2, y - 60, w, 120);
        p.fillStyle = "#e7f9ff";
        p.globalAlpha = i === 1 && cut === "restore" ? progress(1.3, 0.25) : 1;
        p.fillText(label, -w * 0.43, y, w * 0.86);
        if (i !== 1) {
          p.fillStyle = "#a7d2e76b";
          p.fillRect(-w * 0.15, y - 6, w * 0.51, 12);
        }
        p.globalAlpha = 1;
      }
      p.restore();
      break;
    }
    case "teacherPhone":
      shot("teacherPhone", fit(1050, 1.36), 0.439, 0.384, 396);
      dusk(0.72);
      break;
    case "notification": {
      nightScreen();
      const w = fit(752, 0.887);
      p.save();
      p.translate(M, 410);
      p.scale(w / 752, w / 752);
      p.beginPath();
      p.roundRect(-376, -75, 752, 150, 33);
      p.fillStyle = "#dce5ec";
      p.fill();
      p.fillStyle = "#334556";
      p.fill(
        new Path2D(
          "M-333 23 Q-322 10 -322 -10 A24 24 0 0 1 -274 -10 Q-274 10 -263 23 Z M-308 29 A10 10 0 0 0 -288 29 Z",
        ),
      );
      p.textAlign = "left";
      p.textBaseline = "middle";
      p.font = "600 39" + type;
      p.fillText(lines.notification.text, -223, 0, 552);
      p.restore();
      break;
    }
    case "twoPapersWide":
    case "twoPapers":
    case "solForm":
    case "papersNear":
    case "fingertip": {
      const f =
        cut === "fingertip"
          ? shot("twoPapers", fit(2240, 2.18), 0.269, 0.456, 368)
          : cut === "papersNear"
            ? shot("twoPapers", fit(1570, 0.978), 0.43, 0.436, 421)
            : cut === "twoPapers" || cut === "solForm"
              ? shot("twoPapers", fit(1240, 0.88), 0.425, 0.46, 420)
              : shot("twoPapers", fit(1000, 0.645), 0.48, 0.46, 420);
      onPaper(p, f);
      p.fillStyle = "#493932";
      p.font = "52" + hand;
      if (cut === "solForm") p.fillText("1학년 솔", 480, 379);
      else
        for (const x of [460, 908]) {
          p.fillText("17 하루", x, 379);
          p.fillText("11월 4일", x, 514);
        }
      p.restore();
      break;
    }
    case "roster":
    case "signed": {
      const f =
        cut === "signed"
          ? shot("rosterSign", fit(1820, 1.11), 0.628, 0.469, 414)
          : shot("rosterSign", fit(1000, 0.84), 0.499, 0.466, 411);
      if (cut === "signed") {
        // 빈 줄의 위아래는 375와 456, 펜 끝은 674에 있다.
        onPaper(p, f);
        p.font = "59" + hand;
        p.fillStyle = "#263654";
        p.fillText("17 하루", 792, 422, 170);
        p.fillText("확인한 사람: 한 ○○", 1112, 422, 417);
        p.restore();
      }
      break;
    }
    case "hallEvening":
      shot("hallDusk", fit(1000, 1.2), 0.6, 0.45, 431);
      break;
    case "palmHall":
      shot("palmHall", fit(1000, 1.25), 0.577, 0.48, 422);
      break;
    case "sleeve":
      shot("sleeve", fit(1000, 1.34), 0.506, 0.517, 420);
      dusk(0.68);
      fill("#6dcaff", 0.43 * (1 - progress(2.06)));
      break;
    case "sol":
      shot("returned", fit(2220, 1.48), W > 1600 ? 0.612 : 0.589, 0.337, 388);
      break;
    case "returned":
      shot("returned", fit(1000, 1.035), 0.48, 0.439, 421);
      break;
    case "grandma":
      shot("returned", fit(2500, 1.51), 0.388, 0.324, 435);
      break;
    case "minseoFar":
    case "minseoFarNear": {
      const near = cut === "minseoFarNear" ? progress(5.35) : 0;
      const wide = fit(1000, 0.75);
      const h = wide + (fit(1940, 2.77) - wide) * near;
      const fx = tall ? 0.41 : 0.5;
      // 확대 도중에도 민서가 화면 밖으로 밀리지 않게 첫 거리부터 줄인다.
      shot("minseoFar", h, 0.685 - ((0.685 - fx) * wide * (1 - near)) / h, 0.453, 437);
      break;
    }
    default:
      cut satisfies never;
  }
  return finish(!natural);
}
