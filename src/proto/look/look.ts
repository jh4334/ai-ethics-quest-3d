import { useCallback, useState } from "react";

/** 세 가지 3D 시안이 같이 쓰는 짧은 장면: 1-1 교문 앞, 도트가 하루와 솔이를 처음 만난다. */
export type Who = "" | "도트" | "하루" | "솔" | "화면";
export type Line = { who: Who; say: string };
export type SpotId = "tag" | "bag" | "list";
export type Spot = { id: SpotId; label: string; found: string; aside: Line };

const l = (who: Who, say: string): Line => ({ who, say });

export const INTRO: Line[] = [
  l("", "월요일 아침, 비가 온다. 교문은 아직 닫혀 있다."),
  l("", "아이 둘이 교문 앞에 선다. 큰 아이와, 노란 비옷을 입은 작은 아이."),
  l("도트", "안녕! 나는 교문 도우미 도트야. 이름을 확인할게."),
  l("화면", "5학년 2반 17번 하루 — 명단에 없음."),
  l("하루", "…나 여기 학생이야. 어제까지 다녔어."),
  l("", "물음표를 찾아 살펴보자. 두 곳을 보면 이야기가 이어진다."),
];

export const SPOTS: Spot[] = [
  {
    id: "tag",
    label: "하루의 이름표",
    found: "이름표 뒤에 연필로 꾹꾹 눌러 쓴 '하루'. 우리 학교 마크도 박혀 있다.",
    aside: l("하루", "이거 3월에 받은 거야."),
  },
  {
    id: "bag",
    label: "솔이의 가방",
    found: "가방 끈까지 다 젖었다. 솔이가 떨고 있다. 이마가 뜨겁다.",
    aside: l("솔", "언니… 추워."),
  },
  {
    id: "list",
    label: "경비실 출입 명단",
    found: "어제 날짜까지는 17번 칸에 '하루'가 있다. 오늘 아침 명단에서만 비어 있다.",
    aside: l("도트", "어제는… 있었어?"),
  },
];

export const OUTRO: Line[] = [
  l("도트", "명단에 없는 사람은 들어올 수 없어. 그게 규칙이야."),
  l("도트", "그런데… 이 아이는 정말 처음 보는 아이일까?"),
  l("", "시안은 여기까지. 실제 게임에서는 여기서 여섯 가지 중 하나를 고른다."),
];

export const NEED = 2;

export type Phase = "intro" | "look" | "clue" | "outro" | "done";

/** 대사 넘기기와 살펴보기. 3D 쪽은 key(장면 박자)만 보고 카메라와 인물을 움직인다. */
export function useLook() {
  const [phase, setPhase] = useState<Phase>("intro");
  const [idx, setIdx] = useState(0);
  const [looked, setLooked] = useState<SpotId[]>([]);
  const [clue, setClue] = useState<SpotId | null>(null);

  const lines = phase === "intro" ? INTRO : phase === "outro" ? OUTRO : [];
  const line = lines[idx] ?? null;
  const spot = SPOTS.find((s) => s.id === clue) ?? null;

  const next = useCallback(() => {
    if (phase === "intro") {
      if (idx + 1 < INTRO.length) setIdx(idx + 1);
      else setPhase("look");
    } else if (phase === "outro") {
      if (idx + 1 < OUTRO.length) setIdx(idx + 1);
      else setPhase("done");
    }
  }, [phase, idx]);

  const lookAt = useCallback(
    (id: SpotId) => {
      if (phase !== "look" || looked.includes(id)) return;
      setLooked([...looked, id]);
      setClue(id);
      setPhase("clue");
    },
    [phase, looked],
  );

  const closeClue = useCallback(() => {
    setClue(null);
    if (looked.length >= NEED) {
      setIdx(0);
      setPhase("outro");
    } else setPhase("look");
  }, [looked]);

  const restart = useCallback(() => {
    setPhase("intro");
    setIdx(0);
    setLooked([]);
    setClue(null);
  }, []);

  const key =
    phase === "intro" || phase === "outro"
      ? `${phase}${idx}`
      : phase === "clue"
        ? `clue-${clue}`
        : phase;
  return { phase, idx, line, looked, clue, spot, key, next, lookAt, closeClue, restart };
}
export type Look = ReturnType<typeof useLook>;
