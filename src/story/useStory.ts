import { useState } from "react";

import { sfx } from "@/haru/raise/sound";
import { CH1, finale } from "./ch1";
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
type Save = { si: number; snaps: Mem[]; seen: Record<string, string[]> };

export const CH1_KEY = "haru-ch1-v1";
const clamp = (n: number) => Math.max(0, Math.min(100, n));

function load(key: string): Save {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "null") as Save | null;
    if (v && typeof v.si === "number" && Array.isArray(v.snaps)) return v;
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

function begin(si: number, m0: Mem): St {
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

/** 1장 진행. 장면이 바뀔 때마다 저장해서, 다시 열면 그 장면 처음부터 이어 한다. */
export function useStory(key = CH1_KEY) {
  const [save, setSave] = useState<Save>(() => load(key));
  const [st, setSt] = useState<St>(() => begin(save.si, save.snaps[save.si] ?? newMem()));
  const sc: Scene | undefined = CH1[st.si];
  const c: Ctx = { m: st.m, l: st.l };

  const put = (p: Partial<St>) => setSt((s) => ({ ...s, ...p }));
  const show = (phase: Phase, lines: Line[], extra: Partial<St> = {}) =>
    put({ phase, lines, idx: 0, ...extra });

  const goScene = (si: number, m: Mem) => {
    const snaps = [...save.snaps];
    snaps[si] = m;
    const next = { ...save, si, snaps: snaps.slice(0, si + 1) };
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
    const path = sc?.paths?.find((p) => p.id === l.path);
    const stop = path?.stops[l.stop];
    if (!path || !stop) {
      // 길 끝: 만남이 벌어지는 곳으로
      return askRound(0, { l, bg: sc?.talkBg ?? st.bg });
    }
    const l2 = { ...l, energy: Math.max(0, l.energy - stop.cost) };
    show("stop", run(stop.lines, { m: st.m, l: l2 }), { l: l2, bg: stop.bg, picked: false });
  };

  const next = () => {
    sfx("click");
    if (st.idx < st.lines.length - 1) return put({ idx: st.idx + 1 });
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
    const flag = typeof o.flag === "function" ? o.flag(c) : o.flag;
    const l = {
      ...st.l,
      energy: Math.max(0, Math.min(3, st.l.energy + (o.energy ?? 0))),
      flags: flag ? [...st.l.flags, flag] : st.l.flags,
      picks: [...st.l.picks, o.id],
    };
    const m = o.sway ? { ...st.m, sway: st.m.sway + o.sway } : st.m;
    show("stop", run(o.lines, c), { l, m, picked: true });
  };

  const pick = (o: Opt) => {
    sfx("choose");
    const m = {
      ...st.m,
      trust: clamp(st.m.trust + (o.trust ?? 0)),
      sway: st.m.sway + (o.sway ?? 0),
    };
    const l = {
      ...st.l,
      pts: st.l.pts + (o.pts ?? 0),
      picks: [...st.l.picks, o.id],
      flags: o.flag ? [...st.l.flags, o.flag] : st.l.flags,
    };
    show("reply", [{ who: o.sayer ?? "도트", say: o.say }, ...run(o.reply, { m, l })], { m, l });
  };

  const choose = (e: Ending) => {
    if (!sc || (e.when && !e.when(c))) return;
    sfx("stamp");
    const l = { ...st.l, end: e.id };
    const c2 = { m: st.m, l };
    let m = merge(st.m, e.mem(c2), l.flags);
    m = merge(m, sc.finish?.(c2) ?? {});
    m = { ...m, ends: { ...m.ends, [sc.id]: e.id } };
    const seen = { ...save.seen, [sc.id]: [...new Set([...(save.seen[sc.id] ?? []), e.id])] };
    const nextSave = { ...save, seen };
    setSave(nextSave);
    store(key, nextSave);
    show("end", run(e.now, c2), { l, m });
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
