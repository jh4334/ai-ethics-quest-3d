import { useLayoutEffect, useRef, type CSSProperties } from "react";

import { img } from "@/haru/img";
import { boardAt, cluePaper, shadowAt, shadowPaper, dotArrived } from "./paper";
import { CH1, memRows } from "./ch1";
import { readText, type Fig } from "./types";
import { useStory, type Story as S } from "./useStory";
import "./stage.css";
import "./story.css";

const TALK = ["ask", "pick", "reply", "decide"];

/** 1장 「월요일: 교문」을 처음부터 끝까지 한다. */
export function Story() {
  const g = useStory();
  const { st, sc, c, line } = g;
  const who = line?.who ?? "";
  const talking = TALK.includes(st.phase);
  const rain = sc?.id === "1-1" ? st.l.looked.length : 0;
  const figs = sc ? sc.cast(c, st.phase, st.bg) : [];
  if (sc?.id === "1-2" && dotArrived(c, st.phase, st.lines, st.idx)) {
    const dot = figs.find((f) => f.key === "dot");
    if (dot) {
      dot.only = false;
      dot.x = st.phase === "stop" ? 59 : 88;
    }
  }
  const out =
    st.phase === "card" ||
    (st.phase === "end" &&
      !st.lines.slice(st.idx).some((d) => figs.some((f) => f.exit && f.who === d.who)));
  return (
    <div
      className={`pg pg-2d st ${talking ? "talking" : ""}`}
      data-phase={st.phase}
      data-scene={sc?.id ?? "end"}
      data-testid="story"
      style={{ "--rain": rain } as CSSProperties}
    >
      <div className="pg-bg" style={{ backgroundImage: `url(${img(st.bg)})` }} />
      {sc?.id === "1-1" && <div className="pg-rain" />}
      {figs.map((f) => (
        <Figure key={f.key} f={f} who={who} out={out} talking={talking} />
      ))}
      <Paper g={g} />
      <Hud g={g} />
      {line && (
        <button
          className={`pg-cap who-${line.who || "none"}`}
          onClick={g.next}
          key={`${st.phase}${st.idx}${line.say}`}
          data-testid="cap"
          autoFocus
        >
          {line.who && <b>{line.who}</b>}
          <span>
            {line.say}
            {line.aside && <span className="st-aside">{line.aside}</span>}
          </span>
          <em>눌러서 계속 ▸</em>
        </button>
      )}
      {st.phase === "look" && <Look g={g} />}
      {st.phase === "clue" && <Clue g={g} />}
      {st.phase === "map" && <Map g={g} />}
      {st.phase === "stopPick" && <StopPick g={g} />}
      {st.phase === "pick" && <Pick g={g} />}
      {st.phase === "decide" && <Decide g={g} />}
      {st.phase === "card" && <Card g={g} />}
      {st.phase === "chart" && <Chart g={g} />}
    </div>
  );
}

function Paper({ g }: { g: S }) {
  const { st, c, sc, line } = g;
  const ref = useRef<HTMLCanvasElement>(null);
  const shadow = shadowAt(sc, c, st.phase, st.idx, st.round);
  const board = boardAt(c, st.phase, st.idx, line);
  const clue = sc?.id === "1-3" && st.clue !== "seojun" ? st.clue : null;
  useLayoutEffect(() => {
    const p = ref.current?.getContext("2d");
    if (!p) return;
    if (shadow) shadowPaper(p, shadow === "seated");
    if (clue) cluePaper(p, clue, () => {});
  }, [shadow, clue]);
  if (shadow)
    return (
      <canvas
        key={shadow}
        className="st-shadow"
        data-shadow={shadow}
        ref={ref}
        width={360}
        height={600}
        aria-hidden
      />
    );
  if (clue)
    return (
      <canvas key={clue} className="st-paper" ref={ref} width={720} height={420} aria-hidden />
    );
  if (board)
    return (
      <div className="st-board" aria-hidden>
        {board[0]}
        <strong>{board[1]}</strong>
      </div>
    );
  if (st.clue === "tag")
    return (
      <div className="st-badge" aria-hidden>
        하루
      </div>
    );
  return null;
}

function Figure({ f, who, out, talking }: { f: Fig; who: string; out: boolean; talking: boolean }) {
  const speaking = who === f.who;
  const hidden = f.only && !speaking;
  const cls = [
    "st-fig",
    f.half ? "half" : "full",
    hidden ? "hidden" : "",
    talking && !speaking ? "dim" : "",
    speaking ? "speaking" : "",
    out && f.exit ? `go-${f.exit}` : "",
  ].join(" ");
  return (
    <img
      className={cls}
      src={img(f.src)}
      alt={f.who}
      style={{ "--x": `${f.x}%`, "--h": `${f.h}%` } as CSSProperties}
      data-fig={f.key}
    />
  );
}

function Hud({ g }: { g: S }) {
  const { st, sc } = g;
  const energy = sc?.paths && !["intro"].includes(st.phase) && st.phase !== "card";
  return (
    <div className="pg-hud">
      <b>{sc ? `${sc.id} ${sc.title}` : "1장의 끝"}</b>
      {sc && <span className="st-who">나는 {sc.play}</span>}
      {sc?.looks && sc.lookMeter && ["look", "clue"].includes(st.phase) && (
        <span>
          {sc.lookMeter} {st.l.looked.length}/{sc.looks}
        </span>
      )}
      {energy && (
        <span className="st-energy" aria-label={`솔이 기운 ${st.l.energy}`}>
          솔이 기운 {"●".repeat(st.l.energy)}
          {"○".repeat(Math.max(0, 3 - st.l.energy))}
        </span>
      )}
      <a href="#/proto">시안 목록</a>
    </div>
  );
}

function Look({ g }: { g: S }) {
  const { sc } = g;
  if (!sc?.spots) return null;
  return (
    <>
      <LookSpots g={g} />
      <LookAction g={g} />
    </>
  );
}

export function LookSpots({ g }: { g: S }) {
  const { sc, st } = g;
  if (!sc?.spots) return null;
  const left = (sc.looks ?? 0) - st.l.looked.length;
  return (
    <>
      {sc.spots.map((s) => {
        const done = st.l.looked.includes(s.id);
        return (
          <button
            key={s.id}
            className={`pg-spot ${done ? "done" : ""}`}
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            disabled={done || left <= 0}
            onClick={() => g.lookAt(s.id)}
            data-spot={s.id}
          >
            <b>{done ? "✓" : "?"}</b>
            <span>{s.label}</span>
          </button>
        );
      })}
    </>
  );
}

export function LookAction({ g }: { g: S }) {
  const { sc, st } = g;
  if (!sc) return null;
  const left = (sc.looks ?? 0) - st.l.looked.length;
  return (
    <div className="pg-act">
      <p>
        {left > 0
          ? `${sc.lookHint ?? ""} (${left}곳 더 볼 수 있다)`
          : "더 볼 수 없다. 이제 움직이자."}
      </p>
      <button className="pg-btn ghost" onClick={g.leaveLook} data-testid="leave">
        {sc.lookDone ?? "다음으로"}
      </button>
    </div>
  );
}

export function Clue({ g }: { g: S }) {
  const { sc, st, c } = g;
  const s = sc?.spots?.find((x) => x.id === st.clue);
  if (!sc || !s) return null;
  const left = (sc.looks ?? 0) - st.l.looked.length;
  return (
    <div className="pg-clue" data-testid="clue">
      <small>
        살펴본 것 {st.l.looked.length}/{sc.looks}
      </small>
      <b>{s.label}</b>
      <p>{typeof s.found === "function" ? s.found(c) : s.found}</p>
      <p className="opens">생긴 것: {s.opens}</p>
      <p className="sol">
        {s.aside.who ? `${s.aside.who}: ` : ""}
        {s.aside.say}
      </p>
      <button className="pg-btn" onClick={g.closeClue} data-testid="clue-close">
        {left > 0 ? `계속 둘러보기 (${left}곳 남음)` : "이제 움직이자"}
      </button>
    </div>
  );
}

/** 이동 장면의 약도 */
export function Map({ g }: { g: S }) {
  const { sc, c } = g;
  if (!sc?.paths) return null;
  return (
    <section className="st-map" data-testid="map">
      <small>약도</small>
      <h2>보건실까지 가는 길</h2>
      <p>{sc.mapNote}</p>
      <div className="st-routes">
        {sc.paths.map((p, i) => {
          const open = !p.when || p.when(c);
          const stops = p.stops.filter((s) => !s.when || s.when(c));
          return (
            <button
              key={p.id}
              className={`st-route r${i} ${open ? "" : "locked"}`}
              disabled={!open}
              onClick={() => g.takePath(p.id)}
              data-path={p.id}
            >
              <svg viewBox="0 0 120 40" aria-hidden="true">
                <circle cx="8" cy="32" r="5" />
                <path d={["M8 32 L112 8", "M8 32 Q40 40 60 24 T112 8", "M8 32 L8 8 L112 8"][i]} />
                <circle cx="112" cy="8" r="5" className="goal" />
              </svg>
              <b>{p.label}</b>
              <span className="good">○ {p.good}</span>
              <span className="bad">{open ? `△ ${p.bad}` : `✕ ${p.lockText ?? ""}`}</span>
              <span className="steps">
                지나는 곳 {stops.length} · 솔이 기운 −{stops.reduce((n, s) => n + s.cost, 0)}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function StopPick({ g }: { g: S }) {
  const { sc, st } = g;
  const stop = sc?.paths?.find((p) => p.id === st.l.path)?.stops[st.l.stop];
  if (!stop?.opts) return null;
  return (
    <div className="pg-choices" data-testid="choices">
      <p className="st-place">
        {stop.place}
        {stop.opts.some((o) => o.id === "hide") && " · " + st.lines.at(-1)?.say}
      </p>
      {stop.opts
        .filter((o) => !o.when || o.when(g.c))
        .map((o) => (
          <button key={o.id} className="pg-opt" onClick={() => g.pickStop(o)} data-opt={o.id}>
            {o.label}
          </button>
        ))}
    </div>
  );
}

export function Pick({ g }: { g: S }) {
  const { sc, st } = g;
  const round = sc?.rounds[st.round];
  if (!sc || !round) return null;
  return (
    <div className="pg-choices" data-testid="choices">
      {round.opts.map((o) => {
        const open = (!o.need || st.l.looked.includes(o.need)) && (!o.when || o.when(g.c));
        const from = o.need ? sc.spots?.find((s) => s.id === o.need)?.label : undefined;
        return open ? (
          <button key={o.id} className="pg-opt" onClick={() => g.pick(o)} data-opt={o.id}>
            {from && <small>{from}에서</small>}
            {o.say}
          </button>
        ) : (
          <button key={o.id} className="pg-opt locked" disabled>
            <small>보지 않은 곳이 있다</small>?
          </button>
        );
      })}
    </div>
  );
}

export function Decide({ g }: { g: S }) {
  const { sc, c, st } = g;
  if (!sc) return null;
  return (
    <div className="pg-decide" data-testid="decide">
      <p>{st.lines.map((d) => (d.who ? `${d.who}: ${d.say}` : d.say)).join(" ")}</p>
      <div>
        {sc.endings.map((e) => {
          const open = !e.when || e.when(c);
          return (
            <button
              key={e.id}
              className={`pg-opt ${open ? "" : "locked"}`}
              disabled={!open}
              onClick={() => g.choose(e)}
              data-end={e.id}
            >
              {readText(e.label, c)}
              <small>{readText(open ? e.sub : (e.lockText ?? ""), c)}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Card({ g }: { g: S }) {
  const { sc, c, st, save } = g;
  const e = sc?.endings.find((x) => x.id === st.l.end);
  if (!sc || !e) return null;
  const seen = save.seen[sc.id] ?? [];
  const nxt = CH1[st.si + 1];
  return (
    <section className="pg-card" data-testid="card">
      <small>{sc.recordTitle}</small>
      <h2>{typeof e.record === "function" ? e.record(c) : e.record}</h2>
      <ol>
        {sc.endings.map((x) => (
          <li key={x.id} className={x.id === e.id ? "mine" : seen.includes(x.id) ? "known" : ""}>
            {x.id === e.id || seen.includes(x.id) ? readText(x.label, c) : "?"}
          </li>
        ))}
      </ol>
      <p className="st-q">생각해 볼 것: {sc.question}</p>
      <div className="pg-flip">
        <small>{nxt ? `다음 장면 · 이제 너는 ${nxt.play}` : "1장의 끝"}</small>
        <p>{nxt ? readText(e.next, c) : "하교 종이 울린다. 오늘 하루가 어떻게 남았는지 보자."}</p>
      </div>
      <div className="pg-row">
        <button className="pg-btn" onClick={g.nextScene} data-testid="next-scene">
          {nxt ? `다음 장면: ${nxt.id} ${nxt.title} ▸` : "1장의 끝 ▸"}
        </button>
        <button className="pg-btn ghost" onClick={() => g.replay(st.si)} data-testid="again">
          이 장면 다시
        </button>
      </div>
    </section>
  );
}

/** 1장 흐름도: 지나온 길은 밝게, 가 보지 않은 길은 가려서 */
export function Chart({ g }: { g: S }) {
  const { st, save } = g;
  const m = st.m;
  return (
    <section className="pg-card st-chart" data-testid="chart">
      <small>1장 「월요일: 교문」 흐름도</small>
      <div className="st-cols">
        {CH1.map((sc, i) => {
          const mine = m.ends[sc.id];
          const seen = save.seen[sc.id] ?? [];
          return (
            <div key={sc.id} className="st-col">
              <b>
                {sc.id} {sc.title}
              </b>
              <span className="st-who">{sc.play}</span>
              <ul>
                {sc.endings.map((e) => (
                  <li
                    key={e.id}
                    className={e.id === mine ? "mine" : seen.includes(e.id) ? "known" : ""}
                  >
                    {e.id === mine || seen.includes(e.id) ? readText(e.label, g.c) : "?"}
                  </li>
                ))}
              </ul>
              <button className="st-replay" onClick={() => g.replay(i)} data-replay={i}>
                이 장면부터 다시
              </button>
            </div>
          );
        })}
      </div>
      <h3>게임이 기억하는 것</h3>
      <dl className="st-mem">
        {memRows(m).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <h3>우리 반 이야기</h3>
      <ol className="st-qs">
        {CH1.map((sc) => (
          <li key={sc.id}>
            {sc.id} {sc.question}
          </li>
        ))}
      </ol>
      <div className="pg-row">
        <button className="pg-btn" onClick={g.restart} data-testid="restart">
          처음부터 다시
        </button>
      </div>
      <p className="st-soon">2장 「화요일: 찾는 사람」은 아직 만들고 있다.</p>
    </section>
  );
}
