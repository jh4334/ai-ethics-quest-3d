import type { Art } from "./art";
import { draw, frame } from "./film";
import { hallPanel, poster } from "./film3";
import type { Poster } from "./story3";
import { screen } from "./screens";
import type { Cut } from "./story4";

type Pen = CanvasRenderingContext2D;
const type = 'px "Malgun Gothic", sans-serif';
const hand = 'px "Nanum Pen Script", "Gungsuh", cursive';
const phrases = [
  "안녕하세요",
  "하루입니다",
  "괜찮아요",
  "오늘",
  "내일",
  "축제 연습은",
  "없습니다",
  "좋은 하루 보내세요",
];
const made = "만든 소리입니다";
const date = "녹음, 11월 3일";
const live = "지금 안내";

// 마디마다 봉우리의 높이와 간격을 달리한다. 파형이 움직여도 밝기는 바꾸지 않는다.
function wave(
  p: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  phase = 0,
  bars = 76,
  slot = 0,
  joined = 0,
) {
  p.save();
  p.lineCap = "round";
  p.lineWidth = Math.min((w / bars) * 0.56, h * 0.14);
  p.strokeStyle = "#bdf4ff";
  p.beginPath();
  for (let i = 0; i < bars; i++) {
    const u = (i + 0.5) / bars;
    const q = u * (1 - joined) + ((slot + u) / 4) * joined;
    const beat = Math.sin(q * 11 + 0.4 + phase) ** 2;
    const local = Math.cos(i * 1.29 + phase * 0.7) ** 2;
    const united = Math.cos((i + slot * bars) * 1.29) ** 2;
    const peak = (0.26 + 0.74 * beat) * (0.34 + 0.66 * (local * (1 - joined) + united * joined));
    const a = h * (0.035 + 0.47 * peak * Math.sin(q * Math.PI) ** 0.45);
    const cx = x + (u - 0.5) * w;
    p.moveTo(cx, y - a);
    p.lineTo(cx, y + a);
  }
  p.stroke();
  p.restore();
}

function fragment(
  p: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  index: number,
  font: number,
  withWave = true,
) {
  p.save();
  p.translate(x, y);
  p.beginPath();
  p.roundRect(-w / 2, -h / 2, w, h, h * 0.32);
  p.fillStyle = "#173a5c";
  p.fill();
  p.strokeStyle = "#8cd2f2";
  p.lineWidth = h * 0.014;
  p.stroke();
  if (withWave) wave(p, 0, font ? -h * 0.17 : 0, w * 0.74, h * (font ? 0.39 : 0.73), index, 19);
  if (font) {
    p.textBaseline = "middle";
    p.textAlign = "center";
    p.fillStyle = "#f1fbff";
    p.font = "600 " + font + type;
    p.fillText(phrases[index]!, 0, h * 0.2, w * 0.9);
  }
  p.restore();
}

function fragments(p: Pen, view: ReturnType<typeof frame>, cut: Cut) {
  const { W, M, tall, t, progress } = view;
  const retreat = cut === "piecesBack" ? progress(2.8) : 0;
  const zoom = cut === "piecesNear" ? progress(5) : 0;
  const joining = cut === "splice";
  const scale = 1 + 0.08 * zoom - 0.45 * retreat;
  p.save();
  p.translate(M, 418);
  p.scale(scale, scale);
  p.globalAlpha = 1 - 0.58 * retreat;
  // 글이 없는 조각은 뒤로 보내고 여덟 조각만 앞에 놓는다.
  if (!joining) {
    p.save();
    for (let i = 0; i < 206; i++) {
      const depth = ((i * 79) % 207) / 207;
      const x = (((i * 131) % 207) / 206 - 0.5) * W * 1.1;
      const y = (((i * 61) % 209) / 208 - 0.45) * 1040;
      const h = (tall ? 13 : 20) * (1 + depth * 1.5);
      p.globalAlpha = (0.055 + depth ** 3 * 0.25) * (1 - retreat * 0.7);
      fragment(p, x, y + 11 * Math.sin(i + t * 0.41), h * 2.12, h, i, 0);
    }
    p.restore();
  }
  const span = Math.min(W * 0.84, 1330);
  const font = Math.min(tall ? 21 : 32, span / (tall ? 20 : 36));
  const h = tall ? 95 : 128;
  if (!joining) {
    // 긴 마지막 조각에는 그 옆 '없습니다'보다 더 넓은 자리를 준다.
    const positions: [number, number][] = tall
      ? [
          [-0.23, -231],
          [0.24, -206],
          [-0.25, -78],
          [0.2, -65],
          [-0.28, 65],
          [0.19, 74],
          [-0.29, 209],
          [0.18, 224],
        ]
      : [
          [-0.31, -209],
          [0, -235],
          [0.33, -188],
          [-0.18, -20],
          [0.2, 4],
          [-0.37, 174],
          [-0.06, 216],
          [0.302, 185],
        ];
    positions.forEach(([x, y], i) => {
      const width = font * [7.5, 7.5, 6.8, 5.1, 5.1, 8.1, 6.4, 10.7][i]!;
      fragment(p, span * x, y + Math.sin(t * 0.58 + i * 2) * 9, width, h, i, font);
    });
  } else {
    // 세로에서는 두 줄로 모은 뒤 이음매가 사라질 때 가운데 파형 하나로 합친다.
    const ids = [0, 1, 2, 7];
    const widths = tall ? [0.47, 0.47, 0.35, 0.59] : [0.22, 0.22, 0.19, 0.31];
    const dissolve = progress(0.68, 1.55);
    const join = progress(1.32, 1.88);
    const length = Math.min(W * 0.85, 1120);
    ids.forEach((id, i) => {
      const arrive = progress(0.65, i * 0.25);
      const width = widths[i]! * span;
      const col = tall ? i % 2 : i;
      const left = tall && i >= 2 ? 2 : 0;
      const prior = widths.slice(left, i).reduce((a, b) => a + b, 0);
      const x = span * (prior - 0.47 + (col - (tall ? 0.5 : 1.5)) * 0.02 * (1 - join)) + width / 2;
      const side = tall ? (i < 2 ? -1 : 1) : i % 2 ? 1 : -1;
      const y = side * (tall ? 72 + (1 - arrive) * 120 : (1 - arrive) * 218);
      p.globalAlpha = 1 - dissolve;
      fragment(p, x, y, width, h, id, font, false);
      p.globalAlpha = 1;
      // 네 조각의 열아홉 줄씩을 이어 한 물결의 일흔여섯 줄로 만든다.
      wave(
        p,
        x * (1 - join) + (((i - 1.5) * length) / 4) * join,
        (y - h * 0.17) * (1 - join),
        width * 0.74 * (1 - join) + (length / 4) * join,
        h * 0.39 * (1 - join) + Math.min(length * 0.35, 210) * join,
        id * (1 - join),
        19,
        i,
        join,
      );
    });
  }
  p.restore();
}

// 빈칸도 이름표와 같은 너비를 차지한다.
function labeledWave(p: Pen, x: number, y: number, w: number, label: string, phase: number) {
  const size = Math.min(35, w / 20);
  const bw = (label === live ? 6 : 9.7) * size;
  const height = 2.1 * size;
  const left = x - w / 2;
  p.save();
  p.beginPath();
  p.roundRect(left, y - height / 2, bw, height, size * 0.32);
  p.fillStyle = "#102c4b";
  p.strokeStyle = "#a0deff";
  p.lineWidth = 1.7;
  p.fill();
  p.stroke();
  p.fillStyle = "#e0f9ff";
  p.textAlign = "center";
  p.textBaseline = "middle";
  p.font = "600 " + size + type;
  p.fillText(label, left + bw / 2, y, bw * 0.93);
  const offset = bw + size * 0.75;
  wave(p, x + offset / 2, y, w - offset, height * 1.32, phase, 45);
  p.restore();
}

export function handset(
  p: Pen,
  cx: number,
  y: number,
  size: number,
  ring?: ReturnType<typeof frame>["progress"],
) {
  p.save();
  p.translate(cx, y);
  p.scale(size, size);
  p.lineWidth = 3;
  p.strokeStyle = "#acf1ff";
  p.fillStyle = "#194265";
  p.beginPath();
  p.arc(0, 0, 101, 0, 2 * Math.PI);
  p.fill();
  p.stroke();
  p.fillStyle = "#d4f6ff";
  p.fill(
    new Path2D(
      "M-55 -54 Q-65 -39 -51 -10 Q-26 38 21 55 Q43 62 56 48 L63 34 Q65 29 59 25 L32 10 Q25 7 21 12 L11 22 Q-13 11 -24 -12 L-12 -23 Q-9 -27 -12 -34 L-28 -61 Q-32 -66 -39 -63 Z",
    ),
  );
  if (ring) {
    for (const start of [0.04, 0.94]) {
      const pulse = ring(0.87, start);
      p.globalAlpha = Math.sin(pulse * Math.PI) * 0.64;
      p.beginPath();
      p.arc(0, 0, 108 + pulse * 68, 0, 2 * Math.PI);
      p.stroke();
    }
  }
  p.restore();
}

function phone(p: Pen, view: ReturnType<typeof frame>, cut: Cut) {
  const { W, tall, t, progress } = view;
  const choice = cut === "chooseCall";
  const cx = choice && !tall ? W * 0.253 : W / 2;
  const y = choice && tall ? 207 : 322;
  const width = Math.min(choice && !tall ? W * 0.419 : W * 0.86, 890);
  const size = Math.min(1, width / 560);
  handset(p, cx, y, size, cut === "phoneRing" ? progress : undefined);
  const wy = y + size * 245;
  if (cut === "livePhone") labeledWave(p, cx, wy, width, live, t);
  else {
    const speaking = cut === "phoneTalk";
    const volume = speaking ? 0.63 + Math.sin(t * 4.8) ** 2 * 0.37 : 0.46;
    wave(p, cx, wy, width, 132 * size * volume, t * (speaking ? 2.1 : 0.6));
  }
}

// 이름표와 손글씨는 화면을 확대할 때도 원화의 자리를 따라간다.
export function onPaper(p: Pen, f: { left: number; top: number; h: number }) {
  p.save();
  p.translate(f.left, f.top);
  p.scale(f.h / 900, f.h / 900);
  p.textAlign = "center";
  p.textBaseline = "middle";
}

function video(p: Pen, t: number) {
  p.beginPath();
  p.roundRect(681, 125, 237, 485, 11);
  p.fillStyle = "#08162a";
  p.fill();
  p.fillStyle = "#152f4d";
  p.fillRect(682, 199, 235, 294);
  wave(p, 800, 272, 196, 90, t, 39);
  p.fillStyle = "#e5f8ff";
  p.font = "600 30" + type;
  p.fillText("오늘 축제", 800, 361);
  p.fillText("연습은 없습니다", 800, 407, 216);
  p.fillStyle = "#7196af";
  p.fillRect(710, 534, 180, 3);
  p.fillStyle = "#d5f5ff";
  p.beginPath();
  p.arc(712, 535, 6, 0, Math.PI * 2);
  p.fill();
}

export function questionMark(p: Pen) {
  p.lineWidth = 4;
  p.stroke(
    new Path2D(
      "M1127 680 C1129 653 1169 659 1158 682 Q1155 688 1143 692 L1141 704 M1140 716 l-1 2",
    ),
  );
}

export function draw4(p: Pen, art: Art, cut: Cut, ms: number, reduced: boolean, pick?: Poster) {
  if (cut === "end") return draw(p, art, cut, ms, reduced);
  const outside = [
    "grandmaPhone",
    "grandmaNear",
    "grandmaGlad",
    "grandmaPuzzle",
    "grandmaWait",
    "eveningFade",
    "evening",
    "family",
    "grandma",
    "sol",
    "haru",
    "drawer",
    "envelope",
  ].includes(cut);
  const view = frame(p, art, ms, reduced, cut.endsWith("Log"), outside);
  const { W, M, tall, t, progress, fill, bg, glow, shot, nightScreen, finish } = view;
  const fit = (max: number, ratio: number) => Math.min(max, W * ratio);
  const focus = () => progress(1.07);
  let moving = false;

  function hallway() {
    const passing = cut === "whalePass" || cut === "hallPass";
    const f = passing
      ? cut === "whalePass"
        ? shot("hallPass", fit(2790, 2.96), 0.179, 0.714, 427)
        : shot("hallPass", fit(1350, 1.46), 0.259, 0.653, 486)
      : cut === "posterChild"
        ? shot("hallScreen", fit(3200, 4.64), 0.42, 0.72, 435)
        : shot("hallScreen", fit(1000, 1.21), 0.5, 0.425, 371);
    const area = hallPanel(f, passing);
    if (cut === "hallPass" || cut === "hallOff") {
      p.fillStyle = "#152331";
      p.fillRect(...area);
    } else poster(p, art, pick, ...area);
  }

  function detail() {
    const names = cut !== "wordsNote";
    const w = names ? fit(2590, 2.37) : fit(1280, 1.04);
    const h = (w * 736) / 1200;
    const x = names ? W - w - W * 0.035 : M - w / 2;
    const y = (names ? 451 : 406) - h * (names ? 0.91 : 0.5);
    nightScreen();
    poster(p, art, names ? "names" : "words", x, y, w, h);
    p.save();
    p.translate(x, y);
    p.scale(w / 1200, h / 736);
    p.lineCap = "round";
    p.strokeStyle = p.fillStyle = "#e4d5bc";
    if (cut === "namesQuestion") {
      questionMark(p);
    } else if (!names) {
      p.lineWidth = 9;
      p.stroke(new Path2D("M971 363 L993 227 L1112 198 L1091 327 M990 250 L1108 222"));
      for (const [cx, cy] of [
        [942, 367],
        [1062, 332],
      ] as const) {
        p.beginPath();
        p.ellipse(cx, cy, 34, 21, -0.4, 0, 2 * Math.PI);
        p.fill();
      }
    }
    p.restore();
  }

  switch (cut) {
    case "recall":
      bg("hall3", 0.48);
      fill("#11294947");
      break;
    case "morning":
    case "posterChild":
    case "whalePass":
    case "hallPass":
    case "hallOff":
      hallway();
      break;
    case "kidDraw":
      shot("kidDraw", (W * 9) / 16, 0.5, 0.47, 419);
      break;
    case "drawing":
      shot("kidDraw", fit(1200, 0.67), 0.36, 0.475, 428);
      break;
    case "wing":
      // 스케치북의 짧은 오른쪽 날개(가로 970~1275)와 몸통을 함께 담는다.
      shot("kidDraw", fit(1830, 1.64), 0.65, 0.467, 465);
      break;
    case "namesBlank":
    case "namesQuestion":
    case "wordsNote":
      detail();
      break;
    case "studio":
    case "look":
      shot("studio", fit(1000, 0.715), 0.466, 0.486, cut === "look" ? 288 : 408);
      break;
    case "chair":
      shot("studio", fit(2250, 1.7), 0.22, 0.55, 412);
      break;
    case "jiwooTurn":
      shot("jiwooTurn", fit(1000, 1.45), 0.505, 0.439, 396, focus());
      break;
    case "seojun":
      shot("seojun", fit(1000, 1.35), 0.493, 0.452, 404, focus());
      break;
    case "studioJiwoo":
    case "studioJiwooFocus":
      shot("studio", fit(2020, 2.3), 0.757, 0.334, 397, [0, cut === "studioJiwoo" ? 0 : focus()]);
      break;
    case "studioSeojun":
      shot("studio", fit(2040, 2.36), 0.531, 0.36, 405);
      break;
    case "jiwooThink":
    case "jiwooThinkClear":
      shot("jiwooThink", fit(1000, 1.32), 0.48, 0.471, 410, cut === "jiwooThink" ? focus() : 1);
      break;
    case "seojunWorry":
      shot("seojunWorry", fit(1000, 1.29), 0.48, 0.5, 419, 1);
      break;
    case "pieces":
    case "piecesNear":
    case "piecesBack":
    case "splice":
      nightScreen();
      fragments(p, view, cut);
      moving = cut !== "splice";
      break;
    case "glass":
    case "glassNear":
    case "glassStill":
      bg(
        "glassSun",
        0.529,
        1.02 + (cut === "glass" ? 0 : cut === "glassStill" ? 0.25 : progress(5) * 0.25),
      );
      break;
    case "speaker":
    case "speakerNear":
    case "liveSpeaker":
    case "oldSpeaker":
    case "madeSpeaker": {
      const near = cut === "speakerNear";
      shot("speaker", near ? fit(1530, 1.29) : fit(1000, 1.31), 0.54, 0.399, near ? 409 : 340);
      if (cut !== "speaker" && !near) {
        const label = cut === "liveSpeaker" ? live : cut === "oldSpeaker" ? date : made;
        const w = fit(795, 0.84);
        p.save();
        p.beginPath();
        p.roundRect(M - w * 0.54, 674 - w * 0.081, w * 1.08, w * 0.162, 14);
        p.fillStyle = "#081e37ed";
        p.fill();
        labeledWave(p, M, 674, w, label, t);
        p.restore();
        moving = true;
      }
      break;
    }
    case "speakerLow": {
      // 원화가 발밑에서 끝나므로 자막 뒤로만 바닥빛을 이어 준다.
      const h = fit(3970, 4.68);
      const w = (h * 16) / 9;
      const left = Math.min(0, M - w * 0.214);
      const floor = 913;
      p.drawImage(art.original.speaker, left, floor - h, w, h);
      const g = p.createLinearGradient(0, floor - 172, 0, floor);
      g.addColorStop(0, "#16264300");
      g.addColorStop(1, "#162643");
      fill(g);
      break;
    }
    case "wave":
    case "madeWave":
    case "oldWave":
    case "chooseLabel":
    case "blankLabel": {
      nightScreen();
      const choice = cut === "chooseLabel";
      const label = cut === "madeWave" ? made : cut === "oldWave" ? date : "";
      const w = fit(1120, choice && !tall ? 0.423 : 0.85);
      if (cut === "wave") wave(p, M, 418, w, Math.min(w * 0.35, 210), t);
      else labeledWave(p, choice && !tall ? W * 0.251 : M, choice && tall ? 262 : 421, w, label, t);
      moving = true;
      break;
    }
    case "running":
    case "stopped":
      shot(cut === "running" ? "run" : "stop", fit(1000, 1.67), 0.478, 0.55, 412);
      break;
    case "hall":
      bg("hall3", 0.48);
      break;
    case "phoneRing":
    case "phoneTalk":
    case "phone":
    case "livePhone":
    case "chooseCall":
      nightScreen();
      phone(p, view, cut);
      moving = true;
      break;
    case "grandmaPhone":
    case "grandmaNear":
    case "grandmaGlad":
    case "grandmaPuzzle": {
      const near = cut === "grandmaNear" ? progress(5.3) : 0;
      const key = cut === "grandmaNear" ? "grandmaPhone" : cut;
      shot(key, fit(1000, 1.48) * (1 + 0.48 * near), 0.52, 0.338, 369);
      break;
    }
    case "grandmaWait":
      shot("grandmaWait", fit(1100, 0.975), 0.463, 0.524, 418);
      break;
    case "teacherPhone":
      shot("teacherPhone", fit(1070, 1.38), 0.424, 0.392, 378, focus());
      break;
    case "spliceLog":
    case "oldLog":
    case "factLog":
    case "teacherLog":
      nightScreen();
      phone(p, view, cut);
      break;
    case "lunchLine":
      shot("lunchLine", fit(1000, 0.725), 0.49, 0.5, 417);
      break;
    case "buttons":
    case "press": {
      const pressed = cut === "press";
      const f = shot(
        pressed ? "button" : "buttonFree",
        pressed ? fit(1490, tall ? 1.78 : 0.931) : fit(1210, 0.93),
        pressed && tall ? 0.636 : 0.491,
        0.433,
        424,
      );
      onPaper(p, f);
      p.font = "600 54" + type;
      p.fillStyle = "#35303a";
      p.fillText("들어 보기", 551, 238, 314);
      p.fillText("내보내기", pressed ? 1018 : 1017, 238, 314);
      p.restore();
      break;
    }
    case "bags":
      shot("bags", fit(1000, 0.659), 0.506, 0.5, 419);
      break;
    case "gate":
      shot("gateLeave", fit(1000, 0.83), 0.51, 0.5, 418);
      break;
    case "sorry":
    case "thanks":
      shot(
        "seojunSorry",
        fit(1120, 0.95),
        0.499,
        0.433,
        398,
        cut === "sorry" ? [focus(), 0] : [0, focus()],
      );
      break;
    case "clip": {
      // 가로에서도 왼쪽 어깨가 있는 원화의 처음 290열은 보이지 않는다.
      const f = shot("phoneClip", Math.max(W * 0.91, fit(1420, 1.84)), 0.5, 0.395, 475);
      onPaper(p, f);
      video(p, t);
      p.restore();
      moving = true;
      break;
    }
    case "broadcastLog":
      shot("speaker", fit(1000, 1.29), 0.54, 0.42, 354);
      break;
    case "eveningFade":
    case "evening":
      shot("eveningHome", fit(1000, 0.715), 0.499, 0.471, 418);
      if (cut === "eveningFade") fill("#06152b", 1 - progress(2.9));
      break;
    case "family":
      shot("eveningHome", fit(1390, 1.03), 0.414, 0.36, 399);
      break;
    case "grandma":
      shot("eveningHome", fit(1880, 1.86), 0.309, 0.389, 409);
      break;
    case "sol":
      shot("eveningHome", fit(2010, 2.08), 0.757, 0.528, 411);
      break;
    case "haru":
      shot("eveningHome", fit(1340, 1.53) * (1 + progress(5.2) * 0.44), 0.55, 0.36, 405);
      break;
    case "drawer":
      shot("drawer", fit(1000, 0.72), 0.499, 0.493, 426);
      break;
    case "envelope": {
      const f = shot("drawer", fit(1480, 1.18), 0.5, 0.56, 408);
      onPaper(p, f);
      p.translate(800, 535);
      p.rotate(-0.021);
      p.font = "64" + hand;
      p.fillStyle = "#412e29";
      p.fillText("하루 학교, 중요.", -16, -32, 690);
      p.fillText("11월 4일 냄.", 26, 34, 635);
      p.restore();
      break;
    }
    case "hallNight": {
      const f = shot("hall3", 1000, 0.68, 0.5, 451);
      p.save();
      p.globalCompositeOperation = "multiply";
      fill("#173055");
      p.restore();
      fill("#030c21a8");
      const x = f.left + f.w * 0.675;
      glow(x, 431, 232, "#389eff84");
      glow(x, 431, 71, "#80dbff9e");
      p.fillStyle = "#102640";
      p.fillRect(x - 44, 399, 88, 63);
      p.fillStyle = "#acf2ff";
      p.fillRect(x - 38, 405, 76, 51);
      break;
    }
    case "tomorrow":
      nightScreen();
      screen(p, cut, W, progress);
      break;
    default:
      cut satisfies never;
  }
  return finish(!outside) || (moving && !reduced);
}
