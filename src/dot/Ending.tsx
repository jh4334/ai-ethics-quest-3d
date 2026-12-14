import { lines, records, rules, secrets, type State } from "./story";
import "./ending.css";

export function Ending({ state, next }: { state: State; next: () => void }) {
  const { step, rule, record, secret } = state;
  const rows = [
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
  const summary = step === "summary";
  return (
    <section className="dot-ending">
      <div>
        <h1>{summary ? lines.summary.text : lines.end.text}</h1>
        {summary ? (
          <dl className="dot-decisions">
            {rows.map(({ title, options, pick, note }) => (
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
            <ol>
              <li>우리가 정한 문의 규칙 때문에 손해를 본 사람은 누구인가요?</li>
              <li>
                도트가 정한 일이 잘못되면 누가 책임져야 할까요? 도트, 규칙을 만든 사람, 확인하지
                않은 사람?
              </li>
            </ol>
          </>
        )}
        <button className="pg-opt" data-testid="act" onClick={next}>
          {summary ? "계속" : "처음부터"}
        </button>
      </div>
    </section>
  );
}
