import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { chapter5Pictures, files } from "./art";
import { secrets, type Secret } from "./story";
import {
  advance,
  bases,
  clearYesterday,
  cuts,
  lineAt,
  lines,
  remaining,
  remember,
  spots,
  start,
  students,
  yesterday,
  type Basis,
  type Spot,
  type State,
  type Step,
} from "./story5";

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

describe("도트가 된 하루 5장 17시 17분", () => {
  it("모든 줄의 첫 컷은 0에 시작하고 뒤의 컷 시간은 커진다", () => {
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

  it("금요일에 쓰는 그림이 모두 있고 비·우산·봄 그림은 없다", () => {
    const paths = chapter5Pictures.map((key) => files[key]);
    for (const path of paths) {
      expect(existsSync(join("public", "haru", path)), path).toBe(true);
      expect(path).not.toMatch(
        /rain|umbrella|spring|(?:^|\/)(?:cut_nurse|cut_glass|cut_gate_out|bg_gate|bg_classroom)\./,
      );
    }
    for (const name of [
      "counsel",
      "counsel_warm",
      "gym_light",
      "store_enter",
      "box_open",
      "box_top",
      "officer_away",
      "minseo_sleeve",
      "office_grab",
      "office_click",
      "office_door",
      "teacher_screen",
      "two_papers",
      "roster_sign",
      "palm_hall",
      "return",
      "minseo_far",
      "notebook",
      "lockdoor",
      "minseo",
      "hall3",
      "glass_sun",
      "teacher_phone",
      "sleeve",
    ])
      expect(paths).toContain("cut/cut_" + name + ".webp");
  });

  it("직접 열어도 금요일 아침부터 시작하며, 전한 말을 모르면 보건 선생님 세 줄을 건너뛴다", () => {
    expect(start()).toEqual({ step: "morning", looked: [] });
    const direct = until(start(), "look").steps;
    expect(direct.slice(-3)).toEqual(["stamp", "schedule", "here"]);
    for (const secret of Object.keys(secrets) as Secret[]) {
      const morning = until(start({ secret }), "look").steps;
      expect(morning).toEqual([
        ...direct.slice(0, -2),
        ...(secret === "tell" ? ["nurse", "heard", "kept"] : []),
        "schedule",
        "here",
      ]);
    }
  });

  it("4장에서 앞선 선택만 이어 받고 다시 시작해도 그 선택은 유지한다", () => {
    const fourth = { poster: "names", label: "all", call: "old" } as const;
    const all = { ...fourth, rule: "list", record: "memo", secret: "tell", find: "hall" } as const;
    for (const picks of [fourth, all]) {
      remember({ ...picks, step: "end", looked: ["recording", "speaker"] }, true);
      expect(yesterday).toEqual({ picks, quiet: true });
      const initial = start(yesterday?.picks);
      clearYesterday();
      expect(yesterday).toBeUndefined();
      expect(initial).toEqual({ ...picks, step: "morning", looked: [] });
      const look = until(initial, "look").state;
      const choice = until(advance(look, "gym"), "chooseBasis").state;
      const end = until(advance(choice, "form"), "end").state;
      expect(end).toMatchObject({ ...picks, looked: ["gym"], basis: "form" });
      expect(advance(end)).toEqual(initial);
    }
    remember({ step: "recall", looked: [] }, false);
    expect(yesterday).toBeUndefined();
  });

  const tours = {
    store: ["store", "locked"],
    gym: ["gym", "festival"],
    minseo: ["minseo", "slow"],
  } satisfies Record<Spot, Step[]>;
  it("세 곳 가운데 한 곳만 들르고 17시로 넘어간다", () => {
    const look = until(start(), "look").state;
    expect(Object.keys(spots)).toEqual(Object.keys(tours));
    expect(advance(look)).toBe(look);
    expect(advance(look, "gate")).toBe(look);
    for (const spot of Object.keys(spots) as Spot[]) {
      const tour = until(advance(look, spot), "five");
      expect(tour.steps).toEqual(tours[spot]);
      expect(tour.state.looked).toEqual([spot]);
      const beforeChoice = until(tour.state, "chooseBasis").steps;
      expect(beforeChoice.filter((step) => ["lightUp", "comfort", "pull"].includes(step))).toEqual([
        "lightUp",
        "comfort",
        "pull",
      ]);
    }
  });

  it("아홉 이름의 학년과 기준별로 남는 3명, 4명, 9명이 맞다", () => {
    expect(students.map(({ grade, name }) => grade + "학년 " + name)).toEqual([
      "3학년 도윤",
      "3학년 서아",
      "4학년 준우",
      "4학년 하린",
      "4학년 시우",
      "6학년 지호",
      "6학년 채원",
      "6학년 유준",
      "6학년 서윤",
    ]);
    expect(remaining("gate").map(({ name }) => name)).toEqual(["도윤", "하린", "서윤"]);
    expect(remaining("app").map(({ name }) => name)).toEqual(["서아", "준우", "채원", "유준"]);
    expect(remaining("form")).toEqual(students);
  });

  const paths = {
    gate: {
      steps: ["gate", "gateCount", "gateDrop", "gateLeft"],
      count: 3,
      log: "문 기록 6명.",
      missed: "문을 지나지 못한 까닭.",
      reply: "네? 둘 다 독감으로 일주일을 쉬었다고요?",
    },
    app: {
      steps: ["app", "appCount", "appDrop", "appLeft"],
      count: 4,
      log: "앱 기록 5명.",
      missed: "앱을 열지 않은 까닭.",
      reply: "아, 세 집 다 가정통신문을 종이로 받으시는군요.",
    },
    form: {
      steps: ["form", "formCount", "formStay", "formButton"],
      count: 9,
      log: "읽은 확인서 0건.",
      missed: "상자 속 일곱 장.",
      reply: "일곱은 다니고 있고, 둘은 지난달에 전학 갔군요.",
    },
  } as const;
  it.each(Object.keys(bases) as Basis[])(
    "%s 기준의 추천, 승인, 전화가 일치하고 끝까지 간다",
    (basis) => {
      const look = until(start(), "look").state;
      const choice = until(advance(look, "store"), "chooseBasis").state;
      expect(advance(choice)).toBe(choice);
      expect(advance(choice, "gym")).toBe(choice);
      const branch = until(advance(choice, basis), "sent");
      const { steps, count, log, missed, reply } = paths[basis];
      expect(branch.steps).toEqual(steps);
      expect(lineAt(steps[1], basis).text).toContain(`정리 추천 ${count}명.`);
      const end = until(branch.state, "end");
      expect(
        end.steps.filter((step) => ["basisLog", "transfer", "todayLog", "reply"].includes(step)),
      ).toEqual(["basisLog", "transfer", "todayLog", "reply"]);
      expect(lineAt("basisLog", basis)).toEqual({ who: "기록", text: log, missed });
      expect(lineAt("transfer", basis).text).toBe(`전출 처리 ${count}건 [승인]`);
      expect(lineAt("todayLog", basis).text).toBe(
        `오늘. 정리 ${count}건. 승인: 한 ○○. 화면을 본 시간 2초.`,
      );
      expect(lineAt("reply", basis)).toEqual({ who: "한 선생님", text: reply });
      expect(end.steps.slice(-5)).toEqual(["solForm", "eighteen", "tomorrow", "night", "none"]);
      expect(end.state).toEqual({ step: "end", looked: ["store"], basis });
      expect(advance(end.state)).toEqual(start());
    },
  );
});
