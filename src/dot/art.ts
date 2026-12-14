import { img } from "@/haru/img";

export const files = {
  gate: "bg_gate.jpg",
  hall: "bg_hall_rain.jpg",
  calm: "dot_calm.jpg",
  silhouette: "body_dot_happy.webp",
  back: "cut/haru_back.webp",
  cling: "cut/sol_cling.webp",
  plead: "cut/haru_rain_plead.webp",
  shout: "cut/haru_rain_shout.webp",
  haru: "cut/haru_still.webp",
  sol: "cut/sol_up.webp",
  pair: "cut/pair_tug.webp",
  man: "cut/adult_umbrella.webp",
  manBack: "cut/adult_back.webp",
  adult: "cut/adult_face.webp",
  kids: "cut/queue_kids.webp",
  sixth: "cut/sixth_grader.webp",
  teacher: "cut/teacher_umbrella.webp",
  leaf: "cut/gate_leaf.webp",
  palm: "cut/cut_palm.webp",
  out: "cut/cut_gate_out.webp",
  glass: "cut/cut_glass.webp",
  shoebag: "cut/cut_shoebag.webp",
  rear: "bg_cafeteria_back.jpg",
  hallway: "bg_hallway.jpg",
  stairs: "bg_backstairs.jpg",
  corner: "cut/cut_corner.webp",
  floor: "cut/cut_floor.webp",
  cane: "cut/cut_cane.webp",
  hands: "cut/cut_hands.webp",
  jiwoo: "cut/jiwoo_face.webp",
  listen: "jiwoo_listen.webp",
  infirmary: "cut/cut_nurse.webp",
  whisper: "cut/cut_whisper.webp",
  blanket: "cut/cut_blanket.webp",
  smile: "cut/cut_solsmile.webp",
  sit: "cut/cut_sit.webp",
  nurse: "cut/nurse.webp",
  sunset: "ch1_end.jpg",
  grandma: "cut/cut_grandma.webp",
};
export type Picture = keyof typeof files;
type Source = HTMLImageElement | HTMLCanvasElement;
export type Art = {
  original: Record<Picture, Source>;
  soft: Partial<Record<Picture, HTMLCanvasElement>>;
  room: HTMLCanvasElement;
  edges: Partial<Record<Picture, HTMLCanvasElement>>;
  dispose: () => void;
};

// 원화 너비·높이에 대한 얼굴 중심과 반지름. 여섯 아이의 위치는 네모에도 쓴다.
type Oval = [number, number, number, number];
export const pupils: Oval[] = [
  [0.2, 0.27, 0.065, 0.099],
  [0.366, 0.34, 0.055, 0.089],
  [0.497, 0.354, 0.052, 0.082],
  [0.65, 0.337, 0.049, 0.084],
  [0.79, 0.323, 0.046, 0.077],
  [0.903, 0.235, 0.043, 0.075],
];
const faces: Partial<Record<Picture, Oval[]>> = {
  jiwoo: [[0.445, 0.5, 0.237, 0.224]],
  listen: [[0.621, 0.175, 0.166, 0.091]],
  infirmary: [
    [0.107, 0.63, 0.027, 0.045],
    [0.483, 0.343, 0.026, 0.049],
    [0.812, 0.228, 0.029, 0.055],
  ],
  whisper: [[0.491, 0.445, 0.115, 0.18]],
  blanket: [[0.496, 0.505, 0.115, 0.176]],
  smile: [[0.496, 0.505, 0.115, 0.176]],
  sit: [[0.425, 0.36, 0.093, 0.158]],
  nurse: [[0.48, 0.26, 0.19, 0.147]],
  grandma: [
    [0.323, 0.235, 0.044, 0.076],
    [0.517, 0.212, 0.047, 0.084],
    [0.698, 0.431, 0.042, 0.07],
  ],
  haru: [[0.51, 0.213, 0.275, 0.152]],
  sol: [[0.49, 0.59, 0.33, 0.255]],
  pair: [
    [0.265, 0.139, 0.141, 0.078],
    [0.751, 0.344, 0.145, 0.083],
  ],
  adult: [[0.503, 0.45, 0.145, 0.215]],
  man: [[0.557, 0.216, 0.122, 0.055]],
  teacher: [[0.32, 0.335, 0.15, 0.094]],
  kids: pupils,
  sixth: [[0.44, 0.116, 0.19, 0.075]],
  cling: [[0.27, 0.207, 0.203, 0.109]],
};

function surface(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext("2d")!;
}

// 한 번만 흐려 두고, 컷 안에서는 원화 위에 이 겹의 농도만 바꾼다.
function soften(image: Source, ovals?: Oval[]) {
  const { width: w, height: h } = image;
  const p = surface(w, h);
  if (!ovals) {
    p.filter = "blur(10px)";
    p.drawImage(image, -24, -24, w + 48, h + 48);
  } else {
    for (const [x, y, rx, ry] of ovals) {
      const r = rx * w,
        s = ry * h;
      p.save();
      p.translate(x * w, y * h);
      p.scale(r, s);
      const mask = p.createRadialGradient(0, 0, 0.68, 0, 0, 1.16);
      mask.addColorStop(0, "#fff");
      mask.addColorStop(1, "#fff0");
      p.fillStyle = mask;
      p.fillRect(-1.2, -1.2, 2.4, 2.4);
      p.restore();
    }
    p.globalCompositeOperation = "source-in";
    p.filter = "blur(" + Math.round(ovals[0]![2] * w * 0.087) + "px)";
    p.drawImage(image, 0, 0);
    p.filter = "none";
    p.globalCompositeOperation = "destination-in";
    p.drawImage(image, 0, 0);
  }
  return p.canvas;
}

// 종이색만 걷어 내고 눈과 입의 흰색은 남긴다.
function dot(image: Source) {
  const p = surface(image.width, image.height);
  p.drawImage(image, 0, 0);
  const pixels = p.getImageData(0, 0, image.width, image.height);
  const data = pixels.data;
  for (let y = 0; y < image.height; y++) {
    for (const direction of [1, -1]) {
      for (
        let x = direction === 1 ? 0 : image.width - 1;
        x >= 0 && x < image.width;
        x += direction
      ) {
        const i = (y * image.width + x) * 4;
        const value = data[i]!;
        if (value < 85) break;
        data[i + 3] = (170 - value) * 3;
      }
    }
  }
  p.putImageData(pixels, 0, 0);
  return p.canvas;
}

// 벽에는 도트의 겉모양만 비친다.
function shadowOf(image: Source) {
  const p = surface(image.width, image.height);
  p.drawImage(image, 0, 0);
  p.globalCompositeOperation = "source-in";
  p.fillStyle = "#252b43";
  p.fillRect(0, 0, image.width, image.height);
  return p.canvas;
}

// 세로 화면에서 넓은 원화를 다 담을 때 위아래를 원화의 빛깔로 이어 준다.
function edgesOf(image: Source) {
  const p = surface(384, 384);
  p.filter = "blur(18px)";
  for (const end of [0, 1]) {
    p.save();
    p.beginPath();
    p.rect(0, end * 192, 384, 192);
    p.clip();
    p.drawImage(
      image,
      0,
      end * (image.height - 72),
      image.width,
      72,
      -46,
      end * 192 - 46,
      476,
      284,
    );
    p.restore();
  }
  return p.canvas;
}

export async function loadArt(signal: AbortSignal): Promise<Art> {
  const original = {} as Art["original"];
  const soft: Art["soft"] = {};
  await Promise.all(
    (Object.keys(files) as Picture[]).map(async (key) => {
      const image = new Image();
      image.src = img(files[key]);
      await image.decode();
      signal.throwIfAborted();
      original[key] = key === "calm" ? dot(image) : key === "silhouette" ? shadowOf(image) : image;
      if (faces[key] || key === "gate" || key === "out" || key === "leaf")
        soft[key] = soften(image, faces[key]);
    }),
  );
  const edges: Art["edges"] = {};
  for (const key of [
    "infirmary",
    "grandma",
    "cane",
    "hands",
    "blanket",
    "whisper",
    "sit",
    "smile",
  ] as const)
    edges[key] = edgesOf(original[key]);
  const room = soften(original.infirmary);
  return {
    room,
    edges,
    original,
    soft,
    dispose() {
      for (const item of [
        room,
        ...Object.values(edges),
        ...Object.values(original),
        ...Object.values(soft),
      ]) {
        if (item instanceof HTMLCanvasElement) item.width = item.height = 0;
        else item.removeAttribute("src");
      }
    },
  };
}
