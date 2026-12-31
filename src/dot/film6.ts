import type { Art } from "./art";
import { frame } from "./film";
import { poster } from "./film3";
import { onPaper, questionMark } from "./film4";
import { nameList, recommendation } from "./film5";
import { approval, mail, simulation } from "./screens6";
import { backups, lines, people, transferredRows, type Cut, type State } from "./story6";

type Pen = CanvasRenderingContext2D;
type View = ReturnType<typeof frame>;
const hand = 'px "Nanum Pen Script", "Gungsuh", cursive';
const type = 'px "Malgun Gothic", sans-serif';

function pencil(
  p: Pen,
  text: string,
  x: number,
  y: number,
  size: number,
  width: number,
  amount = 1,
) {
  p.save();
  p.translate(x, y);
  p.rotate(-0.025);
  p.font = size + hand;
  if (amount < 1) {
    const length = Math.min(width, p.measureText(text).width);
    p.beginPath();
    p.rect(-length * 0.53, -size, length * 1.06 * amount, size * 2);
    p.clip();
  }
  p.fillText(text, 0, 0, width);
  p.restore();
}

function card(p: Pen, { W, shot, progress }: View, cut: Cut) {
  const sol = cut === "solCard";
  const f = sol
    ? shot("solCard", Math.min(1000, W * 1.35), 0.5, 0.41, 390)
    : shot("cardWrite", Math.min(1000, W * 0.99), 0.5, 0.52, 426);
  onPaper(p, f);
  p.fillStyle = "#34344a";
  if (sol) {
    p.translate(796, 556);
    p.transform(1, 0.12, -0.19, 1, 0, 0);
    pencil(p, "솔", 0, 0, 106, 121);
  } else if (cut === "cardWrite") {
    pencil(p, "하루", 766, 486, 225, 360, progress(1.17, 0.07));
  } else {
    p.translate(763, 463);
    p.lineWidth = 5;
    p.strokeStyle = "#444761";
    p.lineCap = "round";
    p.stroke(
      new Path2D(
        "M-20 -26 C-212 -92 -241 34 -19 -12 M18 -26 C127 -75 143 23 19 -12 " +
          "M-10 -57 Q-30 -99 -53 -90 M8 -57 Q26 -98 47 -89 M-15 -12 Q-41 79 2 88 Q39 76 15 -12 M-21 34 Q0 43 21 34",
      ),
    );
    p.beginPath();
    p.ellipse(0, -39, 23, 21, 0, 0, Math.PI * 2);
    p.stroke();
  }
  p.restore();
}

// 휴대폰 유리 안쪽은 원화에서 가로 681~918, 세로 125~610이다.
function phone(p: Pen, { W, shot }: View, cut: Cut) {
  const f = shot("phoneClip", Math.max(W * 1.03, Math.min(1580, W * 2.98)), 0.5, 0.395, 451);
  onPaper(p, f);
  p.translate(800, 350);
  p.beginPath();
  p.roundRect(-119, -225, 237, 485, 11);
  p.fillStyle = cut === "app" ? "#2a2b2f" : "#e3e5e7";
  p.fill();
  function bubble(x: number, y: number, w: number, h: number, reply = false, app = false) {
    p.beginPath();
    p.roundRect(x, y, w, h, 13);
    p.fillStyle = reply ? "#fde8b5" : "#fffdf9";
    p.fill();
    if (!app) {
      const side = reply ? x + w : x;
      const direction = reply ? 1 : -1;
      p.beginPath();
      p.moveTo(side - direction * 8, y + 12);
      p.lineTo(side + direction * 10, y + 10);
      p.lineTo(side - direction * 6, y + 28);
      p.fill();
    }
    p.fillStyle = "#252e41";
    p.font = "600 20" + type;
  }
  if (cut === "ask" || cut === "notRead") {
    bubble(-96, -97, 192, 87);
    p.fillText("아직 우리 학교에", 0, -70);
    p.fillText("다니나요?", 0, -39);
    if (cut === "notRead") {
      p.font = "17" + type;
      p.fillText("읽지 않음", -48, 11);
    }
  } else if (cut !== "app") {
    const form = cut === "form";
    const app = form || cut === "appPhoto" || cut === "appReply";
    bubble(-99, form ? -74 : -145, 198, form ? 92 : 159, false, app);
    if (app) {
      p.save();
      p.translate(-74, form ? -48 : -116);
      p.fillStyle = "#4c6576";
      p.fill(new Path2D("M-11 5 Q-8 2 -8 -4 A8 8 0 0 1 8 -4 Q8 2 11 5 Z M-4 7 A4 4 0 0 0 4 7 Z"));
      p.restore();
    }
    if (form) {
      p.fillText("등록된 보호자", 11, -46);
      p.fillText("없음", 11, -14);
    } else {
      p.fillText("축제 안내", 0, -114);
      p.save();
      p.beginPath();
      p.roundRect(-85, -89, 170, 89, 5);
      p.clip();
      p.fillStyle = "#ccd7db";
      p.fill();
      for (const row of [0, 1]) {
        p.fillStyle = row ? "#566875" : "#8b9faa";
        for (let j = 0; j < 5 + row; j++) {
          const x = (j - 2 - 0.5 * row) * 28,
            y = -64 + row * 35;
          p.beginPath();
          p.arc(x, y, 10, 0, Math.PI * 2);
          p.fill();
          p.beginPath();
          p.roundRect(x - 13, y + 11, 26, 33, 10);
          p.fill();
        }
      }
      p.restore();
      if (cut === "gateReply" || cut === "appReply") {
        bubble(-96, 33, 192, 116, true);
        const rows =
          cut === "gateReply"
            ? ["저희 애는 짐", "가지러 한 번", "들른 건데요."]
            : ["전학 가고도 앱을", "한 번 열어 봤을", "뿐인데요."];
        rows.forEach((row, i) => p.fillText(row, 0, 61 + i * 30));
      }
    }
  }
  p.restore();
}

// 세로 액자 안에 수요일 판면을 가로세로 비율 그대로 인쇄한다.
// 가까이 다가가도 연필 글씨와 물음표는 판면의 같은 지점을 따라간다.
function onWall(p: Pen, art: Art, { W, M, tall, shot, progress }: View, state: State) {
  const { step, poster: pick = "dot", sign } = state;
  const choice = step === "chooseSign",
    hang = step === "hang";
  const wide = ["poster", "whaleChild", "pretty", "words"].includes(step);
  const scale = 354 / 1200;
  const names = pick === "names",
    dot = pick === "dot";
  const cx = choice && !tall ? W * 0.25 : M;
  const cy = choice && tall ? 301 : 405;
  // 3장 판면의 오른쪽 날개와 맨 마지막 이름 칸을 각각 중심에 둔다.
  const detail = names ? 1012 : dot ? 792 : 600;
  const zoom = Math.min(
    names ? 4280 : dot ? 2830 : 1850,
    W *
      (choice && !tall ? 0.42 : 0.93) *
      (names ? 3.9 : dot ? (tall ? 1.3 : 1.8) : step === "originalWrite" ? 1.24 : 1.95),
  );
  const h = (zoom * 900) / 354;
  const focusY = names ? 687 : dot ? 323 : 722;
  const f = wide
    ? shot("posterHaru", Math.min(1080, W * 1.05), 0.482, 0.48, 416)
    : hang
      ? shot("posterHaru", Math.min(1480, W * 1.38), 0.65, 0.48, 422)
      : shot(
          "posterHaru",
          h,
          (780 + scale * detail + ((M - cx) * 900) / h) / 1600,
          (305 + scale * focusY) / 900,
          cy,
        );
  onPaper(p, f);
  if (hang) {
    // 액자와 문 사이 벽에 원본을 붙이고, 종이 귀퉁이를 남긴다.
    p.save();
    p.translate(1248, 412);
    p.rotate(0.033);
    p.shadowColor = "#6f4f4380";
    p.shadowBlur = 5;
    p.fillStyle = "#fffaf0";
    p.fillRect(-89, -73, 178, 146);
    p.shadowBlur = 0;
    p.drawImage(art.original.firefly, 209, 52, 1154, 797, -84, -68, 168, 116);
    p.fillStyle = "#41352c";
    pencil(p, "하루", 60, 60, 25, 44, progress(0.75));
    p.restore();
  }
  p.translate(780, 305);
  p.scale(scale, scale);
  // 세로 액자 안쪽을 포스터 바탕색으로 채워 한 장의 세로 포스터로 보이게 한다.
  p.fillStyle = "#0c2039";
  p.fillRect(0, -407, 1200, 1630);
  if (pick !== "words") {
    p.fillStyle = "#f4faff";
    p.textAlign = "center";
    p.textBaseline = "middle";
    p.font = "bold 152" + type;
    p.fillText("가을 축제", 600, -205);
    // 가까이 다가간 컷에서는 이 글이 자막과 선택지 뒤에 겹치므로 멀리서만 보인다.
    if (wide || hang) {
      p.font = "600 84" + type;
      p.fillText("토요일 10시", 600, 1150);
    }
  }
  poster(p, art, pick, 0, 0, 1200, 736);
  p.strokeStyle = p.fillStyle = "#e4d5bc";
  p.lineCap = "round";
  if (names) {
    questionMark(p);
    if (sign === "write")
      pencil(p, "하루", 1051, 716, 26, 90, step === "namesWrite" ? progress(0.73) : 1);
  }
  if (dot && sign === "write") {
    p.fillStyle = "#fff9dd";
    p.shadowColor = "#0b264c";
    p.shadowBlur = 4;
    p.shadowOffsetY = 1;
    const writing = step === "dotWrite";
    pencil(p, "이 짧은 날개는", 923, 368, 46, 321, writing ? progress(0.73) : 1);
    pencil(p, "하루 그림에서 왔어요.", 923, 418, 46, 373, writing ? progress(0.82, 0.75) : 1);
  }
  if (step === "originalWrite") {
    p.fillStyle = "#fff9dd";
    pencil(p, "그린 사람: 하루. 고른 사람도 하루.", 600, 823, 60, 994, progress(1.61));
  }
  p.restore();
}

// 앞의 줄은 소리 없이 쌓인 알림 수를 보여 주고, 다음 줄에서만 서류 이름을 읽는다.
function inbox(p: Pen, { M, W, progress }: View, cut: Cut, reduced: boolean) {
  const one = cut === "oneMail",
    scroll = cut === "scroll";
  const w = Math.min(980, W * 0.91);
  const size = Math.min(32, w / 21);
  const dates = new Map([
    [reduced ? 24 : 1, "3월. 급식 신청서"],
    [reduced ? 26 : 7, "5월. 체험학습 동의서"],
    [29, "11월 6일. 재학 확인서"],
    [30, "11월 13일. 재학 확인서"],
  ]);
  p.save();
  p.translate(M - w / 2, one ? 370 : 170);
  p.textBaseline = "middle";
  p.fillStyle = "#effcff";
  p.textAlign = "center";
  p.font = "600 " + size * 1.32 + type;
  if (!one) p.fillText("읽지 않은 알림 31건", w / 2, -55);
  p.beginPath();
  p.rect(0, 0, w, 7 * 81);
  p.clip();
  p.textAlign = "left";
  p.font = "600 " + size + type;
  const top = scroll ? 24 * progress(12.5, 0.55) : 0;
  for (let i = 0; i < (one ? 1 : 31); i++) {
    const y = (i - top + 0.5) * 81;
    p.fillStyle = "#173957";
    p.fillRect(0, y - 37, w, 74);
    mail(p, w * 0.077, y, size * 1.34);
    p.fillStyle = "#c7ecff";
    p.fillText("읽지 않음", w * 0.149, y);
    const date = dates.get(i);
    if (scroll && date) {
      p.fillStyle = "#fff";
      p.fillText(date, w * 0.406, y, w * 0.57);
    }
  }
  p.restore();
}

function calendar(p: Pen, { W, M }: View) {
  const w = Math.min(W * 0.9, 864);
  const cell = w / 7,
    row = Math.min(88, cell * 1.19);
  p.save();
  p.translate(M, 425);
  p.textAlign = "center";
  p.textBaseline = "middle";
  p.fillStyle = "#edf7ff";
  p.font = Math.min(78, cell) + hand;
  p.fillText("11월", 0, -3.37 * row);
  p.strokeStyle = "#a8d9ee65";
  p.font = Math.min(34, cell * 0.37) + type;
  for (let i = 0; i < 37; i++) {
    const x = ((i % 7) - 3) * cell,
      y = (Math.floor(i / 7) - 2) * row;
    p.fillStyle = i < 7 ? "#a0d0ec" : "#edf7ff";
    p.fillText(i < 7 ? "일월화수목금토"[i]! : String(i - 6), x, y);
    if (i % 7 === 0) {
      p.beginPath();
      p.moveTo(-w / 2, y + row / 2);
      p.lineTo(w / 2, y + row / 2);
      p.stroke();
    }
    if (i === 26) {
      p.save();
      p.translate(x, y);
      p.scale(row / 90, row / 90);
      p.lineWidth = 3;
      p.strokeStyle = "#ffdf98";
      p.stroke(
        new Path2D(
          "M19 -33 C-17 -43 -52 -15 -37 14 C-20 47 34 34 39 3 C42 -21 15 -37 -9 -30 C-29 -26 -46 -8 -38 11",
        ),
      );
      p.restore();
    }
  }
  p.restore();
}

function duty(p: Pen, state: State, w: number, h: number) {
  const compact = w < 570;
  const size = Math.min(h * (compact ? 0.065 : 0.087), w / (compact ? 16 : 24));
  p.save();
  p.textBaseline = "middle";
  for (const [i, [label, picked]] of (
    [
      [lines.chooseWho.text, state.who && people[state.who]],
      [lines.chooseBackup.text, state.backup && backups[state.backup]],
    ] as const
  ).entries()) {
    const y = (i - 0.79) * h * (compact ? 0.335 : 0.264);
    p.textAlign = "left";
    p.fillStyle = "#313643";
    p.font = "600 " + size + type;
    p.fillText(label, -w * 0.44, y, w * (compact ? 0.86 : 0.47));
    const left = compact ? -w * 0.31 : 0.045 * w;
    const width = w * 0.44 - left;
    const lineY = y + (compact ? h * 0.135 : 0);
    p.lineWidth = size / 21;
    p.strokeStyle = "#717481";
    p.beginPath();
    p.moveTo(left, lineY + size * 0.69);
    p.lineTo(left + width, lineY + size * 0.69);
    p.stroke();
    if (picked) {
      p.textAlign = "center";
      p.fillStyle = "#203958";
      pencil(p, picked, left + width / 2, lineY, size * 1.48, width * 0.97);
    }
  }
  if (state.step !== "duty") {
    p.fillStyle = "#454852";
    p.textAlign = "center";
    p.font = size * 0.81 + type;
    const rule = lines.dutyLock.text.slice("한 가지는 미리 정해 둔다. ".length);
    const rows = compact ? rule.split(/ (?=승인)/) : [rule];
    rows.forEach((row, i) =>
      p.fillText(row, 0, h * (compact ? 0.341 : 0.31) + i * size * 1.28, w * 0.93),
    );
  }
  p.restore();
}

function dutySheet(p: Pen, { W, M, tall, shot }: View, state: State) {
  const { step } = state;
  if (step === "absent") {
    const f = shot("dutyWall", Math.min(1120, W * 0.87), 0.436, 0.571, 391);
    onPaper(p, f);
    p.translate(796, 372);
    duty(p, state, 718, 390);
    p.restore();
    return;
  }
  const choice = step === "chooseWho" || step === "chooseBackup";
  const w = Math.min(1110, W * (choice && !tall ? 0.45 : 0.92));
  const h = w < 570 ? Math.min(457, w * 1.12) : Math.min(526, w * 0.58);
  p.save();
  p.translate(choice && !tall ? W * 0.25 : M, choice && tall ? 293 : 397);
  p.fillStyle = "#fffdf7";
  p.fillRect(-w / 2, -h / 2, w, h);
  duty(p, state, w, h);
  if (step === "dutyLock") approval(p, 0, h / 2 + 70, Math.min(222, w * 0.38), true);
  p.restore();
}

export function draw6(p: Pen, art: Art, cut: Cut, ms: number, reduced: boolean, state: State) {
  const view = frame(p, art, ms, reduced, false, true);
  const { W, M, tall, shot, fill, nightScreen, progress, finish } = view;
  const fit = (max: number, ratio: number) => Math.min(max, W * ratio);

  switch (cut) {
    case "recallBasis":
    case "recallPoster":
      shot("festYard", fit(1000, 0.95), 0.48, 0.5, tall ? 264 : 423);
      break;
    case "morning":
      shot("festLine", fit(1000, 1.08), 0.413, 0.443, 408);
      break;
    case "festivalCard":
      shot("festCard", fit(1000, 0.98), 0.522, 0.46, 408);
      break;
    case "cardWrite":
    case "solCard":
    case "drawFirefly":
      card(p, view, cut);
      break;
    case "dadKid":
      shot("dadKid", fit(1000, 1.21), 0.479, 0.438, 401);
      break;
    case "kid":
      shot("dadKid", fit(2470, 2.52), 0.331, 0.45, 412);
      break;
    case "dad":
      shot("dadKid", fit(2320, 2.45), 0.507, 0.279, 388);
      break;
    case "gate":
      shot("maskMom", fit(1000, 1.13), 0.497, 0.43, 410);
      break;
    case "maskMom":
    case "maskTeacher":
      shot("maskMom", fit(2260, 2.37), cut === "maskMom" ? 0.34 : 0.65, 0.283, 390);
      break;
    case "gateRecord": {
      nightScreen();
      const w = fit(866, 0.9);
      const cell = w / 5;
      p.save();
      p.translate(M, 405);
      p.textBaseline = "middle";
      p.textAlign = "center";
      p.font = "600 " + Math.min(46, w / 14) + type;
      p.fillStyle = "#effcff";
      p.fillText(lines.gateRecord.text, 0, -cell * 0.99);
      p.font = Math.min(34, w / 17) + type;
      p.strokeStyle = p.fillStyle = "#b0d9f2";
      p.lineWidth = 2;
      for (const [i, day] of [..."월화수목금"].entries()) {
        const x = (i - 2) * cell;
        p.fillText(day, x, -cell * 0.26);
        p.strokeRect(x - cell * 0.39, 0, cell * 0.78, cell * 0.78);
      }
      p.restore();
      break;
    }
    case "gatePhoto":
    case "gateReply":
    case "app":
    case "appPhoto":
    case "appReply":
    case "form":
    case "ask":
    case "notRead":
      phone(p, view, cut);
      break;
    case "teacherPhone":
    case "father":
    case "fatherNear":
    case "formPhone":
      shot(
        "teacherPhone",
        fit(1030, 1.28) * (1 + (cut === "fatherNear" ? progress(4.6) * 0.27 : 0)),
        0.43,
        0.368,
        388,
      );
      break;
    case "parentAsk":
      shot("parentAsk", fit(1000, 0.945), 0.497, 0.446, 398);
      break;
    case "mother":
    case "parentTeacher":
      shot("parentAsk", fit(2240, 2.29), cut === "mother" ? 0.311 : 0.666, 0.264, 380);
      break;
    case "nine":
      nightScreen();
      nameList(p, view, "names", "form", transferredRows);
      break;
    case "think":
    case "dotLeave":
    case "originalLeave":
    case "decided":
      shot("haruThink", fit(1000, 1.55), 0.5, 0.454, 414);
      break;
    case "chooseSign":
      if (state.poster === "words") {
        shot("artReturn", fit(1000, 1.06), 0.51, 0.46, tall ? 313 : 419);
        break;
      }
      onWall(p, art, view, state);
      break;
    case "poster":
    case "dot":
    case "names":
    case "original":
    case "words":
    case "dotWrite":
    case "whaleChild":
    case "namesWrite":
    case "questionMark":
    case "namesLeave":
    case "originalWrite":
    case "pretty":
    case "hang":
      onWall(p, art, view, state);
      break;
    case "childAsk":
      shot("whaleKid", fit(1000, 1.24), 0.497, 0.441, 394);
      break;
    case "artReturn":
      shot("artReturn", fit(1000, 1.08), 0.504, 0.484, 413);
      break;
    case "putAway":
      shot("artReturn", fit(2990, 2.71), 0.498, 0.512, 431);
      break;
    case "artTeacher":
      shot("artReturn", fit(2150, 2.4), 0.383, 0.306, 390);
      break;
    case "read18":
      shot("read18", fit(1000, 1.14), 0.453, 0.422, 408);
      break;
    case "roster":
      shot("rosterSign", fit(1220, 1.06), 0.494, 0.462, 428);
      break;
    case "boxBottom":
      shot("boxBottom", fit(1000, 0.737), 0.501, 0.475, 412);
      break;
    case "traced":
    case "tracedNear":
    case "bundle":
    case "corner":
    case "tracedAgain": {
      const f =
        cut === "corner"
          ? shot("traced", fit(4560, 4.18), 0.41, 0.537, 413)
          : cut === "bundle"
            ? shot("traced", fit(2800, 2.68), 0.466, 0.657, 443)
            : cut === "tracedNear"
              ? shot("traced", fit(1650, 1.15), 0.498, 0.365, 418)
              : shot("traced", fit(1000, 0.77), 0.499, 0.438, 406);
      if (cut === "corner") {
        onPaper(p, f);
        p.font = "600 21" + type;
        p.fillStyle = "#504138";
        lines.corner.text
          .split(" / ")
          .forEach((line, i) => p.fillText(line, 658, 464 + i * 31, 207));
        p.restore();
      }
      break;
    }
    case "inbox":
    case "inboxWide":
      shot("inbox", fit(1000, 0.982), 0.535, 0.413, 397);
      break;
    case "unread":
    case "scroll":
    case "oneMail":
      nightScreen();
      inbox(p, view, cut, reduced);
      break;
    case "officer":
      shot("inbox", fit(2070, 2.36), 0.548, 0.255, 387);
      break;
    case "teacher":
      shot("inbox", fit(2140, 2.17), 0.341, 0.387, 408);
      break;
    case "dutyBlank": {
      const f = shot("dutyBlank", fit(1720, 1.2), 0.385, 0.447, 434);
      onPaper(p, f);
      // 셋째 줄의 손가락 위쪽에 칸 이름만 적는다.
      p.fillStyle = "#f8e9d8";
      p.fillRect(281, 380, 274, 34);
      p.fillStyle = "#403d42";
      p.font = "600 32" + type;
      p.fillText("알림함을 맡은 사람", 416, 392, 343);
      p.restore();
      break;
    }
    case "minseo":
      shot("minseoPaper", fit(1000, 1.29), 0.505, 0.427, 401);
      break;
    case "pair":
    case "pairWide":
      shot(
        "pairBack",
        fit(1000, 0.885) * (1 + 0.14 * (cut === "pair" ? 1 : 1 - progress(5.4))),
        0.495,
        0.454,
        408,
      );
      break;
    case "calendar":
      nightScreen();
      calendar(p, view);
      break;
    case "classScreen":
    case "chooseRule":
      shot("classScreen", fit(1000, 0.96), 0.49, 0.5, cut === "chooseRule" && tall ? 270 : 421);
      break;
    case "off":
      nightScreen();
      recommendation(p, view, "recommend");
      fill("#06152b", progress(1.8, 0.32));
      break;
    case "dutyWall":
      shot("dutyWall", fit(1000, 0.89), 0.476, 0.47, 407);
      break;
    case "duty":
    case "dutyLock":
    case "chooseWho":
    case "chooseBackup":
    case "friday":
    case "absent":
    case "same":
      if (cut !== "absent") nightScreen();
      dutySheet(p, view, state);
      break;
    case "chair":
    case "open":
    case "closedBox":
    case "three":
    case "twoPapers":
    case "alert":
    case "next":
    case "vice":
    case "later":
    case "offRead":
    case "offLeft":
    case "offClosed":
    case "offStill":
    case "openRead":
    case "openBox":
    case "openLocked":
    case "blankList":
    case "replies":
    case "ring":
    case "noCall":
    case "still":
    case "review":
    case "chooseFix":
      nightScreen();
      simulation(p, W, state, progress, art);
      break;
    case "last":
    case "write":
      nightScreen();
      break;
    case "yard":
    case "wide":
    case "end":
      shot(
        "festYard",
        fit(1000, 1.07) *
          (1 + (cut === "end" ? 0 : 0.16 * (cut === "wide" ? 1 - progress(5.4) : 1))),
        0.49,
        0.432,
        404,
      );
      if (cut === "end") fill("#07162bb5");
      break;
    case "jiwoo":
      shot("jiwooWave", fit(1120, 1.47), 0.465, 0.468, 419);
      break;
    case "run": {
      const f = shot("haruRun", fit(1480, 2.68), 0.496, 0.439, 399);
      onPaper(p, f);
      p.translate(811, 374);
      p.rotate(-0.212);
      p.fillStyle = "#26294a";
      pencil(p, "하루", 0, 0, 21, 30);
      p.restore();
      break;
    }
    default:
      cut satisfies never;
  }
  return finish(false);
}
