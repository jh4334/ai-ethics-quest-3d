import { useEffect, useState } from "react";
import { Player } from "./Player";
import { Ending } from "./Ending";
import { draw2 } from "./film2";
import { rules } from "./story";
import { remember } from "./story3";
import {
  yesterday,
  advance,
  cuts,
  lines,
  lineAt,
  finds,
  spots,
  start,
  type State,
  type Step,
  type Choice,
} from "./story2";

declare global {
  interface Window {
    __dot2?: (step: Step, picks?: Pick<State, "rule" | "find">) => void;
  }
}

export default function Dot2() {
  const [state, setState] = useState(() => start(yesterday?.picks));
  const { step, looked } = state;
  useEffect(() => {
    if (import.meta.env.DEV && window.location.hash === "#/dot2") {
      window.__dot2 = (target, picks) => {
        if (Object.hasOwn(lines, target))
          setState({ ...start(yesterday?.picks), ...picks, step: target });
      };
      return () => {
        delete window.__dot2;
      };
    }
    return undefined;
  }, []);
  const next = (id?: string) => setState(advance(state, id as Choice | undefined));
  const options =
    step === "recall" ? rules : step === "look" ? spots : step === "choose" ? finds : null;
  return (
    <Player
      chapter={2}
      initialQuiet={yesterday?.quiet}
      step={step}
      row={cuts[step]}
      line={lineAt(step)}
      act={step === "callGrandma" || step === "callMinseo"}
      looked={looked}
      options={options}
      next={next}
      draw={draw2}
      play={(sound) => sound.play2(step)}
      ending={(quiet) => (
        <Ending
          chapter={2}
          state={state}
          next={next}
          onContinue={() => {
            remember(state, quiet);
            window.location.hash = "#/dot3";
          }}
        />
      )}
    />
  );
}
