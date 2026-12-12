import { describe, expect, it } from "vitest";

import { CH1, finale, memRows } from "@/story/ch1";
import { newLocal, newMem, run, type Ctx } from "@/story/types";

const ctx = (patch: Partial<Ctx["m"]> = {}): Ctx => ({
  m: { ...newMem(), ...patch },
  l: newLocal(3),
});

describe("1장 세 장면", () => {
  it("장면마다 결말이 여섯 개이고 id가 겹치지 않는다", () => {
    for (const sc of CH1) {
      expect(sc.endings).toHaveLength(6);
      expect(new Set(sc.endings.map((e) => e.id)).size).toBe(6);
    }
  });

  it("서준은 말을 걸면 나타나고 출석부 이야기를 들으면 놀란다", () => {
    const room = CH1[2]!;
    const c = ctx();
    c.l.looked.push("seojun");
    const seojun = (phase: string) => room.cast(c, phase, room.bg).find((f) => f.key === "seojun");
    expect(seojun("look")).toBeUndefined();
    expect(seojun("clue")?.src).toBe("seojun_shrug.webp");
    c.l.picks.push("desk");
    expect(seojun("reply")?.src).toBe("seojun_wow.webp");
  });

  it("단서가 필요한 대답은 그 장면에 있는 단서를 가리킨다", () => {
    for (const sc of CH1) {
      const spots = new Set((sc.spots ?? []).map((s) => s.id));
      for (const r of sc.rounds)
        for (const o of r.opts) if (o.need) expect(spots.has(o.need)).toBe(true);
    }
  });

  it("아무것도 하지 않아도 언제나 고를 수 있는 결말이 있다", () => {
    for (const sc of CH1) {
      const c = ctx();
      expect(sc.endings.some((e) => !e.when || e.when(c))).toBe(true);
    }
  });

  it("앞 장면의 결말마다 다음 장면의 시작이 달라진다", () => {
    for (let i = 1; i < CH1.length; i++) {
      const prev = CH1[i - 1]!;
      const sc = CH1[i]!;
      const intros = prev.endings.map((e) =>
        run(sc.intro, ctx({ ends: { [prev.id]: e.id } }))
          .map((d) => d.say)
          .join("/"),
      );
      expect(new Set(intros).size).toBe(prev.endings.length);
    }
  });

  it("1장 끝 문장과 기억표가 만들어진다", () => {
    const m = newMem();
    expect(finale(m).lines.length).toBeGreaterThan(3);
    expect(memRows(m)).toHaveLength(7);
  });
});
