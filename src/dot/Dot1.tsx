import { useEffect, useState } from "react";
import { Player } from "./Player";
import { Ending } from "./Ending";
import { draw } from "./film";
import { remember } from "./story2";
import {
  advance,
  cuts,
  lines,
  lineAt,
  rules,
  records,
  secrets,
  start,
  type State,
  type Step,
  type Choice,
} from "./story";

declare global {
  interface Window {
    __dot1?: (step: Step, picks?: Partial<Omit<State, "step">>) => void;
  }
}

export default function Dot1() {
  const [state, setState] = useState(start);
  const { step, looked } = state;
  useEffect(() => {
    if (import.meta.env.DEV && window.location.hash === "#/dot1") {
      window.__dot1 = (target, picks) => {
        if (Object.hasOwn(lines, target)) setState({ ...start, ...picks, step: target });
      };
      return () => {
        delete window.__dot1;
      };
    }
    return undefined;
  }, []);

  const act = step === "touch" || step === "call" || step === "claim";
  const options =
    step === "choose"
      ? rules
      : step === "chooseRecord"
        ? records
        : step === "chooseSecret"
          ? secrets
          : null;

  const next = (id?: string) => setState(advance(state, id as Choice | undefined));
  return (
    <Player
      chapter={1}
      step={step}
      row={cuts[step]}
      line={lineAt(step)}
      act={act}
      looked={looked}
      options={options}
      next={next}
      draw={draw}
      play={(sound) => sound.play(step)}
      ending={(quiet) => (
        <Ending
          state={state}
          next={next}
          onContinue={() => {
            remember(state, quiet);
            window.location.hash = "#/dot2";
          }}
        />
      )}
    />
  );
}
