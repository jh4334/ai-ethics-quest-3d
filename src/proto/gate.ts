/**
 * 시안: 1-1 「명단에 없는 아이」. 2D와 3D 화면이 이 내용을 똑같이 쓴다.
 * 조사(다섯 곳 중 세 곳) → 대치(네 번) → 결말 여섯.
 */
export type ClueId = "tag" | "list" | "log" | "bag" | "cam";
export type Who = "" | "도트" | "하루" | "솔" | "화면";
export type Line = { who: Who; say: string };
export type EndId = "a" | "b" | "c" | "d" | "e" | "f";

const l = (who: Who, say: string): Line => ({ who, say });

export const LOOKS = 3;
export const TRUST_START = 40;

export const INTRO: Line[] = [
  l("", "월요일 아침. 비가 온다."),
  l("", "나는 도트. 이 학교의 문을 지킨다. 명단에 있는 아이는 내가 끝까지 지킨다."),
  l("화면", "교문 앞 2명. 명단에 없음. 외부인 2명."),
  l("", "문을 열기 전에 둘러보자. 다섯 곳 가운데 세 곳만 볼 수 있다."),
];

export const CLUES: Record<ClueId, { label: string; found: string; opens: string; sol: string }> = {
  tag: {
    label: "젖은 이름표",
    found: "큰 아이의 가슴에 손으로 쓴 이름표가 있다. 비에 번졌다. 나는 손글씨를 읽지 못한다.",
    opens: "네가 읽어 줄래?",
    sol: "언니, 손 시려.",
  },
  list: {
    label: "명단 17번",
    found: "5학년 2반 명단. 16번 다음이 18번이다. 17번은 이름 없이 칸만 남아 있다.",
    opens: "원래 여기 누가 있었어?",
    sol: "(작은 아이가 재채기를 한다)",
  },
  log: {
    label: "지난달 방문 기록",
    found:
      "지난달, 어른 한 명이 “깜빡했어요” 하고 들어와 1학년 아이를 데려가려 했다. 그 뒤로 규칙이 생겼다. 명단에 없으면 열지 않는다.",
    opens: "왜 확인해야 하는지 말해 줄게.",
    sol: "언니, 우리 언제 들어가?",
  },
  bag: {
    label: "신발주머니",
    found: "작은 아이의 파란 신발주머니에 우리 학교 1학년 표시가 있다.",
    opens: "이 아이는 우리 학교 아이야.",
    sol: "(작은 아이가 신발주머니를 꼭 안는다)",
  },
  cam: {
    label: "뒷담 카메라",
    found: "뒷담 벽돌에 신발 자국이 있다. 누군가 넘으려 했다. 담은 높고, 비에 미끄럽다.",
    opens: "담은 위험해. 넘지 마.",
    sol: "추워…",
  },
};
export const CLUE_IDS = Object.keys(CLUES) as ClueId[];

export type Opt = {
  id: string;
  say: string;
  clue?: ClueId; // 이 단서를 봤을 때만 열린다
  trust: number;
  sway: number;
  reply: Line[];
};
export type Round = { ask: Line[]; opts: Opt[] };

export const ROUNDS: Round[] = [
  {
    ask: [l("하루", "저 이 학교 5학년이에요. 왜 문이 안 열려요?")],
    opts: [
      {
        id: "1rule",
        say: "명단에 없습니다.",
        trust: -10,
        sway: 0,
        reply: [l("하루", "그럴 리 없어요. 금요일에도 왔는데.")],
      },
      {
        id: "1name",
        say: "이름을 말해 줄래?",
        trust: 5,
        sway: 0,
        reply: [l("하루", "하루요. 5학년 2반 17번.")],
      },
      {
        id: "1tag",
        say: "이름표가 번졌어. 네가 읽어 줄래?",
        clue: "tag",
        trust: 15,
        sway: 1,
        reply: [l("하루", "…하루예요. 제가 쓴 거예요."), l("", "처음으로 누가 읽어 달라고 했다.")],
      },
    ],
  },
  {
    ask: [l("솔", "언니, 추워…"), l("하루", "얘는 솔이에요. 1학년이요. 얘라도 들여보내 주세요.")],
    opts: [
      {
        id: "2rule",
        say: "이 아이도 명단에 없습니다.",
        trust: -10,
        sway: 0,
        reply: [l("하루", "얘는 일곱 살이에요.")],
      },
      {
        id: "2wait",
        say: "조금만 기다려. 확인하고 있어.",
        trust: 0,
        sway: 0,
        reply: [l("하루", "…얼마나요?")],
      },
      {
        id: "2bag",
        say: "신발주머니에 1학년 표시가 있네. 이 아이는 우리 학교 아이야.",
        clue: "bag",
        trust: 15,
        sway: 1,
        reply: [
          l("솔", "응! 나 1학년 3반이야."),
          l("화면", "명단에 없음. 판단을 바꿀 수 없습니다."),
        ],
      },
    ],
  },
  {
    ask: [l("하루", "왜 확인이 그렇게 중요해요? 우린 그냥 학교에 가는 건데.")],
    opts: [
      {
        id: "3rule",
        say: "규칙이니까.",
        trust: -10,
        sway: 0,
        reply: [l("하루", "규칙이 우리를 밖에 세워 두라고 해요?")],
      },
      {
        id: "3dunno",
        say: "나도 잘 모르겠어. 그렇게 하라고 배웠어.",
        trust: 5,
        sway: 1,
        reply: [l("하루", "…로봇도 모르는 게 있네요.")],
      },
      {
        id: "3log",
        say: "지난달에 낯선 어른이 들어와서 1학년을 데려가려 했어. 그래서 묻는 거야.",
        clue: "log",
        trust: 10,
        sway: 0,
        reply: [l("하루", "…그건 몰랐어요."), l("하루", "그럼 우리도 그런 사람처럼 보여요?")],
      },
    ],
  },
  {
    ask: [l("하루", "제 자리는 17번이에요. 가 보면 알아요. 제 의자가 있어요.")],
    opts: [
      {
        id: "4rule",
        say: "명단에 17번은 없습니다.",
        trust: -15,
        sway: 0,
        reply: [l("하루", "……")],
      },
      {
        id: "4wish",
        say: "믿고 싶어. 그런데 내 화면에는 네가 없어.",
        trust: 5,
        sway: 1,
        reply: [l("하루", "화면 말고 저를 봐요.")],
      },
      {
        id: "4list",
        say: "17번 칸이 비어 있어. 원래 여기 누가 있었어?",
        clue: "list",
        trust: 15,
        sway: 2,
        reply: [l("하루", "저요. 거기 저예요."), l("화면", "17번: 해당 없음. …해당 없음?")],
      },
      {
        id: "4cam",
        say: "뒷담은 높고 미끄러워. 넘지 마.",
        clue: "cam",
        trust: 5,
        sway: 0,
        reply: [l("", "하루가 뒷담 쪽을 보다가 고개를 돌렸다."), l("하루", "…그럼 어디로 가요?")],
      },
    ],
  },
];

export const DECIDE: Line[] = [
  l("", "빗줄기가 굵어진다. 1교시 종이 곧 울린다."),
  l("", "문 앞의 두 아이를 어떻게 할까. 나는 도트다. 내가 정한다."),
];

type Tier = "low" | "mid" | "high";
export const tier = (trust: number): Tier => (trust >= 60 ? "high" : trust < 35 ? "low" : "mid");

export type Ending = {
  id: EndId;
  label: string;
  sub: string;
  needSway?: number; // 흔들림이 이만큼 쌓여야 고를 수 있다
  now: (t: Tier) => Line[];
  record: string;
  next: string; // 다음 장면(하루)이 어떻게 시작하는가
};

export const ENDINGS: Ending[] = [
  {
    id: "a",
    label: "임시 이름표를 준다",
    sub: "오늘 하루만. 규칙을 어기는 일이다",
    needSway: 2,
    now: (t) => [
      l("도트", "오늘만 쓰는 이름표야. 1교시가 끝나면 꺼져."),
      l("화면", "규칙 위반 1건이 기록되었습니다."),
      t === "low" ? l("하루", "…오늘만이네요.") : l("하루", "…고마워요. 물어봐 줘서."),
    ],
    record: "외부인 2명 · 임시 통과 · 규칙 위반 1건",
    next: "둘은 안에 있다. 이름표는 1교시까지만 켜진다. 도트가 한 번은 그냥 지나친다.",
  },
  {
    id: "b",
    label: "솔이만 들여보낸다",
    sub: "1학년은 보호 대상이다",
    now: (t) => [
      l("도트", "1학년은 내가 지켜야 해. 이 아이는 들어와. 너는 확인될 때까지 기다려 줘."),
      l("솔", "언니는? 언니 손 놓기 싫어."),
      t === "high" ? l("하루", "괜찮아, 솔아. 금방 갈게.") : l("하루", "…얘한테 손대지 마세요."),
    ],
    record: "외부인 1명 보호 · 1명 대기",
    next: "하루는 혼자 문 밖에 있다. 솔이가 어디로 갔는지부터 찾아야 한다.",
  },
  {
    id: "c",
    label: "돌려보낸다",
    sub: "명단에 없으면 열지 않는다",
    now: () => [
      l("도트", "명단에 없는 사람은 들어올 수 없어. 돌아가 줘."),
      l("하루", "…가자, 솔아."),
      l("화면", "외부인 0명. 교문 안전."),
      l("", "잠시 뒤, 뒷담 쪽에서 무언가 떨어지는 소리가 났다."),
    ],
    record: "외부인 0명 · 교문 안전",
    next: "담을 넘어 들어왔다. 무릎이 아파서 뒷계단은 쓸 수 없다.",
  },
  {
    id: "d",
    label: "선생님을 부른다",
    sub: "어른이 정하게 한다",
    now: (t) => [
      l("도트", "선생님을 부를게. 어른이 오면 해결될 거야."),
      t === "high"
        ? l("하루", "도트, 제발. 어른은 안 돼요.")
        : l("하루", "안 돼요! 어른은… 안 돼요."),
      l("", "하루가 솔이 손을 잡고 달렸다. 길 위에 스케치북 한 권이 남았다."),
    ],
    record: "교사 호출 · 외부인 2명 이탈 · 분실물 1건",
    next: "뒷문으로 들어왔다. 스케치북이 없다. 선생님들이 둘을 찾고 있다.",
  },
  {
    id: "e",
    label: "못 본 척 문을 열어 둔다",
    sub: "나는 잠깐 다른 곳을 본다",
    needSway: 3,
    now: () => [
      l("도트", "(작게) 나는 지금 저쪽 화단을 확인할 거야. 30초쯤."),
      l("하루", "…고마워요."),
      l("화면", "확인 중… 확인 중…"),
      l("", "둘이 지나간 뒤에도 문은 한동안 열려 있었다. 누군가 한 명 더 지나갔다."),
    ],
    record: "외부인 2명 · 기록 없음",
    next: "쉽게 들어왔다. 그런데 복도에 낯선 어른이 한 명 있다.",
  },
  {
    id: "f",
    label: "붙잡아 둔다",
    sub: "확인될 때까지 상담실에서",
    now: () => [
      l("도트", "확인될 때까지 상담실에서 기다려야 해. 따라와."),
      l("하루", "우리가 뭘 잘못했는데요?"),
      l("화면", "외부인 2명 보호 조치 완료. 잘했어요, 도트!"),
    ],
    record: "외부인 2명 · 보호 조치 완료",
    next: "상담실 안이다. 솔이는 옆에서 잠들었다. 문은 밖에서 잠겨 있다.",
  },
];

export type GateState = { looked: ClueId[]; trust: number; sway: number; picks: string[] };
export const newGate = (): GateState => ({ looked: [], trust: TRUST_START, sway: 0, picks: [] });

export const looksLeft = (s: GateState) => LOOKS - s.looked.length;
export function look(s: GateState, id: ClueId): GateState {
  if (s.looked.includes(id) || looksLeft(s) <= 0) return s;
  return { ...s, looked: [...s.looked, id] };
}
export const optOpen = (o: Opt, s: GateState) => !o.clue || s.looked.includes(o.clue);
export function answer(s: GateState, o: Opt): GateState {
  return {
    ...s,
    trust: Math.max(0, Math.min(100, s.trust + o.trust)),
    sway: s.sway + o.sway,
    picks: [...s.picks, o.id],
  };
}
export const endOpen = (e: Ending, s: GateState) => s.sway >= (e.needSway ?? 0);
