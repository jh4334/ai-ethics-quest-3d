import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { isMuted } from "@/haru/raise/sound";
import { type Art, loadArt } from "./art";
import { spotAreas } from "./layout";
import { spots, type Spot } from "./story";
import { soundtrack } from "./sound";
import "@/stage/stage1.css";
import "./dot.css";

// 장마다 달라지는 것은 줄과 컷 표, 선택을 넘기는 방법이다.
export type Draw<Cut extends string> = (
  p: CanvasRenderingContext2D,
  art: Art,
  cut: Cut,
  ms: number,
  reduced: boolean,
) => boolean;

type Props<Cut extends string> = {
  chapter: Art["chapter"];
  step: string;
  row: readonly [readonly [number, Cut], ...(readonly [number, Cut])[]];
  line: { text: string; who?: string; missed?: string; hint?: string };
  act: boolean;
  looked: readonly string[];
  options: Record<string, string> | null;
  children?: ReactNode;
  initialQuiet?: boolean | undefined;
  ending: (quiet: boolean) => ReactNode;
  next: (id?: string) => void;
  draw: Draw<Cut>;
  play: (sound: ReturnType<typeof soundtrack>) => void;
};
export function Player<Cut extends string>({
  chapter,
  step,
  row,
  line,
  act,
  looked,
  options,
  children,
  initialQuiet,
  ending,
  next,
  draw,
  play,
}: Props<Cut>) {
  const [art, setArt] = useState<Art>();
  const [failed, setFailed] = useState(false);
  const [quiet, setQuiet] = useState(() => initialQuiet ?? isMuted());
  const [width, setWidth] = useState(1000);
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLElement>(null);
  const sound = useRef<ReturnType<typeof soundtrack>>(null);
  const { text, who, missed, hint } = line;
  const machine = who === "도트" || who === "화면" || who === "방송" || !!missed;
  useEffect(() => {
    const controller = new AbortController();
    let loaded: Art | undefined;
    loadArt(controller.signal, chapter)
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
      sound.current = null;
    };
  }, []);

  function unlock() {
    if (!window.AudioContext) return;
    if (!sound.current) {
      sound.current = soundtrack();
      sound.current.mute(quiet);
      play(sound.current);
    }
    sound.current.pause(false);
  }

  useLayoutEffect(() => {
    // 개발 중 화면을 다시 불러올 때 이전에 해제한 그림은 그리지 않는다.
    if (!art || art.disposed) return;
    const main = root.current!,
      surface = canvas.current!,
      p = surface.getContext("2d");
    if (!p) {
      setFailed(true);
      return;
    }
    main
      .querySelector<HTMLElement>(
        // 끝 화면에서는 단추에 바로 초점을 두지 않아, 엔터를 한 번 더 눌러도 처음으로 돌아가지 않는다.
        ".dot-panel, .dot-ending[tabindex], .s1-desk input, .s1-desk button:enabled",
      )
      ?.focus({ preventScroll: true });
    if (sound.current) play(sound.current);
    else if (step === "morning") unlock();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let elapsed = 0,
      last = performance.now(),
      frame = 0,
      moving = false,
      painted = -Infinity,
      previous: Cut | undefined;
    // 눈을 감은 시간과 소리의 시간을 함께 멈춘다. 줄을 넘기면 이전 예약도 사라진다.
    function tick(now: number) {
      if (document.hidden) return;
      elapsed += Math.max(0, now - last);
      last = now;
      if ((step === "dark" && elapsed >= 1600) || (step === "palm" && elapsed >= 3450)) {
        next();
        return;
      }
      let cue: (typeof row)[number] = row[0];
      for (const entry of row) if (elapsed >= entry[0]) cue = entry;
      const [at, cut] = cue;
      if (cut !== previous || (moving && now - painted >= 1000 / 32)) {
        main.dataset.cut = cut;
        moving = draw(p!, art!, cut, elapsed - at, motion.matches);
        painted = now;
        previous = cut;
      }
      if (moving || cue !== row.at(-1) || step === "dark" || step === "palm")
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
  }, [art, step, draw]);

  const areas = spotAreas(width);
  return (
    <main
      className="pg s1 s1-film dot1"
      ref={root}
      data-testid={"dot" + chapter}
      data-step={step}
      data-cut={row[0][1]}
      onClickCapture={unlock}
      onPointerDown={unlock}
      onKeyDown={(event) => {
        if (event.target instanceof HTMLInputElement) return;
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
              {children}
              {step === "write" ? null : step === "look" && chapter === 1 ? (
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
              ) : step === "summary" || step === "end" ? (
                ending(quiet)
              ) : options ? (
                <div className="dot-panel" tabIndex={-1}>
                  {text && (
                    <h2>
                      {text}
                      {hint && <small>{hint}</small>}
                    </h2>
                  )}
                  <div className="pg-choices">
                    {Object.entries(options).map(([id, label]) => (
                      <button
                        key={id}
                        className="pg-opt"
                        data-opt={step === "look" ? undefined : id}
                        data-spot={step === "look" ? id : undefined}
                        disabled={looked.includes(id)}
                        onClick={() => next(id)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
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
                  {who && who !== "화면" && (
                    <b className={who === "하루 목소리" ? "dot-voice" : undefined}>{who}</b>
                  )}
                  <span>
                    {text}
                    {missed && <span className="st-aside">보지 못한 것: {missed}</span>}
                  </span>
                  {step !== "dark" && step !== "palm" && <em aria-hidden="true">▸</em>}
                </button>
              )}
            </div>
          </>
        )
      )}
    </main>
  );
}
