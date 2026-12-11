import { useEffect, useRef, useState } from "react";

import { CLUES, looksLeft } from "./gate";
import { GateUI } from "./GateUI";
import { useGate } from "./useGate";
import { buildWorld, type Live, type Near } from "./world";
import "@/story/stage.css";

/** 3D 시안: 도트가 되어 교문 안을 직접 돌아다닌다. */
export default function Gate3D() {
  const g = useGate();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState<Near>({ clue: null, gate: false });
  const live = useRef<Live>(null as unknown as Live);
  live.current = {
    phase: g.phase,
    rain: g.rain,
    who: g.line?.who ?? "",
    clue: g.clue,
    end: g.end,
    trust: g.s.trust,
    looked: g.s.looked,
  };

  useEffect(() => {
    if (!canvas.current) return;
    return buildWorld(canvas.current, live, setNear);
  }, []);

  const left = looksLeft(g.s);
  return (
    <div className="pg pg-3d" data-phase={g.phase} data-testid="gate3d">
      <canvas ref={canvas} className="pg-canvas" />
      <div className="pg-scan">외부인 2명 · 명단에 없음</div>
      {g.phase === "look" && (
        <div className="pg-act">
          <p>
            {left > 0
              ? `바닥을 누르면 그곳으로 간다. 노란 표시에 가까이 가 보자. (${left}곳 더 볼 수 있다)`
              : "더 볼 수 없다. 교문으로 가서 말을 걸자."}
          </p>
          {near.clue && (
            <button className="pg-btn" onClick={() => g.lookAt(near.clue!)} data-testid="look3d">
              살펴보기: {CLUES[near.clue].label}
            </button>
          )}
          {near.gate && (
            <button className="pg-btn ghost" onClick={g.startTalk} data-testid="talk">
              하루에게 말 걸기
            </button>
          )}
        </div>
      )}
      <GateUI g={g} other={{ href: "#/proto2d", label: "2D 시안 보기" }} />
    </div>
  );
}
