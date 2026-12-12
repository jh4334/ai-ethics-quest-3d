import { expect, it } from "vitest";
import { CH1, finale, lastNotice, notice, outsiderCount } from "@/story/ch1";
import { answer, begin, nextStop, onRoad, resolveEnding } from "@/story/useStory";
import {
  has,
  newLocal,
  newMem,
  readText,
  run,
  tierOf,
  type Ctx,
  type Mem,
  type Scene,
  type Line,
} from "@/story/types";

const [gate, hall, room] = [CH1[0]!, CH1[1]!, CH1[2]!];
const open = (o: { when?: (c: Ctx) => boolean }, c: Ctx) => !o.when || o.when(c);
const words = (lines: Line[]) => lines.map((line) => line.say + (line.aside ?? "")).join(" ");
function check(ok: boolean, c: Ctx) {
  if (!ok) throw Error(JSON.stringify(c));
}

it("세 장면의 모든 선택을 따라가면 매번 3개 이상 열리고 18개 결말과 세 길의 만남에 닿는다", () => {
  const reached = new Set<string>(),
    encounters = new Set<string>(),
    teachers = new Set<string>(),
    copy = new Set<string>();
  const starts = new Set<string>(),
    counts = new Set<number>();
  let hid = false;
  function record(lines: Line[]) {
    for (const line of lines) {
      copy.add(line.say);
      if (line.aside) copy.add(line.aside);
    }
  }
  function decide(sc: Scene, c: Ctx) {
    record(run(sc.decide, c));
    const options = sc.endings.filter((e) => open(e, c));
    check(options.length >= 3, c);
    if (sc === hall) {
      const first = c.l.picks.at(-2),
        action = c.l.picks.at(-1);
      check(has(c, "jiwooClose") === (action === "give"), c);
      check(
        has(c, "jiwooKnows") === (action === "tell" || (action === "give" && first !== "hide")),
        c,
      );
      check(
        options.some((e) => e.id === "d") === has(c, "jiwooKnows") &&
          (!c.l.picks.includes("leave") || !has(c, "jiwooKnows")),
        c,
      );
    }
    if (sc === room) {
      const desk = room.endings.find((e) => e.id === "e")!;
      check(open(desk, c) === (c.l.looked.includes("desk") && !c.l.picks.includes("desk")), c);
      if (c.l.picks.includes("desk")) check(readText(desk.lockText!, c).includes("서준"), c);
      const [first, second] = c.l.picks;
      check(has(c, "toldTruth") === (second === "truth" || second === "tablet"), c);
      check(has(c, "coveredUp") === (second === "cover"), c);
      check(
        c.l.pts === Number(first !== "no") + (second === "desk" ? 2 : second === "cover" ? 0 : 1),
        c,
      );
      check((c.m.approval === "봄") === c.l.looked.includes("tablet"), c);
    }
    for (const e of options) {
      reached.add(sc.id + e.id);
      const result = resolveEnding(sc, e, c);
      const { m, lines } = result;
      record(lines);
      for (const text of [e.label, e.sub, e.record, e.next]) copy.add(readText(text, result));
      if (sc === gate) {
        check(m.flags.includes("strangerIn") === (e.id === "e" && !has(c, "strangerLeft")), c);
        if (e.id === "e" && has(c, "strangerLeft"))
          check(
            !/누군가|어른|우산/.test(
              words(lines) + readText(e.next, result) + readText(e.record, result),
            ),
            c,
          );
        if (e.id === "c") check((m.knee === "괜찮음") === has(c, "warnedWall"), c);
        start(1, m);
      } else if (sc === hall) {
        const n = outsiderCount(m);
        counts.add(n);
        check(n >= 0 && n <= 3 && (n === 3) === c.l.picks.includes("call"), c);
        if (e.id === "c" || e.id === "f")
          check(result.bg === (e.id === "c" ? "bg_artroom.jpg" : "bg_home.jpg"), c);
        start(2, m);
      } else {
        const knows = ["a", "b", "d"].includes(m.ends["1-2"]!);
        if (e.id === "a") {
          check((m.opinion === "반반") === c.l.pts >= 2, c);
          check(words(lines).includes("오늘 학교에 왔어요") === knows, c);
        }
        if (knows && e.id === "f")
          check(
            !/전학/.test(words(lines) + readText(e.sub, c)) &&
              readText(e.label, c) === "모른 척한다",
            c,
          );
        const end = finale(m).lines;
        record(end);
        check(end.length === 6 && end.at(-1)?.say === lastNotice, c);
        check(words(end).includes("유령 자리") === c.l.picks.includes("photo"), c);
        check(words(end).includes("우산") === m.flags.includes("strangerPassed"), c);
        if (has(c, "strangerLeft")) check(!/우산|낯선 어른/.test(words(end)), c);
      }
    }
  }
  function talk(sc: Scene, c: Ctx, index = 0) {
    const r = sc.rounds[index];
    if (!r) return decide(sc, c);
    record(run(r.ask, c));
    const options = r.opts.filter((o) => open(o, c) && (!o.need || c.l.looked.includes(o.need)));
    check(options.length > 0, c);
    for (const o of options) {
      copy.add(o.say);
      record(run(o.reply, c));
      talk(sc, answer(c, o), index + 1);
    }
  }
  function travel(c: Ctx, strangers = 0, searches = 0) {
    const step = nextStop(hall, c);
    if (!step) {
      check(
        strangers === Number(has(c, "strangerIn")) && searches === Number(c.m.ends["1-1"] === "d"),
        c,
      );
      if (searches) teachers.add(c.l.path!);
      return talk(hall, c);
    }
    const { stop, l } = step;
    const here = { m: c.m, l };
    const lines = run(stop.lines, here);
    record(lines);
    if (words(lines).includes("우산")) strangers++;
    if (words(lines).includes("선생님 두 분")) searches++;
    const choices = stop.opts?.filter((o) => open(o, here)) ?? [undefined];
    check(choices.length > 0, c);
    for (const o of choices) {
      const next = o ? onRoad(here, o) : here;
      if (o) {
        copy.add(o.label);
        record(run(o.lines, here));
        if (stop.umbrella) {
          encounters.add(l.path + o.id);
          check(choices.some((option) => option?.id === "knock") === has(c, "warnedStranger"), c);
          check(has(next, "strangerStopped") === (o.id !== "pass"), c);
          check(has(next, "teachersLooking") === (o.id === "knock"), c);
          check(has(next, "strangerPassed") === (o.id === "pass"), c);
        }
        if (o.id === "hide") {
          check(has(next, "seenByDot") === (l.energy <= 0 && c.m.ends["1-1"] !== "a"), c);
          if (c.m.chill === 3 && !has(c, "eaves") && l.energy > 0 && !has(next, "seenByDot"))
            hid = true;
        }
        if (o.id === "half")
          check(has(next, "reported") === (has(c, "lookForSol") && c.m.ends["1-1"] !== "b"), c);
      }
      travel({ m: next.m, l: { ...next.l, stop: l.stop + 1 } }, strangers, searches);
    }
  }
  function start(i: number, m: Mem) {
    // 뒤 장면에서 구분하는 사실이 모두 같은 길만 합친다. 살펴본 순서는 결과에 영향을 주지 않는다.
    const key = JSON.stringify(
      i === 1
        ? [i, m.ends, tierOf(m.trust), m.chill, m.knee, m.flags]
        : [
            i,
            m.ends,
            m.flags.includes("reported"),
            m.flags.includes("strangerLeft"),
            m.flags.includes("strangerPassed"),
            outsiderCount(m),
          ],
    );
    if (starts.has(key)) return;
    starts.add(key);
    const sc = CH1[i]!,
      st = begin(i, m);
    record(st.lines);
    if (sc === hall) {
      const text = words(st.lines);
      if (m.flags.includes("strangerLeft")) check(!/우산|따라 들어온|모르는 어른/.test(text), st);
      check(
        text.includes("노란 우비를 입은 1학년 학생") ===
          (m.flags.includes("lookForSol") && m.ends["1-1"] !== "b"),
        st,
      );
      check(
        st.l.energy ===
          3 - Number(m.ends["1-1"] === "c") - Number(m.chill === 3 && !has(st, "eaves")),
        st,
      );
      for (const path of sc.paths!)
        if (open(path, st)) travel({ m: st.m, l: { ...st.l, path: path.id } });
      return;
    }
    if (sc === room) check(words(st.lines).includes(notice) && m.approval === "모름", st);
    for (let mask = 0; mask < 2 ** sc.spots!.length; mask++) {
      const spots = sc.spots!.filter((_, i) => mask & (1 << i));
      if (spots.length > sc.looks!) continue;
      const c = { m: { ...st.m }, l: { ...st.l, looked: spots.map((s) => s.id) } };
      for (const s of spots) {
        copy.add(readText(s.found, c));
        copy.add(s.opens);
        record([s.aside]);
        Object.assign(c.m, s.mem?.(c));
      }
      talk(sc, c);
    }
  }
  start(0, newMem());
  expect(reached.size).toBe(18);
  expect(counts).toEqual(new Set([0, 1, 2, 3]));
  expect(hid).toBe(true);
  expect(teachers.size).toBe(3);
  expect(encounters.size).toBe(9);
  // 13을 언급하는 문장은 승인·정리 알림과 질문뿐이다.
  expect([...copy].filter((s) => /13|열세/.test(s)).sort()).toEqual(
    [
      "지난 금요일 정리 13건 완료. 승인: 정보 도우미.",
      "지난 금요일 정리 13건. 다음 정리: 이번 주 금요일.",
      "정보 도우미는 나다. 무엇이 13건인지는 적혀 있지 않다.",
      "아무도 더 묻지 않았다. 나만 13이라는 숫자를 다시 본다.",
      "13건을 2초 만에 눌렀어. 뭔지 알아봐야 해.",
    ].sort(),
  );
}, 20000);

it("교문, 순찰, 보건실에서 거듭 보아도 중복 없이 세고 도트가 직접 막은 어른만 더한다", () => {
  for (const outsiders of [0, 1, 2]) {
    const m = { ...newMem(), outsiders };
    expect(outsiderCount(m)).toBe(outsiders);
    m.ends["1-2"] = "e";
    m.flags.push("seenByDot");
    expect(outsiderCount(m)).toBe(2);
    m.flags.push("strangerIn", "strangerStopped");
    expect(outsiderCount(m)).toBe(3);
    m.flags.push("teachersLooking");
    expect(outsiderCount(m)).toBe(2);
  }
});

it("임시 이름표는 처음 들킬 때만 쓰고, 숨기에 성공하면 지우 앞에서도 쓸 수 있다", () => {
  const m = { ...newMem(), ends: { "1-1": "a" } };
  const [hide, walk] = hall.paths![0]!.stops[0]!.opts!;
  const give = hall.rounds[1]!.opts[0]!;
  for (const o of [hide!, walk!]) {
    const c = onRoad({ m, l: newLocal(0) }, o);
    expect(c.l.flags).toEqual(["passUsed"]);
    expect(answer(c, give).l.flags).toContain("seenByDot");
  }
  const c = answer(onRoad({ m, l: newLocal(1) }, hide!), give);
  expect(c.l.flags).toContain("passUsed");
  expect(c.l.flags).not.toContain("seenByDot");
});
