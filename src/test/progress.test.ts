import { afterEach, describe, expect, it, vi } from "vitest";

import { loadClassroom, STORE } from "@/haru/raise/classroom";
import { decodeRaise } from "@/haru/raise/code";
import { choose, newGame } from "@/haru/raise/engine";
import { loadGallery } from "@/haru/raise/gallery";
import { SAMPLE_RESULTS } from "@/haru/raise/sample";
import { readSave } from "@/haru/raise/save";
import { finishWeek1 } from "@/haru/raise/story";

afterEach(() => vi.unstubAllGlobals());

describe("이어 하기", () => {
  const first = finishWeek1(
    newGame(),
    "a",
    85,
    ["first:stop", "stopped:truth", "decide:a"],
    ["sketch", "list"],
  );
  it("책갈피가 없는 종전 기록과 결과를 읽던 기록을 구별한다", () => {
    expect(readSave(JSON.stringify(first))).toEqual({ game: first, bookmark: null });
    const second = choose(first, "c");
    for (const [game, at] of [
      [first, "flow"],
      [second, "after"],
      [second, "card"],
    ] as const) {
      const bookmark = { at };
      expect(readSave(JSON.stringify({ ...game, bookmark }))).toEqual({ game, bookmark });
    }
  });
  it("단서가 중복되거나 다음 장면과 맞지 않는 책갈피만 무시한다", () => {
    const game = newGame();
    for (const bookmark of [
      { at: "look", clues: ["list", "list"] },
      { at: "duel", clues: ["list"] },
      { at: "after" },
      { at: "flow" },
    ]) {
      expect(readSave(JSON.stringify({ ...game, bookmark }))).toEqual({ game, bookmark: null });
    }
  });
  it("손상된 게임이나 갤러리 때문에 앱이 멈추지 않는다", () => {
    for (const value of [
      null,
      {},
      { ...first, stats: {} },
      { ...first, week: 7 },
      { ...first, choices: ["z"] },
      { ...first, flags: {} },
      { ...first, duel: { heart: 101 } },
    ]) {
      expect(readSave(JSON.stringify(value))).toBeNull();
    }
    expect(readSave("{")).toBeNull();
    vi.stubGlobal("localStorage", {
      getItem: () => JSON.stringify({ ai: ["tower", "tower", "invalid"], haru: true }),
    });
    expect(loadGallery()).toEqual({ ai: ["tower"], haru: [] });
  });
});

describe("반별 저장 기록", () => {
  it("이전 형식의 결과를 기본 수업으로 읽는다", () => {
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => (key === STORE ? null : JSON.stringify(SAMPLE_RESULTS)),
    });
    const { store, damaged } = loadClassroom();
    expect(damaged).toBe(false);
    expect(store.sessions[store.current]).toEqual(SAMPLE_RESULTS);
  });
  it("일부가 깨져도 읽을 수 있는 짝은 남기고 덮어쓰기를 막는다", () => {
    const source = {
      current: "연습",
      sessions: { 연습: [null, {}, SAMPLE_RESULTS[0]], "다른 수업": false },
    };
    vi.stubGlobal("localStorage", { getItem: () => JSON.stringify(source) });
    const { store, damaged } = loadClassroom();
    expect(damaged).toBe(true);
    expect(store.sessions[store.current]).toEqual([SAMPLE_RESULTS[0]]);
    expect(store.sessions["다른 수업"]).toEqual([]);
  });
  it("짝 번호 0과 범위를 벗어난 수치는 결과로 받지 않는다", () => {
    expect(decodeRaise("HARU2.000.0.0.aaaaaa.1010101010")).toBeNull();
    expect(decodeRaise("HARU2.1.0.0.aaaaaa.zz10101010")).toBeNull();
  });
});
