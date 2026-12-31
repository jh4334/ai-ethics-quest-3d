import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Ending } from "./Ending";
import { Player, type Draw } from "./Player";
import { draw6 } from "./film6";
import { clearYesterday as clearFirst } from "./story2";
import { clearYesterday as clearSecond } from "./story3";
import { clearYesterday as clearThird } from "./story4";
import { clearYesterday as clearFourth } from "./story5";
import {
  advance,
  clearYesterday,
  cuts,
  lineAt,
  lines,
  optionsAt,
  start,
  yesterday,
  type Choice,
  type Cut,
  type State,
  type Step,
} from "./story6";
import "./dot6.css";

declare global {
  interface Window {
    __dot6?: (
      step: Step,
      picks?: Pick<State, "basis" | "poster" | "sign" | "rule" | "who" | "backup" | "fix">,
    ) => void;
  }
}

function restartAll() {
  clearFirst();
  clearSecond();
  clearThird();
  clearFourth();
  clearYesterday();
  window.location.hash = "#/dot1";
}

function Paper({ onDone }: { onDone?: (text: string) => void }) {
  const [text, setText] = useState("");
  const paper = useRef<HTMLDivElement>(null);
  const answer = text.trim() ? text : "";
  // 키보드가 화면을 가리거나 브라우저가 글 칸으로 스크롤해도 종이를 보이는 곳에 둔다.
  useLayoutEffect(() => {
    const view = window.visualViewport;
    const page = paper.current;
    if (!view || !page || !onDone) return;
    const position = () => {
      page.style.top = view.offsetTop + view.height * 0.45 + "px";
    };
    position();
    view.addEventListener("resize", position);
    view.addEventListener("scroll", position);
    return () => {
      view.removeEventListener("resize", position);
      view.removeEventListener("scroll", position);
    };
  }, [onDone]);
  return (
    <div className="dot-paper" ref={paper}>
      {onDone && (
        <>
          <label htmlFor="dot-write">{lines.write.text}</label>
          <div>
            <input
              id="dot-write"
              data-testid="write"
              aria-label={lines.write.text}
              maxLength={20}
              placeholder="스무 자까지"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="done"
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.nativeEvent.isComposing || event.keyCode === 229)
                  return;
                event.preventDefault();
                if (!event.repeat) onDone(answer);
              }}
            />
            <span>.</span>
            <button data-testid="write-done" className="pg-opt" onClick={() => onDone(answer)}>
              {answer ? "다 썼어요" : "쓰지 않고 넘어간다"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function Dot6() {
  const [previous] = useState(yesterday);
  const [state, setState] = useState(() => start(previous?.picks));
  const [writing, setWriting] = useState("");
  const { step, poster } = state;
  useEffect(() => {
    clearYesterday();
    if (import.meta.env.DEV && window.location.hash === "#/dot6") {
      window.__dot6 = (target, picks) => {
        if (Object.hasOwn(lines, target)) {
          setState({ ...start(previous?.picks), ...picks, step: target });
          setWriting("");
        }
      };
      return () => {
        delete window.__dot6;
      };
    }
    return undefined;
  }, [previous]);
  const draw = useCallback<Draw<Cut>>((...args) => draw6(...args, state), [state]);
  function next(id?: string) {
    if (step === "end") {
      setWriting("");
      setState(start(previous?.picks));
    } else setState(advance(state, id as Choice | undefined));
  }
  return (
    <Player
      chapter={6}
      initialQuiet={previous?.quiet}
      step={step}
      row={cuts[step]}
      line={lineAt(step, poster)}
      act={false}
      looked={[]}
      options={optionsAt(state)}
      next={next}
      draw={draw}
      play={(sound) => sound.play6(state)}
      ending={() => (
        <Ending chapter={6} state={state} next={next} writing={writing} restartAll={restartAll} />
      )}
    >
      {step === "last" && <Paper />}
      {step === "write" && (
        <Paper
          onDone={(answer) => {
            setWriting(answer);
            next();
          }}
        />
      )}
    </Player>
  );
}
