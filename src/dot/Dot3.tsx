import { useEffect, useState } from "react";
import { Ending } from "./Ending";
import { Player } from "./Player";
import { draw3 } from "./film3";
import { finds } from "./story2";
import { remember } from "./story4";
import {
  advance,
  cuts,
  lineAt,
  lines,
  posters,
  spots,
  start,
  yesterday,
  type Choice,
  type State,
  type Step,
} from "./story3";

declare global {
  interface Window {
    __dot3?: (step: Step, picks?: Pick<State, "find" | "record" | "poster">) => void;
  }
}

export default function Dot3() {
  const [state, setState] = useState(() => start(yesterday?.picks));
  const { step, looked } = state;
  useEffect(() => {
    if (import.meta.env.DEV && window.location.hash === "#/dot3") {
      window.__dot3 = (target, picks) => {
        if (Object.hasOwn(lines, target))
          setState({ ...start(yesterday?.picks), ...picks, step: target });
      };
      return () => {
        delete window.__dot3;
      };
    }
    return undefined;
  }, []);
  const next = (id?: string) => setState(advance(state, id as Choice | undefined));
  const options =
    step === "recall" ? finds : step === "look" ? spots : step === "choose" ? posters : null;
  return (
    <Player
      chapter={3}
      initialQuiet={yesterday?.quiet}
      step={step}
      row={cuts[step]}
      line={lineAt(step)}
      act={step === "claim"}
      looked={looked}
      options={options}
      next={next}
      draw={draw3}
      play={(sound) => sound.play3(step)}
      ending={(quiet) => (
        <Ending
          chapter={3}
          state={state}
          next={next}
          onContinue={() => {
            remember(state, quiet);
            window.location.hash = "#/dot4";
          }}
        />
      )}
    />
  );
}
