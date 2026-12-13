import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { isMuted } from "@/haru/raise/sound";
import { type Art, loadArt } from "./art";
import { draw } from "./film";
import { spotAreas } from "./layout";
import {
  advance,
  cuts,
  lines,
  lineAt,
  rules,
  spots,
  start,
  type Spot,
  type Rule,
  type Cut,
} from "./story";
import { soundtrack } from "./sound";
import "@/stage/stage1.css";
import "./dot.css";

export default function Dot1() {
  const [state, setState] = useState(start);
  const { step, rule, looked, seen } = state;
  const [art, setArt] = useState<Art>();
  const [failed, setFailed] = useState(false);
  const [quiet, setQuiet] = useState(isMuted);
  const [width, setWidth] = useState(1000);
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLElement>(null);
  const sound = useRef<ReturnType<typeof soundtrack>>(null);
  const { text, who, missed } = lineAt(step);
  const next = (choice?: Spot | Rule) => setState(advance(state, choice));
  const act = step === "touch" || step === "call";
  const machine = who === "도트" || who === "화면" || !!missed;
  const ending = step === "end";
  const options = ending || step === "choose";

  useEffect(() => {
    const controller = new AbortController();
    let loaded: Art | undefined;
    loadArt(controller.signal)
      .then((images) => {
        if (controller.signal.aborted) return images.dispose();
        loaded = images;
        setArt(images);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => {
      controller.abort();
      loaded?.dispose();
      sound.current?.dispose();
    };
  }, []);

  function unlock() {
    if (!window.AudioContext) return;
    if (!sound.current) {
      sound.current = soundtrack();
      sound.current.mute(quiet);
      sound.current.play(step);
    }
    sound.current.pause(false);
  }

  useLayoutEffect(() => {
    if (!art) return;
    const main = root.current!,
      surface = canvas.current!,
      p = surface.getContext("2d");
    if (!p) {
      setFailed(true);
      return;
    }
    main
      .querySelector<HTMLElement>(".dot-panel, .s1-desk button:enabled")
      ?.focus({ preventScroll: true });
    sound.current?.play(step);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const row = cuts[step];
    let elapsed = 0,
      last = performance.now(),
      frame = 0,
      painted = -Infinity,
      previous: Cut | undefined;
    // 눈을 감은 시간과 소리의 시간을 함께 멈춘다. 줄을 넘기면 이전 예약도 사라진다.
    function tick(now: number) {
      if (document.hidden) return;
      elapsed += Math.max(0, now - last);
      last = now;
      if ((step === "dark" && elapsed >= 1600) || (step === "palm" && elapsed >= 3450)) {
        setState((current) => (current.step === step ? advance(current) : current));
        return;
      }
      let cue: (typeof row)[number] = row[0];
      for (const entry of row) if (elapsed >= entry[0]) cue = entry;
      const [at, cut] = cue;
      if (cut !== previous || (!motion.matches && now - painted >= 1000 / 32)) {
        main.dataset.cut = cut;
        draw(p!, art!, cut, elapsed - at, motion.matches);
        painted = now;
        previous = cut;
      }
      if (!motion.matches || cue !== row.at(-1) || step === "dark" || step === "palm")
        frame = requestAnimationFrame(tick);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      const dpr = Math.min(devicePixelRatio, 2);
      surface.width = Math.round(main.clientWidth * dpr);
      surface.height = Math.round(main.clientHeight * dpr);
      setWidth((1000 * surface.width) / surface.height);
      previous = undefined;
      tick(performance.now());
    }
    function visibility() {
      sound.current?.pause(document.hidden);
      cancelAnimationFrame(frame);
      last = performance.now();
      if (!document.hidden) refresh();
    }
    refresh();
    const observer = new ResizeObserver(refresh);
    observer.observe(main);
    document.addEventListener("visibilitychange", visibility);
    motion.addEventListener("change", refresh);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", refresh);
    };
  }, [art, step]);

  const areas = spotAreas(width);
  return (
    <main
      className="pg s1 s1-film dot1"
      ref={root}
      data-testid="dot1"
      data-step={step}
      data-cut={cuts[step][0][1]}
      onClickCapture={unlock}
      onPointerDown={unlock}
      onKeyDown={(event) => {
        if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
      }}
    >
      {failed ? (
        <p role="alert">그림을 불러오지 못했어요. 새로고침해 주세요.</p>
      ) : (
        art && (
          <>
            <canvas className="pg-canvas" ref={canvas} aria-hidden="true" />
            <button
              className="dot-sound"
              aria-label={quiet ? "소리 켜기" : "소리 끄기"}
              onClick={() => {
                sound.current?.mute(!quiet);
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
            <div className="s1-desk" aria-live="polite">
              {step === "look" ? (
                <div className="dot-look">
                  <p>{text}</p>
                  {(Object.keys(spots) as Spot[]).map((id) => {
                    const a = id === "adult" || id === "sol" ? areas[id] : null;
                    return (
                      <button
                        key={id}
                        data-spot={id}
                        disabled={looked.includes(id)}
                        onClick={() => next(id)}
                        style={
                          a
                            ? {
                                left: ((a.x - a.w / 2) * 100) / width + "%",
                                width: (a.w * 100) / width + "%",
                                top: a.top / 10 + "%",
                                height: a.h / 10 + "%",
                              }
                            : {}
                        }
                      >
                        <span>{spots[id]}</span>
                      </button>
                    );
                  })}
                </div>
              ) : options ? (
                <div className="dot-panel" tabIndex={-1}>
                  {ending && rule ? (
                    <>
                      <h1>{lines.end.text}</h1>
                      <p>{rules[rule]}</p>
                      <h2>다른 규칙이었다면?</h2>
                    </>
                  ) : (
                    <h2>{text}</h2>
                  )}
                  <div className="pg-choices">
                    {(Object.keys(rules) as Rule[])
                      .filter((id) => !ending || id !== rule)
                      .map((id) => (
                        <button key={id} className="pg-opt" data-opt={id} onClick={() => next(id)}>
                          {rules[id]}
                          {ending && seen.includes(id) && <small>봄</small>}
                        </button>
                      ))}
                  </div>
                  {ending && (
                    <button className="dot-restart" onClick={() => setState(start)}>
                      처음부터
                    </button>
                  )}
                </div>
              ) : act ? (
                <div className="pg-choices">
                  <button className="pg-opt" data-testid="act" onClick={() => next()}>
                    {text}
                  </button>
                </div>
              ) : (
                <button
                  data-testid="cap"
                  onClick={() => next()}
                  aria-label={step === "dark" ? "다음" : undefined}
                  className={"s1-line " + (machine ? "s1-dot-log" : who ? "" : "dot-thought")}
                >
                  {who && who !== "화면" && <b>{who}</b>}
                  <span>
                    {text}
                    {missed && <span className="st-aside">보지 못한 것: {missed}</span>}
                  </span>
                  {step !== "dark" && step !== "palm" && <em>눌러서 계속 ▸</em>}
                </button>
              )}
            </div>
          </>
        )
      )}
    </main>
  );
}
