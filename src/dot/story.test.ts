import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { files } from "./art";
import {
  advance,
  cuts,
  lines,
  rules,
  spots,
  start,
  type Rule,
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
  const choices = Object.keys(rules) as Rule[];
  it.each(choices)("%s 규칙은 기록과 두 공통 줄을 지나 끝까지 간다", (rule) => {
    const first = until(advance(until(start, "look").state, "sol"), "look").state;
    const choose = until(advance(first, "past"), "choose").state;
    expect(advance(choose)).toBe(choose);
    const { state, steps } = until(advance(choose, rule), "end");
    expect(steps[0]).toBe(rule);
    expect(steps.filter((s) => s.endsWith("Log"))).toEqual([rule + "Log"]);
    expect(steps.slice(-2)).toEqual(["hall", "tomorrow"]);
    expect(state.rule).toBe(rule);
    for (const other of choices.filter((s) => s !== rule)) {
      const replay = advance(state, other);
      expect(replay.step).toBe(other);
      expect(until(replay, "end").state.seen).toEqual([rule, other]);
    }
  });
  it("사용하는 그림 파일이 모두 있다", () => {
    for (const file of Object.values(files))
      expect(existsSync(join("public", "haru", file)), file).toBe(true);
  });
});
