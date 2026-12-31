import { lines as lines2 } from "./story2";
import { lines as lines4 } from "./story4";
import { historySteps, lines, type Cut } from "./story";

type Pen = CanvasRenderingContext2D;

// 기록의 테두리와 글은 원화와 별도로 그려, 작은 화면에서도 흐려지지 않는다.
export function screen(
  p: Pen,
  cut: Cut | "hallFields" | "storage" | "viewers" | "template" | "tomorrow",
  W: number,
  progress: (seconds: number, start?: number) => number,
) {
  const w = Math.min(1020, W * 0.86);
  const left = (W - w) / 2;
  const size = Math.min(35, w / 21);
  const blue = "#9ce0f5",
    white = "#effcff";
  function text(value: string, x: number, y: number, color = white, px = size) {
    p.font = "600 " + px + 'px "Malgun Gothic", monospace';
    p.fillStyle = color;
    p.fillText(value, x, y);
  }
  p.save();
  p.textAlign = "left";
  p.textBaseline = "middle";
  p.lineWidth = 2;
  p.strokeStyle = "#83cfee9e";
  p.translate(left, 0);
  if (cut === "erase") {
    const gap = 10,
      width = (w - gap * 2) / 3,
      height = width * 0.65;
    const y = 422 - height / 2;
    for (let i = 0; i < 3; i++) {
      const x = i * (width + gap);
      p.strokeRect(x, y, width, height);
      p.globalAlpha = 1 - progress(1.4, 0.55 + i * 0.6);
      p.fillStyle = "#8edbfb55";
      p.fillRect(x + 5, y + 5, width - 10, height - 10);
      p.fillStyle = blue;
      for (let j = 1; j < 26; j++) {
        const h = (0.07 + 0.42 * Math.sin(j * 15.2 + i) ** 4) * height;
        p.fillRect(x + (width * j) / 27, 422 - h / 2, width / 65, h);
      }
      p.globalAlpha = 1;
    }
    for (let i = 0; i < 4; i++) {
      p.textAlign = i === 3 ? "right" : i === 0 ? "left" : "center";
      text("8:" + (52 + i), (w * i) / 3, y + height + size * 1.45, blue);
    }
  } else if (cut === "template") {
    // 안내문의 두 동그라미 자리는 입력할 수 있는 두 칸으로만 표시한다.
    const rows = lines2.template.text.split(/ (?=본 사람은)/);
    const px = Math.min(44, w / 17);
    p.translate(0, 276);
    p.fillStyle = "#81c4ed13";
    p.fillRect(0, 0, w, 270);
    p.strokeRect(0, 0, w, 270);
    rows.forEach((row, i) => {
      let x = px * 0.88;
      const y = 86 + i * 98;
      for (const word of row.split(/(○+)/)) {
        if (!word) continue;
        if (word.startsWith("○")) {
          const len = px * (word.length + 0.9);
          p.fillStyle = "#b2ebff26";
          p.fillRect(x, y - px * 0.73, len, px * 1.42);
          p.strokeRect(x, y - px * 0.73, len, px * 1.42);
          x += len + px * 0.14;
        } else {
          text(word, x, y, white, px);
          x += p.measureText(word).width;
        }
      }
    });
  } else if (cut === "storage" || cut === "viewers") {
    const rows = [
      ...lines2.storage.text.split(". ").map((s, i) => (i ? s : s + ".")),
      lines2.viewers.text,
    ];
    for (const [i, value] of rows.entries()) {
      if (i === 2 && cut === "storage") break;
      const y = 222 + i * 160;
      p.fillStyle = "#75bce717";
      p.fillRect(0, y, w, 130);
      p.strokeRect(0, y, w, 130);
      const split = value.indexOf(":") + 1;
      text(value.slice(0, split), size, y + 42, blue);
      text(value.slice(split + 1), size, y + 91, white, size * 1.13);
    }
  } else if (
    cut === "hallFields" ||
    cut === "fields" ||
    cut === "questionField" ||
    cut === "unchecked"
  ) {
    const memo = cut === "unchecked",
      reply = cut === "questionField";
    const rows =
      cut === "hallFields"
        ? ([
            ["누구", ""],
            ["어디", ""],
            ["판정", "수업 중 복도"],
          ] as const)
        : ([
            ["누구", "지우, 외부인 2명"],
            ["어디", "복도"],
            ["판정", "외부인 기록과 일치"],
          ] as const);
    const top = memo ? 132 : 203,
      split = w * 0.27,
      pad = size * 0.88;
    const extra = reply ? 1.67 * size : 0;
    for (const [i, [name, value]] of rows.entries()) {
      const y = top + i * 145 + (i ? extra : 0);
      const height = 125 + (i ? 0 : extra);
      p.fillStyle = "#569bc737";
      p.fillRect(0, y, split, height);
      p.strokeRect(0, y, w, height);
      text(name, pad, y + height / 2, blue);
      text(value, split + pad, y + 62);
      if (!i && reply) text(lines.unanswered.text, split + pad, y + 62 + extra, blue);
    }
    if (memo) {
      const y = top + 455;
      p.strokeRect(0, y, w, 146);
      text("임시 메모", pad, y + 42, blue);
      text("확인한 사람", pad, y + 100);
      p.setLineDash([8, 6]);
      p.strokeRect(w * 0.42, y + 75, w * 0.52, 50);
    }
  } else {
    // 4장에서는 같은 기록 화면에 다음 정리 시각 한 줄만 남는다.
    const rows = cut === "tomorrow" ? ([cut] as const) : historySteps;
    const current = rows.findIndex((step) => step === cut);
    for (const [i, step] of rows.entries()) {
      if (i > current) break;
      const y = step === "tomorrow" ? 419 : 145 + 99 * i;
      const active = i === current;
      const recommend = step === "recommend";
      const offset = size * 1.3;
      const value = step === "tomorrow" ? lines4.tomorrow.text : lines[step].text;
      // 긴 기록은 세로 화면에서도 칸 안에 들어오게 줄인다.
      p.font = "600 " + size * (recommend ? 1.26 : 1) + 'px "Malgun Gothic", monospace';
      const fit = Math.min(1, (w - offset * 1.5) / p.measureText(value).width);
      p.fillStyle = active ? "#5ba2dc35" : "#75bce711";
      p.fillRect(0, y - 39, w, 78);
      p.fillStyle = active ? white : "#7eb2cd98";
      p.fillRect(0, y - 39, 4, 78);
      text(
        value,
        offset,
        y,
        recommend ? white : active ? "#cef7ff" : "#afd3e6",
        size * (recommend ? 1.26 : 1) * fit,
      );
      if (step === "approval") {
        const mask = offset + p.measureText("승인: ").width;
        p.fillStyle = "#0b203a";
        p.fillRect(mask, y - size * 0.73, size * 8, size * 1.46);
        p.strokeStyle = "#6688a188";
        p.beginPath();
        for (let j = 0; j < 15; j++) {
          const x = mask + size * j * 0.52;
          p.moveTo(x, y + size * 0.65);
          p.lineTo(x + size * 0.62, y - size * 0.65);
        }
        p.stroke();
      }
    }
  }
  p.restore();
}

// 말풍선 안에는 하나의 파형만 둔다. 열어도 번호나 대사는 보이지 않는다.
export function message(p: Pen, W: number, cut: Cut, open: number, travel: number) {
  const tall = W <= 1000;
  const sending = cut === "tell";
  const w = Math.min(490, W * (sending ? 0.4 : 0.66));
  const x = sending ? W * (tall ? 0.28 : 0.25) : W / 2;
  const y = sending && tall ? 590 : 420;
  p.save();
  p.translate(x, y);
  p.scale(w / 400, w / 400);
  p.lineWidth = 3;
  p.strokeStyle = "#b8edff";
  p.fillStyle = "#113553ee";
  p.beginPath();
  p.roundRect(-200, -116, 400, 232, 28);
  p.fill();
  p.stroke();
  p.fillStyle = "#123653";
  p.beginPath();
  p.moveTo(-116, 113);
  p.lineTo(-129, 161);
  p.lineTo(-54, 113);
  p.fill();
  p.stroke();
  if (cut !== "emptied") {
    p.fillStyle = "#92d9f655";
    p.beginPath();
    p.moveTo(-190, -107);
    p.lineTo(0, 8 - 260 * open);
    p.lineTo(190, -107);
    p.fill();
    p.stroke();
    p.translate((travel * 400 * W * (tall ? 0.35 : 0.4)) / w, -travel * (tall ? 480 : 110));
    p.globalAlpha = 1 - travel ** 3;
    p.fillStyle = "#102844";
    p.strokeStyle = "#aff1ff";
    p.beginPath();
    p.roundRect(-86, -37, 172, 86, 32);
    p.fill();
    p.stroke();
    p.fillStyle = "#c4f6ff";
    for (let i = -5; i <= 5; i++) {
      const h = 12 + 41 * Math.cos(i * 0.8) ** 4;
      p.fillRect(i * 12 - 3, 6 - h / 2, 6, h);
    }
  }
  p.restore();
}
