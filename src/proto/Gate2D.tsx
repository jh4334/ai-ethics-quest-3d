import type { CSSProperties } from "react";

import { img } from "@/haru/img";
import { CLUES, looksLeft, tier, type ClueId } from "./gate";
import { GateUI } from "./GateUI";
import { useGate } from "./useGate";
import "@/story/stage.css";

/** 그림 위에서 살펴볼 곳의 자리(%) */
const SPOT: Record<ClueId, { x: number; y: number }> = {
  tag: { x: 47, y: 56 },
  bag: { x: 60, y: 74 },
  list: { x: 12, y: 30 },
  log: { x: 78, y: 54 },
  cam: { x: 25, y: 50 },
};
const FACE = { low: "haru_hurt.webp", mid: "haru_wary.webp", high: "haru_relieved.webp" };

/** 2D 시안: 그림 한 장 위에서 살펴보고, 인물과 마주 보며 말한다. */
export function Gate2D() {
  const g = useGate();
  const left = looksLeft(g.s);
  const who = g.line?.who ?? "";
  const warm = g.end === "a" || g.end === "e";
  const talking = ["ask", "pick", "reply", "decide"].includes(g.phase);
  return (
    <div
      className={`pg pg-2d ${talking ? "talking" : ""} ${g.end ? `end-${g.end}` : ""}`}
      data-phase={g.phase}
      data-rain={g.rain}
      data-testid="gate2d"
      style={{ "--rain": g.rain } as CSSProperties}
    >
      <div className="pg-bg" style={{ backgroundImage: `url(${img("bg_gate.jpg")})` }} />
      <div className="pg-rain" />
      <div className={`pg-kids ${who === "하루" ? "say-haru" : who === "솔" ? "say-sol" : ""}`}>
        <img className="k-haru" src={img(FACE[tier(g.s.trust)])} alt="하루" />
        <img className="k-sol" src={img(warm ? "sol_smile.webp" : "sol_cold.webp")} alt="솔" />
        {!g.end && (
          <span className="pg-box">
            <i>명단에 없음</i>
          </span>
        )}
      </div>
      <img
        className={`pg-dot ${who === "도트" || who === "화면" ? "on" : ""}`}
        src={img("body_dot_worried.webp")}
        alt="도트"
      />
      <div className="pg-scan">외부인 2명 · 명단에 없음</div>

      {g.phase === "look" && (
        <>
          {(Object.keys(SPOT) as ClueId[]).map((id) => {
            const done = g.s.looked.includes(id);
            return (
              <button
                key={id}
                className={`pg-spot ${done ? "done" : ""}`}
                style={{ left: `${SPOT[id].x}%`, top: `${SPOT[id].y}%` }}
                disabled={done || left <= 0}
                onClick={() => g.lookAt(id)}
                data-spot={id}
              >
                <b>{done ? "✓" : "?"}</b>
                <span>{CLUES[id].label}</span>
              </button>
            );
          })}
          <div className="pg-act">
            <p>
              {left > 0
                ? `물음표를 눌러 살펴보자. (${left}곳 더 볼 수 있다)`
                : "더 볼 수 없다. 이제 말을 걸자."}
            </p>
            <button className="pg-btn ghost" onClick={g.startTalk} data-testid="talk">
              하루에게 말 걸기
            </button>
          </div>
        </>
      )}
      <GateUI g={g} other={{ href: "#/proto3d", label: "3D 시안 보기" }} />
    </div>
  );
}
