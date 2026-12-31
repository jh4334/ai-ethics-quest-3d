import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { chapter6Pictures, files } from "./art";
import { posters, type Poster } from "./story3";
import { bases, remaining, students, type Basis } from "./story5";
import {
  advance,
  backups,
  clearYesterday,
  cuts,
  fixes,
  lineAt,
  lines,
  opensToday,
  optionsAt,
  people,
  remember,
  rules,
  signs,
  start,
  transferredRows,
  yesterday,
  type Backup,
  type Choice,
  type Rule,
  type Sign,
  type Step,
  type Who,
} from "./story6";

function keys<T extends object>(options: T) {
  return Object.keys(options) as (keyof T)[];
}

// 실제 단추가 나오는 줄에서만 하나씩 고른다. 같은 줄에 멈추거나 끝없이 돌면 실패한다.
function play(choices: Choice[], state = start()) {
  const steps: Step[] = [];
  let i = 0;
  const limit = Object.keys(lines).length * 2;
  while (state.step !== "end" && steps.length < limit) {
    steps.push(state.step);
    const options = optionsAt(state);
    const choice = options ? choices[i++] : undefined;
    if (options && (!choice || !Object.hasOwn(options, choice)))
      throw new Error(state.step + "에서 고를 수 없는 항목: " + choice);
    state = advance(state, choice);
  }
  expect(state.step).toBe("end");
  expect(i).toBe(choices.length);
  return { steps, state };
}

const mornings = {
  gate: ["gate", "maskMom", "gateRecord", "maskTeacher", "gatePhoto", "gateReply"],
  app: ["app", "teacherPhone", "father", "fatherNear", "appPhoto", "appReply"],
  form: ["form", "formPhone", "parentAsk", "mother", "parentTeacher", "nine"],
} satisfies Record<Basis, Step[]>;
const credits = {
  dot: { write: ["dotWrite", "whaleChild", "childAsk"], leave: ["dotLeave", "drawFirefly"] },
  names: { write: ["namesWrite", "questionMark"], leave: ["namesLeave", "drawFirefly"] },
  original: { write: ["originalWrite"], leave: ["originalLeave", "pretty"] },
  words: { write: ["hang", "artTeacher"], leave: ["putAway", "artTeacher"] },
} satisfies Record<Poster, Record<Sign, Step[]>>;
const consequences = {
  off: ["off", "chair"],
  open: ["open", "closedBox"],
  ask: ["ask", "notRead"],
} satisfies Record<Rule, Step[]>;

// 당번표 아홉 가지를 직접 대조한다. 두 칸이 같은 경우와 미룬 경우는 금요일에 열지 못한다.
const openings = {
  homeroom: { next: "next", later: "later", vice: "vice" },
  office: { next: "next", later: "later", vice: "vice" },
  vice: { next: "next", later: "later", vice: "same" },
} satisfies Record<Who, Record<Backup, Step>>;
const opened = {
  off: ["offRead", "offLeft"],
  open: ["openRead", "openBox"],
  ask: ["replies", "ring", "still"],
} satisfies Record<Rule, Step[]>;
const closed = {
  off: ["offClosed", "offStill"],
  open: ["openLocked", "blankList"],
  ask: ["replies", "noCall", "still"],
} satisfies Record<Rule, Step[]>;

function friday({ rule, who, backup }: { rule: Rule; who: Who; backup: Backup }) {
  const opening = openings[who][backup];
  const outcomes = opening === "next" || opening === "vice" ? opened : closed;
  return ["friday", "three", "twoPapers", "absent", "alert", opening, ...outcomes[rule], "review"];
}

const paths = keys(bases).flatMap((basis) =>
  keys(posters).flatMap((poster) => keys(signs[poster]).map((sign) => ({ basis, poster, sign }))),
);
const plans = keys(rules).flatMap((rule) =>
  keys(people).flatMap((who) => keys(backups).map((backup) => ({ rule, who, backup }))),
);
const changes = [
  ...keys(rules).map(
    (rule) => ({ fix: "rule", pick: rule, steps: ["chooseRule", ...consequences[rule]] }) as const,
  ),
  ...keys(people).map((who) => ({ fix: "who", pick: who, steps: ["chooseWho"] }) as const),
  ...keys(backups).map(
    (backup) => ({ fix: "backup", pick: backup, steps: ["chooseBackup"] }) as const,
  ),
  { fix: "keep" } as const,
];

describe("도트가 된 하루 6장 축제", () => {
  it("모든 줄에 글과 처음부터 보이는 컷이 있다", () => {
    expect(keys(cuts)).toEqual(keys(lines));
    for (const step of keys(lines)) {
      expect(lineAt(step).text).toBeTruthy();
      expect(cuts[step][0][0]).toBe(0);
      expect(cuts[step][0][1]).toBeTruthy();
    }
    expect(lines).not.toHaveProperty("look");
  });

  it("전학 간 두 줄은 문 기준과 앱 기준 명단에서 한 줄씩이다", () => {
    const moved: (typeof students)[number][] = transferredRows.map((index) => students[index]);
    expect(new Set(moved).size).toBe(2);
    for (const basis of ["gate", "app"] as const) {
      expect(remaining(basis).filter((student) => moved.includes(student))).toHaveLength(1);
    }
  });

  it("토요일 그림이 모두 있고 비·우산·봄·노을 그림은 없다", () => {
    const paths = chapter6Pictures.map((key) => files[key]);
    for (const path of paths) {
      expect(existsSync(join("public", "haru", path)), path).toBe(true);
      expect(path).not.toMatch(
        /rain|umbrella|spring|sunset|dusk|evening|(?:^|\/)(?:ch1_end|cut_nurse|cut_glass|cut_gate_out|bg_gate|bg_classroom)\./,
      );
    }
    for (const name of [
      "fest_line",
      "fest_card",
      "card_write",
      "sol_card",
      "dad_kid",
      "mask_mom",
      "parent_ask",
      "poster_haru",
      "art_return",
      "read18",
      "box_bottom",
      "traced",
      "inbox",
      "duty_blank",
      "minseo_paper",
      "pair_back",
      "class_screen",
      "duty_wall",
      "fest_yard",
      "jiwoo_wave",
      "haru_run",
      "haru_think",
      "phone_clip",
      "teacher_phone",
      "roster_sign",
      "two_papers",
      "box_open",
      "poster_mix",
      "firefly",
    ])
      expect(paths).toContain("cut/cut_" + name + ".webp");
  });

  it("직접 열면 기준 다음 포스터를 묻고 한 가지만 모르면 그 질문만 한다", () => {
    const first = start();
    expect(first.step).toBe("recallBasis");
    expect(optionsAt(first)).toBe(bases);
    const second = advance(first, "app");
    expect(second.step).toBe("recallPoster");
    expect(optionsAt(second)).toBe(posters);
    expect(second).toEqual(start({ basis: "app" }));
    const ready = start({ basis: "app", poster: "words" });
    expect(ready.step).toBe("morning");
    expect(advance(second, "words")).toEqual(ready);
    expect(advance(start({ poster: "words" }), "app")).toEqual(ready);
  });

  it("5장에서 여덟 선택과 음소거를 이어 받고 문의 규칙과 정리 방법을 따로 남긴다", () => {
    const picks = {
      record: "memo",
      secret: "tell",
      find: "hall",
      poster: "original",
      label: "once",
      call: "fact",
      basis: "gate",
    } as const;
    remember({ ...picks, rule: "name", step: "end", looked: ["gym"] }, true);
    expect(yesterday).toEqual({ picks: { ...picks, door: "name" }, quiet: true });
    const initial = start(yesterday?.picks);
    clearYesterday();
    expect(yesterday).toBeUndefined();
    const { state, steps } = play(["write", "open", "office", "next", "rule", "ask"], initial);
    expect(steps[0]).toBe("morning");
    expect(state).toMatchObject({ ...picks, door: "name", rule: "ask" });
    remember({ basis: "form", step: "end", looked: ["minseo"] }, false);
    expect(start(yesterday?.picks)).toEqual({ basis: "form", step: "recallPoster" });
    clearYesterday();
  });

  it("맡은 분이 아픈 금요일의 줄에는 당번으로 고를 수 있는 분의 이름을 적지 않는다", () => {
    const names = ["한 선생님", "박 주무관님"];
    for (const step of ["openRead", "openBox", "offRead", "ring"] as const)
      for (const name of names) expect(lineAt(step).text).not.toContain(name);
  });

  it("각 선택은 고를 때까지 넘어가지 않고 포스터마다 이름을 묻는 말과 단추가 맞다", () => {
    const questions = {
      dot: "짧은 날개 옆에",
      names: "빈 줄에",
      original: "'확인 안 됨' 옆에",
      words: "내 그림을",
    };
    for (const poster of keys(posters)) {
      const options = {
        recallBasis: bases,
        recallPoster: posters,
        chooseSign: signs[poster],
        chooseRule: rules,
        chooseWho: people,
        chooseBackup: backups,
        chooseFix: fixes,
      };
      expect(lineAt("chooseSign", poster).text).toBe(questions[poster]);
      for (const step of keys(options)) {
        const state = { step, poster };
        expect(optionsAt(state)).toBe(options[step]);
        expect(advance(state)).toBe(state);
        expect(advance(state, step === "recallBasis" ? "words" : "gate")).toBe(state);
      }
    }
  });

  it("정리 방법과 관계없이 오늘 연 경우는 옆 반과 당번이 아닌 교감 선생님뿐이다", () => {
    for (const plan of plans) {
      const step = openings[plan.who][plan.backup];
      expect(opensToday({ ...plan, step })).toBe(step === "next" || step === "vice");
    }
  });

  it("기준·포스터·이름 24가지, 정리·당번 27가지, 그대로 두기와 다시 고르기 10가지다", () => {
    expect(paths).toHaveLength(24);
    expect(plans).toHaveLength(27);
    expect(keys(fixes)).toEqual(["rule", "who", "backup", "keep"]);
    expect(changes).toHaveLength(10);
  });

  it.each(paths)(
    "$basis → $poster → $sign 뒤 270개 길에서 한 번만 고치고 끝까지 간다",
    ({ basis, poster, sign }) => {
      const beforeRule = [
        "recallBasis",
        "recallPoster",
        "morning",
        "festivalCard",
        "cardWrite",
        "solCard",
        "dadKid",
        "kid",
        "dad",
        ...mornings[basis],
        "poster",
        "think",
        poster,
        ...(poster === "words" ? ["artReturn"] : []),
        "chooseSign",
        ...credits[poster][sign],
        "decided",
        "read18",
        "roster",
        "boxBottom",
        "traced",
        "tracedNear",
        "bundle",
        "corner",
        "inbox",
        "unread",
        "scroll",
        "officer",
        "teacher",
        "inboxWide",
        "dutyBlank",
        "tracedAgain",
        "minseo",
        "pair",
        "pairWide",
        "calendar",
        "classScreen",
        "chooseRule",
      ];
      for (const plan of plans) {
        const { rule, who, backup } = plan;
        const first = [
          ...beforeRule,
          ...consequences[rule],
          "oneMail",
          "dutyWall",
          "duty",
          "dutyLock",
          "chooseWho",
          "chooseBackup",
          ...friday(plan),
          "chooseFix",
        ];
        for (const change of changes) {
          const { fix } = change;
          const choices: Choice[] = [basis, poster, sign, rule, who, backup, fix];
          const final = { ...plan };
          const replay: string[] = [];
          if (fix !== "keep") {
            choices.push(change.pick);
            if (fix === "rule") final.rule = change.pick;
            if (fix === "who") final.who = change.pick;
            if (fix === "backup") final.backup = change.pick;
            replay.push(...change.steps, ...friday(final));
          }
          const { state, steps } = play(choices);
          expect(steps, choices.join(" → ")).toEqual([
            ...first,
            ...replay,
            "last",
            "write",
            "yard",
            "jiwoo",
            "run",
            "wide",
          ]);
          expect(state).toEqual({ basis, poster, sign, ...final, fix, step: "end" });
        }
      }
    },
  );
});
