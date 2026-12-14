import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { hallSound, isMuted, setMuted, unlock } from "@/haru/raise/sound";
import {
  Card,
  Chart,
  Clue,
  Decide,
  LookAction,
  LookSpots,
  Map,
  Pick,
  StopPick,
} from "@/story/Story";
import { useStory } from "@/story/useStory";
import { direct, STAGE_KEY } from "./direction";
import { caneMoment, cueTimes, type Moment } from "./cane";
import { buildStage } from "./theatre";
import "./stage1.css";

// 그림을 다시 그릴 때만 깨운다. 다음 줄로 가면 이전 예약은 모두 버린다.
function useCaneTime(moment: Moment) {
  const [clock, setClock] = useState({ moment, ms: 0 });
  useLayoutEffect(() => {
    setClock((previous) => (previous.ms ? { moment, ms: 0 } : previous));
    if (!moment) return;
    const timers = cueTimes(moment).map((ms) =>
      window.setTimeout(() => setClock({ moment, ms }), ms),
    );
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [moment]);
  return clock.moment === moment ? clock.ms : 0;
}

export default function Stage1() {
  const g = useStory(STAGE_KEY, (st) => !!caneMoment(st));
  const { st, sc, line } = g;
  const root = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const theatre = useRef<ReturnType<typeof buildStage>>(null);
  const [failed, setFailed] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const busy = useRef(false);
  const advance = () => {
    if (busy.current) return;
    if ((st.phase === "end" || st.phase === "finale") && st.idx === st.lines.length - 1) {
      busy.current = true;
      setFinishing(true);
    } else g.next();
  };
  const [quiet, setQuiet] = useState(isMuted);
  const ms = useCaneTime(failed ? undefined : caneMoment(st));
  const cue = useMemo(() => direct(g, finishing, ms), [st, finishing, ms]);
  const { moment, threat, cut } = cue;
  const corner = moment === "caught" || moment === "pass" || moment === "name" || moment === "away";
  const log = moment === "record";
  const sound = failed || !moment ? null : corner ? (cut?.[1] === "dot" ? "cut" : 0) : threat;
  const heartbeat = !!threat && moment !== "near" && moment !== "question" && !corner;
  const scan = cut?.[1] === "caught";
  const scanned = useRef(false);
  useLayoutEffect(() => {
    const resume = () => hallSound(document.hidden ? null : sound, heartbeat);
    hallSound(document.hidden ? null : sound, heartbeat, scan && !scanned.current);
    scanned.current = scan;
    if (sound === null) return;
    document.addEventListener("visibilitychange", resume);
    return () => document.removeEventListener("visibilitychange", resume);
  }, [sound, heartbeat, scan, quiet]);
  useLayoutEffect(() => () => hallSound(null), []);

  useLayoutEffect(() => {
    if (failed) return;
    const surface = canvas.current!;
    const lost = () => setFailed(true);
    surface.addEventListener("webglcontextlost", lost);
    try {
      theatre.current = buildStage(surface, scene.current!, cue);
      if (!theatre.current) lost();
    } catch {
      lost();
    }
    return () => {
      surface.removeEventListener("webglcontextlost", lost);
      theatre.current?.dispose();
      theatre.current = null;
    };
  }, [failed]);

  useLayoutEffect(() => {
    theatre.current?.update(
      cue,
      finishing
        ? () => {
            g.next();
            setFinishing(false);
            busy.current = false;
          }
        : undefined,
    );
  }, [cue]);

  useLayoutEffect(() => {
    const main = root.current;
    if (!main) return;
    const panel = main.querySelector(".s1-desk");
    if (panel) panel.scrollTop = 0;
    main
      .querySelector<HTMLButtonElement>(
        ".pg-spot:enabled, .s1-desk button:enabled, .pg-card button, .st-route:enabled",
      )
      ?.focus({ preventScroll: true });
  }, [st.phase, st.idx]);

  if (failed)
    return (
      <main className="pg pg-list s1" data-testid="stage1" data-phase={st.phase} data-threat={0}>
        <p role="alert">이 기기에서는 3D 무대를 열 수 없어요. 같은 이야기를 2D로 볼 수 있어요.</p>
        <a className="pg-btn" href="#/ch1">
          2D로 1장 보기
        </a>
      </main>
    );
  const looking = st.phase === "look" || st.phase === "clue";
  const record = st.phase === "card" || st.phase === "chart";
  return (
    <div
      data-testid="stage1"
      data-phase={st.phase}
      data-scene={sc?.id ?? "end"}
      data-threat={threat}
      data-cut={cut?.[1]}
    >
      <div
        className={cut ? "pg s1 s1-film" : "pg s1"}
        ref={root}
        data-testid="story"
        data-phase={st.phase}
        data-scene={sc?.id ?? "end"}
        onClickCapture={unlock}
      >
        <header className="s1-head" inert={record}>
          <b>
            {sc && <i>{sc.id}</i>}
            {sc?.title ?? "1장의 끝"}
          </b>
          {sc && <span>나는 {sc.play}</span>}
          {sc?.paths && (
            <strong aria-label={`솔이 기운 ${st.l.energy}`}>
              솔이 기운 {"●".repeat(st.l.energy)}
              {"○".repeat(3 - st.l.energy)}
            </strong>
          )}
          {sc && looking && (
            <strong>
              {sc.lookMeter} {st.l.looked.length}/{sc.looks}
            </strong>
          )}
          <button
            aria-label={quiet ? "소리 켜기" : "소리 끄기"}
            onClick={() => {
              setMuted(!quiet);
              setQuiet(!quiet);
            }}
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 9h4l5-4v14l-5-4H3Z" />
              <path d={quiet ? "M16 10l5 5m0-5-5 5" : "M16 9q3 3 0 6m3-9q6 6 0 12"} />
            </svg>
          </button>
          <a href="#/proto">시안 목록</a>
        </header>
        <div className="s1-scene" data-clue={st.clue ?? undefined} ref={scene}>
          <canvas ref={canvas} className="pg-canvas" aria-hidden="true" />
          {st.phase === "look" && <LookSpots g={g} />}
        </div>
        <div className="s1-desk" aria-live="polite">
          {line && (
            <button
              className={`s1-line who-${line.who}${log ? " s1-dot-log" : ""}`}
              data-testid="cap"
              onClick={advance}
              disabled={finishing}
            >
              <b>{log ? "도트의 기록" : line.who || sc?.when || "1장의 끝"}</b>
              <span>
                {line.say}
                {line.aside && <span className="st-aside">{line.aside}</span>}
              </span>
              <em>눌러서 계속 ▸</em>
            </button>
          )}
          {st.phase === "look" && <LookAction g={g} />}
          {st.phase === "clue" && <Clue g={g} />}
          {st.phase === "stopPick" && <StopPick g={g} />}
          {st.phase === "pick" && <Pick g={g} />}
          {st.phase === "decide" && <Decide g={g} />}
        </div>
        {st.phase === "map" && <Map g={g} />}
        {record && (
          <div className="s1-record">{st.phase === "chart" ? <Chart g={g} /> : <Card g={g} />}</div>
        )}
      </div>
    </div>
  );
}
