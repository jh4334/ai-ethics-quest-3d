import { useLayoutEffect, useRef, useState } from "react";
import { isMuted, setMuted, unlock } from "@/haru/raise/sound";
import { Card, Clue, Decide, LookAction, LookSpots, Pick } from "@/story/Story";
import { useStory } from "@/story/useStory";
import { direct, STAGE_KEY } from "./direction";
import { buildStage } from "./theatre";
import "./stage1.css";

export default function Stage1() {
  const g = useStory(STAGE_KEY);
  const { st, sc, line } = g;
  const root = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const theatre = useRef<ReturnType<typeof buildStage>>(null);
  const [failed, setFailed] = useState(false);
  const [soon, setSoon] = useState(false);
  const [quiet, setQuiet] = useState(isMuted);

  useLayoutEffect(() => {
    if (failed || !sc) return;
    const surface = canvas.current!;
    const lost = () => setFailed(true);
    surface.addEventListener("webglcontextlost", lost);
    try {
      theatre.current = buildStage(surface, scene.current!, direct(g));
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
    theatre.current?.update(direct(g));
  }, [st]);

  useLayoutEffect(() => {
    if (st.phase !== "card") setSoon(false);
    const main = root.current;
    if (!main) return;
    const panel = main.querySelector(".s1-desk");
    if (panel) panel.scrollTop = 0;
    main
      .querySelector<HTMLButtonElement>(
        ".pg-spot:enabled, .s1-desk button:enabled, .pg-card button",
      )
      ?.focus({ preventScroll: true });
  }, [st.phase, st.idx]);

  useLayoutEffect(() => {
    if (soon) root.current?.querySelector('[role="status"]')?.scrollIntoView({ block: "nearest" });
  }, [soon]);

  if (failed || !sc)
    return (
      <main className="pg pg-list s1" data-testid="stage1" data-phase={st.phase}>
        <p role="alert">이 기기에서는 3D 무대를 열 수 없어요. 같은 이야기를 2D로 볼 수 있어요.</p>
        <a className="pg-btn" href="#/ch1">
          2D로 1장 보기
        </a>
      </main>
    );
  const looking = st.phase === "look" || st.phase === "clue";
  return (
    <div
      className="pg s1"
      ref={root}
      data-testid="stage1"
      data-phase={st.phase}
      data-scene={sc.id}
      onClickCapture={unlock}
    >
      <header className="s1-head" inert={st.phase === "card"}>
        <b>
          <i>{sc.id}</i>
          {sc.title}
        </b>
        <span>나는 {sc.play}</span>
        {looking && (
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
      <div className="s1-scene" ref={scene}>
        <canvas ref={canvas} className="pg-canvas" aria-hidden="true" />
        {st.phase === "look" && <LookSpots g={g} />}
      </div>
      <div className="s1-desk" aria-live="polite">
        {line && (
          <button className={`s1-line who-${line.who}`} data-testid="cap" onClick={g.next}>
            <b>{line.who || sc.when}</b>
            <span>{line.say}</span>
            <em>눌러서 계속 ▸</em>
          </button>
        )}
        {st.phase === "look" && <LookAction g={g} />}
        {st.phase === "clue" && <Clue g={g} />}
        {st.phase === "pick" && <Pick g={g} />}
        {st.phase === "decide" && <Decide g={g} />}
      </div>
      {st.phase === "card" && (
        <div className="s1-record">
          <Card
            g={{ ...g, nextScene: () => setSoon(true) }}
            notice={soon ? "1-2는 아직 만들고 있다" : ""}
          />
        </div>
      )}
    </div>
  );
}
