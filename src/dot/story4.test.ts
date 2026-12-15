import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { chapter4Pictures, files } from "./art";
import { posters, type Poster } from "./story3";
import {
  advance,
  calls,
  cuts,
  labels,
  lineAt,
  lines,
  remember,
  spots,
  start,
  yesterday,
  type Call,
  type Label,
  type Spot,
  type State,
  type Step,
} from "./story4";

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

describe("도트가 된 하루 4장 목소리", () => {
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

  it("맑은 가을 목요일에 쓰는 그림은 실제로 있고 비·우산·봄 그림이 없다", () => {
    const paths = chapter4Pictures.map((key) => files[key]);
    for (const path of paths) {
      expect(existsSync(join("public", "haru", path)), path).toBe(true);
      expect(path).not.toMatch(
        /rain|umbrella|(?:^|\/)(?:cut_glass|cut_gate_out|bg_gate|bg_classroom)\./,
      );
    }
    for (const name of [
      "kid_draw",
      "studio",
      "seojun",
      "jiwoo_turn",
      "grandma_phone",
      "grandma_glad",
      "grandma_puzzle",
      "grandma_wait",
      "teacher_phone",
      "speaker",
      "run",
      "stop",
      "lunch_line",
      "button_free",
      "button",
      "bags",
      "gate_leave",
      "jiwoo_think",
      "seojun_worry",
      "seojun_sorry",
      "phone_clip",
      "evening_home",
      "drawer",
      "glass_sun",
      "hall3",
      "hall_screen",
      "hall_pass",
      "firefly",
      "poster_mix",
    ])
      expect(paths).toContain("cut/cut_" + name + ".webp");
  });

  it("3장에서 넘어온 포스터, 이전 선택과 음소거만 이어 받고 다시 해도 이전 선택을 유지한다", () => {
    const third = { find: "announce", poster: "original" } as const;
    const second = { ...third, rule: "name" } as const;
    const first = { ...second, record: "ask", secret: "unknown" } as const;
    for (const picks of [third, second, first]) {
      remember({ ...picks, step: "end", looked: ["drawings", "choir"] }, true);
      expect(yesterday).toEqual({ picks, quiet: true });
      const initial = start(yesterday?.picks);
      expect(initial).toEqual({ ...picks, step: "morning", looked: [] });
      expect(
        advance({
          ...initial,
          step: "end",
          looked: ["recording", "speaker"],
          label: "made",
          call: "fact",
        }),
      ).toEqual(initial);
    }
    remember({ step: "recall", looked: [] }, false);
    expect(yesterday).toBeUndefined();
  });

  it("둘러보기 네 곳 중 서로 다른 두 곳을 보고 표시를 정한다", () => {
    const look = until(start({ poster: "words" }), "look").state;
    expect(advance(look)).toBe(look);
    expect(advance(look, "teacher")).toBe(look);
    const tours = {
      fragments: ["fragments", "laugh"],
      seojun: ["seojun", "strange"],
      speaker: ["speaker", "chatter"],
      recording: ["recording", "bibimbap"],
    } satisfies Record<Spot, Step[]>;
    const ids = Object.keys(spots) as Spot[];
    expect(ids).toHaveLength(4);
    for (const first of ids) {
      const back = until(advance(look, first), "look");
      expect(back.steps).toEqual(tours[first]);
      expect(advance(back.state, first)).toBe(back.state);
      for (const second of ids.filter((id) => id !== first)) {
        const choice = until(advance(back.state, second), "chooseLabel");
        expect(choice.steps).toEqual([...tours[second], "listeners", "labelPrompt"]);
        expect(choice.state.looked).toEqual([first, second]);
      }
    }
  });

  it.each([
    ["made", "확인되지 않은 정보입니다.", "phone"],
    ["all", "지금 안내. 확인되지 않은 정보입니다.", "livePhone"],
    ["once", "확인되지 않은 정보입니다.", "phone"],
  ] as const)("%s 선택에 따라 도트의 응답과 전화 화면의 표시가 일치한다", (label, text, cut) => {
    const reply = advance({ ...start(), step: "tryCall", label });
    expect(lineAt(reply.step)).toMatchObject({ who: "도트", text });
    expect(cuts[reply.step]).toEqual([[0, cut]]);
    expect(advance(reply).step).toBe("callPrompt");
  });

  const mornings = {
    dot: ["dot", "drawing", "wing"],
    names: ["names", "blank", "question"],
    original: ["original", "noAnswer", "whale"],
    words: ["words", "choir", "passing"],
  } satisfies Record<Poster, Step[]>;
  const broadcasts = {
    made: ["made", "nothing"],
    all: ["all", "newLabel"],
    once: ["once", "listening", "late"],
  } satisfies Record<Label, Step[]>;
  const lunches = {
    made: ["curry", "cheer", "line", "unlabeled"],
    all: ["lunchNotice", "curryDated", "lastWeekLunch", "water", "again", "count"],
    once: ["curry", "oldNews", "missed", "stairs", "stop"],
  } satisfies Record<Label, Step[]>;
  const departures = {
    made: ["madeBags", "ask", "gate", "five"],
    all: ["allBags", "ignored", "gate", "fifteen"],
    once: ["onceBags", "familiar", "gate", "twenty"],
  } satisfies Record<Label, Step[]>;

  const paths = (Object.keys(posters) as Poster[]).flatMap((poster) =>
    (Object.keys(labels) as Label[]).flatMap((label) =>
      (Object.keys(calls) as Call[]).map((call) => ({ poster, label, call })),
    ),
  );
  it("포스터 4가지, 표시 3가지, 전화 4가지로 48개 길이 열린다", () => {
    expect(Object.keys(posters)).toHaveLength(4);
    expect(Object.keys(labels)).toHaveLength(3);
    expect(Object.keys(calls)).toHaveLength(4);
    expect(paths).toHaveLength(48);
  });

  it.each(paths)(
    "$poster → $label → $call 길에서 해당하는 줄만 거쳐 끝까지 간다",
    ({ poster, label, call }) => {
      const intro = start();
      expect(intro.step).toBe("recall");
      expect(advance(intro, label)).toBe(intro);
      const morning = until(advance(intro, poster), "studio");
      expect(morning.steps).toEqual(["morning", ...mornings[poster]]);
      const looking = until(morning.state, "look");
      expect(looking.steps.slice(-3)).toEqual(["tryVoice", "missing", "unheard"]);
      const back = until(advance(looking.state, "speaker"), "look");
      const choice = until(advance(back.state, "recording"), "chooseLabel").state;
      const report = until(advance(choice, label), "chooseCall");
      for (const state of [intro, choice, report.state]) expect(advance(state)).toBe(state);
      expect(advance(choice, call)).toBe(choice);
      expect(advance(report.state, label)).toBe(report.state);
      expect(report.steps).toEqual([
        ...broadcasts[label],
        "ring",
        "hello",
        "grandma",
        "atSchool",
        "fourDays",
        "hospital",
        "tryCall",
        label === "all" ? "unverifiedNotice" : "unverified",
        "callPrompt",
      ]);

      const phone = until(advance(report.state, call), "lunch");
      const replies = {
        splice:
          label === "once"
            ? ["splice", "spliceVoice", "glad", "notMine"]
            : ["splice", "spliceNotice", "spliceVoice", "puzzle", "linger"],
        old:
          label === "all"
            ? ["oldNotice", "old", "howToday", "notToday"]
            : ["old", "lastWeek", "today", "notToday"],
        fact: [label === "all" ? "factNotice" : "fact", "temperature", "someone", "true"],
        teacher: ["teacher", "waiting", "sunlight", "thankYou", "noVoice"],
      } satisfies Record<Call, Step[]>;
      expect(phone.steps).toEqual([...replies[call], call + "Log"]);
      const lunch = until(phone.state, "afternoon");
      expect(lunch.steps).toEqual(["lunch", ...lunches[label]]);
      const afternoon = until(lunch.state, "evening");
      expect(afternoon.steps).toEqual([
        "afternoon",
        "noMorning",
        "preview",
        "buttons",
        "press",
        ...(label === "once" ? [] : ["madeNotice"]),
        "rehearsal",
        "silence",
        "never",
        ...(call === "splice" ? ["iDid"] : []),
        ...departures[label],
        "schedule",
        "search",
        "none",
        "sorry",
        "thanks",
        "correction",
        "clip",
        "auditorium",
        label + "Log",
      ]);
      expect(
        [...phone.steps, ...lunch.steps, ...afternoon.steps].filter((step) => lineAt(step).missed),
      ).toEqual([call + "Log", label + "Log"]);
      const dinner = {
        splice: label === "once" ? ["thought", "sol", "also"] : ["heard"],
        old: [label === "all" ? "taste" : "when"],
        fact: ["meal"],
        teacher: ["window"],
      } satisfies Record<Call, Step[]>;
      const end = until(afternoon.state, "end");
      expect(end.steps).toEqual([
        "evening",
        "home",
        ...dinner[call],
        "still",
        "drawer",
        "envelope",
        "extra",
        "found",
        "night",
        "tomorrow",
      ]);
      expect(end.state).toEqual({
        step: "end",
        looked: ["speaker", "recording"],
        poster,
        label,
        call,
      });
      expect(advance(end.state)).toEqual(intro);
    },
  );
});
