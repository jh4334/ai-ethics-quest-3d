import { img } from "@/haru/img";
import { lastNotice, notice, outsiderCount } from "./ch1";
import type { Ctx, Scene, Line } from "./types";

export function boardAt(c: Ctx, phase: string, idx: number, line: Line | undefined) {
  if (phase === "intro" && line?.say === notice)
    return ["지난 금요일 정리 13건 완료.", "승인: 정보 도우미."];
  if (phase === "finale" && idx === 1) return ["오늘의 외부인", outsiderCount(c.m) + "명"];
  if (phase === "finale" && line?.say === lastNotice)
    return ["지난 금요일 정리 13건.", "다음 정리: 이번 주 금요일."];
  return undefined;
}

export function dotArrived(c: Ctx, phase: string, lines: Line[], idx: number) {
  if (phase === "stop") return c.l.picks.at(-1) === "call";
  return (
    phase === "reply" &&
    c.l.picks.at(-1) === "give" &&
    lines.slice(0, idx).some((line) => line.who === "지우")
  );
}

export type Shadow = "turnBack" | "enter" | "umbrella" | "seated";
export function shadowAt(
  scene: Scene | undefined,
  c: Ctx,
  phase: string,
  idx: number,
  round: number,
): Shadow | undefined {
  const { l, m } = c;
  const sc = scene?.id;
  if (sc === "1-1") {
    if (phase === "reply" && round === 0 && l.picks[0] === "rule" && idx === 2) return "turnBack";
    if (phase === "end" && l.end === "e" && idx === 3 && m.flags.includes("strangerIn"))
      return "enter";
  }
  if (sc === "1-2") {
    if (phase === "end" && l.end === "b" && idx >= 2) return "seated";
    if (
      (phase === "stop" || phase === "stopPick") &&
      m.flags.includes("strangerIn") &&
      scene?.paths?.find((p) => p.id === l.path)?.stops[l.stop]?.umbrella
    )
      return "umbrella";
  }
  return undefined;
}

type Pen = CanvasRenderingContext2D;
// 종이 그림자는 얼굴을 그리지 않고 옷과 소품의 윤곽만 남긴다.
export function shadowPaper(p: Pen, seated: boolean) {
  const shape = (color: string, path: string) => {
    p.fillStyle = color;
    p.fill(new Path2D(path));
  };
  const circle = (x: number, y: number, r: number, color: string) => {
    p.beginPath();
    p.arc(x, y, r, 0, Math.PI * 2);
    p.fillStyle = color;
    p.fill();
  };
  const ink = "#49465b",
    coat = "#72768b",
    wood = "#846455";
  if (seated) {
    shape(wood, "M270 290H302V445H312V594H294L283 460H128L114 594H96L106 428H270Z");
    shape(
      ink,
      "M242 351Q279 442 228 442H134L101 552Q111 578 44 571Q31 554 68 539L81 401Q83 380 115 371Z",
    );
    circle(202, 148, 68, ink);
    circle(258, 108, 33, ink);
    shape(coat, "M170 204Q243 180 258 250L269 386L144 381Z");
    shape("#aaa1af", "M186 225Q226 222 216 262L190 340L110 370L98 342L156 308Z");
    circle(96, 357, 16, ink);
    shape("#f5dfb0", "M50 292L124 310L157 372L81 359Z");
    return;
  }
  shape(
    ink,
    "M132 356H229L219 560Q224 581 173 579L184 401L163 403L133 548Q135 570 85 564L106 544Z",
  );
  circle(177, 185, 48, ink);
  shape(coat, "M128 245Q169 200 218 236L251 381Q178 401 101 377Z");
  shape(ink, "M98 100H105V317Q106 331 118 315L125 320Q96 342 98 312Z");
  shape("#9296a7", "M136 236Q172 241 151 277L109 320L87 298Z");
  shape(
    "#587581",
    "M7 184Q22 62 151 43L152 30H159L162 42Q289 29 346 139Q295 117 265 151Q220 130 180 163Q143 143 99 175Q56 152 7 184Z",
  );
  shape("#8298a1", "M99 175Q106 76 156 42Q223 53 265 151Q220 130 180 163Q143 143 99 175Z");
}

// 두 판 모두 같은 종이 위에 단서의 실제 내용을 그린다. 크기는 720×420이다.
export function cluePaper(p: Pen, id: string, refresh: () => void) {
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    p.fillStyle = color;
    p.fillRect(x, y, w, h);
  };
  const words = (s: string, x: number, y: number, size: number, color = "#293755") => {
    p.fillStyle = color;
    p.font = "bold " + size + "px sans-serif";
    p.textAlign = "center";
    p.fillText(s, x, y);
  };
  rect("#fff1cf", 0, 0, 720, 420);
  if (id === "tablet") {
    rect("#243149", 0, 0, 720, 420);
    rect("#f5f1de", 19, 20, 682, 380);
    words("알림 47", 360, 156, 86);
    rect("#374e6a", 129, 220, 462, 130);
    words("모두 승인", 360, 311, 70, "#fff6df");
  } else if (id === "desk") {
    rect("#bd9769", 0, 0, 720, 420);
    rect("#fffae6", 14, 14, 692, 392);
    for (let i = 0; i < 3; i++) {
      rect("#9da9ab", 40, 105 + i * 94, 640, 3);
      words(String(16 + i), 120, 174 + i * 94, 53);
    }
    rect("#bd8072", 203, 48, 3, 331);
    words("출석부", 440, 83, 50);
    // '하루'의 획마다 글씨의 기울기와 길이를 조금씩 달리한다.
    p.lineCap = "round";
    p.lineWidth = 7;
    p.strokeStyle = "#354872";
    p.stroke(
      new Path2D(
        "M360 218L366 226 M338 236L390 232 M379 254A16 14 -5 1 0 378 257 M405 211L402 275 M405 243L425 241 M454 212L501 209L499 224L454 227L453 242L501 238 M438 255L518 250 M477 254L475 282",
      ),
    );
  } else if (id === "locker") {
    rect("#87664f", 0, 0, 720, 420);
    rect("#d3a470", 12, 12, 696, 396);
    rect("#f6deb5", 32, 30, 114, 107);
    words("17", 89, 106, 62);
    rect("#b08255", 173, 35, 474, 95);
    rect("#e7bd8a", 182, 39, 459, 85);
    p.fillStyle = "#fff2d1";
    p.fill(
      new Path2D(
        "M178 36H645L644 118L627 101L621 112L602 68L585 63L589 48L226 54L203 95L191 89L178 128Z",
      ),
    );
    rect("#76533f", 32, 159, 656, 222);
    rect("#b98a5e", 45, 296, 630, 72);
    p.save();
    p.translate(130, 300);
    p.rotate(-0.12);
    rect("#5f452f", 0, 7, 455, 53);
    rect("#bed245", 0, 0, 454, 49);
    rect("#e6f67a", 0, 6, 454, 14);
    rect("#96a62c", 0, 38, 454, 11);
    p.fillStyle = "#ffe2ae";
    p.fill(new Path2D("M0 0L-76 25L0 49Z"));
    p.fillStyle = "#cedf41";
    p.fill(new Path2D("M-50 16L-76 25L-50 34Z"));
    p.restore();
  } else if (id === "photo") {
    rect("#fffaf0", 0, 0, 720, 420);
    rect("#bed9dc", 22, 22, 676, 356);
    const sources = [
      "seojun_shrug.webp",
      "minseo_relieved.webp",
      "jiwoo_listen.webp",
      "haru_wary.webp",
    ];
    const photos = sources.map((src) => {
      const im = new Image();
      im.src = img(src);
      return im;
    });
    void Promise.all(photos.map((im) => im.decode())).then(() => {
      p.save();
      p.beginPath();
      p.rect(22, 22, 676, 356);
      p.clip();
      p.filter = "sepia(24%)";
      // 봄 소풍날의 맑은 하늘과 풀밭
      rect("#c4e2ea", 22, 22, 676, 190);
      p.fillStyle = "#a9cf9a";
      p.fill(new Path2D("M22 190Q190 120 360 178T698 160V378H22Z"));
      p.fillStyle = "#8fbf7c";
      p.fill(new Path2D("M22 262Q250 216 698 258V378H22Z"));
      for (const [x, y] of [
        [150, 66],
        [196, 58],
        [238, 70],
        [556, 92],
        [596, 84],
      ] as const) {
        p.beginPath();
        p.arc(x, y, 27, 0, Math.PI * 2);
        p.fillStyle = "#fffaf0";
        p.fill();
      }
      for (const [i, cx, y, h] of [
        [0, 89, 53, 565],
        [1, 273, 57, 332],
        [2, 444, 67, 571],
        [3, 698, 62, 332],
      ] as const) {
        const im = photos[i]!,
          w = (h * im.width) / im.height;
        p.drawImage(im, cx - w / 2, y, w, h);
      }
      p.restore();
      refresh();
    });
  }
}
