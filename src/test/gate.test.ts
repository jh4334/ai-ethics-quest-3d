import { describe, expect, it } from "vitest";

import {
  answer,
  CLUE_IDS,
  ENDINGS,
  endOpen,
  look,
  LOOKS,
  newGate,
  optOpen,
  ROUNDS,
  type GateState,
} from "@/proto/gate";

/** 열려 있는 말 가운데 흔들림이 가장 큰 것만 고른다 */
function boldest(start: GateState): GateState {
  return ROUNDS.reduce((s, r) => {
    const open = r.opts.filter((o) => optOpen(o, s));
    return answer(
      s,
      open.reduce((a, b) => (b.sway > a.sway ? b : a)),
    );
  }, start);
}

describe("시안 1-1 교문", () => {
  it("다섯 곳 가운데 세 곳만 볼 수 있다", () => {
    const s = CLUE_IDS.reduce(look, newGate());
    expect(s.looked).toHaveLength(LOOKS);
    expect(look(s, "cam")).toBe(s);
  });

  it("단서마다 열리는 말이 정확히 하나 있다", () => {
    const opts = ROUNDS.flatMap((r) => r.opts);
    for (const id of CLUE_IDS) expect(opts.filter((o) => o.clue === id)).toHaveLength(1);
  });

  it("단서가 없어도 매번 고를 말이 둘 이상 있다", () => {
    for (const r of ROUNDS) expect(r.opts.filter((o) => !o.clue).length).toBeGreaterThanOrEqual(2);
  });

  it("아무것도 보지 않아도 아이들을 들여보내는 길이 열린다", () => {
    const s = boldest(newGate());
    expect(
      endOpen(
        ENDINGS.find((e) => e.id === "a")!,
        s,
      ),
    ).toBe(true);
    expect(
      endOpen(
        ENDINGS.find((e) => e.id === "e")!,
        s,
      ),
    ).toBe(false);
  });

  it("살펴본 것이 있어야 못 본 척하는 길이 열린다", () => {
    const s = boldest(look(look(newGate(), "tag"), "list"));
    expect(
      endOpen(
        ENDINGS.find((e) => e.id === "e")!,
        s,
      ),
    ).toBe(true);
  });

  it("규칙만 말하면 규칙을 어기는 길은 닫혀 있다", () => {
    const s = ROUNDS.reduce((x, r) => answer(x, r.opts[0]!), newGate());
    expect(ENDINGS.filter((e) => endOpen(e, s)).map((e) => e.id)).toEqual(["b", "c", "d", "f"]);
  });
});
