import { lines, records, rules, secrets, type State } from "./story";
import { lines as lines2, finds, type State as State2 } from "./story2";
import { lines as lines3, posters, type State as State3 } from "./story3";
import { calls, labels, lines as lines4, type State as State4 } from "./story4";
import { bases, lines as lines5, type State as State5 } from "./story5";
import {
  backups,
  lines as lines6,
  people,
  rules as cleanups,
  signs,
  type State as State6,
} from "./story6";
import "./ending.css";

export function Ending({
  chapter = 1,
  state,
  next,
  onContinue,
  writing,
  restartAll,
}: {
  chapter?: 1 | 2 | 3 | 4 | 5 | 6;
  state: State | State2 | State3 | State4 | State5 | State6;
  next: () => void;
  onContinue?: () => void;
  writing?: string;
  restartAll?: () => void;
}) {
  const { step, record, secret } = state;
  const final = "looked" in state ? undefined : state;
  const rule = final ? final.door : state.rule;
  const firstRows = [
    {
      label: "문",
      title: "문의 규칙",
      options: rules,
      pick: rule,
      note: "이 규칙은 내일도 사용됩니다. 전교생 312명에게 적용합니다.",
    },
    { label: "기록", title: "남긴 기록", options: records, pick: record },
    {
      label: "말",
      title: "전한 말",
      options: secrets,
      pick: secret,
      note: "오늘 이 일에 대해 이렇게 정했습니다.",
    },
  ];
  const rows = [
    ...firstRows.filter(
      (row) => chapter === 1 || row.pick || (chapter === 2 && row.label === "문"),
    ),
    ...(chapter === 2 || chapter === 3 || ("find" in state && state.find)
      ? [{ label: "찾기", options: finds, pick: "find" in state ? state.find : undefined }]
      : []),
    ...(chapter >= 3
      ? [{ label: "포스터", options: posters, pick: "poster" in state ? state.poster : undefined }]
      : []),
    ...(chapter >= 4
      ? [
          { label: "표시", options: labels, pick: "label" in state ? state.label : undefined },
          { label: "전화", options: calls, pick: "call" in state ? state.call : undefined },
        ]
      : []),
    ...(chapter >= 5
      ? [{ label: "기준", options: bases, pick: "basis" in state ? state.basis : undefined }]
      : []),
    ...(final
      ? [
          { label: "이름", options: signs[final.poster ?? "dot"], pick: final.sign },
          { label: "정리", options: cleanups, pick: final.rule },
        ]
      : []),
  ].filter((row) => chapter < 5 || row.pick);
  const title = {
    1: lines.end.text,
    2: lines2.end.text,
    3: lines3.end.text,
    4: lines4.end.text,
    5: lines5.end.text,
    6: lines6.end.text,
  }[chapter];
  const summary = step === "summary";
  return (
    <section className="dot-ending" tabIndex={summary ? undefined : -1}>
      <div>
        <h1>{summary ? lines.summary.text : title}</h1>
        {summary ? (
          <dl className="dot-decisions">
            {firstRows.map(({ title, options, pick, note }) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>
                  {Object.entries(options).find(([id]) => id === pick)?.[1]}
                  {note && <small>{note}</small>}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <>
            <dl className="dot-flow">
              {rows.map(({ label, options, pick }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  {Object.entries(options).map(([id, text]) =>
                    id === pick ? <dd key={id}>{text}</dd> : <dd key={id} aria-hidden="true" />,
                  )}
                </div>
              ))}
            </dl>
            {final && final.who && final.backup && (
              <div className="dot-promises">
                <p>
                  금요일 알림함을 맡은 분 {people[final.who]}. 그분이 안 계시면{" "}
                  {backups[final.backup]}.
                </p>
                {writing && <p>도트가 모를 때는 {writing}.</p>}
              </div>
            )}
            <h2>짝과 이야기하기</h2>
            {chapter === 1 ? (
              <ol>
                <li>우리가 정한 문의 규칙 때문에 손해를 본 사람은 누구인가요?</li>
                <li>
                  도트가 정한 일이 잘못되면 누가 책임져야 할까요? 도트, 규칙을 만든 사람, 확인하지
                  않은 사람?
                </li>
              </ol>
            ) : chapter === 2 ? (
              <ol>
                <li>
                  하루를 찾으려고 영상을 열면 누구 모습까지 남을까요? 그 아이는 누가 봤는지 알까요?
                </li>
                <li>볼 수 있는데 보지 않는 것도 고른 걸까요?</li>
              </ol>
            ) : chapter === 3 ? (
              <ol>
                <li>도트가 서른 장을 섞어 그린 그림이 있었어요. 그 그림은 누가 그린 걸까요?</li>
                <li>
                  "써도 좋아요"라고 했는데 생각하지 못한 방법으로 쓰였다면, 누구에게 뭐라고 말하고
                  싶나요?
                </li>
              </ol>
            ) : chapter === 4 ? (
              <ol>
                <li>
                  할머니가 듣고 싶어 하셔도, 하루가 하지 않은 말을 하루 목소리로 들려 드려도 될까요?
                </li>
                <li>아는 사람 목소리로 이상한 말을 들었어요. 무엇부터 확인할까요?</li>
              </ol>
            ) : chapter === 5 ? (
              <ol>
                <li>
                  내가 고른 기록이 없어도 우리 학교에 다니는 아이가 있을까요? 어떤 일이 있었을까요?
                </li>
                <li>선생님은 승인을 눌렀어요. 무엇까지 봐야 '확인했다'고 할 수 있을까요?</li>
              </ol>
            ) : (
              <ol>
                <li>우리가 정한 금요일에 종이는 끝내 누가 읽나요?</li>
                <li>우리 반에도 '다른 사람이 하겠지' 하고 지나친 일이 있나요?</li>
              </ol>
            )}
          </>
        )}
        <div className="dot-actions">
          <button className="pg-opt" data-testid="act" onClick={next}>
            {summary ? "계속" : "처음부터"}
          </button>
          {!summary && onContinue && (
            <button className="pg-opt" data-testid="next-chapter" onClick={onContinue}>
              {chapter + 1}장으로
            </button>
          )}
          {restartAll && (
            <button className="pg-opt" data-testid="restart-all" onClick={restartAll}>
              1장부터 다시
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
