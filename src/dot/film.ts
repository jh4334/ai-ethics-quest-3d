import { pupils, type Art, type Picture } from "./art";
import { placement, doors } from "./layout";
import type { Cut } from "./story";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => {
  const a = clamp(v);
  return a * a * (3 - 2 * a);
};
const random = (i: number) => Math.abs(Math.sin(i * 384.32) * 381.25) % 1;

// 높이를 기준으로 종이 겹을 놓는다. 네모와 이름표는 창살과 비를 그린 뒤 마지막에 붙인다.
export function draw(
  p: CanvasRenderingContext2D,
  art: Art,
  cut: Cut,
  ms: number,
  reduced: boolean,
) {
  const { width, height } = p.canvas;
  const W = (1000 * width) / height,
    M = W / 2,
    tall = W <= 1000;
  const t = reduced ? 0 : ms / 1000;
  const progress = (duration: number, start = 0) => (reduced ? 1 : ease((t - start) / duration));
  const choice = cut.startsWith("choose");
  const x = choice && !tall ? W * 0.25 : M;
  const record = cut.endsWith("Log") || cut === "past";
  const early = [
    "gate",
    "display",
    "plead",
    "closer",
    "cold",
    "shout",
    "touch",
    "palm",
    "dark",
  ].includes(cut);
  const zoom = reduced ? 0 : progress(6);
  const labels: (() => void)[] = [];
  p.setTransform(height / 1000, 0, 0, height / 1000, 0, 0);
  function fill(color: string | CanvasGradient, alpha = 1) {
    p.globalAlpha = alpha;
    p.fillStyle = color;
    p.fillRect(0, 0, W, 1000);
    p.globalAlpha = 1;
  }
  function layer(key: Picture, cx: number, top: number, h: number, focus = 0, alpha = 1) {
    const image = art.original[key],
      w = (h * image.width) / image.height;
    p.globalAlpha = alpha;
    p.drawImage(image, cx - w / 2, top, w, h);
    const soft = art.soft[key];
    if (soft && focus < 1) {
      p.globalAlpha = alpha * (1 - focus) * 0.91;
      p.drawImage(soft, cx - w / 2, top, w, h);
    }
    p.globalAlpha = 1;
    return w;
  }
  function bg(key: Picture, focus = 0.5, scale = 1.03, blur = false) {
    const im = blur ? art.soft[key]! : art.original[key];
    const h = Math.max(1000, (W * im.height) / im.width) * scale,
      w = (h * im.width) / im.height;
    const high = record || (tall && key === "out" && scale > 1.3);
    p.drawImage(im, (W - w) * focus, (1000 - h) * (high ? 0.98 : 0.5), w, h);
  }
  function glow(cx: number, cy: number, r: number, color: string) {
    const g = p.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.slice(0, 7) + "00");
    fill(g);
  }
  function shadow(cx: number, foot: number, w: number) {
    p.save();
    p.translate(cx, foot - 5);
    p.scale(w, 0.12 * w);
    const g = p.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, "#11182b96");
    g.addColorStop(1, "#11182b00");
    p.fillStyle = g;
    p.fillRect(-1, -1, 2, 2);
    p.restore();
  }
  function stand(key: Picture, cx: number, foot: number, h: number, focus = 0, opacity = 1) {
    if (opacity > 0.2) {
      if (key === "kids")
        pupils.forEach(([fx], i) =>
          shadow(cx + (fx - 0.5) * h * 1.49, foot - h * i * 0.035, h * 0.118),
        );
      else if (key === "pair") {
        shadow(cx - 0.135 * h, foot, h * 0.14);
        shadow(cx + 0.14 * h, foot, h * 0.137);
      } else shadow(cx, foot, h * 0.26);
    }
    layer(key, cx, foot - h, h, focus, opacity);
  }
  function box(
    cx: number,
    top: number,
    w: number,
    h: number,
    label = "",
    opacity = 1,
    bright = false,
    small = false,
  ) {
    labels.push(() => {
      p.save();
      p.globalAlpha = clamp(opacity);
      p.shadowColor = "#113555";
      p.shadowBlur = 3;
      p.strokeStyle = bright ? "#fff" : "#e0fbff";
      p.lineWidth = bright ? 3.5 : 2.2;
      if (w) p.strokeRect(cx - w / 2, top, w, h);
      if (label) {
        const size = small ? (tall ? 14 : 21) : tall ? 17 : 25;
        p.font = "bold " + size + 'px "Malgun Gothic", sans-serif';
        p.textBaseline = "middle";
        p.textAlign = "center";
        const len = p.measureText(label).width + size * (small ? 0.54 : 1.25);
        const left = Math.max(4, Math.min(cx - len / 2, W - len - 4));
        p.beginPath();
        p.roundRect(left, top - size * 1.8, len, size * 1.8, 4);
        p.fillStyle = bright ? "#e7ffff" : "#112a43";
        p.fill();
        p.lineWidth = 1.6;
        p.strokeStyle = "#a8eaff";
        p.stroke();
        p.shadowBlur = 0;
        p.fillStyle = bright ? "#133652" : "#f3fcff";
        p.fillText(label, left + len / 2, top - size * 0.82);
      }
      p.restore();
    });
  }
  function drops(heavy = false) {
    p.save();
    p.strokeStyle = "#e7f7ff66";
    p.lineWidth = 1.4;
    p.beginPath();
    for (let i = 0; i < ((heavy ? 240 : 125) * W) / 1000; i++) {
      const y = ((random(i + 13) * 1100 + t * (710 + random(i + 5) * 490)) % 1100) - 65;
      const cx = (random(i) * W - y * 0.1 + W) % W;
      const len = (heavy ? 42 : 25) * (random(i + 8) + 0.4);
      p.moveTo(cx, y);
      p.lineTo(cx - 0.1 * len, y + len);
    }
    p.stroke();
    p.restore();
  }
  function display() {
    fill("#0b2038");
    const h = (cut === "closer" ? 655 : 550) * Math.min(1, W / 570);
    const cy = tall ? 400 : 405;
    glow(M, cy, h * 0.77, "#60b3d682");
    p.save();
    p.shadowBlur = 28;
    p.shadowColor = "#99e8ff";
    layer(cut === "touch" ? "worried" : "calm", M, cy - h / 2, h);
    p.restore();
    const sheen = p.createLinearGradient(0, 0, W, 620);
    sheen.addColorStop(0, "#dcf6ff4a");
    sheen.addColorStop(0.47, "#dff7ff08");
    sheen.addColorStop(0.49, "#fff0");
    sheen.addColorStop(1, "#4886af40");
    fill(sheen);
    p.lineWidth = 2;
    for (let i = 0; i < W / 9; i++) {
      const cx = random(i + 34) * W,
        cy = ((random(i + 11) * 1100 + t * random(i) ** 7 * 30) % 1100) - 40;
      const r = 1 + random(i + 42) * 6;
      p.beginPath();
      p.ellipse(cx, cy, r, r * 1.35, 0, 0, Math.PI * 2);
      p.fillStyle = "#05193263";
      p.fill();
      p.beginPath();
      p.arc(cx, cy, r, 0.32, 2.14);
      p.strokeStyle = "#b1e4f883";
      p.stroke();
    }
  }
  function bars(near: boolean) {
    const mode = doors[cut];
    const open =
      mode === "close"
        ? 1 - progress(1.2)
        : mode
          ? progress(1.45, cut === "sister" ? 0.7 : 0) *
            (mode === "both" && !reduced ? 1 - progress(1.2, 3.7) : 1)
          : 0;
    // 얼굴을 볼 때는 카메라를 창살에 바짝 댄다. 흐린 창살 두 개가 얼굴 양옆에만 남는다.
    if (near) {
      const half = tall ? 26 : 70;
      for (const side of [-1, 1]) {
        const cx = M + side * M * (0.93 + 0.25 * open);
        const g = p.createLinearGradient(cx - half, 0, cx + half, 0);
        g.addColorStop(0, "#1b243400");
        g.addColorStop(0.38, "#1b2434e0");
        g.addColorStop(0.62, "#1b2434e0");
        g.addColorStop(1, "#1b243400");
        p.fillStyle = g;
        p.fillRect(cx - half, 0, 2 * half, 1000);
      }
      return;
    }
    const edge = M * (1 - 0.94 * open);
    const h = Math.max(tall ? 1110 : 1260, W * 0.55),
      w = (h * 1080) / 862;
    const top = (tall ? 500 : 613) - h / 2;
    // 양쪽 문짝을 같은 거리만큼 민다. 눈을 막 뜬 동안에는 문도 흐리다.
    const blurred = cut === "eyes";
    p.save();
    for (const side of [1, -1]) {
      p.save();
      if (side === -1) {
        p.translate(W, 0);
        p.scale(-1, 1);
      }
      p.globalAlpha = blurred ? 0.5 : 0.12;
      p.drawImage(art.soft.leaf!, edge - w, top, w, h);
      p.globalAlpha = blurred ? 0 : cut === "empty" || cut === "finish" ? 0.63 : 0.46;
      p.drawImage(art.original.leaf, edge - w, top, w, h);
      p.restore();
    }
    p.restore();
  }
  function wide() {
    const { pair, man, kids } = placement(W, choice);
    const admit = cut === "admit",
      wait = cut === "wait";
    const frames = admit || wait || cut === "everyone";
    const fly = admit ? (reduced ? 0.21 : progress(2.8, 0.9)) : 0;
    const kh = kids.h * (1 + fly * 1.35);
    const kx = kids.x + fly * W * 0.07;
    const kfoot = kids.foot + fly * fly * 1170;
    const a = 1 - ease((fly - 0.59) / 0.41);
    const people = () => {
      stand("man", man.x, man.foot, man.h);
      stand("pair", pair.x, pair.foot, pair.h);
    };
    if (fly > 0.1) people();
    if (a > 0) stand("kids", kx, kfoot, kh, 0, a);
    if (fly <= 0.1) people();
    if (!frames) return;
    const on = (i: number) => (cut === "everyone" ? progress(0.48, 0.15 + i * 0.24) : 1);
    const dim = admit ? 0.36 : 1;
    box(
      pair.x - 0.132 * pair.h,
      pair.foot - pair.h * 1.01,
      0.265 * pair.h,
      pair.h * 1.02,
      wait ? "대기" : "외부인",
      on(0) * dim,
    );
    box(
      pair.x + 0.147 * pair.h,
      pair.foot - 0.775 * pair.h,
      0.27 * pair.h,
      pair.h * 0.79,
      wait ? "대기" : "외부인",
      on(1) * dim,
    );
    for (const [i, [fx, fy, rx, ry]] of pupils.entries()) {
      const top = kfoot - kh * (1 - fy + ry * 1.45);
      const cx = kx + (fx - 0.5) * kh * 1.491;
      const label = wait ? "대기" : "";
      box(cx, top, kh * rx * 3.28, kfoot - top - kh * i * 0.035, label, on(i + 2) * a, admit, true);
    }
    box(
      man.x,
      man.foot - 0.87 * man.h,
      0.39 * man.h,
      0.88 * man.h,
      wait ? "대기" : "외부인",
      on(8) * dim,
    );
  }
  function close(
    key: "sol" | "adult" | "haru" | "sixth" | "plead" | "shout",
    focus: number,
    tag = "",
  ) {
    const body = key === "haru" || key === "sixth";
    const move = cut === "back" ? progress(1.5) : 0;
    const h = body
      ? (key === "haru" ? 1750 : 2120) * Math.min(1, W / 760)
      : Math.min(
          key === "sol" ? 892 : 990,
          W * (key === "adult" ? 1.57 : key === "sol" ? 1.21 : 1.17),
        ) *
        (1 - 0.14 * move);
    const top = body
      ? tall
        ? 130
        : 55
      : key === "adult"
        ? 0
        : tall
          ? choice
            ? 46
            : 217
          : key === "sol"
            ? 40
            : 0;
    const y = top + move * (tall ? 80 : 118);
    layer(key, x, y, h, focus);
    if (y + h < 1000) {
      // 아래가 잘린 원화는 옷자락부터 자막의 남색으로 부드럽게 녹인다.
      const g = p.createLinearGradient(0, y + h * 0.81, 0, y + h);
      g.addColorStop(0, "#0c182d00");
      g.addColorStop(1, "#0c182d");
      fill(g);
    }
    if (tag) {
      const bw = body ? h * (key === "haru" ? 0.365 : 0.31) : h * (key === "sol" ? 0.76 : 0.46);
      const bh = body ? h * (key === "haru" ? 0.385 : 0.24) : h * (key === "sol" ? 0.67 : 0.52);
      const by = body ? y + 18 : y + h * (key === "sol" ? 0.198 : 0.17);
      box(x, by, bw, bh, tag);
    }
  }
  function pair() {
    const h = Math.min(cut === "two" || cut === "hall" ? 720 : 960, W * 1.39);
    const foot = h > 810 ? 1040 : tall ? 770 : 825;
    stand("pair", M, foot, h, cut === "know" || cut === "sister" ? 1 : 0);
    if (cut === "two" || cut === "sister") {
      box(
        M - 0.136 * h,
        foot - h,
        0.27 * h,
        h,
        cut === "sister" && (reduced || t > 0.65) ? "하루" : "외부인",
      );
      box(
        M + 0.146 * h,
        foot - h * 0.78,
        0.266 * h,
        0.78 * h,
        cut === "sister" ? "솔이" : "외부인",
      );
    }
  }
  function crowd() {
    const h = Math.min(460, W * 0.6);
    stand("kids", W * 0.59, 527, h * 0.58);
    stand("kids", W * 0.39, 667, h * 0.79);
    stand("kids", W * 0.54, 824, h);
  }
  function silhouette(cx: number, foot: number, h: number) {
    shadow(cx, foot, h * 0.24);
    p.save();
    p.translate(cx, foot);
    p.scale(h / 100, h / 100);
    p.fillStyle = "#203b58";
    p.beginPath();
    p.arc(0, -90, 10, 0, Math.PI * 2);
    p.fill();
    p.fill(
      new Path2D(
        "M-6 -81 Q-16 -81 -17 -72 L-19 -44 Q-16 -40 -13 -44 L-10 -65 L-10 -44 L-12 -2 Q-10 1 -4 -2 L0 -40 L5 -2 Q10 1 12 -2 L10 -44 L11 -65 L15 -42 Q20 -40 20 -44 L17 -72 Q16 -81 6 -81 Z",
      ),
    );
    p.restore();
  }
  function roster() {
    fill("#0d233ef5");
    const w = Math.min(W * 0.82, 926);
    for (let i = 0; i < 5; i++) {
      const y = 128 + i * 134;
      p.strokeStyle = "#a8eaffaa";
      p.lineWidth = 2;
      p.strokeRect(M - w / 2, y, w, 110);
      if (i === 2) continue;
      p.fillStyle = "#e7ffff";
      p.font = "bold 44px monospace";
      p.textAlign = "left";
      p.fillText(String(15 + i), M - w / 2 + 26, y + 69);
      p.fillStyle = "#91c6e1a1";
      for (let j = 0; j < 3; j++) p.fillRect(M - w / 2 + 125, y + 33 + j * 18, w - 168, 7);
    }
  }

  function outside() {
    const wideShot = [
      "wide",
      "everyone",
      "admit",
      "wait",
      "measure",
      "crowd",
      "empty",
      "chooseWide",
      "through",
      "alone",
      "leave",
      "watch",
      "teacher",
      "finish",
    ].includes(cut);
    const breath = cut === "chooseWide" ? 0.016 * (1 - Math.cos(t * 0.92)) : 0;
    const depth = tall && wideShot ? (choice ? 1.98 : 1.48) : 1.04;
    bg(
      "out",
      0.5,
      record ? 1.66 : depth + breath + (cut === "watch" ? 0.15 * zoom : 0),
      !record && !wideShot,
    );
    if (cut === "chooseWide") {
      p.save();
      p.translate(x, 400);
      p.scale(1 + breath, 1 + breath);
      p.translate(-x, -400);
    }
    switch (cut) {
      case "eyes":
      case "empty":
      case "finish":
        break;
      case "wide":
      case "everyone":
      case "chooseWide":
      case "wait":
      case "admit":
      case "measure":
        wide();
        if (cut === "measure") {
          const y = 118 + progress(2.7) * 472;
          p.fillStyle = "#defaff";
          p.fillRect(0, y, W, 3);
          for (let i = 0; i < W; i += 21) p.fillRect(i, y, 1.8, i % 105 ? 10 : 23);
        }
        break;
      case "two":
      case "pair":
      case "know":
      case "sister":
        pair();
        break;
      case "still":
      case "chooseHaru":
        close("haru", 0);
        break;
      case "focus":
        close("haru", progress(1.12));
        break;
      case "anonymous":
        close("haru", 0, "외부인");
        break;
      case "hold":
        close("haru", 0, "54%");
        break;
      case "chooseSol":
        close("sol", 0);
        break;
      case "call":
      case "back":
      case "sol":
        close("sol", 1);
        break;
      case "temperature":
      case "wet":
        close("sol", cut === "wet" ? 1 : progress(1.08), "37.8");
        break;
      case "fever":
        close("sol", 0, "38.9");
        break;
      case "pass":
        close("sol", 0, "98%");
        break;
      case "name":
        close("sol", 0, reduced || t > 0.55 ? "솔이" : "외부인");
        break;
      case "adult":
      case "chooseAdult":
      case "kim":
        close("adult", 0, cut === "kim" ? "김 아무개" : "");
        break;
      case "watch": {
        const h = (1 + zoom * 0.27) * Math.min(1530, W * 1.84);
        layer("man", M, 35 - zoom * 36, h);
        break;
      }
      case "leave": {
        const away = reduced ? 0.53 : progress(3.7);
        stand(
          "manBack",
          M + W * 0.19 * away,
          845 - 315 * away,
          774 - 490 * away,
          0,
          1 - ease((away - 0.62) / 0.38),
        );
        break;
      }
      case "through":
      case "alone": {
        const man = cut === "through",
          go = reduced ? 0.3 : progress(4, 0.45);
        const h = 774 * (1 + go * 1.56);
        const cx = M + (man ? 1 : -1) * W * (man ? 0.98 : 0.08) * go * go;
        if (man) stand("man", cx, 840 + go * 1120, h);
        else
          layer(
            "haru",
            cx,
            218 - go * 120,
            Math.min(1020, W * 1.83) + go * Math.min(690, W * 0.62),
          );
        break;
      }
      case "sixth":
      case "tall":
        close("sixth", cut === "tall" ? progress(1) : 0, "대기");
        break;
      case "crowd":
      case "waitLog":
        crowd();
        break;
      case "teacher": {
        const h = Math.min(990, W * 1.42);
        layer("teacher", M + 0.12 * h, tall ? 236 : 1000 - h, h);
        stand("cling", M - (tall ? 0.097 : 0.19) * h, tall ? 806 : 986, h * 0.61);
        break;
      }
      case "listLog":
        stand("cling", M, 716, 405);
        break;
      case "childLog":
        // 원화가 발목에서 끝나므로 같은 기록 색으로 보이는 두 아이 그림의 운동화를 잇는다.
        shadow(M - 14, 779, 112);
        p.drawImage(art.original.pair, 58, 1004, 105, 76, M - 74, 737, 57, 42);
        p.drawImage(art.original.pair, 164, 1004, 105, 76, M - 13, 737, 57, 42);
        layer("sixth", M, 185, 560);
        break;
      case "nameLog": {
        stand("man", M, 766, 660);
        p.fillStyle = "#d1dfeb";
        p.beginPath();
        p.ellipse(M + 17, 247, 25, 27, 0, 0, Math.PI * 2);
        p.fill();
        box(M, 102, 0, 0, "김 아무개");
        break;
      }
      case "past":
        silhouette(M - 94, 680, 505);
        silhouette(M + 70, 747, 312);
        break;
    }
    if (cut === "chooseWide") p.restore();
    if (record) {
      p.globalCompositeOperation = "color";
      fill("#527da2");
      p.globalCompositeOperation = "source-over";
      fill("#214a7266");
    } else drops(cut === "crowd" || cut === "chooseWide");
    if (!record || cut === "listLog") bars(!record && !wideShot && cut !== "eyes");
  }
  fill("#000");
  switch (cut) {
    case "dark":
      return;
    case "gate": {
      bg("gate", tall ? 0.478 : 0.5, 1.035 + 0.065 * zoom);
      const h = Math.min(1110, W * 1.28) * (1 + 0.075 * zoom);
      const cx = h * 0.155;
      layer("back", cx, 1020 - h, h);
      layer("cling", cx + h * 0.302, 1050 - h * 0.689, h * 0.689, 1);
      drops();
      break;
    }
    case "display":
    case "closer":
    case "touch":
      display();
      break;
    case "plead":
    case "shout":
    case "cold":
      bg("gate", 0.73, 1.37, true);
      close(cut === "cold" ? "sol" : cut, 1);
      drops();
      break;
    case "palm": {
      bg("palm", 0.617, 1);
      if (!reduced) {
        const spread = progress(2.5);
        glow(W * 0.54, 545, 74 + spread * W, "#99eaff");
        fill("#76c7ed", spread * 0.92);
        fill("#020612", progress(0.94, 2.5));
      }
      break;
    }
    case "roster":
      roster();
      break;
    case "truck":
      bg("truck", 0.492, 1.04);
      break;
    case "glass":
      bg("glass", 0.529, 1.02);
      break;
    case "hall":
      bg("hall", 0.51, 1.15);
      pair();
      break;
    default:
      outside();
  }
  if (!early) {
    const g = p.createRadialGradient(M, 460, Math.min(M * 0.65, 330), M, 490, Math.hypot(M, 520));
    g.addColorStop(0, "#589cdb10");
    g.addColorStop(0.72, "#2b70b635");
    g.addColorStop(1, "#164279a3");
    fill(g);
    p.strokeStyle = "#c7f2ffbb";
    p.lineWidth = 1.8;
    for (const side of [0, 1]) {
      const dx = side ? -1 : 1,
        cx = side ? W - 18 : 18;
      for (const y of [22, 978]) {
        p.beginPath();
        p.moveTo(cx + dx * 35, y);
        p.lineTo(cx, y);
        p.lineTo(cx, y + (y < 500 ? 35 : -35));
        p.stroke();
      }
    }
  }
  for (const show of labels) show();
  if (cut === "eyes") {
    const lid = 500 * (1 - progress(1.63));
    p.fillStyle = "#000";
    p.fillRect(0, 0, W, lid);
    p.fillRect(0, 1000 - lid, W, lid);
  }
}
