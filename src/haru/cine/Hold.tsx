import { useCallback, useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";

import { sfx } from "@/haru/raise/sound";

/** 꾹 누르고 있어야 끝나는 버튼. 손을 떼면 처음으로 돌아간다(터치·마우스·스페이스/엔터). */
export function Hold({
  label,
  hint,
  tone,
  ms,
  heart = false,
  disabled = false,
  onPress,
  onStart,
  onDone,
  onLetGo,
}: {
  label: string;
  hint: string;
  tone: "yes" | "no";
  ms: number;
  heart?: boolean;
  disabled?: boolean;
  onPress: (p: number) => void;
  onStart?: () => void;
  onDone: () => void;
  onLetGo?: () => void;
}) {
  const active = useRef<number | string | null>(null);
  const raf = useRef(0);
  const p = useRef(0);

  const stop = useCallback(() => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    active.current = null;
    p.current = 0;
    onPress(0);
  }, [onPress]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const down = (input: number | string) => {
    if (active.current !== null || disabled) return;
    active.current = input;
    onStart?.();
    let last = performance.now();
    let beat = -1e9;
    const tick = (now: number) => {
      // 화면이 잠깐 멈췄다 돌아와도 한꺼번에 차지 않게 한 번에 최대 50ms만 센다
      p.current += Math.min(50, Math.max(0, now - last)) / ms;
      last = now;
      if (p.current >= 1) {
        stop();
        onDone();
        return;
      }
      if (heart && now - beat > 760 - 420 * p.current) {
        beat = now;
        sfx("heart");
      }
      onPress(p.current);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const up = useCallback(() => {
    if (!raf.current) return;
    const far = p.current > 0.1;
    stop();
    if (far) onLetGo?.();
  }, [stop, onLetGo]);

  // 창 전환이나 포인터 캡처 해제로 손을 뗀 이벤트를 놓쳐도 선택하지 않는다.
  useEffect(() => {
    window.addEventListener("blur", up);
    document.addEventListener("visibilitychange", up);
    return () => {
      window.removeEventListener("blur", up);
      document.removeEventListener("visibilitychange", up);
    };
  }, [up]);
  const release = (e: PointerEvent) => {
    if (active.current === e.pointerId) up();
  };
  const isKey = (e: KeyboardEvent) => e.key === " " || e.key === "Enter";

  return (
    <button
      className={`st-hold ${tone}`}
      disabled={disabled}
      data-testid={`hold-${tone}`}
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary || active.current !== null) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        down(e.pointerId);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onBlur={up}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (!isKey(e)) return;
        e.preventDefault();
        if (!e.repeat) down(e.key);
      }}
      onKeyUp={(e) => {
        if (active.current === e.key) up();
      }}
    >
      <b>{label}</b>
      <small>{hint}</small>
    </button>
  );
}
