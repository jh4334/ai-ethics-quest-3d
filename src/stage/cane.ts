import { CH1, passRecord } from "@/story/ch1";
import type { Story } from "@/story/useStory";

type State = Story["st"];

export function recordView(st: State) {
  if (st.l.picks.at(-1) !== "give") return "alone";
  // 선택 직후에는 이미 이름표가 사용 처리되므로 선택 전에 만든 기록을 따른다.
  return st.lines.at(-1) === passRecord ? "pass" : "caught";
}

export function caneMoment(st: State) {
  const { si, round, phase, idx, lines, l } = st;
  if (CH1[si]?.id !== "1-2" || round !== 1) return;
  if (phase === "ask") return idx === 0 ? "drop" : idx === 1 ? "near" : "question";
  if (phase === "pick") return "pick";
  if (phase !== "reply") return;
  if (lines[idx]?.who === "화면") return "record";
  const action = l.picks.at(-1);
  const hid = l.picks.at(-2) === "hide";
  if (action === "leave") {
    if (idx === 0) return hid ? "doorAndFound" : "leave";
    return lines[idx]?.who === "지우" ? "comfort" : "found";
  }
  const i = idx - Number(hid);
  if (i < 0) return "pause";
  if (action === "tell") return i === 0 ? "tell" : i === 1 ? "lift" : "sweep";
  if (i === 0) return "give";
  if (i === 1) return recordView(st) === "pass" ? "pass" : "caught";
  return i === 2 ? "name" : "away";
}

export type Moment = ReturnType<typeof caneMoment>;
const stepMs = 6500;
export const passMs = 3200;
const silenceMs = 1000;
export const hideMs = 1200;

// 한 줄 안에서 [시작 밀리초, 컷, 소리 단계]. 같은 컷의 단계만 바뀌면 구도는 이어진다.
const cuts = {
  drop: [
    [0, "shoulder", 0],
    [1300, "floor", 0],
  ],
  near: [
    [0, "corner", 1],
    [2400, "startle", 1],
  ],
  question: [[0, "jiwoo", 1]],
  pick: [
    [0, "hesitate", 1],
    [stepMs, "sleeve", 2],
    [9000, "approach", 2],
    [stepMs * 2, "shadow", 3],
    [16000, "fear", 3],
  ],
  pause: [[0, "resolve", 3]],
  give: [[0, "hands", 3]],
  caught: [
    [0, "dot", 3],
    [silenceMs, "caught", 3],
  ],
  pass: [
    [0, "dot", 3],
    [silenceMs, "badge", 3],
  ],
  name: [[0, "badge", 3]],
  away: [[0, "away", 3]],
  tell: [[0, "resolve", 3]],
  lift: [[0, "lift", 3]],
  sweep: [
    [0, "jiwoo", 3],
    [hideMs, "wall", 3],
    [passMs, "wall", 0],
  ],
  leave: [
    [0, "door", 3],
    [passMs, "door", 0],
  ],
  doorAndFound: [
    [0, "door", 3],
    [passMs, "found", 0],
  ],
  found: [[0, "found", 0]],
  comfort: [[0, "jiwoo", 0]],
  record: [[0, "record", 0]],
} as const satisfies Record<NonNullable<Moment>, readonly (readonly [number, string, number])[]>;

export type Cut = (typeof cuts)[NonNullable<Moment>][number];

export function cueTimes(moment: Moment) {
  return moment ? cuts[moment].slice(1).map(([ms]) => ms) : [];
}

export function cutAt(moment: Moment, ms: number) {
  if (!moment) return;
  const row = cuts[moment];
  let cut: Cut = row[0];
  for (const next of row) {
    if (next[0] > ms) break;
    if (next[1] !== cut[1]) cut = next;
  }
  return cut;
}

export function threatAt(moment: Moment, ms: number) {
  if (!moment) return 0;
  const row = cuts[moment];
  let threat: number = row[0][2];
  for (const cue of row) if (ms >= cue[0]) threat = cue[2];
  return threat;
}
