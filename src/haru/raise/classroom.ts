import type { RaiseResult } from "./code";
import { AI_ENDINGS, HARU_ENDINGS, WEEKS } from "./data";
import { validStats } from "./save";

export const STORE = "haru-teacher-raise-v2";
const OLD_STORE = "haru-teacher-raise";
const DEFAULT_SESSION = "기본 수업";

type Store = { current: string; sessions: Record<string, RaiseResult[]> };

function validResult(r: RaiseResult) {
  return (
    r &&
    Number.isInteger(r.team) &&
    r.team > 0 &&
    r.team <= 999 &&
    AI_ENDINGS.some((e) => e.id === r.ai) &&
    HARU_ENDINGS.some((e) => e.id === r.haru) &&
    typeof r.choices === "string" &&
    r.choices.length === WEEKS.length &&
    WEEKS.every((w, i) => w.choices.some((c) => c.id === r.choices[i])) &&
    validStats(r.stats)
  );
}

/** 읽을 수 있는 결과는 보여 주되, 손상된 원본 위에 빈 수업을 덮어쓰지 않는다. */
export function loadClassroom(): { store: Store; damaged: boolean } {
  const empty = { current: DEFAULT_SESSION, sessions: { [DEFAULT_SESSION]: [] } };
  try {
    const raw = localStorage.getItem(STORE);
    const source: Store =
      raw !== null
        ? JSON.parse(raw)
        : {
            current: DEFAULT_SESSION,
            sessions: { [DEFAULT_SESSION]: JSON.parse(localStorage.getItem(OLD_STORE) ?? "[]") },
          };
    if (
      !source?.sessions ||
      typeof source.sessions !== "object" ||
      Array.isArray(source.sessions)
    ) {
      return { store: empty, damaged: true };
    }
    let damaged = false;
    const sessions = Object.fromEntries(
      Object.entries(source.sessions).map(([name, rows]) => {
        const valid = Array.isArray(rows) ? rows.filter(validResult) : [];
        if (!Array.isArray(rows) || valid.length !== rows.length) damaged = true;
        return [name, valid];
      }),
    );
    const current =
      typeof source.current === "string" && Object.hasOwn(sessions, source.current)
        ? source.current
        : Object.keys(sessions)[0];
    return { store: current ? { current, sessions } : empty, damaged: damaged || !current };
  } catch {
    return { store: empty, damaged: true };
  }
}
