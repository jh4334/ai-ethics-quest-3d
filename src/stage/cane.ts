import { CH1, passRecord } from "@/story/ch1";
import { dotArrived } from "@/story/paper";
import type { Story } from "@/story/useStory";

type State = Story["st"];

// 앞에서 숨을 죽였는지에 따라 행동 앞에 한 줄이 더 붙는다.
export function caneMoment(st: State) {
  const { si, round, phase, idx, lines, l } = st;
  if (CH1[si]?.id !== "1-2" || round !== 1) return;
  if (phase === "ask") return idx === 0 ? "drop" : "near";
  if (phase === "pick") return "pick";
  if (phase !== "reply") return;
  if (lines[idx]?.who === "화면") return "record";
  const action = l.picks.at(-1);
  if (action === "leave") return "leave";
  if (idx === 0 && l.picks.at(-2) === "hide") return "pause";
  if (action === "tell") return lines[idx]?.who === "지우" ? "sweep" : "tell";
  if (!dotArrived(st, phase, lines, idx)) return "give";
  // 선택 직후에는 이미 이름표가 사용 처리되므로, 선택 전에 만든 기록을 따른다.
  return lines.at(-1) === passRecord ? "pass" : "caught";
}

export type Moment = ReturnType<typeof caneMoment>;
export const stepMs = 6500;
export const passMs = 3200;
export const silenceMs = 1000;

export function cueTimes(moment: Moment) {
  if (moment === "pick") return [stepMs, stepMs * 2];
  if (moment === "pass" || moment === "caught") return [silenceMs];
  if (moment === "sweep" || moment === "leave") return [passMs];
  return [];
}

export function threatAt(moment: Moment, ms: number) {
  if (!moment || moment === "drop" || moment === "record") return 0;
  if (moment === "near") return 1;
  if (moment === "pick") return ms < stepMs ? 1 : ms < stepMs * 2 ? 2 : 3;
  if (moment === "sweep" || moment === "leave") return ms < passMs ? 3 : 0;
  return 3;
}
