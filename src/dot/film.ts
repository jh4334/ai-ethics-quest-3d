import { pupils, type Art, type Picture } from "./art";
import { screen, message } from "./screens";
import { placement, doors } from "./layout";
import { temperature, type Cut } from "./story";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => {
  const a = clamp(v);
  return a * a * (3 - 2 * a);
};
const random = (i: number) => Math.abs(Math.sin(i * 384.32) * 381.25) % 1;
type Focus = number | readonly [number, number];

// 높이를 기준으로 종이 겹을 놓는다. 네모와 이름표는 창살과 비를 그린 뒤 마지막에 붙인다.
export function frame(
  p: CanvasRenderingContext2D,
  art: Art,
  ms: number,
  reduced: boolean,
  record = false,
  outside = false,
) {
  const { width, height } = p.canvas;
  const W = (1000 * width) / height,
    M = W / 2,
    tall = W <= 1000;
  const t = reduced ? 0 : ms / 1000;
  // 움직임이 끝나면 자막을 읽는 동안 같은 그림을 계속 그리지 않는다.
  let moving = false;
  function progress(duration: number, start = 0) {
    if (reduced) return 1;
    if (t < start + duration) moving = true;
    return ease((t - start) / duration);
  }
  const labels: (() => void)[] = [];
  p.setTransform(height / 1000, 0, 0, height / 1000, 0, 0);
  function fill(color: string | CanvasGradient, alpha = 1) {
    p.globalAlpha = alpha;
    p.fillStyle = color;
    p.fillRect(0, 0, W, 1000);
    p.globalAlpha = 1;
  }
  function layer(key: Picture, cx: number, top: number, h: number, focus: Focus = 0, alpha = 1) {
    const image = art.original[key],
      w = (h * image.width) / image.height;
    p.globalAlpha = alpha;
    p.drawImage(image, cx - w / 2, top, w, h);
    const opacity = art.chapter >= 3 || key === "minseo" || key === "minseoSmile" ? 1 : 0.91;
    function overlay(soft: HTMLCanvasElement | undefined, amount: number) {
      if (soft && amount < 1) {
        p.globalAlpha = alpha * (1 - amount) * opacity;
        p.drawImage(soft, cx - w / 2, top, w, h);
      }
    }
    overlay(art.others[key], typeof focus === "number" ? 0 : focus[1]);
    overlay(art.soft[key], typeof focus === "number" ? focus : focus[0]);
    p.globalAlpha = 1;
    return w;
  }
  function bg(key: Picture, focus = 0.5, scale = 1.03, blur = false) {
    const im = blur ? art.soft[key]! : art.original[key];
    const h = Math.max(1000, (W * im.height) / im.width) * scale,
      w = (h * im.width) / im.height;
    const high = key === "out" && (record || (tall && scale > 1.3));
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
    if (opacity > 0) {
      p.globalAlpha = opacity;
      if (key === "kids")
        pupils.forEach(([fx], i) =>
          shadow(cx + (fx - 0.5) * h * 1.49, foot - h * i * 0.035, h * 0.118),
        );
      else if (key === "pair") {
        shadow(cx - 0.135 * h, foot, h * 0.14);
        shadow(cx + 0.14 * h, foot, h * 0.137);
      } else if (key === "listen") shadow(cx + h * 0.113, foot, h * 0.21);
      else shadow(cx, foot, h * 0.26);
      p.globalAlpha = 1;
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
  function silhouette(cx: number, foot: number, h: number, color = "#203b58") {
    shadow(cx, foot, h * 0.24);
    p.save();
    p.translate(cx, foot);
    p.scale(h / 100, h / 100);
    p.fillStyle = color;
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
  // 가로로 멀리 떨어진 얼굴과 손은 함께 남긴다. 세로에서는 원화의 위아래 여백만 늘린다.
  function picture(
    key: Picture,
    h: number,
    cx: number,
    top: number,
    focus: Focus = 0,
    natural = false,
  ) {
    const im = art.original[key];
    const w = (h * im.width) / im.height;
    const left = Math.max(W - w, Math.min(0, cx - w / 2));
    top = Math.max(Math.min(0, 1000 - h), Math.min(Math.max(0, 1000 - h), top));
    const edge = art.edges[key];
    if (edge && h < 1000) {
      if (top > 0) p.drawImage(edge, 0, 0, 384, 192, left, 0, w, top + 1);
      if (top + h < 1000) p.drawImage(edge, 0, 192, 384, 192, left, top + h - 1, w, 1001 - top - h);
    }
    layer(key, left + w / 2, top, h, focus);
    if (edge && edge.height > 384 && h < 1000) {
      const band = Math.min(h * 0.075, 42);
      if (top > 0) p.drawImage(edge, 0, 384, 384, 64, left, top - 1, w, band);
      if (top + h < 1000) p.drawImage(edge, 0, 448, 384, 64, left, top + h + 1 - band, w, band);
    }
    if (h < 1000 && !natural) {
      const g = p.createLinearGradient(0, 0, 0, 1000);
      g.addColorStop(0, "#1023439e");
      g.addColorStop(top / 1000, "#10234300");
      g.addColorStop((top + h) / 1000, "#10234300");
      g.addColorStop(1, "#102343ce");
      fill(g);
    }
    return { left, top, w, h };
  }
  // 원화에서 볼 위치와 화면에서 그 지점이 올 자리를 따로 정한다.
  function shot(key: Picture, height: number, fx = 0.5, fy = 0.5, cy = 430, focus: Focus = 0) {
    const ratio = art.original[key].width / art.original[key].height;
    const h = Math.max(height, W / ratio);
    return picture(key, h, M + (0.5 - fx) * h * ratio, cy - fy * h, outside ? 1 : focus, outside);
  }
  function notebook(addedLine?: string) {
    const f = shot("notebook", Math.min(1000, W * 0.99), 0.503, 0.49, 422);
    p.save();
    p.font = 0.074 * f.h + 'px "Nanum Pen Script", "Gungsuh", cursive';
    p.fillStyle = "#273752";
    p.textBaseline = "alphabetic";
    p.textAlign = "left";
    const x = f.left + 0.34 * f.w;
    const notes = ["금요일 5시,", "창고,", "하루·솔 확인서"];
    if (addedLine) notes.push(addedLine);
    for (const [i, line] of notes.entries()) {
      const y = f.top + (0.35 + 0.126 * i) * f.h;
      const shown = addedLine ? (i < 3 ? 1 : progress(1.4, 0.2)) : progress(0.68, 0.2 + 0.8 * i);
      p.save();
      p.beginPath();
      p.rect(x - 2, y - f.h * 0.1, f.w * 0.37 * shown, f.h * 0.124);
      p.clip();
      p.fillText(line, x, y, f.w * 0.36);
      p.restore();
    }
    p.restore();
  }
  function nightScreen() {
    fill("#06152b");
    glow(M, 410, Math.max(M, 580), "#2251839a");
  }

  function finish(dot = true, blue = record) {
    if (blue) {
      p.globalCompositeOperation = "color";
      fill("#527da2");
      p.globalCompositeOperation = "source-over";
      fill("#214a7266");
    }
    if (dot) {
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

    return moving;
  }
  return {
    W,
    M,
    tall,
    t,
    progress,
    fill,
    layer,
    bg,
    glow,
    shadow,
    stand,
    labels,
    box,
    silhouette,
    picture,
    shot,
    notebook,
    nightScreen,
    finish,
  };
}

export function draw(
  p: CanvasRenderingContext2D,
  art: Art,
  cut: Cut,
  ms: number,
  reduced: boolean,
) {
  const choice = cut.startsWith("choose");
  const record = cut.endsWith("Log") || cut === "past";
  const beyond = cut === "delivery" || cut === "rear" || cut === "three";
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
  const {
    W,
    M,
    tall,
    t,
    progress,
    fill,
    layer,
    bg,
    glow,
    shadow,
    stand,
    labels,
    box,
    silhouette,
    picture,
    nightScreen,
    finish,
  } = frame(p, art, ms, reduced, record);
  let moving = false;
  const x = choice && !tall ? W * 0.25 : M;
  const zoom = () => (reduced ? 0 : progress(6));
  function drops(heavy = false) {
    moving = !reduced;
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
    moving = !reduced;
    fill("#0b2038");
    const h = (cut === "closer" ? 655 : 550) * Math.min(1, W / 570);
    const cy = tall ? 400 : 405;
    glow(M, cy, h * 0.77, "#60b3d682");
    p.save();
    p.shadowBlur = 28;
    p.shadowColor = "#99e8ff";
    layer("calm", M, cy - h / 2, h);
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
        : cut === "together"
          ? 1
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
      p.globalAlpha = blurred ? 0 : cut === "empty" || cut === "listLog" ? 0.63 : 0.46;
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

  function backDoor() {
    bg("rear", 0.646, 1.19);
    if (cut === "delivery") return;
    const walk = progress(3.5);
    const h = Math.min(441, W * 0.74) * (1 - 0.26 * walk);
    const cx = tall ? W * (0.35 + 0.035 * walk) : W * (0.59 + 0.023 * walk);
    const foot = 838 - walk * 118;
    if (cut === "three") sixthGrader(cx + h * 0.53, foot - 7, h * 1.12, 1);
    stand("pair", cx, foot, h, 1);
  }
  // 6학년 원화는 발목에서 끝나므로 같은 그림체의 운동화를 발밑에 잇는다.
  function sixthGrader(cx: number, foot: number, h: number, focus: number) {
    const unit = h / 594;
    shadow(cx - unit * 14, foot, unit * 112);
    p.drawImage(
      art.original.pair,
      58,
      1004,
      105,
      76,
      cx - 74 * unit,
      foot - 42 * unit,
      57 * unit,
      42 * unit,
    );
    p.drawImage(
      art.original.pair,
      164,
      1004,
      105,
      76,
      cx - 13 * unit,
      foot - 42 * unit,
      57 * unit,
      42 * unit,
    );
    layer("sixth", cx, foot - h, 560 * unit, focus);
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
      "together",
      "turn",
      "leave",
      "watch",
      "teacher",
    ].includes(cut);
    const breath = cut === "chooseWide" ? 0.016 * (1 - Math.cos(t * 0.92)) : 0;
    const depth = tall && wideShot ? (choice ? 1.98 : 1.48) : 1.04;
    bg(
      "out",
      0.5,
      record ? 1.66 : depth + breath + (cut === "watch" ? 0.15 * zoom() : 0),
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
      case "listLog":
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
        close("sol", cut === "wet" ? 1 : progress(1.08), temperature);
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
        const h = (1 + zoom() * 0.27) * Math.min(1530, W * 1.84);
        layer("man", M, 35 - zoom() * 36, h);
        break;
      }
      case "turn":
      case "leave": {
        const away = reduced ? 0.53 : progress(3.7);
        const together = cut === "turn";
        if (together) stand("pair", W * 0.244, 803, Math.min(635, W * 0.73));
        stand(
          "manBack",
          W * (together ? 0.72 : 0.5) + W * 0.12 * away,
          845 - 315 * away,
          Math.min(774, W * 0.91) * (1 - 0.61 * away),
          0,
          1 - ease((away - 0.62) / 0.38),
        );
        break;
      }
      case "together":
        stand("pair", M, 809, Math.min(674, W * 1.18));
        break;
      case "through": {
        const go = reduced ? 0.3 : progress(4, 0.45);
        const h = Math.min(774, W * 1.17) * (1 + go * 1.56);
        stand("man", M + W * 0.98 * go * go, 840 + go * 1120, h);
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

      case "childLog":
        sixthGrader(M, 779, 594, 0);
        break;
      case "nameLog": {
        stand("man", M, 766, 660);
        box(M, 102, 0, 0, "김 아무개");
        break;
      }
    }
    if (cut === "chooseWide") p.restore();
    if (!record) drops(cut === "crowd" || cut === "chooseWide");
    if (!record || cut === "listLog") bars(!record && !wideShot && cut !== "eyes");
  }

  function jiwooAndPair() {
    // 16:9 원화 왼쪽 아래의 바구니를 피하고, 선택지 위에도 바닥이 보이도록 잡는다.
    const hallH = Math.max(1000, W * 0.98) * (choice && tall ? 1.42 : 1.05);
    const hallW = (hallH * art.original.hallway.width) / art.original.hallway.height;
    const floorY = choice && tall ? 368 : 580;
    p.drawImage(
      art.original.hallway,
      Math.max(W - hallW, W * (choice && !tall ? 0.28 : 0.5) - hallW * 0.68),
      Math.min(0, Math.max(1000 - hallH, floorY - hallH * 0.51)),
      hallW,
      hallH,
    );
    const available = choice && !tall ? W * 0.51 : W;
    // 세로 화면의 선택지 위에서는 머리와 이름표가 잘리지 않을 만큼만 키운다.
    const size = Math.min(choice && tall ? 412 : 668, available * 0.728);
    const foot = choice && tall ? 468 : tall ? 742 : 826;
    const bright = cut === "send";
    const shift = cut === "guide" ? progress(2.2) : 0;
    const jx = available * ((tall || choice ? 0.272 : 0.32) - (tall ? 0.041 : 0.063) * shift);
    const pairX = available * (tall || choice ? 0.706 : 0.662);
    stand("listen", jx, foot, size * 0.985);
    stand("pair", pairX, foot, size);
    const extra = cut === "unanswered";
    const mark = foot - size * 1.01;
    const center = jx + size * 0.084;
    box(center, mark, size * 0.36, size * 1.02, extra ? "답하지 않음" : "지우", 1, bright);
    if (extra) box(center, mark - (tall ? 31 : 45), 0, 0, "지우");
    box(pairX - 0.134 * size, mark, 0.26 * size, size * 1.02, "외부인", 1, bright);
    box(pairX + 0.141 * size, foot - size * 0.78, 0.265 * size, 0.79 * size, "외부인", 1, bright);
    if (cut === "memo") {
      labels.push(() => {
        const tagW = tall ? 98 : 155;
        const tagH = tall ? 36 : 58;
        const l = Math.min(W - tagW - 12, pairX + 0.04 * size);
        const y = mark - tagH - 8;
        p.save();
        p.translate(l, y);
        p.fillStyle = "#ffedbb";
        p.beginPath();
        p.moveTo(0, 0);
        p.lineTo(tagW, 0);
        p.lineTo(tagW, tagH - 13);
        p.lineTo(tagW - 13, tagH);
        p.lineTo(0, tagH);
        p.closePath();
        p.fill();
        p.fillStyle = "#d9ad5b";
        p.fillRect(tagW - 13, tagH - 13, 13, 13);
        p.fillStyle = "#253c54";
        p.textBaseline = "middle";
        p.textAlign = "center";
        p.font = "bold " + (tall ? 16 : 25) + 'px "Malgun Gothic", sans-serif';
        p.fillText("임시 메모", tagW / 2 - 3, tagH / 2);
        p.restore();
      });
    }
  }
  function bed() {
    const wideH = Math.max((W * 9) / 16, Math.min(1000, W * 0.597));
    const q = cut === "temp" ? 1 : cut === "bed" ? progress(4.5) : 0;
    const h = wideH + (Math.max(W * 1.38, 1450) - wideH) * q;
    const frame = picture(
      "infirmary",
      h,
      (h * 8) / 9 - ((wideH * 16) / 9 - W) * 0.46 * (1 - q),
      (1 - q) * ((1000 - wideH) * 0.42 + wideH * 0.63) + q * 464 - h * 0.63,
    );
    if (cut === "temp")
      box(frame.left + frame.w * 0.101, frame.top + h * 0.53, h * 0.17, h * 0.177, temperature);
  }
  function childInBed() {
    const choosing = cut === "chooseSecret";
    const sitting = cut === "sit" || cut === "nervous" || cut === "pause";
    const key = sitting
      ? "sit"
      : cut === "smile"
        ? "smile"
        : cut === "blanket" || choosing
          ? "blanket"
          : "whisper";
    const near =
      cut === "nearer" || cut === "nervous"
        ? progress(3.3)
        : ["number", "confide", "pause"].includes(cut)
          ? 1
          : 0;
    const h =
      Math.max((W * 9) / 16, tall ? Math.min(W * 1.76, 930) : 1000) *
      (choosing ? (tall ? 0.8 : 1.53) : 1 + 0.104 * near);
    const cy = choosing && tall ? 274 : 446;
    const focus = cut === "whisper" || cut === "nearer" ? 0 : cut === "number" ? progress(1.12) : 1;
    const dx = sitting ? 0.079 : key === "whisper" ? 0.012 : 0;
    const fy = sitting ? 0.388 : key === "whisper" ? 0.432 : 0.506;
    picture(key, h, x + (dx * h * 16) / 9, cy - fy * h, focus);
  }
  function sittingPupil(alpha: number) {
    p.save();
    p.globalAlpha = alpha;
    p.translate(W * (tall ? 0.46 : 0.585), 754);
    p.scale(tall ? 2.4 : 3, tall ? 2.4 : 3);
    p.fillStyle = "#193b59";
    p.beginPath();
    p.arc(-12, -79, 16, 0, 2 * Math.PI);
    p.fill();
    p.fill(
      new Path2D(
        "M-21 -64 Q-4 -68 0 -53 L9 -36 L20 -39 Q30 -39 31 -30 L37 -6 Q49 -3 44 2 L28 2 L19 -24 L12 -23 L13 -3 Q21 2 17 5 L2 5 L-3 -19 Q-28 -11 -30 -26 L-29 -53 Q-29 -61 -21 -64",
      ),
    );
    p.restore();
  }
  fill("#000");
  switch (cut) {
    case "dark":
      return false;
    case "gate": {
      bg("gate", tall ? 0.478 : 0.5, 1.035 + 0.065 * zoom());
      const h = Math.min(1110, W * 1.28) * (1 + 0.075 * zoom());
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
    case "shoebag":
      bg("shoebag", 0.5, 1);
      break;
    case "past":
      bg("hallway", 0.68);
      silhouette(tall ? M : W * 0.6, 780, 522);
      break;
    case "delivery":
    case "rear":
    case "three":
      backDoor();
      break;
    case "glass":
    case "here":
      bg("glass", 0.529, 1.02 + (cut === "here" ? 0.36 * zoom() : 0));
      break;
    case "hall":
      bg("hall", 0.51, 1.2);
      pair();
      break;
    case "patrol": {
      const move = progress(3.4);
      bg("corner", 0.42, 1.015 + 0.035 * zoom());
      const h = Math.min(472, W * 0.685);
      layer(
        "silhouette",
        tall ? W * (0.278 + 0.42 * move) : W * (0.18 + 0.324 * move),
        799 - h,
        h,
        1,
        0.38,
      );
      break;
    }
    case "hush":
      bg("floor", 0.198, 1.01 + 0.118 * zoom());
      break;
    case "cane":
    case "reach":
    case "hands": {
      const hands = cut === "hands";
      const approach = cut === "reach" ? progress(3.6) : 0;
      const h =
        Math.max((W * 9) / 16, Math.min(1000, W * (hands ? 1.03 : 0.7))) * (1 + 0.25 * approach);
      picture(
        hands ? "hands" : "cane",
        h,
        M + h * (hands ? 0.012 : 0.04 + 0.19 * approach),
        422 - h * (hands ? 0.51 : 0.597),
      );
      break;
    }
    case "thanks":
    case "steps":
    case "protest":
    case "ask":
    case "answer":
    case "refuse": {
      bg("hall", 0.58, 1.4);
      const focus =
        cut === "ask" || cut === "thanks"
          ? 0
          : cut === "answer" || cut === "steps"
            ? progress(1.14)
            : 1;
      const h = Math.min(985, W * 1.25);
      const y = tall ? 409 - h * 0.48 : 1000 - h;
      layer("jiwoo", M + h * 0.033, y, h, focus);
      if (y + h < 1000) {
        const fade = p.createLinearGradient(0, y + h * 0.75, 0, y + h);
        fade.addColorStop(0, "#14234300");
        fade.addColorStop(1, "#142343");
        fill(fade);
      }
      break;
    }
    case "noticed":
    case "chooseRecord":
    case "send":
    case "guide":
    case "memo":
    case "unanswered":
      jiwooAndPair();
      break;
    case "sendLog":
    case "askLog":
    case "memoLog":
    case "certain":
      bg("hallway", 0.805, 1.42);
      if (cut === "certain") layer("pair", M, tall ? 123 : 88, Math.min(1140, W * 1.68), 1);
      else stand("pair", M, 789, Math.min(668, W * 1.16));
      break;
    case "later":
      bg("hallway", 0.808, 1.5);
      stand("listen", M - 0.061 * Math.min(W, 790), 816, Math.min(759, W * 1.22));
      break;
    case "erasedAdult":
      bg("hall", 0.5, 1.2);
      stand("manBack", M, 754, Math.min(576, W * 1.1), 0, reduced ? 1 : 1 - progress(3, 0.7));
      break;
    case "stairs":
      bg("stairs", 0.64, 1.22);
      sittingPupil(reduced ? 1 : 1 - progress(3, 0.7));
      break;
    case "eraseLog":
      nightScreen();
      break;
    case "fields":
    case "unchecked":
    case "questionField":
    case "erase":
    case "search":
    case "friday":
    case "reason":
    case "recommend":
    case "checked":
    case "approval":
    case "nextFriday":
      nightScreen();
      screen(p, cut, W, progress);
      break;
    case "infirmary":
    case "bed":
    case "temp":
    case "secretLog":
      bed();
      break;
    case "whisper":
    case "nearer":
    case "number":
    case "confide":
    case "blanket":
    case "chooseSecret":
    case "smile":
    case "sit":
    case "nervous":
    case "pause":
      childInBed();
      break;
    case "stops": {
      // 이쪽을 보는 눈에서 멈춘다. 속삭이던 입은 화면 아래로 보낸다.
      const h = Math.min(3750, W * 2.73);
      const eyes = tall ? 516 : 466;
      picture("whisper", h, M + 0.023 * h, eyes - h * 0.415, 1);
      const fade = p.createLinearGradient(0, eyes + h * 0.047, 0, eyes + h * 0.098);
      fade.addColorStop(0, "#16294500");
      fade.addColorStop(1, "#162945");
      fill(fade);
      break;
    }
    case "desk": {
      const h = Math.max(1340, W * 0.814);
      picture("infirmary", h, M - (0.315 * h * 16) / 9, -108);
      break;
    }
    case "nurse":
    case "tell": {
      // 책상에 서 있는 원래 선생님이 한 번 더 보이지 않도록 왼쪽 커튼 쪽을 잡는다.
      const h = Math.max(1440, W * 1.42);
      p.drawImage(art.room!, 0, 500 - h * 0.44, (h * 16) / 9, h);
      const telling = cut === "tell";
      const actorH = Math.min(telling ? 876 : 979, W * (telling ? 1.19 : 1.78));
      const bottom = tall && telling ? 740 : 1000;
      layer("nurse", telling ? W * (tall ? 0.618 : 0.72) : M, bottom - actorH, actorH);
      if (bottom < 1000) {
        const fade = p.createLinearGradient(0, bottom - 148, 0, bottom);
        fade.addColorStop(0, "#13244300");
        fade.addColorStop(1, "#132443");
        fill(fade);
      }
      if (telling) message(p, W, cut, progress(1.12), reduced ? 0.48 : progress(1.85, 0.68));
      break;
    }
    case "heard":
    case "emptied":
      nightScreen();
      message(p, W, cut, 0, 0);
      break;
    case "bell":
    case "summary":
    case "night":
    case "end":
      bg("sunset", 0.503, 1.2);
      if (cut !== "bell") fill(cut === "night" ? "#051936b3" : "#07162bb5");
      break;
    case "grandma":
    case "hospital": {
      const h = Math.max((W * 9) / 16, Math.min(1000, W * 0.948));
      picture(
        "grandma",
        h,
        M - 0.026 * h,
        (1000 - h) * 0.54,
        cut === "grandma" ? progress(1.2) : 1,
      );
      break;
    }
    case "announce":
      bg("out", 0.5, 1.03);
      break;
    default:
      outside();
  }
  const lid = cut === "eyes" ? 500 * (1 - progress(1.63)) : 0;
  const active = finish(!early && !beyond, record || cut === "stairs" || cut === "erasedAdult");
  if (lid) {
    p.fillStyle = "#000";
    p.fillRect(0, 0, W, lid);
    p.fillRect(0, 1000 - lid, W, lid);
  }
  return active || moving;
}
