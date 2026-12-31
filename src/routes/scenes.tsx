import { useState } from "react";

import { Cine } from "@/haru/cine/Cine";
import type { Ctx } from "@/haru/cine/scenes";
import { Link } from "@/link";
import { WEEKS } from "@/haru/raise/data";
import { RaiseDot } from "./index";

const PATHS: (Ctx & { label: string })[] = [
  {
    label: "앞에서 사람을 먼저 살폈다면",
    choices: ["c", "a", "a", "a", "a"],
    flags: ["practice"],
    heart: 80,
  },
  {
    label: "앞에서 빨리 넘겼다면",
    choices: ["b", "b", "b", "c", "b"],
    flags: ["opened"],
    heart: 20,
  },
];

/** 선생님이 수업 전에 장면만 골라 보는 화면. 게임 진행에는 저장되지 않는다. */
export function Scenes() {
  const [week, setWeek] = useState<number | null>(null);
  const [path, setPath] = useState(0);
  const [lastWeek, setLastWeek] = useState<number | null>(null);
  const p = PATHS[path] ?? PATHS[0]!;
  const exit = () => {
    setLastWeek(week);
    setWeek(null);
  };
  if (week === 1) return <RaiseDot onPreviewExit={exit} />;
  return (
    <div className="haru">
      {week ? (
        <Cine week={week} ctx={p} nextLabel="목록으로" onNext={exit} />
      ) : (
        <main className="book scenelist">
          <h1>장면 골라 보기</h1>
          <p>
            학생의 진행 기록은 바뀌지 않아요. 2주차부터는 앞에서 고른 길에 따라 대사가 달라집니다.
          </p>
          <div className="btnrow">
            {PATHS.map((x, i) => (
              <button
                key={x.label}
                className={`btn ${i === path ? "" : "ghost"}`}
                aria-pressed={i === path}
                onClick={() => setPath(i)}
                data-path={i}
              >
                {x.label}
              </button>
            ))}
          </div>
          <ol>
            {WEEKS.map((w) => (
              <li key={w.n}>
                <button autoFocus={lastWeek === w.n} onClick={() => setWeek(w.n)} data-week={w.n}>
                  <b>
                    {w.n}주차 · {w.title}
                  </b>
                  <span>{w.theme}</span>
                </button>
              </li>
            ))}
          </ol>
          <Link to="/teacher">선생님 화면으로</Link>
        </main>
      )}
    </div>
  );
}
