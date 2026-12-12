import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CH1 } from "@/story/ch1";
import { newLocal, newMem, run } from "@/story/types";
import { CH1_KEY, useStory } from "@/story/useStory";
import { direct, exitAt, finales, spots, STAGE_KEY } from "./direction";

describe("1장 그림책 무대", () => {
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
