import { DECIDE, ENDINGS, endOpen, LOOKS, looksLeft, optOpen, ROUNDS, CLUES } from "./gate";
import type { Gate } from "./useGate";

/** 화면 아래의 대사와 선택지. 2D와 3D가 함께 쓴다. */
export function GateUI({ g, other }: { g: Gate; other: { href: string; label: string } }) {
  const { s, phase, line } = g;
  const ending = ENDINGS.find((e) => e.id === g.end);
  return (
    <>
      <div className="pg-hud">
        <b>1-1 명단에 없는 아이</b>
        <span>
          살펴보기 {s.looked.length}/{LOOKS}
        </span>
        <a href="#/proto">시안 목록</a>
      </div>

      {line && (
        <button
          className={`pg-cap who-${line.who || "none"}`}
          onClick={g.next}
          key={`${phase}${line.say}`}
          data-testid="cap"
          autoFocus
        >
          {line.who && <b>{line.who}</b>}
          <span>{line.say}</span>
          <em>눌러서 계속 ▸</em>
        </button>
      )}

      {phase === "clue" && g.clueInfo && (
        <div className="pg-clue" data-testid="clue">
          <small>
            살펴본 것 {s.looked.length}/{LOOKS}
          </small>
          <b>{g.clueInfo.label}</b>
          <p>{g.clueInfo.found}</p>
          <p className="opens">할 수 있는 말이 생겼다: “{g.clueInfo.opens}”</p>
          <p className="sol">솔: {g.clueInfo.sol}</p>
          <button className="pg-btn" onClick={g.closeClue} data-testid="clue-close">
            {looksLeft(s) > 0 ? `계속 둘러보기 (${looksLeft(s)}곳 남음)` : "이제 문으로 간다"}
          </button>
        </div>
      )}

      {phase === "pick" && (
        <div className="pg-choices" data-testid="choices">
          {(ROUNDS[g.round]?.opts ?? []).map((o) =>
            optOpen(o, s) ? (
              <button
                key={o.id}
                className={`pg-opt ${o.clue ? "from-clue" : ""}`}
                onClick={() => g.pick(o)}
                data-opt={o.id}
              >
                {o.clue && <small>{CLUES[o.clue].label}에서</small>}
                {o.say}
              </button>
            ) : (
              <button key={o.id} className="pg-opt locked" disabled>
                <small>보지 않은 곳이 있다</small>?
              </button>
            ),
          )}
        </div>
      )}

      {phase === "decide" && (
        <div className="pg-decide" data-testid="decide">
          <p>{DECIDE.map((d) => d.say).join(" ")}</p>
          <div>
            {ENDINGS.map((e) => {
              const open = endOpen(e, s);
              return (
                <button
                  key={e.id}
                  className={`pg-opt ${open ? "" : "locked"}`}
                  disabled={!open}
                  onClick={() => g.choose(e.id)}
                  data-end={e.id}
                >
                  {e.label}
                  <small>{open ? e.sub : "도트는 아직 규칙을 어길 수 없다"}</small>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {phase === "card" && ending && (
        <section className="pg-card" data-testid="card">
          <small>도트의 기록</small>
          <h2>{ending.record}</h2>
          <ol>
            {ENDINGS.map((e) => (
              <li
                key={e.id}
                className={e.id === g.end ? "mine" : g.seen.includes(e.id) ? "known" : ""}
              >
                {e.id === g.end || g.seen.includes(e.id) ? e.label : "?"}
              </li>
            ))}
          </ol>
          <div className="pg-flip">
            <small>다음 장면 · 이제 네가 하루다</small>
            <p>{ending.next}</p>
          </div>
          <div className="pg-row">
            <button className="pg-btn" onClick={g.restart} data-testid="again">
              다른 길로 다시
            </button>
            <a className="pg-btn ghost" href={other.href}>
              {other.label}
            </a>
          </div>
        </section>
      )}
    </>
  );
}
