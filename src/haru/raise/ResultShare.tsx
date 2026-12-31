import QRCode from "qrcode";
import { useEffect, useState } from "react";

import { encodeRaise, type RaiseResult } from "./code";

/** 짝 번호와 QR은 표시하는 동안만 유지한다. 다른 길로 다시 하면 새 번호를 고른다. */
export function ResultShare(result: Omit<RaiseResult, "team">) {
  const [team, setTeam] = useState<number | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const code = team === null ? "" : encodeRaise({ ...result, team });
  useEffect(() => {
    if (!code) return;
    let alive = true;
    QRCode.toDataURL(code, { margin: 4, width: 300, errorCorrectionLevel: "M" })
      .then((u) => alive && setQr(u))
      .catch(() => alive && setQr(""));
    return () => {
      alive = false;
    };
  }, [code]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setMessage("결과 코드를 복사했어요.");
    } catch {
      setMessage("자동 복사가 안 돼요. 위의 코드를 직접 선택해서 복사해 주세요.");
    }
  };
  return (
    <div className="share">
      {qr && code ? (
        <img src={qr} alt="선생님 화면에 보여 줄 결과 QR" data-testid="qr" />
      ) : (
        <div className="qrwait" role="status">
          {!code
            ? "짝 번호를 고르면 QR이 나와요"
            : qr === null
              ? "QR을 만드는 중이에요"
              : "QR을 만들지 못했어요. 결과 코드를 보여 주세요."}
        </div>
      )}
      <div>
        <p style={{ margin: "0 0 8px", fontWeight: "bold" }}>선생님 화면에 우리 결과 보내기</p>
        <label>
          우리 짝 번호{" "}
          <select
            value={team ?? ""}
            onChange={(e) => {
              setQr(null);
              setMessage("");
              setTeam(e.target.value ? Number(e.target.value) : null);
            }}
            data-testid="team"
          >
            <option value="">번호 고르기</option>
            {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}번 짝
              </option>
            ))}
          </select>
        </label>
        <p className="muted" style={{ marginTop: 8 }}>
          선생님이 이 QR을 찍으면 반 친구들이 어떤 길을 골랐는지 한 화면에 모여요. 이름이나
          개인정보는 들어가지 않아요.
        </p>
        <code data-testid="code">{code}</code>
        {code && (
          <button className="btn ghost" onClick={copy}>
            결과 코드 복사
          </button>
        )}
        <p className="muted" role="status">
          {message}
        </p>
      </div>
    </div>
  );
}
