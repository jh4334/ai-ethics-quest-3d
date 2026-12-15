import type { Art, Picture } from "./art";
import { cameras } from "./cameras";
import { draw, frame } from "./film";
import { screen } from "./screens";
import { lines, type Cut } from "./story2";

export function draw2(
  p: CanvasRenderingContext2D,
  art: Art,
  cut: Cut,
  ms: number,
  reduced: boolean,
) {
  if (cut === "end" || cut === "nurse") return draw(p, art, cut, ms, reduced);
  const {
    W,
    M,
    tall,
    progress,
    fill,
    layer,
    bg,
    glow,
    shadow,
    box,
    silhouette,
    picture,
    nightScreen,
    finish,
  } = frame(p, art, ms, reduced);
  const outside = [
    "emptySeat",
    "classroom",
    "otherChild",
    "solWait",
    "lockDoor",
    "notebook",
  ].includes(cut);

  // 원화에서 볼 위치와 화면에서 그 지점이 올 자리를 따로 정한다.
  function shot(key: Picture, height: number, fx = 0.5, fy = 0.5, cy = 430, focus = 0) {
    const ratio = art.original[key].width / art.original[key].height;
    const h = Math.max(height, W / ratio);
    return picture(key, h, M + (0.5 - fx) * h * ratio, cy - fy * h, outside ? 1 : focus, outside);
  }

  // 앞에 선 세 사람이 배경에 또 나오지 않도록 교문 양옆의 빈 부분만 쓴다.
  function gateBackground() {
    const im = art.original.morning;
    const queueing = cut === "queue";
    const h = Math.min(im.height * 0.75, (im.width * 0.2 * 1000) / W);
    const w = (h * W) / 1000;
    const x = queueing ? im.width - w : 0;
    const y = Math.max(0, im.height * (queueing ? 0.62 : 0.34) - h * 0.62);
    p.save();
    p.filter = "blur(" + p.canvas.height * (queueing ? 0.006 : 0.018) + "px)";
    p.drawImage(im, x, y, w, h, -W * 0.06, -60, W * 1.12, 1120);
    p.restore();
  }

  function still() {
    gateBackground();
    // 비에 젖은 1장의 하루 대신 아침 교문 원화에서 하루의 머리와 어깨를 따라 자른다.
    const scale = Math.max(2, Math.min(3.05, W / 236));
    p.save();
    p.translate(M, 405);
    p.scale(scale, scale);
    p.translate(-1120, -246);
    p.clip(
      new Path2D(
        "M988 550 L985 503 Q985 498 991 483 Q1003 389 1025 358 Q1026 345 1041 338 " +
          "C1001 328 1018 290 1021 261 C1022 151 1083 116 1144 138 " +
          "C1165 133 1202 171 1204 238 C1206 284 1226 307 1194 336 " +
          "Q1207 342 1208 354 C1231 375 1231 399 1270 474 Q1284 495 1257 550 Z",
      ),
    );
    layer("morning", 800, 0, 900);
    p.restore();
  }

  function family() {
    const wide = Math.min(1000, W * (cut === "adults" ? 0.68 : 0.89));
    const focus = cut === "grandmaFocus" || cut === "grandmaClear" ? progress(1.08) : 0;
    const near = cut === "collar" ? progress(4.4) : 0;
    const f = shot(
      "morning",
      wide * (1 + near * 0.78),
      0.5 + near * (tall ? 0.2 : 0.132),
      0.46 - near * 0.14,
      427,
      focus,
    );
    const tag = (x: number, y: number, w: number, label: string) =>
      box(f.left + x * f.w, f.top + y * f.h, w * f.w, (0.87 - y) * f.h, label);
    if (cut === "adults") {
      // 솔이 왼쪽의 먼 보도에 두 사람의 발을 맞춘다.
      silhouette(f.left + 0.132 * f.w, f.top + 0.67 * f.h, 0.27 * f.h, "#778ca0df");
      silhouette(f.left + 0.193 * f.w, f.top + 0.65 * f.h, 0.245 * f.h, "#778ca0df");
    } else if (cut === "outsiders" || cut === "applyRule") {
      const name = cut === "outsiders" ? "외부인" : "";
      tag(0.294, 0.304, 0.183, name);
      tag(0.49, 0.063, 0.203, name);
      tag(0.7, 0.125, 0.183, name);
    } else if (cut === "solPass") tag(0.294, 0.304, 0.183, "98%");
    else if (cut === "haruWait") {
      tag(0.49, 0.063, 0.203, "대기");
      tag(0.7, 0.125, 0.183, "54%");
    }
  }
  function queue() {
    // 원화에서 우산 없이 선 뒤쪽 아이들만 교문 안쪽으로 이어 놓는다.
    const h = Math.min(832, W * 1.18);
    const w = (h * art.original.kids.width) / art.original.kids.height;
    const foot = 798;
    const left = M - 0.79 * w;
    const y = foot - 0.873 * h;
    for (const [i, x] of [0.65, 0.79, 0.903].entries())
      shadow(left + x * w, foot - i * h * 0.033, h * 0.106);
    p.save();
    p.translate(left, y);
    // 980×658로 본 원화에서 앞 아이의 가방과 뒤 아이의 손 사이를 따른다.
    p.scale(w / 980, h / 658);
    p.clip(new Path2D("M582 0 H980 V658 H573 V425 L587 397 L588 356 L577 350 L574 319 L582 302 Z"));
    p.scale(980 / w, 658 / h);
    layer("kids", w / 2, 0, h);
    p.restore();
  }

  function sol() {
    const choosing = cut === "chooseFind";
    const hands = cut === "solHands" ? progress(3.8) : 0;
    const far = cut === "solFar" ? progress(3.6) : 0;
    const focus =
      cut === "solFocus" ? progress(1.12) : cut === "solClear" || cut === "solHands" ? 1 : 0;
    if (choosing && !tall) {
      // 얼굴 크기를 유지하고 오른쪽의 빈 복도만 선택지 뒤까지 잇는다.
      const im = art.original.solCome;
      const h = Math.max(1000, W * 0.635);
      const cx = W * 0.244;
      const edge = cx + (0.35 * h * im.width) / im.height;
      layer("solCome", cx, 0, h);
      p.drawImage(im, im.width * 0.85, 0, im.width * 0.15, im.height, edge, 0, W - edge, h);
    } else {
      const h = choosing
        ? Math.min(W * 1.02, 530)
        : Math.min(1000, W * 1.2) * (1 + hands * 0.11 + 0.2 * (cut === "solFar" ? 1 - far : 0));
      // 원화 아래로 뻗은 두 팔이 보이도록 화면의 받침대 쪽으로 내려다본다.
      p.save();
      p.translate(0, -hands * (tall ? 80 : 220));
      shot("solCome", h, 0.5, 0.486, choosing ? 285 : 429, focus);
      p.restore();
      if (hands) {
        const bottom = 1000 - hands * (tall ? 80 : 220);
        const g = p.createLinearGradient(0, bottom - 36, 0, bottom + 20);
        g.addColorStop(0, "#0a1b3200");
        g.addColorStop(0.6, "#21364c");
        g.addColorStop(1, "#101f34");
        fill(g);
      }
    }
    if (cut === "solCamera" || cut === "solDot" || choosing) {
      p.save();
      p.translate(tall ? M - 30 : W * 0.094, tall ? 120 : 105);
      if (tall) p.scale(0.72, 0.72);
      p.lineWidth = 3;
      p.strokeStyle = "#e0f9ff";
      p.fillStyle = "#13314ade";
      p.beginPath();
      p.roundRect(-35, -19, 52, 38, 6);
      p.moveTo(17, -9);
      p.lineTo(35, -18);
      p.lineTo(35, 18);
      p.lineTo(17, 9);
      p.closePath();
      p.fill();
      p.stroke();
      if (cut !== "solCamera") {
        p.beginPath();
        p.arc(62, 0, 9, 0, Math.PI * 2);
        p.fillStyle = "#443647";
        p.strokeStyle = "#c7d6e2";
        p.fill();
        p.stroke();
      }
      p.restore();
    }
  }

  function doorway() {
    // 상자만 보이는 좁은 틈. 문이 닫히면 같은 원화의 문 표면만 남는다.
    const h = Math.min(1580, W * 2.32);
    const gap = Math.min(W * 0.33, 435) * (cut === "crack" ? 1 : 1 - progress(1.1));
    const door = art.original.lockDoor;

    p.drawImage(door, door.width * 0.591, 0, door.width * 0.16, door.height * 0.63, 0, 0, W, 1000);
    if (gap > 0) {
      p.save();
      p.beginPath();
      p.rect(M - gap / 2, 0, gap, 1000);
      p.clip();
      fill("#503e2f");
      layer(
        "store",
        M - (0.289 * h * art.original.store.width) / art.original.store.height,
        425 - 0.68 * h,
        h,
      );
      p.restore();
    }
    for (const side of [-1, 1]) {
      const x = M + (side * gap) / 2;
      const edge = p.createLinearGradient(x, 0, x + side * 45, 0);
      edge.addColorStop(0, "#47392b98");
      edge.addColorStop(0.2, "#e2cdad66");
      edge.addColorStop(1, "#93775500");
      p.fillStyle = edge;
      p.fillRect(x, 0, side * 45, 1000);
    }
  }
  function lockScreen() {
    const f = shot("lockDoor", Math.min(4150, W * 3.52), 0.889, 0.302, 414);
    p.save();
    p.translate(f.left + 0.887 * f.w, f.top + 0.304 * f.h);
    p.transform(1, -0.08, 0, 1, 0, 0);
    p.font = "600 " + 0.025 * f.h + 'px "Malgun Gothic", sans-serif';
    p.fillStyle = "#cbf5ff";
    p.textAlign = "center";
    p.textBaseline = "middle";
    const [label, time] = lines.lockScreen.text.split(": ");
    p.fillText(label + ":", 0, -0.021 * f.h);
    p.fillText(time!, 0, 0.021 * f.h);
    p.restore();
  }
  function notebook() {
    const f = shot("notebook", Math.min(1000, W * 0.99), 0.503, 0.49, 422);
    p.save();
    p.font = 0.074 * f.h + 'px "Nanum Pen Script", "Gungsuh", cursive';
    p.fillStyle = "#273752";
    p.textBaseline = "alphabetic";
    p.textAlign = "left";
    const x = f.left + 0.34 * f.w;
    for (const [i, line] of ["금요일 5시,", "창고,", "하루·솔 확인서"].entries()) {
      const y = f.top + (0.35 + 0.126 * i) * f.h;
      p.save();
      p.beginPath();
      p.rect(x - 2, y - f.h * 0.1, f.w * 0.37 * progress(0.68, 0.2 + 0.8 * i), f.h * 0.124);
      p.clip();
      p.fillText(line, x, y, f.w * 0.36);
      p.restore();
    }
    p.restore();
  }

  switch (cut) {
    case "glass":
      bg("glassSun", 0.529, 1.02);
      break;
    case "recall":
      bg("out", 0.5, 1.02);
      p.save();
      p.globalCompositeOperation = "soft-light";
      fill("#ffdf94", 0.72);
      p.restore();
      glow(W * 0.22, 90, Math.max(W * 0.7, 680), "#ffe5a160");
      break;
    case "queue":
      gateBackground();
      queue();
      break;
    case "morning":
    case "adults":
    case "grandmaFocus":
    case "outsiders":
    case "collar":
    case "applyRule":
    case "gateOpen":
    case "solPass":
    case "haruWait":
    case "family":
    case "grandmaClear":
      family();
      break;
    case "grandmaNear":
      shot("morning", Math.min(2320, W * 2.43), 0.49, 0.212, 386);
      break;
    case "scarf":
      shot("morning", Math.min(1980, W * 2.02), 0.3, 0.48);
      break;
    case "heldHands":
      shot("morning", Math.min(2390, W * 2.82), 0.388, 0.7);
      break;
    case "intercom":
      shot("intercom", Math.min(1000, W * 0.72), 0.508, 0.412);
      break;
    case "teacherRun":
    case "teacherFocus":
    case "teacherPlain": {
      const run = cut === "teacherRun";
      gateBackground();
      const move = run ? progress(2.65) : 1;
      const h = Math.min(1540, W * 2.05) * (0.74 + 0.26 * move);
      const x = M + h * 0.108 + (1 - move) * W * (tall ? 0.19 : 0.26);
      layer(
        "teacherPlain",
        x,
        Math.max(26, 1000 - h, 405 - h * 0.224),
        h,
        cut === "teacherFocus" ? progress(1.1) : 0,
      );
      break;
    }
    case "still":
      still();
      break;
    case "hallway":
    case "nurseCross":
    case "hallCrowd":
    case "minseoHall": {
      bg("hallway", 0.68, tall ? 1.04 : 1.21);
      if (cut === "nurseCross") {
        const move = reduced ? 0.5 : progress(4.6);
        const h = Math.min(958, W * 1.35);
        // 선생님이 화면을 건너는 동안에도 양 끝에서 얼굴이 잘리지 않게 한다.
        const inset = h * 0.22;
        layer("nurse", inset + (W - 2 * inset) * move, 1000 - h, h);
      } else if (cut === "minseoHall") {
        const h = Math.min(W * 0.65, 397);
        const x = tall ? M : W * 0.671;
        silhouette(x, 698, h);
        box(x, 686 - h, h * 0.444, h + 24, "민서");
      } else if (cut === "hallCrowd") {
        for (const [x, foot, h] of [
          [0.72, 573, 181],
          [0.6, 632, 243],
          [0.83, 721, 315],
          [0.48, 753, 366],
          [0.67, 806, 420],
        ] as const) {
          silhouette(W * (tall ? (x - 0.65) * 2.12 + 0.5 : x), foot, h * (tall ? 0.74 : 1));
        }
      }
      break;
    }
    case "solFocus":
    case "solClear":
    case "solHands":
    case "solCamera":
    case "solDot":
    case "chooseFind":
    case "solFar":
      sol();
      break;
    case "emptySeat":
    case "classroom":
      shot("emptySeat", Math.min(1000, W * 0.957), 0.532, 0.55);
      break;
    case "otherChild": {
      // 오른쪽에 앉은 푸른 옷 아이의 뒷모습으로 천천히 다가간다.
      const near = progress(4.6);
      const wide = Math.min(1000, W * 0.957);
      const close = Math.min(3600, W * 3.9);
      const h = wide + (close - wide) * near;
      const pan = (near * close) / h;
      shot("emptySeat", h, 0.532 + 0.236 * pan, 0.55 - 0.239 * pan);
      break;
    }
    case "solWait":
      shot("solWait", Math.min(1000, W * 0.63), 0.487, 0.45);
      break;
    case "hall3":
      bg("hall3", 0.677);
      break;
    case "storage":
    case "viewers":
    case "template":
    case "hallFields":
      nightScreen();
      screen(p, cut, W, progress);
      break;
    case "store":
    case "count":
    case "counted":
    case "storeNurse": {
      const near = cut === "count" ? progress(4.8) : cut === "counted" ? 1 : 0;
      const wide = Math.min(1000, W * 0.989);
      const h = wide + near * (Math.min(1790, W * 1.95) - wide);
      shot("store", h, 0.59 - 0.114 * near, 0.445 - 0.157 * near);
      if (cut === "storeNurse") {
        const nh = Math.min(918, W * 1.15);
        layer("nurse", W * (tall ? 0.693 : 0.722), 1000 - nh, nh);
      }
      break;
    }
    case "unread": {
      const f = shot("store", Math.min(2150, W * 2.05), 0.789, 0.68);
      box(f.left + f.w * 0.79, f.top + f.h * 0.548, f.w * 0.184, f.h * 0.25, "읽지 못함");
      break;
    }
    case "note":
    case "trace":
    case "traced":
    case "request": {
      const q = cut === "trace" ? progress(6) : cut === "note" ? 0 : 1;
      shot("note", Math.min(1000, W * 1.16) * (1 + q * 0.23), 0.55, 0.47);
      if (cut === "request") {
        p.save();
        p.globalAlpha = reduced ? 1 : progress(0.34) * (1 - progress(0.54, 2.34));
        const size = Math.min(26, W / 21);
        p.font = "600 " + size + 'px "Malgun Gothic", sans-serif';
        const message = lines.request.text;
        const w = p.measureText(message).width + size * 1.7;
        const x = W - w - 42,
          y = 101;
        p.fillStyle = "#0b233eeb";
        p.fillRect(x, y, w, size * 2.4);
        p.strokeStyle = "#a9efff";
        p.lineWidth = 1.5;
        p.strokeRect(x, y, w, size * 2.4);
        p.textBaseline = "middle";
        p.textAlign = "center";
        p.fillStyle = "#d5f6ff";
        p.fillText(message, x + w / 2, y + size * 1.25);
        p.restore();
      }
      break;
    }
    case "crack":
    case "closing":
      doorway();
      break;
    case "minseoTag":
    case "minseo":
    case "minseoSmile":
    case "minseoClear":
    case "minseoNear": {
      const smile = cut === "minseoSmile";
      const focus = smile ? progress(1.08) : cut === "minseoClear" || cut === "minseoNear" ? 1 : 0;
      const h = Math.min(1000, W * 1.31) * (1 + (cut === "minseoNear" ? 0.12 * progress(4) : 0));
      const f = shot(smile ? "minseoSmile" : "minseo", h, 0.486, 0.5, 427, focus);
      if (cut === "minseoTag")
        box(
          f.left + 0.488 * f.w,
          Math.max(68, f.top + 0.119 * f.h),
          f.w * 0.38,
          f.h * 0.664,
          "민서",
        );
      break;
    }
    case "lockDoor":
      shot("lockDoor", Math.min(1000, W * 0.814), 0.405, 0.42);
      break;
    case "lockScreen":
      lockScreen();
      break;
    case "notebook":
      notebook();
      break;
    default:
      cameras(p, art, cut, W, progress);
  }
  return finish(!outside);
}
