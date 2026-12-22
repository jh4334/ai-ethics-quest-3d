import { useCallback, useEffect, useState } from "react";
import { Ending } from "./Ending";
import { Player, type Draw } from "./Player";
import { draw5 } from "./film5";
import { remember } from "./story6";
import {
  advance,
  bases,
  clearYesterday,
  cuts,
  lineAt,
  lines,
  spots,
  start,
  yesterday,
  type Choice,
  type Cut,
  type State,
  type Step,
} from "./story5";

declare global {
  interface Window {
    __dot5?: (step: Step, picks?: Pick<State, "basis" | "secret">) => void;
  }
}

export default function Dot5() {
  const [previous] = useState(yesterday);
  const [state, setState] = useState(() => start(previous?.picks));
  const { step, looked, basis } = state;
  useEffect(() => {
    clearYesterday();
    if (import.meta.env.DEV && window.location.hash === "#/dot5") {
      window.__dot5 = (target, picks) => {
        if (Object.hasOwn(lines, target))
          setState({ ...start(previous?.picks), ...picks, step: target });
      };
      return () => {
        delete window.__dot5;
      };
    }
    return undefined;
  }, [previous]);
  const draw = useCallback<Draw<Cut>>((...args) => draw5(...args, basis), [basis]);
  const next = (id?: string) => setState(advance(state, id as Choice | undefined));
  return (
    <Player
      chapter={5}
      initialQuiet={previous?.quiet}
      step={step}
      row={cuts[step]}
      line={lineAt(step, basis)}
      act={step === "lightUp" || step === "comfort" || step === "pull"}
      looked={looked}
      options={step === "look" ? spots : step === "chooseBasis" ? bases : null}
      next={next}
      draw={draw}
      play={(sound) => sound.play5(step)}
      ending={(quiet) => (
        <Ending
          chapter={5}
          state={state}
          next={next}
          onContinue={() => {
            remember(state, quiet);
            window.location.hash = "#/dot6";
          }}
        />
      )}
    />
  );
}
