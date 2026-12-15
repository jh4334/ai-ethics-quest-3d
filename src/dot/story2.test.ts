import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { files } from "./art";
import { feeds, recordsCamera } from "./cameras";
import { rules, type Rule } from "./story";
import {
  advance,
  cuts,
  finds,
  lineAt,
  lines,
  spots,
  start,
  type Find,
  type Spot,
  type State,
  type Step,
} from "./story2";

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

describe("도트가 된 하루 2장 찾는 사람", () => {
  it("모든 줄에 바로 시작하는 컷이 있다", () => {
    expect(Object.keys(cuts).sort()).toEqual(Object.keys(lines).sort());
    for (const row of Object.values(cuts)) {
      expect(row[0][0]).toBe(0);
      expect(row[0][1]).toBeTruthy();
    }
  });

  it("2장의 글과 선택지에 다른 시안의 단서가 섞이지 않는다", () => {
    const script = JSON.stringify({ lines, spots, finds, rules });
    expect(script).not.toContain("노란 우비");
    expect(script).not.toContain("어제 없어졌던 애");
  });

  it("저장되는 칸은 전체 42대, 복도 12대, 방송과 기다리기 0대다", () => {
    expect(new Set(feeds.map(([place]) => place)).size).toBe(42);
    for (const [step, count] of [
      ["all", 42],
      ["allLog", 42],
      ["hall", 12],
      ["gridPupils", 12],
      ["entrustLog", 0],
      ["announceLog", 0],
    ] as const) {
      const cut = cuts[step][0][1];
      expect(feeds.filter(([place]) => recordsCamera(cut, place))).toHaveLength(count);
    }
    for (const name of ["보건실 문", "상담실 문", "화장실 앞"]) {
      expect(feeds).toContainEqual([name, "door"]);
      expect(recordsCamera("gridHall", name)).toBe(false);
    }
  });

  it("쓰는 그림이 모두 있다", () => {
    for (const file of Object.values(files))
      expect(existsSync(join("public", "haru", file)), file).toBe(true);
  });

  it("1장에서 넘어오면 규칙을 다시 묻지 않고 처음부터 해도 세 선택을 유지한다", () => {
    const picks = { rule: "child", record: "memo", secret: "consult" } as const;
    const first = start(picks);
    expect(first).toEqual({ ...picks, step: "morning", looked: [] });
    const look = until(first, "look").state;
    const second = until(advance(look, "sol"), "look").state;
    const choose = until(advance(second, "template"), "choose").state;
    const end = until(advance(choose, "all"), "end").state;
    expect(end).toMatchObject({ ...picks, find: "all" });
    expect(advance(end)).toEqual(first);
  });

  it("어느 두 곳을 어떤 순서로 보든 두 번째에 둘러보기를 마친다", () => {
    const look = until(start({ rule: "wait" }), "look").state;
    expect(advance(look)).toBe(look);
    expect(advance(look, "hall")).toBe(look);
    const ids = Object.keys(spots) as Spot[];
    expect(ids).toHaveLength(4);
    for (const first of ids) {
      const back = until(advance(look, first), "look");
      expect(back.steps).toHaveLength(2);
      expect(advance(back.state, first)).toBe(back.state);
      for (const other of ids.filter((id) => id !== first)) {
        const next = until(advance(back.state, other), "choose");
        expect(next.steps).toEqual([
          other,
          advance(advance(back.state, other)).step,
          "canFind",
          "solCamera",
          "solDot",
          "prompt",
        ]);
        expect(next.state.looked).toEqual([first, other]);
      }
    }
  });

  const gates = {
    list: ["list", "grandmaNear", "intercom", "scarf"],
    name: ["name", "adults", "stranger"],
    child: ["child", "haruWait", "heldHands", "ring"],
    wait: ["wait", "queue", "teacherRun"],
  } satisfies Record<Rule, Step[]>;
  const paths = (Object.keys(rules) as Rule[]).flatMap((rule) =>
    (Object.keys(finds) as Find[]).map((find) => ({ rule, find })),
  );
  it("문의 규칙 넷과 찾기 넷을 조합할 수 있다", () => {
    expect(Object.keys(rules)).toHaveLength(4);
    expect(Object.keys(finds)).toHaveLength(4);
    expect(paths).toHaveLength(16);
  });

  it.each(paths)("$rule 규칙을 적용한 뒤 $find 길로 가서 2장을 마친다", ({ rule, find }) => {
    const intro = start();
    expect(intro.step).toBe("recall");
    expect(advance(intro)).toBe(intro);
    expect(advance(intro, find)).toBe(intro);
    const gate = until(advance(intro, rule), "applyRule");
    expect(gate.steps).toEqual(["morning", "grandmaFocus", "callGrandma", "unverified", "collar"]);
    const family = until(advance(gate.state), "grandmaClear");
    expect(family.steps).toEqual(gates[rule]);
    const look = until(family.state, "look").state;
    const back = until(advance(look, "cameras"), "look").state;
    const choose = until(advance(back, "storage"), "choose").state;
    expect(advance(choose)).toBe(choose);
    expect(advance(choose, rule)).toBe(choose);
    const search = until(advance(choose, find), "store");
    expect(search.steps[0]).toBe(find);
    expect(search.steps.filter((step) => lineAt(step).missed)).toEqual([find + "Log"]);
    expect(search.steps.at(-1)).toBe(find + "Log");
    const end = until(search.state, "end");
    expect(end.steps).toContain("callMinseo");
    expect(end.steps.slice(-4)).toEqual(["lockDoor", "lockScreen", "notebook", "deadline"]);
    expect(end.state).toEqual({ rule, find, looked: ["cameras", "storage"], step: "end" });
    expect(advance(end.state)).toEqual(intro);
  });
});
