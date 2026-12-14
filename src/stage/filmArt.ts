import * as T from "three";
import { img } from "@/haru/img";
import { paint } from "./scenery";
import { separateCane } from "./hall";

const files = {
  nurse: "bg_nurse.jpg",
  hall: "bg_hall_rain.jpg",
  dot: "body_dot_worried.webp",
  wary: "haru_wary.webp",
  hurt: "haru_hurt.webp",
  sol: "sol_cold.webp",
  listen: "jiwoo_listen.webp",
  smile: "jiwoo_smile.webp",
  back: "cut/haru_back.webp",
  cling: "cut/sol_cling.webp",
  pair: "cut/pair_wall.webp",
  jiwoo: "cut/jiwoo_face.webp",
  startle: "cut/haru_face_startle.webp",
  fear: "cut/haru_face_fear.webp",
  resolve: "cut/haru_face_resolve.webp",
  hesitate: "cut/haru_face_hesitate.webp",
  floor: "cut/cut_floor.webp",
  sleeve: "cut/cut_sleeve.webp",
  hands: "cut/cut_hands.webp",
  corner: "cut/cut_corner.webp",
};

function cane() {
  return paint(1024, 64, (p) => {
    p.lineWidth = 3;
    p.strokeStyle = "#372c30";
    function bar(x: number, w: number, h: number, light: string, shade: string) {
      const g = p.createLinearGradient(0, 32 - h / 2, 0, 32 + h / 2);
      g.addColorStop(0, shade);
      g.addColorStop(0.27, light);
      g.addColorStop(1, shade);
      p.fillStyle = g;
      p.beginPath();
      p.roundRect(x, 32 - h / 2, w, h, Math.min(h / 3, 8));
      p.fill();
      p.stroke();
    }
    bar(8, 1008, 27, "#fffef1", "#b0a69d");
    bar(29, 185, 29, "#f77657", "#9f362b");
    bar(3, 33, 38, "#fffef1", "#bab1a8");
    bar(792, 227, 45, "#524943", "#211e24");
    bar(782, 18, 35, "#d5cac2", "#655956");
  });
}

function label(text: string, bright = false) {
  const width = 56 + text.length * 46;
  return paint(width, 82, (p) => {
    p.fillStyle = bright ? "#e7ffff" : "#112a43";
    p.strokeStyle = "#a8eaff";
    p.lineWidth = 3;
    p.beginPath();
    p.roundRect(2, 2, width - 4, 78, 7);
    p.fill();
    p.stroke();
    p.fillStyle = bright ? "#133652" : "#f3fcff";
    p.font = 'bold 44px "Malgun Gothic", sans-serif';
    p.textAlign = "center";
    p.textBaseline = "middle";
    p.fillText(text, width / 2, 43);
  });
}

// 16:9 원화에서 두 손을 다 담아야 할 때 위아래를 같은 그림의 흐린 색으로 잇는다.
function inset(image: HTMLImageElement) {
  return paint(960, 1440, (p) => {
    p.filter = "blur(25px)";
    p.drawImage(image, -70, -90, 1100, 1620);
    p.filter = "none";
    for (let y = 0; y < 540; y++) {
      p.globalAlpha = Math.min(1, y / 72, (539 - y) / 72);
      p.drawImage(
        image,
        0,
        (y * image.height) / 540,
        image.width,
        image.height / 540,
        0,
        y + 450,
        960,
        1,
      );
    }
  });
}

function prepare(images: Record<keyof typeof files, HTMLImageElement>) {
  const original = (image: HTMLImageElement) => {
    const map = new T.Texture(image);
    map.colorSpace = T.SRGBColorSpace;
    map.needsUpdate = true;
    return map;
  };
  // 윗몸 그림의 마지막 옷자락을 연장해 긴 화면에서도 어깨 아래가 끊기지 않게 한다.
  const portrait = (image: HTMLImageElement) =>
    paint(image.width, Math.round(image.height * 1.5), (p) => {
      const w = image.width,
        h = image.height;
      p.drawImage(image, 0, 0);
      for (let y = 0; y < h / 2; y++) {
        const extra = y * 0.36;
        p.drawImage(image, 0, h - 3, w, 2, -extra, h + y, w + 2 * extra, 1);
      }
      const g = p.createLinearGradient(0, h * 0.97, 0, h * 1.48);
      g.addColorStop(0, "#101a3200");
      g.addColorStop(1, "#101a32dd");
      p.globalCompositeOperation = "source-atop";
      p.fillStyle = g;
      p.fillRect(0, 0, w, h * 1.5);
    });
  // 발이 닿는 선 위에 벽과 의자를 두고 아래에는 원화의 바닥을 더 넓게 보인다.
  const room = (high: boolean) =>
    paint(1280, 720, (p) => {
      if (high) p.filter = "grayscale(1)";
      const line = high ? 396 : 478;
      p.drawImage(images.nurse, 50, high ? 140 : 68, 1180, high ? 495 : 567, 0, 0, 1280, line);
      p.drawImage(images.nurse, 50, 635, 1180, 59, 0, line, 1280, 720 - line);
    });
  const mono = (image: HTMLImageElement) =>
    paint(image.width, image.height, (p) => {
      p.filter = "grayscale(1)";
      p.drawImage(image, 0, 0);
    });
  const blur = (image: HTMLImageElement) =>
    paint(768, 432, (p) => {
      p.filter = "blur(12px)";
      p.drawImage(image, -72, -42, 912, 516);
    });
  const pane = (x: number) =>
    paint(320, 900, (p) => {
      p.drawImage(images.nurse, x, 180, 157, 406, 0, 0, 320, 900);
      const g = p.createLinearGradient(0, 0, 320, 0);
      g.addColorStop(0, "#101126db");
      g.addColorStop(0.92, "#181932b5");
      g.addColorStop(0.97, "#090b1adc");
      g.addColorStop(1, "#29203666");
      p.fillStyle = g;
      p.fillRect(0, 0, 320, 900);
    });
  return {
    back: original(images.back),
    cling: original(images.cling),
    pair: portrait(images.pair),
    dot: original(images.dot),
    smile: original(images.smile),
    hall: original(images.hall),
    sleeve: original(images.sleeve),
    hands: original(images.hands),
    floor: original(images.floor),
    corner: original(images.corner),
    nurse: room(false),
    floorCorner: paint(1600, 900, (p) => {
      p.drawImage(images.corner, 0, 0, 1600, 823, 0, 0, 1600, 637);
      p.drawImage(images.corner, 0, 823, 1600, 77, 0, 637, 1600, 263);
    }),
    jiwoo: portrait(images.jiwoo),
    fear: portrait(images.fear),
    resolve: portrait(images.resolve),
    startle: portrait(images.startle),
    hesitate: portrait(images.hesitate),
    emptyHand: paint(images.listen.width + 36, 556, (p) => {
      p.drawImage(images.listen, 18, 18);
      separateCane(p.canvas, false);
    }),
    softHall: blur(images.hall),
    softNurse: blur(images.nurse),
    tallHands: inset(images.hands),
    tallSleeve: inset(images.sleeve),
    wall: pane(715),
    door: pane(352),
    blueRoom: room(true),
    blueJiwoo: mono(images.smile),
    blueSol: mono(images.sol),
    blueHurt: mono(images.hurt),
    blueWary: mono(images.wary),
    shadow: paint(450, 680, (p) => {
      p.filter = "blur(10px)";
      p.drawImage(images.dot, 40, 40);
      p.globalCompositeOperation = "source-in";
      p.filter = "none";
      p.fillStyle = "#0b203e";
      p.fillRect(0, 0, 450, 680);
    }),
    glow: paint(256, 256, (p) => {
      const g = p.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, "#ccfaff");
      g.addColorStop(0.43, "#63caffc9");
      g.addColorStop(1, "#288cff00");
      p.fillStyle = g;
      p.fillRect(0, 0, 256, 256);
    }),
    solid: paint(2, 2, (p) => {
      p.fillStyle = "#fff";
      p.fillRect(0, 0, 2, 2);
    }),
    cane: cane(),
    caught: label("외부인 기록과 일치"),
    badge: label("하루", true),
    jiwooTag: label("지우"),
    anon: label("외부인"),
    haruTag: label("하루"),
    solTag: label("솔이"),
  };
}

export type FilmArt = ReturnType<typeof prepare>;

export function loadFilmArt(redraw: () => void) {
  let disposed = false;
  let art: FilmArt | undefined;
  const images = {} as Record<keyof typeof files, HTMLImageElement>;
  const loading = Object.keys(files).map(async (name) => {
    const key = name as keyof typeof files;
    const image = new Image();
    image.src = img(files[key]);
    await image.decode();
    images[key] = image;
  });
  Promise.all(loading)
    .then(() => {
      if (disposed) return;
      art = prepare(images);
      redraw();
    })
    .catch(() => {
      /* 불러오지 못하면 직전 그림을 유지한다. */
    });
  return {
    get art() {
      return art;
    },
    dispose() {
      disposed = true;
      if (art) for (const texture of Object.values(art)) texture.dispose();
      art = undefined;
    },
  };
}
