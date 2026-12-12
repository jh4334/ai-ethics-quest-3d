import type { Story } from "@/story/useStory";

export const STAGE_KEY = "haru-stage1-v1";

// 원점은 앞턱 중앙. 카메라는 수평을 유지하고 화면비에 맞춰 뒤로 물러난다.
type Shot = [x: number, y: number, height: number, minWidth: number];
type Point = [x: number, y: number, z: number];
export const spots: Record<string, Point> = {
  tag: [-0.65, 1.03, -0.32],
  bag: [0.86, 1.35, -0.38],
  list: [-2.57, 2.16, -0.85],
  cam: [-2.96, 3.5, -0.95],
  log: [2.88, 2.7, -0.9],
};

const wide: Shot = [0, 2.24, 6.9, 11.65];
const gate: Shot = [0, 2.12, 4.65, 7.95];
const talk: Record<string, Shot> = {
  하루: [-0.52, 1.59, 3.18, 3.9],
  솔: [0.64, 1.49, 2.96, 3.6],
  도트: [1.35, 1.56, 3.18, 4.15],
};

type Finale = {
  action: "pass" | "alone" | "away" | "run" | "turn" | "shut";
  cue: number;
  duration: number;
  shot: Shot;
};

// 대사를 넘기는 속도와 무관하게 정해진 줄에서 동작을 시작한다.
export const finales: Record<string, Finale> = {
  a: { action: "pass", cue: 2, duration: 2.1, shot: [0, 1.91, 3.9, 6.9] },
  b: { action: "alone", cue: 2, duration: 2, shot: [-0.28, 1.68, 3.5, 5.4] },
  c: { action: "away", cue: 1, duration: 2.4, shot: [-0.87, 2.1, 4.52, 7.6] },
  d: { action: "run", cue: 2, duration: 1.16, shot: [0.5, 1.6, 3.43, 6] },
  e: { action: "turn", cue: 1, duration: 1.9, shot: [0.34, 1.85, 3.8, 6.7] },
  f: { action: "shut", cue: 2, duration: 1.6, shot: [0, 2.2, 5.15, 8.9] },
};

export function direct({ st, sc, c, line }: Story) {
  const { phase, idx, l, clue } = st;
  const cast = sc?.cast(c, phase, st.bg) ?? [];
  const speaker = phase === "pick" ? sc?.play : line?.who;
  const cold = speaker === "화면";
  const focus = cast.find((f) => f.who === speaker)?.key;
  const ending = l.end ? finales[l.end] : undefined;
  const exit = ending && (idx >= ending.cue || phase === "card") ? ending : undefined;
  const object = clue ? spots[clue] : undefined;
  let shot: Shot = gate;
  if (phase === "intro") {
    if (idx === 0) shot = wide;
    if (idx === 2) shot = [0.65, 1.9, 4.08, 6.35];
    if (cold) shot = [0, 1.7, 3.58, 5.7];
  } else if (phase === "card") shot = wide;
  else if (exit) shot = exit.shot;
  else if (object) shot = [object[0] * 0.91, Math.min(3.3, object[1] + 0.32), 2.78, 3.75];
  else if (phase !== "look" && phase !== "decide")
    shot = talk[speaker ?? ""] ?? [0.42, 1.75, 3.65, 6];

  return {
    shot,
    cast,
    focus,
    cold,
    exit,
    phase,
    opening: phase === "intro" && idx === 0,
    dot: phase !== "look" && phase !== "clue" && (phase !== "intro" || idx === 1 || idx === 2),
    rain: l.looked.length,
    turn: ending?.action === "turn",
    light: object?.[0] ?? shot[0],
  };
}

export type Direction = ReturnType<typeof direct>;
