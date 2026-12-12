import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { CH1 } from "@/story/ch1";
import { newLocal, newMem, run } from "@/story/types";
import { CH1_KEY, useStory } from "@/story/useStory";
import { finales, spots, STAGE_KEY } from "./direction";

describe("교문 그림책 무대", () => {
  const gate = CH1[0]!;
  it("모든 결말의 서로 다른 동작이 실제 결말 대사 안에서 시작된다", () => {
    expect(gate.id).toBe("1-1");
    expect(Object.keys(finales).sort()).toEqual(gate.endings.map((e) => e.id).sort());
    expect(new Set(Object.values(finales).map((f) => f.action)).size).toBe(6);
    for (const e of gate.endings) {
      const f = finales[e.id]!;
      expect(run(e.now, { m: newMem(), l: { ...newLocal(), end: e.id } })[f.cue]).toBeDefined();
      expect(f.duration).toBeGreaterThan(0);
    }
  });

  it("살펴볼 곳마다 무대 좌표가 있다", () => {
    expect(Object.keys(spots).sort()).toEqual(gate.spots!.map((s) => s.id).sort());
  });

  it("2D의 기존 저장 키를 유지하고 3D 기록을 분리한다", () => {
    expect(CH1_KEY).toBe("haru-ch1-v1");
    expect(STAGE_KEY).not.toBe(CH1_KEY);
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
