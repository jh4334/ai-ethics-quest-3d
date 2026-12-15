import type { Art } from "./art";
import { cameras, pupil } from "./cameras";
import { draw, frame } from "./film";
import { screen } from "./screens";
import { lines, type Cut, type Poster } from "./story3";

type Pen = CanvasRenderingContext2D;
const hand = 'px "Nanum Pen Script", "Gungsuh", cursive';
const type = 'px "Malgun Gothic", sans-serif';

// 인쇄 전 미리보기와 복도 전광판에서 같은 판면을 사용한다.
export function poster(
  p: Pen,
  art: Art,
  pick: Poster | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  p.save();
  p.translate(x, y);
  p.scale(w / 1200, h / 736);
  p.fillStyle = "#0c2039";
  p.fillRect(0, 0, 1200, 736);
  p.textBaseline = "middle";
  p.textAlign = "center";
  if (pick === "words") {
    p.fillStyle = "#f4faff";
    p.font = "bold 152" + type;
    p.fillText("가을 축제", 600, 295);
    p.font = "600 84" + type;
    p.fillText("토요일 10시", 600, 484);
  } else {
    const original = pick === "original";
    const im = original ? art.original.firefly : art.original.posterMix;
    // 반딧불의 양 날개 끝과 아래쪽 아이들을 남기고 위아래 여백만 덜어 낸다.
    p.drawImage(im, 0, 31, 1600, 824, 0, 0, 1200, 618);
    p.fillStyle = "#e8f7ff";
    p.font = "600 56" + type;
    if (pick === "names") {
      p.textAlign = "left";
      p.fillText("그림:", 54, 678);
      p.lineCap = "round";
      for (let i = 0; i < 30; i++) {
        const cx = 271 + (i % 6) * 156;
        const cy = 636 + Math.floor(i / 6) * 20;
        const blank = i === 29;
        const len = blank ? 55 : 32 + ((i * 19) % 16);
        p.strokeStyle = blank ? "#bbdded" : "#e8f7ff";
        p.lineWidth = blank ? 2 : 8;
        p.beginPath();
        p.moveTo(cx - len, cy + (blank ? 8 : 0));
        p.lineTo(cx + len, cy + (blank ? 8 : 0));
        p.stroke();
      }
    } else if (pick) {
      p.fillText(original ? "그린 사람: 확인 안 됨" : "그림: 도트", 600, 679);
    } else {
      p.fillText("그림:", 419, 679);
      p.fillStyle = "#b7d8ec";
      p.fillRect(526, 707, 334, 3);
    }
  }
  p.restore();
}

// 두 복도 원화에서 잰 화면 안쪽 경계를 컷의 확대율에 맞춘다.
export function hallPanel(f: { left: number; top: number; h: number }, passing: boolean) {
  const [left, top, right, bottom] = passing
    ? ([485.5, 125.5, 1113, 508.5] as const)
    : ([487.5, 129, 1111.5, 510] as const);
  const scale = f.h / 900;
  return [
    f.left + left * scale,
    f.top + top * scale,
    (right - left) * scale,
    (bottom - top) * scale,
  ] as const;
}

function mix(p: Pen, art: Art, W: number, amount: number) {
  const cols = W <= 1000 ? 5 : 6;
  const rows = 30 / cols;
  const dx = Math.min((W * 0.9) / cols, 225);
  const dy = Math.min(690 / rows, dx * 0.98);
  const w = dx * 0.91,
    h = dy * 0.89;
  const scale = 1 - 0.48 * amount;
  for (let i = 0; i < 30; i++) {
    const col = i % cols,
      row = Math.floor(i / cols);
    const x = W / 2 + (col - (cols - 1) / 2) * dx * (1 - 0.83 * amount);
    const y = 414 + (row - (rows - 1) / 2) * dy * (1 - 0.83 * amount);
    p.save();
    p.translate(x, y);
    p.scale(scale, scale);
    p.rotate(amount * Math.sin(i * 4.3) * 0.24);
    p.fillStyle = "#fff5e4";
    p.fillRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4);
    if (i === 29) {
      p.drawImage(art.original.firefly, 185, 55, 1210, 780, -w / 2, -h / 2, w, h);
    } else {
      // 6×5로 나눈 조각을 서로 이웃하지 않게 놓는다.
      const tile = (i * 7) % 30;
      p.drawImage(
        art.original.drawings,
        40 + (tile % 6) * 250,
        76 + Math.floor(tile / 6) * 150,
        250,
        150,
        -w / 2,
        -h / 2,
        w,
        h,
      );
    }
    p.restore();
  }
}

function notice(p: Pen, W: number, consent: boolean) {
  const w = Math.min(W * 0.88, 950);
  p.save();
  p.translate(W / 2, 417);
  p.scale(w / 820, w / 820);
  p.lineWidth = 2;
  p.strokeStyle = "#83cfee9e";
  p.fillStyle = "#78b6e91a";
  p.fillRect(-410, -211, 820, 422);
  p.strokeRect(-410, -211, 820, 422);
  p.textAlign = "center";
  p.textBaseline = "middle";
  p.fillStyle = "#d5f6ff";
  if (consent) {
    const [label, rest] = lines.consent.text.split(": ");
    const [body, count] = rest!.split(". ");
    p.font = "600 48" + type;
    p.fillText(label!, 0, -143);
    p.font = "600 40" + type;
    p.fillText(body + ".", 0, -60);
    p.fillText(count!, 0, 143);
    for (let i = 0; i < 30; i++) {
      const x = ((i % 15) - 7) * 43,
        y = 12 + Math.floor(i / 15) * 43;
      p.fillStyle = "#a0daf0";
      p.fillRect(x - 13, y - 13, 26, 26);
    }
  } else {
    p.beginPath();
    p.arc(0, -98, 55, 0, Math.PI * 2);
    p.moveTo(0, -139);
    p.lineTo(0, -98);
    p.lineTo(26, -83);
    p.lineWidth = 5;
    p.strokeStyle = "#a0daf0";
    p.stroke();
    p.font = "600 45" + type;
    const rows = lines.print.text.split(/ (?=내일)/);
    rows.forEach((text, i) => p.fillText(text, 0, 39 + i * 85));
  }
  p.restore();
}

export function draw3(p: Pen, art: Art, cut: Cut, ms: number, reduced: boolean) {
  if (cut === "end") return draw(p, art, cut, ms, reduced);
  const outside = [
    "classmate",
    "classmateNear",
    "paper",
    "paperWing",
    "choir",
    "chairs",
    "notebook",
  ].includes(cut);
  const {
    W,
    M,
    tall,
    progress,
    bg,
    fill,
    shot,
    box,
    silhouette,
    layer,
    shadow,
    nightScreen,
    notebook,
    finish,
  } = frame(p, art, ms, reduced, cut.endsWith("Log"), outside);
  const focus = () => progress(1.07);
  const fit = (max: number, ratio: number) => Math.min(max, W * ratio);

  function morning() {
    const f = shot(
      "gateTeacher",
      fit(1000, 0.78),
      0.53,
      0.45,
      403,
      cut === "teacherFocus" ? focus() : 0,
    );
    if (cut !== "outsiders") return;
    for (const [x, y, w] of [
      [0.5, 0.269, 0.219],
      [0.742, 0.085, 0.235],
    ] as const)
      box(f.left + x * f.w, f.top + y * f.h, w * f.w, (0.98 - y) * f.h, "외부인");
  }

  function hallway() {
    bg("hallway", 0.68, tall ? 1.04 : 1.21);
    if (cut === "haruPass") {
      const walk = reduced ? 0.5 : progress(4);
      // 허벅지에서 끝나는 원화라 아래 끝을 자막 너머로 보낸다.
      const h = fit(925, 1.76);
      layer("haru", W * (0.5 + (tall ? 0.2 : 0.46) * (0.5 - walk)), 1000 - h, h);
    } else {
      const walk = cut === "waveStill" ? 1 : progress(3.4);
      const x = W * (tall ? 0.61 - 0.25 * walk : 0.71 - 0.28 * walk);
      const h = fit(430, 0.74);
      shadow(x, 742, h * 0.25);
      p.save();
      p.textAlign = "center";
      p.textBaseline = "middle";
      pupil(p, x, 742, h, Math.min(1, walk * 2.2), Math.sin(6 * Math.PI * walk), "5-1");
      p.restore();
    }
  }

  function preview(pick?: Poster) {
    nightScreen();
    const choose = cut === "choose";
    const log = cut.endsWith("Log");
    const zoom = cut === "namesCredit" || cut === "dotCredit" ? progress(3.4) : 0;
    const wide = choose ? fit(880, tall ? 0.89 : 0.417) : fit(log ? 902 : 1130, 0.9);
    const w = wide + (fit(2220, 2.14) - wide) * zoom;
    const h = (w * 736) / 1200;
    const cx = choose && !tall ? W * 0.25 : M;
    const cy = choose ? (tall ? 272 : 478) : log ? 370 : 414;
    // 마지막 빈칸을 볼 때 오른쪽 아래가 화면 밖으로 밀리지 않도록 한다.
    const left = cut === "namesCredit" ? Math.min(cx - w / 2, W * 0.967 - w) : cx - w / 2;
    const top = cy - h * (0.5 + 0.41 * zoom);
    p.save();
    p.shadowBlur = 28;
    p.shadowColor = "#0009";
    p.fillStyle = "#abcdda";
    p.fillRect(left - 3, top - 3, w + 6, h + 6);
    p.restore();
    poster(p, art, pick, left, top, w, h);
  }

  function hallPoster(pick: Poster) {
    const passing = cut === "wordsPass";
    const close = cut === "dotNear";
    const f = passing
      ? shot("hallPass", fit(1000, 0.84), 0.395, 0.48, 410)
      : shot(
          "hallScreen",
          close ? fit(1440, 1.25) : fit(1000, 0.969),
          0.5,
          0.386,
          close ? 396 : 374,
        );
    poster(p, art, pick, ...hallPanel(f, passing));
  }

  function handwriting() {
    const f = shot("fireflyBack", fit(1000, 0.99), 0.5, 0.47, 409);
    p.save();
    const x = f.left + f.w * 0.5,
      y = f.top + f.h * 0.457;
    p.translate(x, y);
    p.rotate(-0.018);
    p.font = 0.094 * f.h + hand;
    p.fillStyle = "#263854";
    p.textAlign = "center";
    p.textBaseline = "middle";
    const value = "5-2 17번 하루, 9월 3일";
    const len = Math.min(f.w * 0.505, p.measureText(value).width);
    p.fillText(value, 0, 0, len);
    p.restore();
    if (cut === "backBox") box(x, y - f.h * 0.091, len + f.h * 0.06, f.h * 0.18, "읽지 못함");
  }

  function certificate() {
    const f = shot("dadCopy", fit(2210, 1.57), 0.497, 0.604, 419);
    // 사본의 윗변은 (584,431)~(1006,430), 아랫변은 (562,656)~(1029,655)다.
    const scale = f.h / 900;
    p.save();
    p.translate(f.left + 795 * scale, f.top + 432 * scale);
    p.scale(scale, scale);
    p.rotate(-Math.atan2(1, 422));
    p.textAlign = "center";
    p.textBaseline = "middle";
    p.font = "48" + hand;
    p.fillStyle = "#352e31";
    p.fillText("재학 확인서", 0, 54, 249);
    p.lineCap = "round";
    p.lineWidth = 3;
    p.strokeStyle = "#473835b3";
    for (let row = 0; row < 4; row++) {
      const spread = 1 + row * 0.009;
      const y = 100 + row * 26;
      for (let i = 0; i < (row === 3 ? 5 : 8); i++) {
        const x = (-153 + i * 39) * spread;
        const len = 18 + ((i * 7 + row * 3) % 13);
        p.beginPath();
        p.moveTo(x, y);
        p.lineTo(x + len, y + Math.sin(i + row) * 0.81);
        p.stroke();
      }
    }
    p.restore();
    if (cut === "copyBox")
      box(f.left + 795 * scale, f.top + 424 * scale, 478 * scale, 240 * scale, "읽지 못함");
  }

  switch (cut) {
    case "recall":
      bg("hallway", 0.68, 1.08);
      fill("#11294947");
      break;
    case "morning":
    case "teacherFocus":
    case "outsiders":
      morning();
      break;
    case "gridSaved":
      cameras(p, art, cut, W, progress);
      break;
    case "wave":
    case "waveStill":
    case "haruPass":
      hallway();
      break;
    case "hallChild":
    case "hallNear":
    case "solDoor": {
      const sol = cut === "solDoor";
      const near = cut === "hallNear";
      const f = shot("hall3", near ? 1370 : sol ? 1150 : 1000, sol ? 0.828 : 0.52, 0.51, 446);
      silhouette(
        f.left + f.w * (sol ? 0.81 : 0.52),
        f.top + f.h * (sol ? 0.767 : 0.688),
        f.h * (sol ? 0.32 : 0.31),
      );
      break;
    }
    case "hallFields":
      nightScreen();
      screen(p, cut, W, progress);
      break;
    case "classmate":
    case "classmateNear": {
      const near = cut === "classmateNear" ? progress(4.5) : 0;
      shot("emptySeat", fit(2540, 2.25) * (1 + near * 0.52), 0.179, 0.314 - near * 0.02, 414);
      break;
    }
    case "hands":
    case "handsNear":
      if (cut === "hands") shot("gateTeacher", fit(1420, 1.16), 0.605, 0.518, tall ? 413 : 608);
      else shot("gateTeacher", fit(3280, 3.26), 0.607, 0.565, 434);
      break;
    case "artBlur":
    case "artFocus":
    case "artClear":
      shot(
        "artroom",
        fit(1000, 1.38),
        0.503,
        0.437,
        401,
        cut === "artFocus" ? focus() : cut === "artClear" ? 1 : 0,
      );
      break;
    case "mix":
      nightScreen();
      mix(p, art, W, reduced ? 0 : progress(4.6, 0.5));
      break;
    case "glass":
    case "glassDusk":
    case "glassNear":
      bg("glassSun", 0.528, 1.02 + (cut === "glassNear" ? progress(5.9) * 0.22 : 0));
      if (cut !== "glass") {
        // 집에 갈 시간의 컷은 교문 그림의 노을에 맞춰 물들인다.
        const dusk = p.createLinearGradient(0, 0, 0, 1000);
        dusk.addColorStop(0, "#c79ad6");
        dusk.addColorStop(0.4, "#ffb98a");
        dusk.addColorStop(1, "#d9a0a6");
        p.save();
        p.globalCompositeOperation = "multiply";
        p.fillStyle = dusk;
        p.fillRect(0, 0, W, 1000);
        p.restore();
      }
      break;
    case "forest": {
      // 날개 끝(1268, 374) 오른쪽의 등불을 따라 내려온 뒤 날개 아래에서만 시야를 넓힌다.
      const down = progress(4.2);
      const across = progress(2.8, 4.1);
      const endWidth = Math.max(236, Math.min(1200, W * 0.428));
      const width = Math.min(307, W * 0.415) * (1 - across) + endWidth * across;
      const height = (width * 1000) / W;
      const left = Math.min(1600 - width, 1440 - width / 2 - (tall ? 219 : 255) * across);
      const top = 45 + down * 427;
      // 세로에서는 두 아이의 손끝까지 담고 자막 뒤로 풀밭을 잇는다.
      const h = Math.min(1000, ((900 - top) * W) / width);
      p.drawImage(
        art.original.posterMix,
        left,
        top,
        width,
        Math.min(height, 900 - top),
        0,
        0,
        W,
        h,
      );
      if (h < 1000)
        p.drawImage(art.original.posterMix, left, 880, width, 20, 0, h - 1, W, 1001 - h);
      break;
    }
    case "firefly": {
      const near = progress(4.7);
      shot("posterMix", W * (0.574 + 0.163 * near), 0.498 - 0.051 * near, 0.43, 400);
      break;
    }
    case "wing":
      shot("posterMix", fit(1880, 1.62), 0.655, 0.425, 408);
      break;
    case "paper":
      shot("firefly", fit(1000, 0.7), 0.494, 0.5, 423);
      break;
    case "paperWing":
      shot("firefly", fit(2030, 1.41), 0.691, 0.447, 418);
      break;
    case "back":
    case "backBox":
      handwriting();
      break;
    case "look":
      shot("drawings", fit(1000, 0.81), 0.493, 0.53, tall ? 275 : 439);
      break;
    case "drawings":
      if (reduced) shot("drawings", (W * 9) / 16);
      else shot("drawings", fit(1290, 0.92), 0.27 + 0.46 * progress(6.2), 0.437, 417);
      break;
    case "poster":
      shot("posterMix", fit(1000, 0.612), 0.49, 0.5, 420);
      break;
    case "choir":
      shot("choir", fit(1000, 0.818), 0.546, 0.5, 420);
      break;
    case "chairs":
      shot("choir", 2200, 0.277, 0.773, 423);
      break;
    case "print":
    case "consent":
      nightScreen();
      notice(p, W, cut === "consent");
      break;
    case "posterForest":
      shot("posterMix", fit(1190, 0.754), 0.543, 0.437, 425);
      break;
    case "posterBlank":
    case "choose":
      preview();
      break;
    case "posterDot":
    case "dotCredit":
    case "dotLog":
      preview("dot");
      break;
    case "posterNames":
    case "namesCredit":
    case "namesLog":
      preview("names");
      break;
    case "posterOriginal":
    case "originalLog":
      preview("original");
      break;
    case "posterWords":
    case "wordsLog":
      preview("words");
      break;
    case "dotHall":
    case "dotNear":
      hallPoster("dot");
      break;
    case "namesHall":
      hallPoster("names");
      break;
    case "originalHall":
      hallPoster("original");
      break;
    case "wordsHall":
    case "wordsPass":
      hallPoster("words");
      break;
    case "jiwoo":
    case "jiwooFocus":
      shot("jiwooListen", fit(1000, 0.98), 0.487, 0.416, 404, cut === "jiwooFocus" ? focus() : 0);
      break;
    case "whaleFocus":
      shot("whaleKid", fit(1000, 1.24), 0.497, 0.441, 394, focus());
      break;
    case "blue":
      shot("posterMix", fit(3080, 3.4), 0.328, 0.606, 428);
      break;
    case "pencil":
      shot("firefly", fit(1610, 1.32), 0.655, 0.485, 439);
      break;
    case "roll":
      shot("whaleKid", fit(2120, 1.46), 0.496, 0.64, 416);
      break;
    case "dadTag":
    case "dadFocus":
    case "dadClear": {
      const f = shot(
        "dadCopy",
        fit(1000, 1.063),
        0.496,
        0.439,
        390,
        cut === "dadFocus" ? focus() : cut === "dadClear" ? 1 : 0,
      );
      if (cut === "dadTag")
        box(f.left + f.w * 0.497, f.top + 0.059 * f.h, 0.465 * f.w, 0.918 * f.h, "외부인");
      break;
    }
    case "copyNear":
    case "copyBox":
      certificate();
      break;
    case "copyMinseo":
    case "copyTeacher":
      shot(
        "copyRead",
        fit(1000, 0.786),
        0.509,
        0.47,
        409,
        cut === "copyMinseo" ? [focus(), 0] : [0, focus()],
      );
      break;
    case "notebook":
      notebook("2학년 확인서도. 더 있나?");
      break;
    case "minseoNear":
      shot("copyRead", fit(1760, 1.7), 0.695, 0.497, 420, [1, 0]);
      break;
    case "teacherNear":
      shot("copyRead", fit(1720, 1.7), 0.373, 0.342, 410, [0, 1]);
      break;
    case "minseoFocus":
      shot("minseo", fit(1000, 1.31), 0.486, 0.5, 427, focus());
      break;
    default:
      cut satisfies never;
  }
  return finish(!outside);
}
