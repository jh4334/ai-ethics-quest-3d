import { useCallback, useState } from "react";

import { sfx } from "@/haru/raise/sound";
import {
  answer,
  CLUES,
  DECIDE,
  ENDINGS,
  INTRO,
  look,
  looksLeft,
  newGate,
  ROUNDS,
  tier,
  type ClueId,
  type EndId,
  type GateState,
  type Line,
  type Opt,
} from "./gate";

export type Phase =
  "intro" | "look" | "clue" | "ask" | "pick" | "reply" | "decide" | "end" | "card";

const SEEN = "haru-proto-gate-v1";
function loadSeen(): EndId[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(SEEN) ?? "[]");
    return Array.isArray(v) ? (v as EndId[]) : [];
  } catch {
    return [];
  }
}

/** 장면의 진행. 2D와 3D 화면이 같은 진행을 쓴다. */
export function useGate() {
  const [s, setS] = useState<GateState>(newGate);
  const [phase, setPhase] = useState<Phase>("intro");
  const [lines, setLines] = useState<Line[]>(INTRO);
  const [idx, setIdx] = useState(0);
  const [round, setRound] = useState(0);
  const [clue, setClue] = useState<ClueId | null>(null);
  const [end, setEnd] = useState<EndId | null>(null);
  const [seen, setSeen] = useState<EndId[]>(loadSeen);

  const show = (p: Phase, ls: Line[]) => {
    setLines(ls);
    setIdx(0);
    setPhase(p);
  };
  const askRound = (r: number) => {
    setRound(r);
    show("ask", ROUNDS[r]?.ask ?? []);
  };

  const next = () => {
    sfx("click");
    if (idx < lines.length - 1) return setIdx(idx + 1);
    if (phase === "intro") setPhase("look");
    else if (phase === "ask") setPhase("pick");
    else if (phase === "reply") {
      if (round < ROUNDS.length - 1) askRound(round + 1);
      else show("decide", DECIDE);
    } else if (phase === "end") setPhase("card");
  };

  const lookAt = (id: ClueId) => {
    if (phase !== "look" || s.looked.includes(id) || looksLeft(s) <= 0) return;
    sfx("scan");
    setS(look(s, id));
    setClue(id);
    setPhase("clue");
  };
  const closeClue = () => {
    sfx("click");
    setClue(null);
    setPhase("look");
  };
  const startTalk = () => {
    if (phase !== "look") return;
    sfx("choose");
    askRound(0);
  };
  const pick = (o: Opt) => {
    sfx("choose");
    setS(answer(s, o));
    show("reply", [{ who: "도트", say: o.say }, ...o.reply]);
  };
  const choose = (id: EndId) => {
    const e = ENDINGS.find((x) => x.id === id);
    if (!e) return;
    sfx("stamp");
    setEnd(id);
    const all = [...new Set([...seen, id])];
    setSeen(all);
    try {
      localStorage.setItem(SEEN, JSON.stringify(all));
    } catch {
      /* 저장 불가 기기 */
    }
    show("end", e.now(tier(s.trust)));
  };
  const restart = useCallback(() => {
    setS(newGate());
    setRound(0);
    setClue(null);
    setEnd(null);
    setLines(INTRO);
    setIdx(0);
    setPhase("intro");
  }, []);

  const line = ["intro", "ask", "reply", "end"].includes(phase) ? lines[idx] : undefined;
  // 결정 장면의 설명은 선택지 위에 한꺼번에 보여 준다
  return {
    s,
    phase,
    line,
    round,
    clue,
    clueInfo: clue ? CLUES[clue] : null,
    end,
    seen,
    rain: s.looked.length, // 볼 때마다 비가 거세진다
    next,
    lookAt,
    closeClue,
    startTalk,
    pick,
    choose,
    restart,
  };
}
export type Gate = ReturnType<typeof useGate>;
