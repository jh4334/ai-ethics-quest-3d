import { shadowAt, boardAt, dotArrived } from "@/story/paper";
import type { Fig, Line } from "@/story/types";
import type { Story } from "@/story/useStory";
import { caneMoment, threatAt, silenceMs } from "./cane";
import { passRecord } from "@/story/ch1";

export const STAGE_KEY = "haru-stage1-v1";

// 원점은 앞턱 중앙. 카메라는 수평을 유지하고 화면비에 맞춰 뒤로 물러난다.
type Shot = [x: number, y: number, height: number, minWidth: number];
type Point = [x: number, y: number, z: number];
export const spots: Record<string, Point> = {
  tag: [-0.65, 1.03, -0.32],
  bag: [0.82, 1.36, -0.38],
  list: [-2.57, 2.16, -0.85],
  cam: [-2.96, 3.5, -0.95],
  log: [2.88, 2.7, -0.9],
  locker: [0.12, 2.62, -1.55],
  photo: [0.56, 3.68, -1.55],
  seojun: [-1.82, 1.39, -0.58],
  desk: [2.65, 1.65, -0.65],
  tablet: [-2.91, 2.85, -0.77],
};

const wide: Shot = [0, 2.24, 6.9, 11.65];
const stage: Shot = [0, 2.12, 4.65, 7.95];
export const caneShot: Shot = [0.1, 1.86, 4.03, 7.52];
const close: Record<string, Shot> = {
  tag: [-0.65, 1.065, 1.45, 2.45],
  bag: [0.82, 1.36, 1.45, 2.52],
  list: [-2.38, 2.19, 1.93, 3.1],
  log: [2.54, 2.57, 2.02, 3.1],
  cam: [-2.6, 3.27, 1.86, 3.1],
  seojun: [-1.83, 1.94, 2.95, 4.2],
  desk: [2.35, 1.63, 2.35, 3.4],
  tablet: [-2.48, 2.8, 2.1, 3.25],
  locker: [0.2, 2.5, 1.5, 2.5],
  photo: [0.56, 3.45, 1.65, 2.65],
};

type Finale = {
  action:
    | "pass"
    | "alone"
    | "away"
    | "run"
    | "turn"
    | "shut"
    | "hide"
    | "meet"
    | "shelter"
    | "escort"
    | "open"
    | "home"
    | "class"
    | "teacher"
    | "write"
    | "pair"
    | "snap"
    | "chair";
  cue: number;
  duration: number;
  shot: Shot;
};
export const finales: Record<string, Record<string, Finale>> = {
  "1-1": {
    a: { action: "pass", cue: 3, duration: 1.05, shot: [0, 1.91, 3.9, 6.9] },
    b: { action: "alone", cue: 2, duration: 1.5, shot: [-0.28, 1.68, 3.5, 5.4] },
    c: { action: "away", cue: 2, duration: 1.65, shot: [-0.24, 2.1, 4.52, 7.6] },
    d: { action: "run", cue: 2, duration: 1.16, shot: [0.5, 1.6, 3.43, 6] },
    e: { action: "turn", cue: 2, duration: 1.6, shot: [0.34, 1.85, 3.8, 6.7] },
    f: { action: "shut", cue: 2, duration: 1.4, shot: [0, 2.2, 5.15, 8.9] },
  },
  "1-2": {
    a: { action: "hide", cue: 2, duration: 1.3, shot: [0, 2.04, 4.3, 7.3] },
    b: { action: "meet", cue: 1, duration: 1.45, shot: [-0.84, 1.85, 3.71, 5.3] },
    c: { action: "shelter", cue: 2, duration: 1.45, shot: [-0.56, 1.71, 3.53, 5.3] },
    d: { action: "escort", cue: 2, duration: 1.5, shot: [0.44, 1.93, 4.21, 7] },
    e: { action: "open", cue: 2, duration: 1.45, shot: [0, 1.93, 4.35, 7.32] },
    f: { action: "home", cue: 0, duration: 1.8, shot: [-0.45, 1.92, 4.03, 6.82] },
  },
  "1-3": {
    a: { action: "class", cue: 0, duration: 1, shot: [0, 1.88, 4.58, 7.85] },
    b: { action: "teacher", cue: 0, duration: 1.35, shot: [1.53, 1.78, 3.65, 5.3] },
    c: { action: "write", cue: 0, duration: 1.25, shot: [0.92, 1.63, 3.2, 4.52] },
    d: { action: "pair", cue: 0, duration: 1.12, shot: [0, 1.74, 3.65, 5.5] },
    e: { action: "snap", cue: 0, duration: 1.18, shot: [1.63, 1.72, 3.25, 4.92] },
    f: { action: "chair", cue: 1, duration: 1.6, shot: [0, 1.49, 2.88, 4.3] },
  },
};

// 같은 퇴장 동작에 묶인 인물이 모두 말을 마친 뒤에만 움직인다.
export function exitAt(ending: Finale, cast: Fig[], lines: Line[]) {
  return lines.reduce(
    (cue, line, i) => (cast.some((f) => f.exit && f.who === line.who) ? Math.max(cue, i + 1) : cue),
    ending.cue,
  );
}

const gateTalk: Record<string, Shot> = {
  하루: [-0.52, 1.59, 3.18, 3.9],
  솔: [0.64, 1.49, 2.96, 3.6],
  도트: [1.35, 1.56, 3.18, 4.15],
};
const hallTalk: Record<string, Shot> = {
  하루: [-0.91, 1.79, 3.63, 5.42],
  솔: [-0.32, 1.63, 3.12, 4.4],
  지우: [0.93, 1.78, 3.55, 5.6],
  도트: [0.14, 1.9, 4.1, 7],
};

export function direct(
  { st, sc, c, line }: Pick<Story, "st" | "sc" | "c" | "line">,
  finishing = false,
  ms = 0,
) {
  const { phase, idx, l, clue, bg, round } = st;
  const id = sc?.id ?? "end";
  const gate = id === "1-1",
    hall = id === "1-2",
    room = id === "1-3";
  const opening = phase === "intro" && idx === 0;
  const looking = phase === "look" || phase === "clue";
  const speaker = phase === "pick" ? sc?.play : line?.who;
  const moment = caneMoment(st);
  const threat = threatAt(moment, ms);
  const cold = speaker === "화면" && moment !== "record";
  const ending = l.end ? finales[id]?.[l.end] : undefined;
  const atDoor = bg === "bg_nurse.jpg";
  const patrol = hall && l.path === "hall" && l.stop === 0 && !atDoor;
  const cast = sc?.cast(c, phase, bg) ?? [];
  if (room && looking && !cast.some((f) => f.key === "seojun"))
    cast.push({ key: "seojun", who: "서준", src: "seojun_shrug.webp", x: 30, h: 30 });
  const focus = cast.find((f) => f.who === speaker)?.key;
  const exit =
    ending && (finishing || phase === "card" || idx >= exitAt(ending, cast, st.lines))
      ? ending
      : undefined;
  const action = l.picks.at(-1);
  const cane = moment && (phase !== "reply" || moment === "pause" ? "drop" : action);
  const corner = moment === "caught" || moment === "pass";
  const badge =
    (corner && ms >= silenceMs) || (moment === "record" && action === "give")
      ? st.lines.at(-1) === passRecord
        ? "pass"
        : "caught"
      : undefined;
  const carry =
    hall && !ending && !atDoor && l.picks.includes("carry") && bg === "bg_backstairs.jpg";
  const shadow = shadowAt(sc, c, phase, idx, round);
  const board = boardAt(c, phase, idx, line);
  const chairOut = phase === "finale" && idx === 2;
  const clueArt = room && clue && clue !== "seojun" ? clue : null;
  let shot: Shot = stage;
  if (board) shot = [0, 2.38, 3.78, 6.65];
  else if (shadow === "turnBack" || shadow === "enter") shot = [0, 2.08, 4.38, 7.4];
  else if (!sc) shot = [0, 2.18, 4.95, 8.36];
  else if (opening || phase === "card") shot = wide;
  else if (exit) shot = exit.shot;
  else if (clueArt) shot = [0, 2.2, 3.36, 5.8];
  else if (clue) shot = close[clue]!;
  else if (gate) {
    if (phase === "intro") {
      if (idx === 2) shot = [0.65, 1.9, 4.08, 6.35];
      if (cold) shot = [0, 1.7, 3.58, 5.7];
    } else if (!looking && phase !== "decide")
      shot = gateTalk[speaker ?? ""] ?? [0.42, 1.75, 3.65, 6];
  } else if (hall) {
    if (moment === "drop") shot = [0, 1.86, 4.04, 6.96];
    else if (moment === "near" && idx === 2) shot = [0.93, 1.69, 3.55, 5.6];
    else if (moment) shot = caneShot;
    else if (atDoor || speaker === "솔") shot = hallTalk[speaker ?? ""] ?? [0, 1.99, 4.15, 7.05];
  } else if (!looking && phase !== "decide") {
    if (speaker === "서준") shot = [-1.04, 1.85, 3.5, 5.44];
    else if (speaker === "민서") shot = [0.92, 1.79, 3.55, 5.4];
    else if (phase === "intro" && idx === 1) shot = [0, 1.74, 3.45, 5.21];
  }
  return {
    id,
    idx,
    shadow,
    board,
    chairOut,
    clueArt,
    ghostSeat: c.m.flags.includes("ghostSeat"),
    bg,
    shot,
    cast,
    focus,
    cold,
    exit,
    phase,
    opening,
    clue,
    looking,
    // 업고 걷거나 옷을 덮어 준 상태로 끝까지 함께 있다가 마지막 줄 뒤에 나간다.
    leaveTogether:
      (finishing || phase === "card") &&
      (ending?.action === "home" || ending?.action === "shelter"),
    closing: phase === "chart" || (phase === "finale" && finishing),
    dot: gate
      ? !looking && (phase !== "intro" || idx === 1 || idx === 2)
      : patrol ||
        speaker === "도트" ||
        ending?.action === "open" ||
        dotArrived(c, phase, st.lines, idx),
    showJiwoo: atDoor && (!ending || ending.action === "escort"),
    patrol,
    seen: l.flags.includes("seenByDot"),
    hiding: patrol && l.picks.includes("hide"),
    walk:
      hall && (phase === "stop" || phase === "stopPick")
        ? l.path + "-" + l.stop + "-" + st.picked
        : atDoor
          ? "door"
          : null,
    carry,
    cane,
    pickupSpeed: cane === "give" ? 0.86 : 1.4,
    moment,
    threat,
    badge,
    corner,
    sweep: moment === "sweep" || moment === "leave",
    smile: cast.some((f) => f.src === "jiwoo_smile.webp"),
    energy: hall ? l.energy : 3,
    eyes: room ? l.looked.length : 0,
    rain: gate ? l.looked.length : 0,
    turn: exit?.action === "turn",
    light: clue && !clueArt ? spots[clue]![0] : shot[0],
  };
}

export type Direction = ReturnType<typeof direct>;
