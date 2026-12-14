import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CH1 } from "@/story/ch1";
import { newLocal, newMem, run } from "@/story/types";
import { answer, begin, CH1_KEY, useStory } from "@/story/useStory";
import { caneMoment, cueTimes, cutAt, threatAt, type Moment } from "./cane";
import { direct, exitAt, finales, spots, STAGE_KEY } from "./direction";

describe("1장 그림책 무대", () => {
  it("지팡이 대목에만 시간 순서대로 컷을 바꾸고 각 줄의 마지막 그림에서 기다린다", () => {
    const timing = {
      drop: [
        [0, "shoulder"],
        [1300, "floor"],
      ],
      near: [
        [0, "corner"],
        [2400, "startle"],
      ],
      question: [[0, "jiwoo"]],
      pick: [
        [0, "hesitate"],
        [6500, "sleeve"],
        [9000, "approach"],
        [13000, "shadow"],
        [16000, "fear"],
      ],
      pause: [[0, "resolve"]],
      give: [[0, "hands"]],
      caught: [
        [0, "dot"],
        [1000, "caught"],
      ],
      pass: [
        [0, "dot"],
        [1000, "badge"],
      ],
      name: [[0, "badge"]],
      away: [[0, "away"]],
      tell: [[0, "resolve"]],
      lift: [[0, "lift"]],
      sweep: [
        [0, "jiwoo"],
        [1200, "wall"],
        [3200, "wall"],
      ],
      leave: [
        [0, "door"],
        [3200, "door"],
      ],
      doorAndFound: [
        [0, "door"],
        [3200, "found"],
      ],
      found: [[0, "found"]],
      comfort: [[0, "jiwoo"]],
      record: [[0, "record"]],
    } as const satisfies Record<NonNullable<Moment>, readonly (readonly [number, string])[]>;
    for (const moment of Object.keys(timing) as (keyof typeof timing)[]) {
      const row = timing[moment];
      expect(cueTimes(moment)).toEqual(row.slice(1).map(([t]) => t));
      for (const [i, [t, key]] of row.entries()) {
        if (i) expect(cutAt(moment, t - 1)?.[1]).toBe(row[i - 1]![1]);
        expect(cutAt(moment, t)?.[1]).toBe(key);
      }
      expect(cutAt(moment, 3600000)?.[1]).toBe(row.at(-1)![1]);
    }
    const st = { ...begin(1, newMem()), round: 1, phase: "ask" as const };
    for (const other of [
      { si: 0 },
      { si: 2 },
      { round: 0 },
      { round: 2 },
      { phase: "stop" as const },
      { phase: "decide" as const },
    ]) {
      const moment = caneMoment({ ...st, ...other });
      expect(cutAt(moment, 0)).toBeUndefined();
      expect(cueTimes(moment)).toEqual([]);
    }
  });
  it("지팡이를 고르는 동안만 단계가 올라가고 3에서 기다린다", () => {
    const st = { ...begin(1, newMem()), phase: "pick" as const, round: 1 };
    expect([0, 6499, 6500, 12999, 13000, 600000].map((ms) => threatAt(caneMoment(st), ms))).toEqual(
      [1, 1, 2, 2, 3, 3],
    );
    for (const other of [{ si: 0 }, { si: 2 }, { round: 0 }, { phase: "decide" as const }])
      expect(threatAt(caneMoment({ ...st, ...other }), 60000)).toBe(0);
    expect([0, 1, 2].map((idx) => threatAt(caneMoment({ ...st, phase: "ask", idx }), 0))).toEqual([
      0, 1, 1,
    ]);
  });

  it.each([
    ["give", "b", "본 것: 지우, 외부인 2명. 판단: 외부인 기록과 일치.", "지팡이를 주워 준 일."],
    ["give", "a", "본 것: 지우, 하루, 솔이. 판단: 임시 이름표 확인. 통과.", "솔이의 열."],
    ["tell", "b", "본 것: 지우 1명. 판단: 이상 없음.", "벽에 붙은 두 아이."],
    ["leave", "b", "본 것: 지우 1명. 판단: 이상 없음.", "문 뒤의 두 아이."],
  ])("%s, 교문 %s의 마지막 줄은 도트의 기록이고 긴장이 풀린다", (id, end, say, unseen) => {
    const sc = CH1[1]!;
    const opt = sc.rounds[1]!.opts.find((o) => o.id === id)!;
    for (const first of ["yes", "hide"]) {
      const start = begin(1, { ...newMem(), ends: { "1-1": end } });
      start.l.picks.push(first);
      const lines = run(opt.reply, start);
      const c = answer(start, opt);
      const st = {
        ...start,
        ...c,
        bg: sc.talkBg!,
        phase: "reply" as const,
        round: 1,
        lines,
        idx: lines.length - 1,
      };
      expect(lines.at(-1)).toEqual({ who: "화면", say, aside: "보지 못한 것: " + unseen });
      const cue = direct({ st, sc, c, line: lines.at(-1) });
      const moments = lines.map((_, idx) => caneMoment({ ...st, idx }));
      const bridge = first === "hide" ? ["pause"] : [];
      const reply =
        id === "leave"
          ? first === "hide"
            ? ["doorAndFound", "comfort"]
            : ["leave", "found", "comfort"]
          : id === "tell"
            ? [...bridge, "tell", "lift", "sweep"]
            : end === "a"
              ? [...bridge, "give", "pass", "name", "away"]
              : [...bridge, "give", "caught"];
      expect(moments).toEqual([...reply, "record"]);
      expect(cue.view).toBe(id === "give" ? (end === "a" ? "pass" : "caught") : "alone");
      expect(cue.moment).toBe("record");
      expect(cue.threat).toBe(0);
      expect(cue.cold).toBe(false);
      if (id === "give") {
        st.idx = lines.findIndex((l) => l.who === "지우") + 1;
        expect(caneMoment(st)).toBe(end === "a" ? "pass" : "caught");
      }
    }
  });
  it("세 장면의 결말 18개에 빠짐없이 다른 동작이 있다", () => {
    expect(Object.keys(finales)).toEqual(CH1.map((sc) => sc.id));
    for (const sc of CH1) {
      expect(Object.keys(finales[sc.id]!)).toEqual(sc.endings.map((e) => e.id));
    }
    const all = Object.values(finales).flatMap((set) => Object.values(set));
    expect(new Set(all.map((e) => e.action)).size).toBe(18);
    for (const e of all) expect(e.duration).toBeGreaterThan(0);
  });

  for (const sc of CH1)
    for (const e of sc.endings) {
      it(sc.id + " " + e.id + " 퇴장은 자기 대사를 모두 넘긴 뒤에만 시작한다", () => {
        const f = finales[sc.id]![e.id]!;
        for (const trust of [10, 40, 80]) {
          const c = { m: { ...newMem(), trust }, l: { ...newLocal(), end: e.id } };
          const lines = run(e.now, c);
          const cast = sc.cast(c, "end", sc.talkBg ?? sc.bg);
          const start = exitAt(f, cast, lines);
          expect(start).toBeLessThanOrEqual(lines.length);
          expect(start).toBe(f.cue);
          for (const fig of cast.filter((x) => x.exit)) {
            expect(lines.slice(start).some((line) => line.who === fig.who)).toBe(false);
          }
          const cueAt = (idx: number, finishing = false) =>
            direct(
              {
                sc,
                c,
                line: lines[idx],
                st: {
                  ...c,
                  si: CH1.indexOf(sc),
                  idx,
                  lines,
                  phase: "end",
                  round: sc.rounds.length,
                  picked: false,
                  bg: sc.talkBg ?? sc.bg,
                  clue: null,
                },
              },
              finishing,
            );
          for (let i = 0; i < lines.length; i++) {
            const cue = cueAt(i);
            expect(cue.exit).toBe(i < start ? undefined : f);
            if (lines[i]!.who === "지우") expect(cue.showJiwoo).toBe(true);
            if (lines[i]!.who === "도트") expect(cue.dot).toBe(true);
          }
          if (sc.id === "1-1" && e.id === "a") expect(start).toBe(lines.length);
          expect(cueAt(lines.length - 1, true).exit).toBe(f);
        }
      });
    }
  it("살펴볼 곳마다 무대 좌표가 있다", () => {
    expect(Object.keys(spots).sort()).toEqual(
      CH1.flatMap((sc) => sc.spots?.map((s) => s.id) ?? []).sort(),
    );
  });

  it("예전에 교문만 플레이한 기록이 남아 있어도 다시 연다", () => {
    const saved = { si: 0, snaps: [newMem()], seen: { "1-1": ["a", "d"] } };
    vi.stubGlobal("localStorage", { getItem: () => JSON.stringify(saved) });
    function Resume() {
      const g = useStory(STAGE_KEY);
      expect(g.save).toEqual(saved);
      expect(direct(g).opening).toBe(true);
      return null;
    }
    try {
      renderToStaticMarkup(createElement(Resume));
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("사라진 대화 차례와 선택지를 무시하고 두 판에서 이전 장면의 결과를 이어 받는다", () => {
    const m = { ...newMem(), ends: { "1-1": "e" } };
    const saved = {
      si: 1,
      snaps: [newMem(), m],
      round: 3,
      picks: ["wish", "push"],
      seen: { "1-1": ["wish", "e"] },
    };
    vi.stubGlobal("localStorage", { getItem: () => JSON.stringify(saved) });
    function Resume() {
      for (const g of [useStory(), useStory(STAGE_KEY)]) {
        expect(g.st.phase).toBe("intro");
        expect(g.st.round).toBe(0);
        expect(g.st.l.picks).toEqual([]);
        expect(g.st.m.flags).toContain("strangerIn");
        expect(g.save.seen["1-1"]).toEqual(["e"]);
      }
      return null;
    }
    try {
      renderToStaticMarkup(createElement(Resume));
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("2D의 기존 저장 키를 유지하고 3D 기록을 분리한다", () => {
    expect(CH1_KEY).toBe("haru-ch1-v1");
    expect(STAGE_KEY).toBe("haru-stage1-v1");
    const getItem = vi.fn(() => null);
    vi.stubGlobal("localStorage", { getItem });
    function Both() {
      useStory();
      useStory(STAGE_KEY);
      return null;
    }
    try {
      renderToStaticMarkup(createElement(Both));
      expect(getItem.mock.calls).toEqual([[CH1_KEY], [STAGE_KEY]]);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
