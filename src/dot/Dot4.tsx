import { useCallback, useEffect, useState } from "react";
import { Ending } from "./Ending";
import { Player, type Draw } from "./Player";
import { draw4 } from "./film4";
import { posters } from "./story3";
import { remember } from "./story5";
import {
  advance,
  calls,
  cuts,
  labels,
  lineAt,
  lines,
  spots,
  start,
  yesterday,
  type Choice,
  type Cut,
  type State,
  type Step,
} from "./story4";

declare global {
  interface Window {
    __dot4?: (step: Step, picks?: Pick<State, "poster" | "label" | "call">) => void;
  }
}

export default function Dot4() {
  const [state, setState] = useState(() => start(yesterday?.picks));
  const { step, looked, poster } = state;
  useEffect(() => {
    if (import.meta.env.DEV && window.location.hash === "#/dot4") {
      window.__dot4 = (target, picks) => {
        if (Object.hasOwn(lines, target))
          setState({ ...start(yesterday?.picks), ...picks, step: target });
      };
      return () => {
        delete window.__dot4;
      };
    }
    return undefined;
  }, []);
  const draw = useCallback<Draw<Cut>>((...args) => draw4(...args, poster), [poster]);
  const next = (id?: string) => setState(advance(state, id as Choice | undefined));
  const options =
    step === "recall"
      ? posters
      : step === "look"
        ? spots
        : step === "chooseLabel"
          ? labels
          : step === "chooseCall"
            ? calls
            : null;
  return (
    <Player
      chapter={4}
      initialQuiet={yesterday?.quiet}
      step={step}
      row={cuts[step]}
      line={lineAt(step)}
      act={step === "tryVoice" || step === "tryCall"}
      looked={looked}
      options={options}
      next={next}
      draw={draw}
      play={(sound) => sound.play4(step)}
      ending={(quiet) => (
        <Ending
          chapter={4}
          state={state}
          next={next}
          onContinue={() => {
            remember(state, quiet);
            window.location.hash = "#/dot5";
          }}
        />
      )}
    />
  );
}
