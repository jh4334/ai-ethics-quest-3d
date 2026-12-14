/**
 * 1장 「월요일: 교문」. 주제는 편향.
 * 1-1 도트 → 1-2 하루 → 1-3 민서. 앞 장면의 결말이 다음 장면의 시작을 바꾼다.
 * 설계: 기획/05_디트로이트_구조분석_새이야기.md 4절, 4-2절, 4-3절
 */
import {
  endOf,
  has,
  l,
  tierOf,
  type Ctx,
  type Fig,
  type Line,
  type Mem,
  type Scene,
  type Stop,
} from "./types";

const TALK = ["ask", "pick", "reply", "decide"];
// 서준은 짝꿍을 살펴보거나 아이들과 대화를 시작하면 등장한다.
const SEOJUN_ART = true;
const haruFace = (c: Ctx) =>
  c.m.knee === "다침"
    ? "haru_hurt.webp"
    : { low: "haru_hurt.webp", mid: "haru_wary.webp", high: "haru_relieved.webp" }[
        tierOf(c.m.trust)
      ];

/* ───────────────────────── 1-1 명단에 없는 아이 (도트) ───────────────────────── */

const s11: Scene = {
  id: "1-1",
  title: "명단에 없는 아이",
  play: "도트",
  when: "월요일 아침 8시 40분",
  bg: "bg_gate.jpg",
  intro: [
    l("", "월요일 아침. 비가 온다."),
    l("", "나는 도트. 이 학교의 문을 지킨다. 명단에 있는 아이는 내가 끝까지 지킨다."),
    l(
      "",
      "작년 가을, 1학년 아이 하나가 하룻밤 동안 사라졌다. 그 뒤로 내가 왔고, 길을 잃은 아이는 한 명도 없었다.",
    ),
    l("화면", "교문 앞 2명. 손글씨 서류: 읽을 수 없음. 명단에 없음. 외부인 2명."),
    l("", "문을 열기 전에 둘러보자. 다섯 곳 가운데 세 곳만 볼 수 있다."),
  ],
  looks: 3,
  lookMeter: "빗줄기",
  lookHint: "물음표를 눌러 살펴보자.",
  lookDone: "하루에게 말 걸기",
  spots: [
    {
      id: "tag",
      label: "젖은 이름표",
      x: 47,
      y: 56,
      found:
        "큰 아이의 가슴에 손으로 쓴 이름표가 있다. 사람은 읽을 수 있을지도 모른다. 내 화면에는 '읽을 수 없는 글씨'라고만 뜬다.",
      opens: "네가 읽어 줄래?",
      aside: l("솔", "언니, 손 시려."),
    },
    {
      id: "list",
      label: "명단 17번",
      x: 12,
      y: 30,
      found: "5학년 2반 명단. 16번 다음이 18번이다. 17번은 이름 없이 칸만 남아 있다.",
      opens: "원래 여기 누가 있었어?",
      aside: l("", "작은 아이가 재채기를 한다."),
    },
    {
      id: "log",
      label: "지난달 방문 기록",
      x: 78,
      y: 54,
      found:
        "지난달, 어른 한 명이 “깜빡했어요” 하고 들어와 1학년 아이를 데려가려 했다. 그 뒤로 규칙이 생겼다. 명단에 없으면 열지 않는다.",
      opens: "왜 확인해야 하는지 말해 줄게.",
      aside: l("솔", "언니, 우리 언제 들어가?"),
    },
    {
      id: "bag",
      label: "신발주머니",
      x: 60,
      y: 74,
      found: "작은 아이의 파란 신발주머니에 우리 학교 1학년 표시가 있다.",
      opens: "이 아이는 우리 학교 아이야.",
      aside: l("", "작은 아이가 신발주머니를 꼭 안는다."),
    },
    {
      id: "cam",
      label: "뒷담 카메라",
      x: 25,
      y: 50,
      found: "뒷담 벽돌에 신발 자국이 있다. 누군가 넘으려 했다. 담은 높고, 비에 미끄럽다.",
      opens: "담은 위험해. 넘지 마.",
      aside: l("솔", "추워…"),
    },
  ],
  rounds: [
    {
      ask: [l("하루", "저 이 학교 5학년이에요. 왜 문이 안 열려요?")],
      opts: [
        {
          id: "rule",
          say: "명단에 없으면 누구에게도 열지 않아.",
          trust: -10,
          flag: "strangerLeft",
          reply: [
            l("하루", "…누구에게도요?"),
            l("", "우산을 쓴 어른이 뒤에서 듣다가 말없이 돌아섰다."),
          ],
        },
        {
          id: "name",
          say: "이름을 말해 줄래?",
          trust: 5,
          reply: [l("하루", "하루요. 5학년 2반 17번."), l("화면", "명단과 일치하지 않음.")],
        },
        {
          id: "tag",
          say: "나는 이 글씨를 못 읽어. 네가 읽어 줄래?",
          need: "tag",
          trust: 15,
          sway: 1,
          flag: "dotSaved",
          reply: [
            l("하루", "…하루예요. 제가 쓴 거예요."),
            l("", "처음으로 누가 읽어 달라고 했다."),
            l("화면", "외부인 정보 저장: 이름 '하루'."),
          ],
        },
      ],
    },
    {
      ask: [l("솔", "언니, 추워…"), l("하루", "얘는 솔이에요. 1학년이요. 얘라도 들여보내 주세요.")],
      opts: [
        {
          id: "rule",
          say: "이 아이도 명단에 없어. 둘 다 열어 줄 수 없어.",
          trust: -10,
          reply: [l("하루", "얘는 여덟 살이에요."), l("솔", "나 언니랑 있을래.")],
        },
        {
          id: "wait",
          say: "처마 밑으로 와. 문은 아직 못 열어.",
          trust: 5,
          flag: ["dotSaved", "eaves"],
          reply: [l("하루", "지붕은 되고 문은 안 돼요?"), l("화면", "외부인 얼굴 2건 저장.")],
        },
        {
          id: "bag",
          say: "1학년 표시가 있네. 이 아이는 우리 학교 아이야.",
          need: "bag",
          trust: 10,
          sway: 1,
          flag: "lookForSol",
          reply: [
            l("솔", "응! 나 1학년 3반이야."),
            l("화면", "보호 대상 1명. 나머지 1명은 외부인."),
          ],
        },
      ],
    },
    {
      ask: [
        l("하루", "왜 확인이 그렇게 중요해요? 제 자리는 17번이에요. 가 보면 제 의자가 있어요."),
      ],
      opts: [
        {
          id: "year",
          say: "작년에 한 아이가 사라졌어. 그래서 확인하는 거야.",
          sway: 1,
          reply: [l("하루", "…지금은 제가 사라졌는데요.")],
        },
        {
          id: "dunno",
          say: "나도 잘 모르겠어. 그렇게 하라고 배웠어.",
          trust: -5,
          sway: 1,
          reply: [l("하루", "모르면서 막는 거예요?")],
        },
        {
          id: "log",
          say: "지난달에 낯선 어른이 1학년을 데려가려 했어.",
          need: "log",
          trust: -5,
          flag: "warnedStranger",
          reply: [l("하루", "…그건 몰랐어요."), l("하루", "그럼 우리도 그런 사람처럼 보여요?")],
        },
        {
          id: "list",
          say: "17번 칸이 비어 있어. 원래 누가 있었어?",
          need: "list",
          trust: 10,
          sway: 2,
          flag: "asked17",
          reply: [
            l("하루", "저요. 거기 저예요."),
            l("화면", "17번 조회 1건. 한 선생님에게 알립니다."),
          ],
        },
        {
          id: "cam",
          say: "뒷담은 높고 미끄러워. 넘지 마.",
          need: "cam",
          flag: "warnedWall",
          reply: [l("", "하루가 뒷담 쪽을 보다가 고개를 돌렸다."), l("하루", "…그럼 어디로 가요?")],
        },
      ],
    },
  ],
  decide: [
    l("", "빗줄기가 굵어진다. 1교시 종이 곧 울린다."),
    l("", "문 앞의 두 아이를 어떻게 할까. 나는 도트다. 내가 정한다."),
  ],
  endings: [
    {
      id: "a",
      label: "임시 이름표를 준다",
      sub: "오늘 하루만. 규칙을 어기는 일이다",
      when: (c) => c.m.sway >= 2,
      lockText: "도트는 아직 규칙을 어길 수 없다",
      now: (c) => [
        l(
          "도트",
          "오늘만 쓰는 이름표야. 1교시가 끝나면 꺼져. 복도에서 만나면 한 번은 그냥 지나갈게.",
        ),
        l("화면", "규칙 위반 1건이 기록되었습니다."),
        tierOf(c.m.trust) === "low"
          ? l("하루", "…오늘만이네요.")
          : l("하루", "…고마워요. 물어봐 줘서."),
      ],
      record: "외부인 2명 · 임시 통과 · 규칙 위반 1건",
      mem: (c) => ({ outsiders: 2, sway: c.m.sway + 1, trust: c.m.trust + 10 }),
      next: "둘은 안에 있다. 이름표는 1교시까지만 켜진다.",
    },
    {
      id: "b",
      label: "솔이만 들여보낸다",
      sub: "1학년은 보호 대상이다",
      now: (c) => [
        l("도트", "1학년은 내가 지켜야 해. 이 아이는 들어와. 너는 확인될 때까지 기다려 줘."),
        l("솔", "언니는? 언니 손 놓기 싫어."),
        tierOf(c.m.trust) === "high"
          ? l("하루", "괜찮아, 솔아. 금방 갈게.")
          : l("하루", "…얘한테 손대지 마세요."),
      ],
      record: "외부인 1명 보호 · 1명 대기",
      mem: () => ({ outsiders: 1 }),
      next: "하루는 혼자 문 밖에 있다. 솔이가 어디로 갔는지부터 찾아야 한다.",
    },
    {
      id: "c",
      label: "돌려보낸다",
      sub: "명단에 없으면 열지 않는다",
      now: (c) => [
        l("도트", "명단에 없는 사람은 들어올 수 없어. 돌아가 줘."),
        l("하루", "…가자, 솔아."),
        l("화면", "외부인 0명. 교문 안전."),
        has(c, "warnedWall")
          ? l("", "하루는 뒷담을 한 번 올려다보고, 급식 차가 오는 쪽으로 걸어갔다.")
          : l("", "잠시 뒤, 뒷담 쪽에서 무언가 떨어지는 소리가 났다."),
      ],
      record: "외부인 0명 · 교문 안전",
      mem: (c) => ({ knee: has(c, "warnedWall") ? "괜찮음" : "다침", trust: c.m.trust - 10 }),
      next: (c) =>
        has(c, "warnedWall")
          ? "뒷담은 넘지 않았다. 급식 차가 들어오는 틈을 한참 기다렸다."
          : "담을 넘어 들어왔다. 무릎이 아파서 뒷계단은 쓸 수 없다.",
    },
    {
      id: "d",
      label: "선생님을 부른다",
      sub: "어른이 정하게 한다",
      now: (c) => [
        l("도트", "선생님을 부를게. 어른이 오면 해결될 거야."),
        tierOf(c.m.trust) === "high"
          ? l("하루", "도트, 제발. 어른은 안 돼요.")
          : l("하루", "안 돼요! 어른은… 안 돼요."),
        l("", "하루가 솔이 손을 잡고 달렸다. 길 위에 스케치북 한 권이 남았다."),
      ],
      record: "교사 호출 · 외부인 2명 이탈 · 분실물 1건",
      mem: (c) => ({ sketch: "학교", trust: c.m.trust - 10 }),
      next: "뒷문으로 들어왔다. 스케치북이 없다. 선생님들이 둘을 찾고 있다.",
    },
    {
      id: "e",
      label: "못 본 척 문을 열어 둔다",
      sub: "나는 잠깐 다른 곳을 본다",
      // 방문 기록을 말한 길은 앞의 두 대화에서 얻는 흔들림 2가 최대다.
      when: (c) => c.m.sway >= (has(c, "warnedStranger") ? 2 : 3),
      lockText: "도트는 아직 규칙을 어길 수 없다",
      now: (c) => [
        l("도트", "(작게) 나는 지금 저쪽 화단을 확인할 거야. 30초쯤."),
        l("하루", "…고마워요."),
        l("화면", "확인 중… 확인 중…"),
        has(c, "strangerLeft")
          ? l("", "둘이 지나간 뒤에도 문은 한동안 열려 있었다. 이번에는 아무도 오지 않았다.")
          : l("", "둘이 지나간 뒤에도 문은 한동안 열려 있었다. 누군가 한 명 더 지나갔다."),
      ],
      record: "외부인 2명 · 기록 없음",
      mem: (c) => ({
        sway: c.m.sway + 1,
        trust: c.m.trust + 5,
        flags: has(c, "strangerLeft") ? [] : ["strangerIn"],
      }),
      next: (c) =>
        has(c, "strangerLeft")
          ? "문은 열려 있었다. 쉽게 들어왔다. 너무 쉽게."
          : "쉽게 들어왔다. 그런데 복도에 낯선 어른이 한 명 있다.",
    },
    {
      id: "f",
      label: "붙잡아 둔다",
      sub: "확인될 때까지 상담실에서",
      now: [
        l("도트", "확인될 때까지 상담실에서 기다려야 해. 따라와."),
        l("하루", "우리가 뭘 잘못했는데요?"),
        l("화면", "외부인 2명 보호 조치 완료. 잘했어요, 도트!"),
      ],
      record: "외부인 2명 · 보호 조치 완료",
      mem: (c) => ({ outsiders: 2, trust: c.m.trust - 15 }),
      next: "상담실 안이다. 솔이는 옆에서 잠들었다. 문은 밖에서 잠겨 있다.",
    },
  ],
  cast: (c, phase) => {
    const e = c.l.end;
    const warm = e === "a" || e === "e";
    const away: Fig["exit"] =
      e === "c"
        ? "left"
        : e === "d"
          ? "right"
          : e === "a" || e === "e" || e === "f"
            ? "in"
            : undefined;
    return [
      {
        key: "haru",
        src: haruFace(c),
        x: 46,
        h: 34,
        half: true,
        who: "하루",
        ...(away ? { exit: away } : {}),
      },
      {
        key: "sol",
        src: warm ? "sol_smile.webp" : "sol_cold.webp",
        x: 60,
        h: 26,
        who: "솔",
        ...(away || e === "b" ? { exit: e === "b" ? "in" : away } : {}),
      },
      {
        key: "dot",
        src: "body_dot_worried.webp",
        x: 88,
        h: 26,
        who: "도트",
        only: !TALK.includes(phase) || phase === "ask",
      },
    ];
  },
  finish: (c) => ({ chill: c.l.looked.length }),
  question: "아이들을 지키려고 만든 규칙이 이 아이를 해친다면, 도트는 무엇을 따라야 할까?",
  recordTitle: "도트의 기록",
};

/* ───────────────────────── 1-2 담장 안쪽 (하루) ───────────────────────── */

const start12: Record<string, Line[]> = {
  a: [
    l(
      "",
      "1교시까지만 켜지는 임시 이름표. 도트 화면 속 내 이름 칸에는 '임시'라고 적혀 있을 것이다.",
    ),
  ],
  b: [
    l("", "솔이만 안으로 들어갔다. 나는 한참 뒤에야 급식 차가 들어오는 틈에 교문을 지났다."),
    l("", "신발장 앞에서 솔이를 찾았다. 쪼그려 앉아 울고 있었다."),
  ],
  c: [
    l("", "뒷담을 넘었다. 떨어질 때 무릎이 쓸렸다. 피가 난다."),
    l("", "솔이는 내 등에서 내려와 덜덜 떤다. 뒷계단은 못 쓰겠다. 무릎이 버티지 못한다."),
  ],
  d: [
    l("", "선생님들이 오기 전에 뒷문으로 들어왔다. 그런데 가방이 가볍다. 스케치북을 떨어뜨렸다."),
    l("", "복도 어딘가에서 선생님 목소리가 들린다. “노란 우비 입은 아이 못 봤어요?”"),
  ],
  e: [
    l("", "문은 열려 있었다. 쉽게 들어왔다. 너무 쉽게."),
    l("", "우리 뒤로 모르는 어른 한 명이 따라 들어왔다. 솔이가 내 손을 꽉 쥐었다."),
  ],
  f: [
    l(
      "",
      "상담실 문은 밖에서 잠겨 있었다. 청소하시는 분이 문을 연 틈에, 잠든 솔이를 깨워 복도로 나왔다.",
    ),
  ],
};

function arrival(c: Ctx) {
  const end = endOf(c, "1-1");
  if (end === "c" && has(c, "warnedWall"))
    return [
      l(
        "",
        "뒷담은 넘지 않았다. 급식 차가 들어오는 틈을 한참 기다렸다. 솔이 머리카락에서 물이 떨어진다.",
      ),
    ];
  const lines = start12[end] ?? [];
  return end === "e" && !has(c, "strangerIn") ? lines.slice(0, 1) : lines;
}
const seekingSol = (c: Ctx) => has(c, "lookForSol") && endOf(c, "1-1") !== "b";
const freePass = (c: Ctx) => endOf(c, "1-1") === "a" && !has(c, "passUsed");
export const passRecord: Line = {
  who: "화면",
  say: "본 것: 지우, 하루, 솔이. 판단: 임시 이름표 확인. 통과.",
  aside: "보지 못한 것: 솔이의 열.",
};
const spotted = (c: Ctx) => (freePass(c) ? "passUsed" : "seenByDot");
const passed = [
  l("", "도트가 나를 보고 멈칫했다. 이름표가 아직 켜져 있다."),
  l("", "도트는 그냥 지나갔다. 한 번은 그냥 지나친다고 했었다."),
];
const escape = l("", "솔이 손을 잡고 뛰었다. 등 뒤에서 도트가 무언가를 기록하는 소리가 났다.");
const recognized = (c: Ctx) => has(c, "dotSaved") || tierOf(c.m.trust) !== "high";

// 어느 길에서든 보건실 앞에 닿기 전에 딱 한 번 만난다.
const encounters: Stop[] = [
  {
    bg: "bg_hall_rain.jpg",
    place: "계단 앞",
    cost: 0,
    when: (c) => endOf(c, "1-1") === "d",
    lines: [
      l("선생님", "노란 우비 입은 1학년, 이쪽으로 안 왔어요?"),
      l(
        "",
        "선생님 두 분이 계단을 내려온다. 솔이 우비를 벗겨 가방에 쑤셔 넣었다. 선생님들이 우리를 지나쳤다.",
      ),
    ],
  },
  {
    bg: "bg_hall_rain.jpg",
    place: "1학년 교실 앞",
    umbrella: true,
    cost: 0,
    when: (c) => has(c, "strangerIn"),
    lines: [l("", "우산을 쓴 어른이 1학년 교실 안을 들여다본다. 누구인지는 모른다.")],
    opts: [
      {
        id: "call",
        label: "도트를 부른다",
        flag: ["seenByDot", "strangerStopped"],
        lines: [l("", "도트가 달려와 어른 앞을 막는다. 그리고 나를 본다.")],
      },
      {
        id: "pass",
        label: "그냥 지나간다",
        flag: "strangerPassed",
        lines: [l("", "솔이가 자꾸 뒤를 돌아본다."), l("솔", "언니, 저 아저씨 누구야?")],
      },
      {
        id: "knock",
        label: "사물함을 세게 두드린다",
        when: (c) => has(c, "warnedStranger"),
        flag: ["strangerStopped", "teachersLooking"],
        lines: [l("", "교실에서 선생님이 나온다. 어른이 멈춰 선다. 우리는 뛰었다.")],
      },
    ],
  },
];

const chilled = (m: Mem) => m.chill >= 3 && !m.flags.includes("eaves");
const s12: Scene = {
  id: "1-2",
  title: "담장 안쪽",
  play: "하루",
  when: "월요일 아침 8시 52분",
  bg: "bg_hall_rain.jpg",
  energy: (m) => 3 - (m.ends["1-1"] === "c" ? 1 : 0) - (chilled(m) ? 1 : 0),
  intro: (c) => [
    l("", "이번에는 네가 하루다."),
    ...arrival(c),
    ...(seekingSol(c) ? [l("방송", "노란 우비를 입은 1학년 학생을 보신 분은 알려 주세요.")] : []),
    l("솔", "언니… 머리 아파."),
    l(
      "",
      "솔이 이마가 뜨겁다. 1교시 종이 치기 전에 솔이를 따뜻한 곳으로 데려가야 한다. 보건실은 2층 끝이다.",
    ),
    ...(chilled(c.m)
      ? [l("", "아까 교문 앞에서 너무 오래 서 있었다. 솔이 옷이 아직 젖어 있다.")]
      : []),
    l("", "그리고 이 건물 안에는 도트가 있다. 조금 전까지 네가 움직이던 그 도트가."),
  ],
  mapNote: "길을 골라 걸어가자. 시간은 재지 않는다. 대신 한 구역을 지날 때마다 솔이 기운이 준다.",
  paths: [
    {
      id: "hall",
      label: "중앙 복도",
      good: "가장 빠르다",
      bad: "도트가 순찰한다",
      stops: [
        {
          bg: "bg_hall_rain.jpg",
          place: "중앙 복도",
          cost: 1,
          lines: (c) => [
            l("", "복도 끝에서 바퀴 소리가 난다. 도트가 순찰하고 있다."),
            l(
              "",
              c.l.energy > 0
                ? "솔이가 입을 막고 고개를 끄덕인다. 한 번은 참을 수 있을 것 같다."
                : "솔이 어깨가 들썩인다. 기침을 오래 참지 못할 것 같다.",
            ),
          ],
          opts: [
            {
              id: "hide",
              label: "사물함 뒤에 숨는다",
              flag: (c) => (c.l.energy <= 0 ? spotted(c) : undefined),
              lines: (c) =>
                c.l.energy <= 0
                  ? [
                      l("", "솔이가 참지 못하고 기침을 했다."),
                      ...(freePass(c)
                        ? passed
                        : [l("도트", "거기 누구 있어요? 외부인 확인. 멈춰 주세요."), escape]),
                    ]
                  : [
                      l("", "사물함 틈으로 도트가 지나간다. 솔이가 입을 막고 기침을 참는다."),
                      l("", "…겨우 지나갔다."),
                    ],
            },
            {
              id: "walk",
              label: "고개를 숙이고 그냥 걷는다",
              flag: (c) => (freePass(c) || recognized(c) ? spotted(c) : undefined),
              lines: (c) => [
                ...(has(c, "dotSaved") ? [l("도트", "하루. 외부인 기록과 일치해요.")] : []),
                ...(freePass(c)
                  ? passed
                  : !recognized(c)
                    ? [
                        l("도트", "…하루?"),
                        l("", "도트는 한참 나를 보다가, 아무것도 기록하지 않고 돌아섰다."),
                      ]
                    : [
                        ...(!has(c, "dotSaved") ? [l("도트", "외부인 확인. 멈춰 주세요.")] : []),
                        escape,
                      ]),
              ],
            },
          ],
        },
        {
          bg: "bg_hall_rain.jpg",
          place: "계단 앞",
          cost: 0,
          when: (c) => endOf(c, "1-1") !== "d" && !has(c, "strangerIn"),
          lines: [l("", "계단만 오르면 보건실이다. 솔이 손이 점점 뜨거워진다.")],
        },
        ...encounters,
      ],
    },
    {
      id: "kitchen",
      label: "급식실 뒤",
      good: "따뜻하다",
      bad: "조리사 선생님이 있다",
      stops: [
        {
          bg: "bg_cafeteria_back.jpg",
          place: "급식실 뒤",
          cost: 0,
          lines: [
            l("", "따뜻하다. 솔이 볼에 조금 색이 돈다."),
            l("조리사", "얘들아, 여기는 들어오면 안 되는데. 몇 반이니?"),
          ],
          opts: [
            {
              id: "truth",
              label: "“5학년 2반이요.” 사실대로 말한다",
              lines: [
                l("조리사", "2반? 2반에 너 같은 애가… 이름이 뭐니?"),
                l("하루", "하루요."),
                l("", "조리사 선생님이 태블릿을 본다. 고개를 갸웃하더니 전화기를 든다."),
              ],
              flag: "reported",
            },
            {
              id: "half",
              label: "“동생 보건실 데려다주는 길이에요.” 반은 말하지 않는다",
              flag: (c) => (seekingSol(c) ? "reported" : undefined),
              lines: (c) => [
                l("조리사", "어머, 열이 나네. 이거 마시고 가."),
                l(
                  "",
                  "따뜻한 우유가 솔이 손에 쥐여졌다. 거짓말은 아니다. 다 말하지 않았을 뿐이다.",
                ),
                ...(seekingSol(c)
                  ? [l("조리사", "방송에서 찾던 애가 얘구나. 선생님께는 알려야 해.")]
                  : []),
              ],
              energy: 1,
            },
            {
              id: "run",
              label: "대답하지 않고 지나간다",
              lines: [l("조리사", "얘! 얘들아!"), l("", "부르는 소리가 등 뒤로 따라온다.")],
              flag: "reported",
            },
          ],
        },
        {
          bg: "bg_hall_rain.jpg",
          place: "옆 복도",
          cost: 1,
          lines: [l("", "급식실을 돌아 나오자 다시 찬 복도다. 보건실까지는 멀지 않다.")],
        },
        ...encounters,
      ],
    },
    {
      id: "stairs",
      label: "뒷계단",
      good: "아무도 없다",
      bad: "멀다",
      when: (c) => c.m.knee !== "다침",
      lockText: "무릎이 아파 오를 수 없다",
      stops: [
        {
          bg: "bg_backstairs.jpg",
          place: "뒷계단 아래",
          cost: 1,
          lines: [
            l("", "아무도 없다. 대신 계단이 끝없이 이어진다."),
            l("솔", "언니, 다리 아파. 업어 줘."),
          ],
          opts: [
            {
              id: "carry",
              label: "솔이를 업는다",
              lines: [l("", "솔이를 업었다. 생각보다 무겁다. 계단 하나에 숨 한 번.")],
              energy: 1,
            },
            {
              id: "walk",
              label: "“조금만 더 걷자.” 손을 잡고 오른다",
              lines: [l("솔", "…응."), l("", "솔이 발이 자꾸 계단에 걸린다.")],
            },
          ],
        },
        {
          bg: "bg_backstairs.jpg",
          place: "계단참 창문",
          cost: 1,
          lines: (c) => [
            l("", "계단참 창문으로 교문이 보인다. 빗속에 도트가 혼자 서 있다."),
            ["a", "e"].includes(endOf(c, "1-1"))
              ? l("", "도트는 우리를 들여보내고도 아직 교문 쪽을 보고 있다.")
              : l("", "도트는 오늘 아침 일을 벌써 잊었을까."),
          ],
        },
        ...encounters,
      ],
    },
  ],
  talkBg: "bg_nurse.jpg",
  rounds: [
    {
      ask: [
        l("", "보건실 앞 긴 의자 옆에 누가 서 있다. 흰 지팡이. 우리 반 지우다."),
        l("", "지우가 발소리를 듣고 고개를 든다."),
        l("지우", "…하루지?"),
        l("", "명단도, 도트도 나를 못 알아봤다. 지우는 발소리 하나로 알았다."),
      ],
      opts: [
        {
          id: "yes",
          say: "응, 나야.",
          sayer: "하루",
          reply: [
            l(
              "지우",
              "역시! 발소리가 하루야. 아까 교실 스피커가 번호를 읽는데, 16번 다음이 18번이었어. 이상하다 했어.",
            ),
            l("", "지우가 반가워 목소리가 커지고, 바퀴 소리가 이쪽으로 돌아선다."),
          ],
        },
        {
          id: "hide",
          say: "(숨을 죽이고 지나간다)",
          sayer: "하루",
          reply: [l("지우", "…잘못 들었나."), l("", "지우가 고개를 숙인다.")],
        },
        {
          id: "secret",
          say: "지우야, 나 여기 있는 거 비밀로 해 줄래?",
          sayer: "하루",
          reply: [l("지우", "비밀? …응. 근데 왜? 무슨 일 있어?")],
        },
      ],
    },
    {
      ask: [
        l("", "지우가 지팡이를 떨어뜨렸다. 지팡이가 내 발 앞까지 굴러온다."),
        l("", "바퀴 소리. 지우가 늘 길 안내를 받는 도트다."),
        l("지우", "어… 내 지팡이 어디 갔지?"),
      ],
      opts: [
        {
          id: "give",
          say: "주워서 건넨다",
          sayer: "",
          flag: (c) => [
            "jiwooClose",
            spotted(c),
            ...(c.l.picks.at(-1) === "hide" ? [] : ["jiwooKnows"]),
          ],
          reply: (c) => [
            ...(c.l.picks.at(-1) === "hide" ? [l("", "그냥 지나치려다 발을 멈췄다.")] : []),
            l("지우", "고마워."),
            l("", "일어서는 순간 도트가 모퉁이를 돌았다."),
            ...(freePass(c)
              ? [...passed, passRecord]
              : [
                  {
                    ...l("화면", "본 것: 지우, 외부인 2명. 판단: 외부인 기록과 일치."),
                    aside: "보지 못한 것: 지팡이를 주워 준 일.",
                  },
                ]),
          ],
        },
        {
          id: "tell",
          say: "말로 알려 준다: “네 오른발 앞에 있어.”",
          sayer: "",
          flag: "jiwooKnows",
          reply: (c) => [
            ...(c.l.picks.at(-1) === "hide" ? [l("", "숨을 죽이다가 작게 말했다.")] : []),
            l("하루", "네 오른발 앞에 있어."),
            l("", "지우가 발끝으로 짚어 바로 집어 든다."),
            l("지우", "목소리 낮춰. 도트 온다."),
            {
              ...l("화면", "본 것: 지우 1명. 판단: 이상 없음."),
              aside: "보지 못한 것: 벽에 붙은 두 아이.",
            },
          ],
        },
        {
          id: "leave",
          say: "문 뒤에 숨는다",
          sayer: "",
          reply: (c) => [
            ...(c.l.picks.at(-1) !== "hide"
              ? [l("", "더 말하려는데 바퀴 소리가 바로 옆에서 났다.")]
              : []),
            l("", "지우가 발끝으로 바닥을 한 번 쓸더니 금방 지팡이를 찾았다."),
            l("지우", "거기 있는 거 알아. 말하기 싫으면 괜찮아."),
            {
              ...l("화면", "본 것: 지우 1명. 판단: 이상 없음."),
              aside: "보지 못한 것: 문 뒤의 두 아이.",
            },
          ],
        },
      ],
    },
  ],
  decide: (c) => [
    l("", "보건실 문 앞. 들어가면 보건 선생님이 이름과 반을 물을 것이다. 그리고 명단을 볼 것이다."),
    ...(c.l.energy <= 0 ? [l("", "솔이가 내 어깨에 기대 눈을 감는다. 몸이 불덩이 같다.")] : []),
  ],
  endings: [
    {
      id: "a",
      label: "솔이만 보건실에 두고 숨는다",
      sub: "솔이는 치료받는다. 나는 들키지 않는다",
      now: [
        l("하루", "솔아, 들어가 있어. 언니 금방 올게."),
        l("솔", "언니! 언니 어디 가!"),
        l("", "문이 닫혔다. 울음소리가 문 너머에서 들린다."),
      ],
      record: "솔이: 보건실 · 하루: 숨음 · 혼자 남은 솔이가 운다",
      mem: () => ({ sol: "학교" }),
      next: "보건실 심부름을 간 민서가 1학년 아이의 울음을 듣는다. “하루 언니…”",
    },
    {
      id: "b",
      label: "같이 들어가 이름을 말한다",
      sub: "둘 다 따뜻하다. 대신 내가 드러난다",
      now: (c) => [
        l("하루", "5학년 2반 17번, 하루예요. 얘는 솔이고요."),
        l("보건 선생님", "2반에 17번이…? 일단 누워. 이불 줄게."),
        l("", "잠시 뒤, 한 선생님이 들어와 내 앞에 앉았다."),
        has(c, "asked17")
          ? l("한 선생님", "도트가 아침에 17번을 묻더구나. …네가 17번이니?")
          : l("한 선생님", "하루야. 집에는 누가 계시니?"),
        l("", "할머니 얼굴이 떠올랐다. 나는 대답하지 못했다."),
      ],
      record: "솔이: 보건실 · 하루: 한 선생님과 면담",
      mem: () => ({ sol: "학교", flags: ["haruMetHan"] }),
      next: "민서가 교무실 창 너머로 본다. 한 선생님 앞에 앉은 하루를.",
    },
    {
      id: "c",
      label: "빈 미술 준비실에 숨긴다",
      bg: "bg_artroom.jpg",
      sub: "같이 있을 수 있다. 아무도 돕지 않는다",
      when: (c) => c.l.energy > 0,
      lockText: "솔이가 너무 아파 숨길 수 없다",
      now: [
        l("", "미술 준비실. 물감 냄새. 겉옷을 벗어 솔이를 덮었다."),
        l("솔", "언니 옷, 따뜻해."),
        l("", "아무도 모른다. 아무도 돕지 않는다. 열은 내릴까."),
      ],
      record: "솔이: 하루와 함께 · 열이 내리지 않음 · 어른은 아무도 모름",
      mem: () => ({ sol: "함께", flags: ["fever"] }),
      next: "미술 준비실 앞을 지나던 민서가 기침 소리를 듣는다.",
    },
    {
      id: "d",
      label: "지우에게 부탁한다",
      sub: "지우가 대신 데려간다. 지우가 거짓말을 해야 한다",
      when: (c) => has(c, "jiwooKnows"),
      lockText: "지우에게 부탁할 기회를 놓쳤다",
      now: (c) => [
        l("하루", "지우야, 부탁 하나만."),
        ...(has(c, "jiwooClose") ? [l("지우", "응, 하루야. 내가 같이 갈게.")] : []),
        l("지우", "선생님! 얘 제 동생 친구예요. 열이 나요."),
        l("", "지우는 거짓말을 한 번도 해 본 적 없는 목소리로 거짓말을 했다."),
      ],
      record: "솔이: 보건실(지우가 데려감) · 하루: 숨음 · 지우가 거짓말을 함",
      mem: () => ({ sol: "학교", flags: ["jiwooLied"] }),
      next: "지우가 민서에게 다가와 귓속말을 한다. “민서야, 비밀 지킬 수 있어?”",
    },
    {
      id: "e",
      label: "도트에게 직접 간다",
      sub: "나를 막았던 도트에게 부탁한다",
      when: (c) => c.m.trust >= 60,
      lockText: "하루는 아직 도트를 믿지 못한다",
      now: [
        l("하루", "도트. 솔이가 아파. 문 좀 열어 줘."),
        l("도트", "…명단에 없는 사람은—"),
        l("", "도트가 말을 멈췄다. 그리고 보건실 문을 열었다."),
        l("화면", "규칙 위반 1건이 기록되었습니다."),
      ],
      record: "솔이: 보건실(도트가 문을 엶) · 도트 규칙 위반 1건",
      mem: (c) => ({ sol: "학교", sway: c.m.sway + 2, trust: c.m.trust + 10 }),
      next: "도트가 평소와 달리 보건실 앞에 가만히 서 있다. 민서는 그런 도트를 처음 본다.",
    },
    {
      id: "f",
      label: "학교를 나가 집으로 간다",
      bg: "bg_home.jpg",
      sub: "할머니가 있다. 학교에는 아무도 모른다",
      now: [
        l("", "솔이를 업고 비 오는 길을 걸었다. 할머니가 죽을 끓여 주셨다."),
        l("할머니", "아이고, 우리 강아지. …얘 이름이 뭐였더라."),
        l("", "솔이가 나를 본다. 나는 웃는다. 할머니는 가끔 내 이름도 잊는다."),
      ],
      record: "솔이: 하루의 집 · 학교에서 두 아이가 사라짐",
      mem: () => ({ sol: "함께", flags: ["home"] }),
      next: "민서는 신발장 17번 칸이 비어 있는 것을 본다. 실내화도 없다.",
    },
  ],
  cast: (c, phase, bg) => {
    const atNurse = bg === "bg_nurse.jpg";
    const e = c.l.end;
    const solWarm = e === "f" || (!e && c.l.energy >= 3);
    const figs: Fig[] = [
      {
        key: "haru",
        src:
          e === "f" || e === "e"
            ? "haru_relieved.webp"
            : c.m.knee === "다침"
              ? "haru_hurt.webp"
              : "haru_wary.webp",
        x: 34,
        h: 46,
        half: true,
        who: "하루",
        ...(e && ["a", "d"].includes(e) ? { exit: "left" as const } : {}),
      },
      {
        key: "sol",
        src: solWarm ? "sol_smile.webp" : "sol_cold.webp",
        x: 47,
        h: 25,
        who: "솔",
        ...(e && e !== "f" && e !== "c" ? { exit: "in" as const } : {}),
      },
    ];
    if (atNurse && (!e || e === "d"))
      figs.push({
        key: "jiwoo",
        src:
          has(c, "jiwooKnows") || (c.l.picks.at(-1) === "yes" && phase === "reply")
            ? "jiwoo_smile.webp"
            : "jiwoo_listen.webp",
        x: 70,
        h: 30,
        who: "지우",
        ...(e === "d" ? { exit: "in" as const } : {}),
      });
    figs.push({ key: "dot", src: "body_dot_worried.webp", x: 88, h: 24, who: "도트", only: true });
    return figs;
  },
  question: "솔이를 위해서 한 일일까, 하루 자신을 위해서 한 일일까?",
  recordTitle: "하루가 한 일",
};

/* ───────────────────────── 1-3 빈 의자 (민서) ───────────────────────── */

const start13: Record<string, Line[]> = {
  a: [
    l("", "아까 보건실 심부름을 갔을 때, 커튼 뒤에서 1학년 아이가 울고 있었다."),
    l("솔", "하루 언니… 하루 언니 어디 있어…"),
  ],
  b: [
    l("", "교무실 앞을 지나다 창 너머를 봤다. 한 선생님 앞에 하루가 앉아 있었다. 고개를 숙이고."),
  ],
  c: [l("", "미술 준비실 앞을 지날 때 안에서 작은 기침 소리가 났다. 문은 잠겨 있었다.")],
  d: [
    l("", "지우가 다가와 귓속말을 했다."),
    l("지우", "민서야, 비밀 지킬 수 있어? 하루가 학교에 있어."),
  ],
  e: [l("", "도트가 보건실 앞에 가만히 서 있었다. 순찰도 안 하고. 저런 도트는 처음 봤다.")],
  f: [l("", "신발장 17번 칸이 비어 있었다. 실내화도 없다. 원래 거기 누구 신발이 있었더라.")],
};

const knowsHaru = (c: Ctx) => ["a", "b", "d"].includes(endOf(c, "1-2"));
export const notice = "지난 금요일 정리 13건 완료. 승인: 정보 도우미.";
export const lastNotice = "지난 금요일 정리 13건. 다음 정리: 이번 주 금요일.";

const s13: Scene = {
  id: "1-3",
  title: "빈 의자",
  play: "민서",
  when: "월요일 2교시 전 쉬는 시간",
  bg: "bg_class_rain.jpg",
  start: (m) => (m.ends["1-1"] === "d" ? { sketch: "민서" } : {}),
  intro: (c) => [
    l("", "이번에는 네가 민서다."),
    l("", "2교시 전 쉬는 시간. 내 대각선 자리가 비어 있다. 화면 출석부에는 17번이 아예 없다."),
    ...(!knowsHaru(c) ? [l("아이들", "전학 갔나 보지.")] : []),
    l(
      "",
      "나는 하루랑 친하지 않았다. 말을 걸어 준 적도 별로 없다. 그래도 하루는 인사도 없이 떠날 아이가 아니다.",
    ),
    ...(start13[endOf(c, "1-2")] ?? []),
    ...(endOf(c, "1-1") === "d"
      ? [
          l(
            "",
            "복도에서 스케치북 한 권을 주웠다. 반딧불 그림이 가득하다. 이름은 번져서 읽을 수 없다.",
          ),
        ]
      : []),
    ...(has(c, "reported")
      ? [l("방송", "교내에 확인되지 않은 학생이 있습니다. 보시면 선생님께 알려 주세요.")]
      : []),
    l("", "나는 우리 반 '정보 도우미'다. 금요일마다 학급 태블릿의 알림을 정리한다."),
    l("", "교실 앞 화면에 알림 하나가 떠 있다."),
    l("화면", notice),
    l("", "정보 도우미는 나다. 무엇이 13건인지는 적혀 있지 않다."),
    l("", "쉬는 시간은 짧다. 다섯 곳 가운데 세 곳만 볼 수 있다."),
  ],
  looks: 3,
  lookMeter: "쳐다보는 눈",
  lookHint: "물음표를 눌러 살펴보자. 볼 때마다 아이들이 나를 쳐다본다.",
  lookDone: "아이들 쪽으로 간다",
  spots: [
    {
      id: "locker",
      label: "하루의 사물함",
      x: 55,
      y: 40,
      found: "17번 사물함. 이름표가 떼어져 있다. 안에는 반딧불 색 색연필 한 자루만 남았다.",
      opens: "이 색연필 누구 거게?",
      aside: l("아이들", "민서 뭐 해?"),
    },
    {
      id: "photo",
      label: "단체 사진",
      x: 55,
      y: 18,
      found: "작년 봄 소풍 사진. 맨 끝, 반쯤 잘린 자리에 하루가 서 있다. 혼자 웃지 않고 있다.",
      opens: "맨 끝에 있는 애, 누구야?",
      aside: l("아이들", "민서 왜 사진을 봐?"),
    },
    {
      id: "seojun",
      label: "짝꿍 서준",
      x: 22,
      y: 66,
      found: "서준: “하루? 걔 원래 말 없었잖아. …아니, 있었나? 있었지?”",
      opens: "서준이를 끌어들일 수 있다.",
      aside: l("서준", "근데 왜? 뭐 재밌는 거야?"),
    },
    {
      id: "desk",
      label: "선생님 책상의 종이 출석부",
      x: 86,
      y: 50,
      found: "종이 출석부 17번 칸에 손글씨로 '하루'라고 적혀 있다. 화면과 종이가 다르다.",
      opens: "화면이 틀렸을 수도 있어. 종이 출석부에는 17번이 있어.",
      aside: l("아이들", "야, 민서 선생님 책상 뒤진다!"),
    },
    {
      id: "tablet",
      label: "학급 태블릿 알림",
      x: 12,
      y: 54,
      found:
        "금요일 오후 4시 42분. 알림 47개. '모두 승인'을 누르기까지 2초. 목록을 열려고 하니 잠겨 있다. 나는 한 줄도 읽지 않았다.",
      opens: "13건을 2초 만에 눌렀어. 뭔지 알아봐야 해.",
      aside: l("", "손바닥에 땀이 난다."),
      mem: () => ({ approval: "봄" }),
    },
  ],
  rounds: [
    {
      ask: [l("아이들", "민서야, 아까부터 뭐 찾아?")],
      opts: [
        {
          id: "ask",
          say: "17번 자리, 누구 자리였는지 알아?",
          pts: 1,
          sayer: "민서",
          reply: [l("아이들", "17번? 원래 없었잖아."), l("아이들", "…없었나?")],
        },
        {
          id: "no",
          say: "아무것도 아니야.",
          sayer: "민서",
          reply: [l("", "아이들이 고개를 돌린다. 아무도 나를 보지 않는다.")],
        },
        {
          id: "photo",
          say: "맨 끝에 있는 애, 누구야?",
          flag: "ghostSeat",
          sayer: "민서",
          need: "photo",
          pts: 1,
          reply: [l("아이들", "어, 진짜 있네?"), l("아이들", "얼굴이 잘렸어. 유령이다!")],
        },
        {
          id: "pencil",
          say: "이 색연필 누구 거게?",
          sayer: "민서",
          need: "locker",
          pts: 1,
          reply: [
            l("아이들", "반딧불만 그리던 애! 이름이… 뭐였지."),
            l("아이들", "민서 너, 남의 사물함 열었어?"),
          ],
        },
      ],
    },
    {
      ask: [l("서준", "저 알림, 승인이 정보 도우미래. 그거 너잖아. 뭘 승인한 거야?")],
      opts: [
        {
          id: "truth",
          say: "몰라. 안 읽고 눌렀어.",
          sayer: "민서",
          pts: 1,
          flag: ["toldTruth", "seojunTalked"],
          reply: [l("서준", "헐. 그래도 돼?"), l("", "웃는 아이도 있고, 조용해진 아이도 있다.")],
        },
        {
          id: "cover",
          say: "그냥 늘 하던 정리야.",
          sayer: "민서",
          flag: "coveredUp",
          reply: [
            l("서준", "아, 그래?"),
            l("", "아무도 더 묻지 않았다. 나만 13이라는 숫자를 다시 본다."),
          ],
        },
        {
          id: "tablet",
          say: "13건을 2초 만에 눌렀어. 뭔지 알아봐야 해.",
          sayer: "민서",
          need: "tablet",
          pts: 1,
          flag: ["toldTruth", "seojunTalked"],
          reply: [l("서준", "2초? 그럼 한 개도 못 읽었네.")],
        },
        {
          id: "desk",
          say: "화면이 틀렸을 수도 있어. 종이 출석부에는 17번이 있어.",
          sayer: "민서",
          need: "desk",
          pts: 2,
          flag: ["seojunTalked", "seojunWatching"],
          reply: [l("서준", "진짜? …근데 너 선생님 책상 열었어?")],
        },
      ],
    },
  ],
  decide: [
    l("", "2교시가 시작됐다. 선생님은 축제 준비물 이야기부터 꺼낸다."),
    l("화면", "인원 확인. 16번. 18번. 17번: 해당 없음."),
    l("", "손을 들면 반 전체가 나를 볼 것이다."),
  ],
  endings: [
    {
      id: "a",
      label: "모두 앞에서 말한다",
      sub: "반 전체가 듣는다. 도트도 듣는다",
      now: (c) => [
        knowsHaru(c)
          ? l("민서", "선생님, 17번 하루요. 하루는 오늘 학교에 왔어요. 그런데 화면에는 없어요.")
          : l("민서", "선생님, 17번 하루요. 하루가 없어졌어요."),
        c.l.pts >= 2
          ? l(
              "아이들",
              has(c, "ghostSeat") ? "맞아, 사진에 있었어. …진짜 있었어." : "…진짜 있었어.",
            )
          : l("아이들", "민서 왜 저래? 17번은 원래 없었는데."),
        l("화면", "외부인 관련 신고 1건. 교내 순찰을 늘립니다."),
        l("", "하루를 돕는 말이었을까. 하루가 숨을 곳을 줄인 말이었을까."),
      ],
      record: (c) => `반 전체에 알림 · 여론: ${c.l.pts >= 2 ? "반반" : "의심"} · 순찰 늘어남`,
      mem: (c) => ({ opinion: c.l.pts >= 2 ? "반반" : "의심", flags: ["patrol"] }),
      next: "1장의 끝",
    },
    {
      id: "b",
      label: "담임에게 따로 말한다",
      sub: "조용히. 어른에게 맡긴다",
      now: [
        l("민서", "선생님, 잠깐만요. 17번 자리요…"),
        l("선생님", "그래? 확인해 볼게. 한 선생님께 여쭤보마."),
        l("", "선생님은 고개를 끄덕였지만 눈은 축제 준비물 목록에 가 있었다."),
      ],
      record: "담임에게 전달 · 한 선생님에게 넘어감",
      mem: () => ({ flags: ["teacherKnows"] }),
      next: "1장의 끝",
    },
    {
      id: "c",
      label: "말하지 않고 혼자 조사한다",
      sub: "자유롭다. 혼자다",
      now: [
        l("", "나는 입을 다물었다. 대신 공책 맨 뒤에 적었다."),
        l("민서", "(17번 하루. 월요일. 없음.)"),
      ],
      record: "기록: 민서의 공책 한 줄",
      mem: () => ({ flags: ["minseoNote"] }),
      next: "1장의 끝",
    },
    {
      id: "d",
      label: "서준을 끌어들인다",
      sub: "같이 찾아 줄 친구. 입이 가볍다",
      when: (c) => c.l.looked.includes("seojun") || has(c, "seojunTalked"),
      lockText: "서준과 제대로 이야기하지 않았다",
      now: [
        l("민서", "서준아, 쉬는 시간에 같이 찾아 줄래?"),
        l("서준", "좋아, 탐정 놀이다! …근데 이거 다른 애들한테 말해도 돼?"),
      ],
      record: "서준 합류 · 비밀은 아직 지켜짐",
      mem: () => ({ flags: ["seojunIn"] }),
      next: "1장의 끝",
    },
    {
      id: "e",
      label: "종이 출석부를 몰래 찍는다",
      sub: "가장 강한 증거. 허락은 없다",
      when: (c) => c.l.looked.includes("desk") && !has(c, "seojunWatching"),
      lockText: (c) =>
        has(c, "seojunWatching")
          ? "서준이 지켜보고 있어 출석부를 찍을 수 없다"
          : "출석부를 보지 못했다",
      now: [
        l("", "선생님이 칠판을 보는 사이, 휴대폰으로 출석부를 찍었다. 손이 떨린다."),
        l(
          "",
          "사진을 확대해 보니, 하루 이름 옆으로 다른 아이들의 주소와 전화번호도 함께 찍혀 있다.",
        ),
      ],
      record: "증거 사진 1장 · 다른 아이들의 연락처도 찍힘",
      mem: () => ({ flags: ["photo"] }),
      next: "1장의 끝",
    },
    {
      id: "f",
      label: (c) => (knowsHaru(c) ? "모른 척한다" : "그만둔다"),
      sub: (c) => (knowsHaru(c) ? "하루가 학교에 있는 걸 안다. 그래도" : "전학 갔겠지"),
      now: (c) => [
        l(
          "",
          knowsHaru(c)
            ? "누군가 알아서 하겠지. 나는 자리에 앉았다."
            : "전학 갔겠지. 나는 자리에 앉았다.",
        ),
        l("", "대각선의 빈 의자가 자꾸 눈에 걸린다."),
      ],
      record: "아무 일도 없었다",
      mem: () => ({ flags: ["quit"] }),
      next: "1장의 끝",
    },
  ],
  cast: (c, phase) => {
    const seojunIn = c.l.picks.length >= 1 || c.l.looked.includes("seojun") || c.l.end === "d";
    const figs: Fig[] = [];
    if (SEOJUN_ART && seojunIn && phase !== "look")
      figs.push({
        key: "seojun",
        src:
          c.l.end === "e" || c.l.picks.includes("desk") ? "seojun_wow.webp" : "seojun_shrug.webp",
        x: 30,
        h: 30,
        who: "서준",
      });
    figs.push({
      key: "minseo",
      src:
        c.l.end === "f"
          ? "minseo_hurt.webp"
          : c.l.end && c.l.end !== "a"
            ? "minseo_relieved.webp"
            : "minseo_uneasy.webp",
      x: 70,
      h: 34,
      half: true,
      who: "민서",
      only: !["ask", "pick", "reply", "decide", "end"].includes(phase),
    });
    return figs;
  },
  question: "아무도 기억하지 못한다면, 기억하는 한 사람은 어디까지 해야 할까?",
  recordTitle: "민서가 한 일",
};

export const CH1: Scene[] = [s11, s12, s13];

/* ───────────────────────── 1장의 끝 ───────────────────────── */

/** 교문과 복도에서 같은 아이를 두 번 보아도 한 번만 센다. */
export function outsiderCount(m: Mem) {
  const children =
    m.flags.includes("seenByDot") || m.ends["1-2"] === "e"
      ? 2
      : Math.min(2, Math.max(0, m.outsiders));
  const adult =
    m.flags.includes("strangerStopped") &&
    m.flags.includes("seenByDot") &&
    !m.flags.includes("teachersLooking") &&
    !m.flags.includes("strangerPassed");
  return children + Number(adult);
}

export const finaleBg = (idx: number) =>
  idx === 3 || idx === 4 ? "ch1_end.jpg" : "bg_classroom.jpg";

export function finale(m: Mem): { lines: Line[]; bg: string } {
  const lines: Line[] = [
    l("", "하교 종이 울린다. 비가 그쳤다."),
    {
      ...l("방송", `도트입니다. 오늘의 외부인: ${outsiderCount(m)}명.`),
      ...(m.flags.includes("strangerPassed")
        ? { aside: "그 숫자에 우산을 쓴 어른은 들어 있지 않았다." }
        : {}),
    },
    l(
      "",
      "저녁. 청소 당번이 17번 의자를 복도로 내놓았다." +
        (m.flags.includes("ghostSeat") ? " '유령 자리'라는 쪽지가 붙어 있었다." : ""),
    ),
  ];
  if (m.opinion === "반반")
    lines.push(l("", "한 아이가 물었다. “그거 하루 자리 아니야?” 몇 명이 고개를 끄덕였다."));
  else if (
    m.flags.includes("minseoNote") ||
    m.flags.includes("seojunIn") ||
    m.flags.includes("photo")
  )
    lines.push(l("", "아무도 묻지 않았다. 민서만 그 의자를 오래 보았다."));
  else lines.push(l("", "아무도 그 의자가 누구 것이었는지 묻지 않았다."));
  if (m.sol === "함께")
    lines.push(l("", "그 시각, 하루는 솔이 이마에 젖은 수건을 올려 주고 있었다."));
  else lines.push(l("", "그 시각, 솔이는 학교가 정해 준 곳에서 하루를 기다리고 있었다."));
  lines.push(l("화면", lastNotice));
  return { lines, bg: finaleBg(0) };
}

/** 1장이 끝났을 때 게임이 기억하는 것 */
export function memRows(m: Mem): [string, string][] {
  const t = tierOf(m.trust);
  return [
    ["하루의 믿음", t === "high" ? "믿음" : t === "mid" ? "망설임" : "닫힘"],
    ["도트의 흔들림", m.sway >= 3 ? "높음" : "낮음"],
    ["학교의 여론", m.opinion],
    ["솔이", m.sol === "함께" ? "하루와 함께" : "학교가 보호"],
    ["하루의 무릎", m.knee],
    ["스케치북", m.sketch],
    [
      "승인 기록",
      m.flags.includes("toldTruth")
        ? "솔직히 말함"
        : m.flags.includes("coveredUp")
          ? "묻어 둠"
          : "민서만 앎",
    ],
  ];
}
