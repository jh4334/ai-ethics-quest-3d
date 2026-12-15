import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { chapter3Pictures, files } from "./art";
import { records, type RecordPick } from "./story";
import { finds, type Find } from "./story2";
import {
  advance,
  cuts,
  lineAt,
  lines,
  posters,
  remember,
  spots,
  start,
  yesterday,
  type Poster,
  type Spot,
  type State,
  type Step,
} from "./story3";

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

describe("도트가 된 하루 3장 반딧불", () => {
  it("모든 줄에 시작부터 보이는 컷이 있고 컷 시간은 순서대로다", () => {
    expect(Object.keys(cuts).sort()).toEqual(Object.keys(lines).sort());
    for (const row of Object.values(cuts)) {
      expect(row[0][0]).toBe(0);
      let previous = -1;
      for (const [ms, cut] of row) {
        expect(ms).toBeGreaterThan(previous);
        expect(cut).toBeTruthy();
        previous = ms;
      }
    }
  });

  it("맑은 가을 수요일에 쓰는 그림이 모두 있고 비와 봄 배경은 없다", () => {
    const paths = chapter3Pictures.map((key) => files[key]);
    for (const file of paths) {
      expect(existsSync(join("public", "haru", file)), file).toBe(true);
      expect(file).not.toMatch(
        /(?:^|\/)(?:cut_glass|cut_gate_out|teacher_umbrella|adult_umbrella|bg_classroom|bg_gate|bg_hall_rain|haru_rain_\w+)\./,
      );
    }
    expect(paths).toContain("cut/cut_glass_sun.webp");
    expect(paths).toContain("cut/cut_firefly.webp");
    expect(paths).toContain("cut/cut_poster_mix.webp");
  });

  it("1장 선택이 없어도 2장에서 고른 문과 찾기는 다시 물어보지 않는다", () => {
    const second = { rule: "wait", find: "entrust" } as const;
    const both = { ...second, record: "ask", secret: "unknown" } as const;
    for (const picks of [both, second]) {
      remember({ ...picks, step: "end", looked: ["template", "sol"] }, true);
      expect(yesterday).toEqual({ picks, quiet: true });
      const initial = start(yesterday?.picks);
      expect(initial).toEqual({ ...picks, step: "morning", looked: [] });
      expect(
        advance({ ...initial, step: "end", looked: ["choir", "print"], poster: "words" }),
      ).toEqual(initial);
    }
    remember({ step: "recall", looked: [] }, false);
    expect(yesterday).toBeUndefined();
  });

  it("서로 다른 두 곳을 어느 순서로 보든 두 번째에 동의서로 간다", () => {
    const look = until(start({ find: "all" }), "look").state;
    expect(advance(look)).toBe(look);
    expect(advance(look, "dot")).toBe(look);
    const ids = Object.keys(spots) as Spot[];
    expect(ids).toHaveLength(4);
    const tours = {
      drawings: ["drawings", "search"],
      teacher: ["teacher"],
      choir: ["choir", "chairs"],
      print: ["print"],
    } satisfies Record<Spot, Step[]>;
    for (const first of ids) {
      const back = until(advance(look, first), "look");
      expect(back.steps).toEqual(tours[first]);
      expect(advance(back.state, first)).toBe(back.state);
      for (const second of ids.filter((id) => id !== first)) {
        const next = until(advance(back.state, second), "consent");
        expect(next.steps).toEqual(tours[second]);
        expect(next.state.looked).toEqual([first, second]);
      }
    }
  });

  it("지우기를 뺀 1장 기록 셋은 계단 기록이 남은 줄만 거친다", () => {
    for (const record of Object.keys(records) as RecordPick[]) {
      const result = until({ ...start({ record }), step: "app" }, "minseo");
      expect(result.steps).toEqual(["app", record === "erase" ? "erased" : "kept"]);
    }
  });

  const mornings = {
    all: ["all", "wave", "unaware"],
    hall: ["hall", "nosebleed", "hallFields"],
    announce: ["announce", "reply", "yesterdayChild", "passing"],
    entrust: ["entrust", "door", "held"],
  } satisfies Record<Find, Step[]>;
  const paths = (Object.keys(finds) as Find[]).flatMap((find) =>
    (Object.keys(posters) as Poster[]).flatMap((poster) =>
      (["erase", "memo", undefined] as const).map((record) => ({ find, poster, record })),
    ),
  );
  it("찾기 넷과 포스터 넷, 기록 유무와 지움 여부를 조합하면 48가지다", () => {
    expect(Object.keys(finds)).toHaveLength(4);
    expect(Object.keys(posters)).toHaveLength(4);
    expect(paths).toHaveLength(48);
  });

  it.each(paths)(
    "$find → $poster 길에서 기록($record)에 맞게 끝까지 간다",
    ({ find, poster, record }) => {
      const intro = start();
      expect(intro.step).toBe("recall");
      expect(advance(intro)).toBe(intro);
      expect(advance(intro, poster)).toBe(intro);
      const first = record
        ? start({ rule: "name", record, secret: "report", find })
        : advance(intro, find);
      const morning = until(first, "art");
      expect(morning.steps).toEqual(["morning", "teacherFocus", "outsiders", ...mornings[find]]);
      const look = until(morning.state, "look");
      expect(look.steps.slice(-4)).toEqual(["claim", "unverified", "back", "unread"]);
      const back = until(advance(look.state, "drawings"), "look");
      const choose = until(advance(back.state, "choir"), "choose").state;
      expect(advance(choose)).toBe(choose);
      expect(advance(choose, find)).toBe(choose);
      const result = until(advance(choose, poster), "dad");
      expect(result.steps[0]).toBe(poster);
      expect(result.steps.filter((step) => lineAt(step).missed)).toEqual([poster + "Log"]);
      expect(result.steps.at(-1)).toBe(poster + "Log");
      const end = until(result.state, "end");
      const condition = record === "erase" ? ["erased"] : record ? ["kept"] : [];
      expect(end.steps.slice(end.steps.indexOf("app"))).toEqual([
        "app",
        ...condition,
        "minseo",
        "teacherRead",
        "notebook",
        "zero",
        "friday",
        "stop",
        "thirteen",
        "question",
      ]);
      expect(end.state).toEqual({ ...first, step: "end", looked: ["drawings", "choir"], poster });
      expect(advance(end.state)).toEqual(record ? first : intro);
    },
  );
});
