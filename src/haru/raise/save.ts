import { STATS, WEEKS, type Stats } from "./data";
import type { GameState } from "./engine";
import { CLUES, LOOKS_ALLOWED, pendingVisit, type ClueId } from "./story";

export const SAVE = "haru-story-v1";

/** 선택 직후에는 이미 다음 주 상태다. 아직 읽지 않은 결과를 따로 표시한다. */
export type Bookmark = { at: "look" | "duel"; clues: ClueId[] } | { at: "flow" | "after" | "card" };

type Save = { game: GameState; bookmark: Bookmark | null };

const strings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === "string");

const score = (v: unknown): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 100;

export function validStats(value: unknown): value is Stats {
  return STATS.every(({ k }) => score((value as Partial<Stats> | null)?.[k]));
}

function validBookmark(b: Bookmark, g: GameState) {
  if (b.at === "flow") return !!pendingVisit(g);
  if (b.at === "after" || b.at === "card") return g.week >= 3;
  if (b.at !== "look" && b.at !== "duel") return false;
  return (
    g.week === 1 &&
    strings(b.clues) &&
    b.clues.length <= LOOKS_ALLOWED &&
    (b.at !== "duel" || b.clues.length === LOOKS_ALLOWED) &&
    new Set(b.clues).size === b.clues.length &&
    b.clues.every((id) => CLUES.some((c) => c.id === id))
  );
}

/** 기존 저장 키와 필드를 유지한다. 책갈피만 손상됐다면 마지막 주차부터 읽는다. */
export function readSave(raw: string | null): Save | null {
  if (!raw) return null;
  try {
    const { bookmark, ...game } = JSON.parse(raw) as GameState & { bookmark?: Bookmark };
    const { choices, week, flags, stats, duel, visit } = game;
    if (
      !strings(choices) ||
      choices.length > WEEKS.length ||
      choices.length + 1 !== week ||
      !choices.every((id, i) => WEEKS[i]?.choices.some((c) => c.id === id)) ||
      !strings(flags) ||
      !validStats(stats) ||
      (duel !== undefined &&
        (!duel || !score(duel.heart) || !strings(duel.path) || !strings(duel.clues))) ||
      (visit !== undefined &&
        (!visit || typeof visit.id !== "string" || typeof visit.opt !== "string"))
    )
      return null;
    return { game, bookmark: bookmark && validBookmark(bookmark, game) ? bookmark : null };
  } catch {
    return null;
  }
}
