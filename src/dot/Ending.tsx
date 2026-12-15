import { lines, records, rules, secrets, type State } from "./story";
import { lines as lines2, finds, type State as State2 } from "./story2";
import "./ending.css";

export function Ending({
  state,
  next,
  onContinue,
}: {
  state: State | State2;
  next: () => void;
  onContinue?: () => void;
}) {
  const { step, rule, record, secret } = state;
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
  const rows = onContinue
    ? firstRows
    : [
        ...firstRows.filter((row) => row.pick || row.label === "문"),
        { label: "찾기", options: finds, pick: "find" in state ? state.find : undefined },
      ];
  const summary = step === "summary";
  return (
    <section className="dot-ending">
      <div>
        <h1>{summary ? lines.summary.text : onContinue ? lines.end.text : lines2.end.text}</h1>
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
            <h2>짝과 이야기하기</h2>
            {onContinue ? (
              <ol>
                <li>우리가 정한 문의 규칙 때문에 손해를 본 사람은 누구인가요?</li>
                <li>
                  도트가 정한 일이 잘못되면 누가 책임져야 할까요? 도트, 규칙을 만든 사람, 확인하지
                  않은 사람?
                </li>
              </ol>
            ) : (
              <ol>
                <li>
                  하루를 찾으려고 영상을 열면 누구 모습까지 남을까요? 그 아이는 누가 봤는지 알까요?
                </li>
                <li>볼 수 있는데 보지 않는 것도 고른 걸까요?</li>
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
              2장으로
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
