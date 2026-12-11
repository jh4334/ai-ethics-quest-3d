import type { ReactNode } from "react";

import { NEED, SPOTS, type Look, type SpotId } from "./look";
import "@/story/stage.css";
import "./look.css";

const TABS = [
  { href: "#/look1", label: "1안 그림책 무대" },
  { href: "#/look2", label: "2안 360° 방" },
  { href: "#/look3", label: "3안 걸어 다니는 3D" },
];

/**
 * 세 시안이 함께 쓰는 화면 글자. 물음표 단추의 위치는 3D 쪽이 매 프레임 직접 옮긴다
 * (data-spot 단추의 style.left/top). spots에 없는 물음표는 숨는다.
 */
export function LookUI({
  g,
  here,
  spots,
  hint,
  onSpot,
  children,
}: {
  g: Look;
  here: string;
  spots: SpotId[];
  hint: string;
  /** 물음표를 눌렀을 때 바로 열지 않고 다른 일을 할 때(3안: 도트가 그쪽으로 간다) */
  onSpot?: (id: SpotId) => void;
  children?: ReactNode;
}) {
  return (
    <>
      <nav className="lk-tabs">
        {TABS.map((t) => (
          <a key={t.href} href={t.href} className={t.href === here ? "on" : ""}>
            {t.label}
          </a>
        ))}
      </nav>
      {g.phase === "look" &&
        SPOTS.filter((s) => spots.includes(s.id)).map((s) => {
          const done = g.looked.includes(s.id);
          return (
            <button
              key={s.id}
              className={`pg-spot lk-spot ${done ? "done" : ""}`}
              data-spot={s.id}
              disabled={done}
              onClick={() => (onSpot ? onSpot(s.id) : g.lookAt(s.id))}
            >
              <b>{done ? "✓" : "?"}</b>
              <span>{s.label}</span>
            </button>
          );
        })}
      {g.phase === "look" && (
        <div className="pg-act">
          <p>
            {hint} ({g.looked.length}/{NEED})
          </p>
        </div>
      )}
      {children}
      {g.line && (
        <button
          className={`pg-cap who-${g.line.who || "none"}`}
          onClick={g.next}
          key={g.key}
          data-testid="cap"
        >
          {g.line.who && <b>{g.line.who}</b>}
          <span>{g.line.say}</span>
          <em>눌러서 계속 ▸</em>
        </button>
      )}
      {g.phase === "clue" && g.spot && (
        <div className="pg-clue" data-testid="clue">
          <small>
            살펴본 것 {g.looked.length}/{NEED}
          </small>
          <b>{g.spot.label}</b>
          <p>{g.spot.found}</p>
          <p className="sol">
            {g.spot.aside.who}: {g.spot.aside.say}
          </p>
          <button className="pg-btn" onClick={g.closeClue} data-testid="clue-close">
            {g.looked.length >= NEED ? "이야기 계속" : "더 둘러보기"}
          </button>
        </div>
      )}
      {g.phase === "done" && (
        <section className="pg-card lk-done" data-testid="done">
          <small>3D 시안 비교</small>
          <h2>{TABS.find((t) => t.href === here)?.label}</h2>
          <p>같은 장면을 세 가지 방식으로 만들었다. 다른 안도 보고 고르자.</p>
          <div className="pg-row">
            <button className="pg-btn" onClick={g.restart}>
              이 안 다시 보기
            </button>
            {TABS.filter((t) => t.href !== here).map((t) => (
              <a key={t.href} className="pg-btn ghost" href={t.href}>
                {t.label}
              </a>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
