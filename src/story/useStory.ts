import { useState } from "react";

import { sfx } from "@/haru/raise/sound";
import { CH1, finale, finaleBg } from "./ch1";
import {
  newLocal,
  newMem,
  run,
  type Ctx,
  type Ending,
  type Line,
  type Local,
  type Mem,
  type Opt,
  type Scene,
  type StopOpt,
} from "./types";

export type Phase =
  | "intro"
  | "look"
  | "clue"
  | "map"
  | "stop"
  | "stopPick"
  | "ask"
  | "pick"
  | "reply"
  | "decide"
  | "end"
  | "card"
  | "finale"
  | "chart";

type St = {
  si: number;
  phase: Phase;
  lines: Line[];
  idx: number;
  round: number;
  picked: boolean;
  m: Mem;
  l: Local;
  bg: string;
  clue: string | null;
};
type Save = { ending?: Ctx; si: number; snaps: Mem[]; seen: Record<string, string[]> };

export const CH1_KEY = "haru-ch1-v1";
const clamp = (n: number) => Math.max(0, Math.min(100, n));

function load(key: string): Save {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "null") as Save | null;
    if (
      v &&
      Number.isInteger(v.si) &&
      v.si >= 0 &&
      v.si <= CH1.length &&
      Array.isArray(v.snaps) &&
      v.snaps[v.si]
    ) {
      // 옛 저장의 차례와 선택지는 읽지 않고 장면 시작 기억만 복구한다.
      const snaps = v.snaps.map((old) => {
        const m = {
          ...newMem(),
          ...old,
          ends: { ...old?.ends },
          flags: Array.isArray(old?.flags) ? [...old.flags] : [],
        };
        if (
          m.ends["1-1"] === "e" &&
          !m.flags.includes("strangerLeft") &&
          !m.flags.includes("strangerIn")
        )
          m.flags.push("strangerIn");
        if (m.flags.includes("warnedWall")) m.knee = "괜찮음";
        return m;
      });
      const seen: Save["seen"] = {};
      for (const sc of CH1) {
        const ids = v.seen?.[sc.id];
        if (Array.isArray(ids))
          seen[sc.id] = ids.filter((id) => sc.endings.some((e) => e.id === id));
      }
      return { si: v.si, snaps, seen, ...(v.ending ? { ending: v.ending } : {}) };
    }
  } catch {
    /* 저장 값이 깨졌으면 처음부터 */
  }
  return { si: 0, snaps: [newMem()], seen: {} };
}
function store(key: string, s: Save) {
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    /* 저장할 수 없는 기기 */
  }
}

/** 기억에 고칠 것을 더한다. flags는 덮어쓰지 않고 이어 붙인다. */
function merge(m: Mem, p: Partial<Mem>, more: string[] = []): Mem {
  const flags = [...new Set([...m.flags, ...(p.flags ?? []), ...more])];
  const out = { ...m, ...p, flags };
  return { ...out, trust: clamp(out.trust) };
}

function withFlags(c: Ctx, o: Opt | StopOpt) {
  const flag = typeof o.flag === "function" ? o.flag(c) : o.flag;
  return [...new Set([...c.l.flags, ...(typeof flag === "string" ? [flag] : (flag ?? []))])];
}

export function answer(c: Ctx, o: Opt): Ctx {
  return {
    m: { ...c.m, trust: clamp(c.m.trust + (o.trust ?? 0)), sway: c.m.sway + (o.sway ?? 0) },
    l: { ...c.l, pts: c.l.pts + (o.pts ?? 0), picks: [...c.l.picks, o.id], flags: withFlags(c, o) },
  };
}

export function onRoad(c: Ctx, o: StopOpt): Ctx {
  return {
    m: o.sway ? { ...c.m, sway: c.m.sway + o.sway } : c.m,
    l: {
      ...c.l,
      energy: Math.max(0, Math.min(3, c.l.energy + (o.energy ?? 0))),
      flags: withFlags(c, o),
      picks: [...c.l.picks, o.id],
    },
  };
}

export function nextStop(sc: Scene, c: Ctx) {
  const path = sc.paths?.find((p) => p.id === c.l.path);
  if (!path) return;
  for (let i = c.l.stop; i < path.stops.length; i++) {
    const stop = path.stops[i]!;
    if (stop.when && !stop.when(c)) continue;
    return { stop, l: { ...c.l, stop: i, energy: Math.max(0, c.l.energy - stop.cost) } };
  }
  return undefined;
}

export function resolveEnding(sc: Scene, e: Ending, c: Ctx) {
  const l = { ...c.l, end: e.id };
  const before = { m: c.m, l };
  let m = merge(c.m, e.mem(before), l.flags);
  m = merge(m, sc.finish?.(before) ?? {});
  m.ends = { ...m.ends, [sc.id]: e.id };
  return { l, m, lines: run(e.now, before), bg: e.bg ?? sc.talkBg ?? sc.bg };
}

export function begin(si: number, m0: Mem): St {
  const sc = CH1[si];
  if (!sc) {
    const f = finale(m0);
    return {
      si,
      phase: "finale",
      lines: f.lines,
      idx: 0,
      round: 0,
      picked: false,
      m: m0,
      l: newLocal(),
      bg: f.bg,
      clue: null,
    };
  }
  const m = merge(m0, sc.start?.(m0) ?? {});
  const l = newLocal(sc.energy?.(m) ?? 0);
  return {
    si,
    phase: "intro",
    lines: run(sc.intro, { m, l }),
    idx: 0,
    round: 0,
    picked: false,
    m,
    l,
    bg: sc.bg,
    clue: null,
  };
}

function resume(save: Save): St {
  const { si, ending } = save;
  const start = begin(si, save.snaps[si] ?? newMem());
  const sc = CH1[si];
  const e = sc?.endings.find((e) => e.id === ending?.l?.end);
  if (
    sc &&
    e &&
    ending &&
    Array.isArray(ending.m?.flags) &&
    Array.isArray(ending.l?.flags) &&
    Array.isArray(ending.l.looked) &&
    Array.isArray(ending.l.picks)
  ) {
    return { ...start, phase: "end", round: sc.rounds.length, ...resolveEnding(sc, e, ending) };
  }
  return start;
}

/** 장면 시작과 결말 선택을 저장한다. 다시 하기는 그 장면의 첫 기억으로 돌아간다. */
export function useStory(key = CH1_KEY, quietLine?: (st: St) => boolean) {
  const [save, setSave] = useState<Save>(() => load(key));
  const [st, setSt] = useState<St>(() => resume(save));
  const sc: Scene | undefined = CH1[st.si];
  const c: Ctx = { m: st.m, l: st.l };

  const put = (p: Partial<St>) => setSt((s) => ({ ...s, ...p }));
  const show = (phase: Phase, lines: Line[], extra: Partial<St> = {}) =>
    put({ phase, lines, idx: 0, ...extra });

  const goScene = (si: number, m: Mem) => {
    const snaps = [...save.snaps];
    snaps[si] = m;
    const next = { seen: save.seen, si, snaps: snaps.slice(0, si + 1) };
    setSave(next);
    store(key, next);
    setSt(begin(si, m));
  };

  const askRound = (r: number, extra: Partial<St> = {}) => {
    const round = sc?.rounds[r];
    if (!round) return show("decide", run(sc?.decide ?? [], c), { ...extra, round: r });
    show("ask", run(round.ask, { m: extra.m ?? st.m, l: extra.l ?? st.l }), { ...extra, round: r });
  };

  const afterLook = () => {
    if (sc?.paths) put({ phase: "map" });
    else askRound(0);
  };

  const enterStop = (l: Local) => {
    const step = sc && nextStop(sc, { m: st.m, l });
    if (!step) return askRound(0, { l, bg: sc?.talkBg ?? st.bg });
    const { stop, l: l2 } = step;
    show("stop", run(stop.lines, { m: st.m, l: l2 }), { l: l2, bg: stop.bg, picked: false });
  };

  const next = () => {
    if (!quietLine?.(st)) sfx("click");
    if (st.idx < st.lines.length - 1) {
      const idx = st.idx + 1;
      return put({ idx, ...(st.phase === "finale" ? { bg: finaleBg(idx) } : {}) });
    }
    switch (st.phase) {
      case "intro":
        if (sc?.spots) return put({ phase: "look" });
        return afterLook();
      case "stop": {
        const stop = sc?.paths?.find((p) => p.id === st.l.path)?.stops[st.l.stop];
        if (stop?.opts && !st.picked) return put({ phase: "stopPick" });
        return enterStop({ ...st.l, stop: st.l.stop + 1 });
      }
      case "ask":
        return put({ phase: "pick" });
      case "reply":
        return askRound(st.round + 1);
      case "end":
        return put({ phase: "card" });
      case "finale":
        return put({ phase: "chart" });
      default:
        return undefined;
    }
  };

  const lookAt = (id: string) => {
    const spot = sc?.spots?.find((s) => s.id === id);
    if (
      st.phase !== "look" ||
      !spot ||
      st.l.looked.includes(id) ||
      st.l.looked.length >= (sc?.looks ?? 0)
    )
      return;
    sfx("scan");
    const l = { ...st.l, looked: [...st.l.looked, id] };
    const m = merge(st.m, spot.mem?.({ m: st.m, l }) ?? {});
    put({ phase: "clue", clue: id, l, m });
  };
  const closeClue = () => {
    sfx("click");
    put({ phase: "look", clue: null });
  };
  const leaveLook = () => {
    sfx("choose");
    afterLook();
  };

  const takePath = (id: string) => {
    const p = sc?.paths?.find((x) => x.id === id);
    if (!p || (p.when && !p.when(c))) return;
    sfx("choose");
    enterStop({ ...st.l, path: id, stop: 0 });
  };
  const pickStop = (o: StopOpt) => {
    sfx("choose");
    if (o.when && !o.when(c)) return;
    const { m, l } = onRoad(c, o);
    show("stop", run(o.lines, c), { l, m, picked: true });
  };

  const pick = (o: Opt) => {
    if (!quietLine?.(st)) sfx("choose");
    const { m, l } = answer(c, o);
    // 행동을 고른 경우에는 버튼 문구를 대사처럼 읽지 않는다.
    const spoken: Line[] = o.sayer === "" ? [] : [{ who: o.sayer ?? "도트", say: o.say }];
    show("reply", [...spoken, ...run(o.reply, c)], { m, l });
  };

  const choose = (e: Ending) => {
    if (!sc || (e.when && !e.when(c))) return;
    sfx("stamp");
    const result = resolveEnding(sc, e, c);
    const seen = { ...save.seen, [sc.id]: [...new Set([...(save.seen[sc.id] ?? []), e.id])] };
    const nextSave = { ...save, seen, ending: { m: c.m, l: result.l } };
    setSave(nextSave);
    store(key, nextSave);
    show("end", result.lines, result);
  };

  const nextScene = () => goScene(st.si + 1, st.m);
  const replay = (si: number) => {
    const m = save.snaps[si];
    if (m) goScene(si, m);
  };
  const restart = () => goScene(0, newMem());

  return {
    st,
    sc,
    c,
    save,
    line: ["intro", "stop", "ask", "reply", "end", "finale"].includes(st.phase)
      ? st.lines[st.idx]
      : undefined,
    next,
    lookAt,
    closeClue,
    leaveLook,
    takePath,
    pickStop,
    pick,
    choose,
    nextScene,
    replay,
    restart,
  };
}
export type Story = ReturnType<typeof useStory>;
