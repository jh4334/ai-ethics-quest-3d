import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { files } from "./art";
import {
  advance,
  cuts,
  historySteps,
  lines,
  records,
  rules,
  secrets,
  spots,
  start,
  type RecordPick,
  type Rule,
  type Secret,
  type Spot,
  type State,
  type Step,
} from "./story";

function until(initial: State, target: Step) {
  let state = initial;
  const steps: Step[] = [];
  while (state.step !== target && steps.length < Object.keys(lines).length) {
    steps.push(state.step);
    state = advance(state);
  }
  expect(state.step).toBe(target);
  return { state, steps };
}

describe("도트가 된 하루", () => {
  it("모든 줄의 첫 컷은 0에 시작하고 뒤의 컷 시간은 커진다", () => {
    expect(Object.keys(cuts).sort()).toEqual(Object.keys(lines).sort());
    for (const row of Object.values(cuts)) {
      expect(row[0][0]).toBe(0);
      let previous = -1;
      for (const [ms, cut] of row) {
        expect(cut).toBeTruthy();
        expect(ms).toBeGreaterThan(previous);
        previous = ms;
      }
    }
  });
  it("서로 다른 두 곳을 보고 나면 다시 둘러보기로 돌아가지 않는다", () => {
    const look = until(start, "look").state;
    expect(advance(look)).toBe(look);
    const ids = Object.keys(spots) as Spot[];
    for (const id of ids) {
      const first = until(advance(look, id), "look").state;
      expect(advance(first, id)).toBe(first);
      for (const other of ids.filter((s) => s !== id)) {
        const second = until(advance(first, other), "choose");
        expect(second.state.looked).toEqual([id, other]);
        expect(second.steps).toEqual([
          other,
          advance(advance(first, other)).step,
          "know",
          "everyone",
          "watch",
        ]);
      }
    }
  });
  it("누구나 하루라고 말해 보고, 둘러보기 전에 우산을 쓴 어른의 사정을 듣는다", () => {
    expect(until(start, "look").steps.slice(-7)).toEqual([
      "glass",
      "claim",
      "unverified",
      "why",
      "silent",
      "queue",
      "visitor",
    ]);
  });
  it("모든 체온 기록이 같다", () => {
    const values = Object.values(lines).flatMap(({ text }) => text.match(/\d+\.\d+도/g) ?? []);
    expect(values).toEqual(Array(4).fill("38.4도"));
  });

  const paths = (Object.keys(rules) as Rule[]).flatMap((rule) =>
    (Object.keys(records) as RecordPick[]).flatMap((record) =>
      (Object.keys(secrets) as Secret[]).map((secret) => ({ rule, record, secret })),
    ),
  );
  it("세 선택에서 각각 네 길이 열린다", () => {
    for (const choices of [rules, records, secrets]) expect(Object.keys(choices)).toHaveLength(4);
    expect(paths).toHaveLength(64);
  });
  it.each(paths)("$rule → $record → $secret 순으로 고른 결과가 끝까지 이어진다", (picks) => {
    const first = until(advance(until(start, "look").state, "sol"), "look").state;
    const gate = until(advance(first, "past"), "choose").state;
    const cane = until(advance(gate, picks.rule), "chooseRecord");
    const room = until(advance(cane.state, picks.record), "chooseSecret");
    const ending = until(advance(room.state, picks.secret), "end");
    for (const state of [gate, cane.state, room.state]) expect(advance(state)).toBe(state);
    expect(cane.steps[0]).toBe(picks.rule);
    expect(room.steps[0]).toBe(picks.record);
    expect(ending.steps[0]).toBe(picks.secret);
    const path = [...cane.steps, ...room.steps, ...ending.steps];
    expect(path.filter((s) => s.endsWith("Log"))).toEqual([
      picks.rule + "Log",
      picks.record + "Log",
      "secretLog",
    ]);
    const hall = path.indexOf("hall");
    expect(path.slice(hall, hall + 3)).toEqual(["hall", "tomorrow", "patrol"]);
    expect(room.steps.includes("erasedAdult")).toBe(
      picks.rule === "name" && picks.record === "erase",
    );
    expect(ending.steps.slice(ending.steps.indexOf("secretLog"))).toEqual([
      "secretLog",
      "bell",
      "grandma",
      "hospital",
      "announce",
      "voice",
      "summary",
      "night",
      ...historySteps.slice(0, -1),
      "body",
      "here",
      "nextFriday",
    ]);
    expect(ending.state).toMatchObject(picks);
    expect(advance(ending.state)).toEqual(start);
  });
  it("사용하는 그림 파일이 모두 있다", () => {
    for (const file of Object.values(files))
      expect(existsSync(join("public", "haru", file)), file).toBe(true);
  });
});
