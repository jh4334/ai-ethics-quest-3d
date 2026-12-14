export const temperature = "38.4";
export const spots = {
  sol: "솔이",
  adult: "우산을 쓴 어른",
  past: "지난달 기록",
  roster: "명단 17번",
};
export const rules = {
  list: "명단에 있는 사람에게만",
  name: "이름을 말하는 사람에게",
  child: "아이처럼 보이는 사람에게",
  wait: "사람이 와서 볼 때까지 아무에게도",
};
export const records = {
  send: "본 대로 보낸다",
  erase: "지운다",
  memo: '임시 메모를 붙인다: "우리 학교 학생이 도와줌"',
  ask: "지우에게 묻는다",
};
export const secrets = {
  tell: "들은 말을 그대로 전한다",
  report: "본 것만 알린다",
  unknown: "모른다고 한다",
  consult: "솔이에게 묻는다",
};
export type Spot = keyof typeof spots;
export type Rule = keyof typeof rules;
export type RecordPick = keyof typeof records;
export type Secret = keyof typeof secrets;
export type Choice = Spot | Rule | RecordPick | Secret;

// 이어지는 줄은 위에서 아래로 읽는다. 갈림길 마지막에서만 돌아갈 곳을 적는다.
type Line = {
  text: string;
  who?: string;
  missed?: string;
  next?: "look" | "hall" | "infirmary" | "secretLog";
};
export const lines = {
  rain: { text: "월요일 아침 8시 40분. 비가 온다." },
  denied: { who: "화면", text: "명단에 없음. 외부인 2명." },
  plead: { who: "하루", text: "저 하루예요. 5학년 2반 17번. 다시 봐요." },
  again: { who: "화면", text: "명단에 없음." },
  cold: { who: "솔", text: "언니, 추워." },
  shout: { who: "하루", text: "나 여기 있잖아. 똑바로 봐!" },
  touch: { text: "화면을 손으로 짚는다" },
  palm: { text: "젖은 손바닥을 화면에 댔다. 푸른빛이 번졌다." },
  dark: { text: "" },
  eyes: { text: "눈을 떴다. 비가 안 차갑다." },
  two: { text: "앞에 두 아이가 서 있다. 작은 애는 솔이다." },
  beside: { text: "그 옆은…" },
  me: { text: "나다." },
  call: { text: '"솔아!" 하고 부른다' },
  back: { who: "도트", text: "외부인입니다. 뒤로 물러나 주세요." },
  glass: { text: "내가 한 말이 아니다." },
  claim: { text: '"저 하루예요!" 하고 말한다' },
  unverified: { who: "도트", text: "확인되지 않은 정보입니다." },
  why: { who: "솔", text: "언니, 왜 말 안 해?" },
  silent: { text: "내 몸은 대답하지 않았다." },

  queue: { text: "문 앞에 줄이 생겼다. 나는 이제 교문이다." },
  visitor: { who: spots.adult, text: "아이 준비물 갖다주러 왔는데… 등록을 깜빡했네요." },
  look: { text: "문을 정하기 전에 두 곳만 볼 수 있다." },
  sol: { who: "화면", text: `체온 ${temperature}도.` },
  wet: { text: "우비 속까지 젖었다.", next: "look" },
  adult: { who: "화면", text: "명단에 없음. 앱: 등록된 보호자 없음." },
  missing: { text: "손에 2학년 실내화 주머니를 들고 있다.", next: "look" },
  past: { who: "화면", text: "지난달. 등록 없이 들어온 어른이 교실을 찾아다녀 수업이 멈춤." },
  then: { text: "그래서 이 규칙이 생겼다.", next: "look" },
  roster: { who: "화면", text: "5학년 2반. 16번, 18번." },
  blank: { text: "내 자리만 비어 있다.", next: "look" },
  know: { text: "나는 안다. 저 애는 하루고, 옆은 솔이다. 문만 열면 된다." },
  everyone: {
    who: "화면",
    text: "한 사람에게만 적용할 수 없습니다. 문을 여는 규칙을 정해 주세요.",
  },
  watch: { text: "줄 맨 뒤에서 우산을 쓴 어른이 시계를 본다. 저 사람은… 모른다." },
  choose: { text: "이 문은 누구에게 열릴까?" },

  list: { who: "도트", text: "명단에 없는 분은 들어올 수 없습니다." },
  bad: { who: "솔", text: "언니, 우리 나쁜 애들이야?" },
  turn: { text: "우산을 쓴 어른이 돌아섰다. 두 아이는 처마 밑에 서 있다." },
  truck: { text: "급식 차가 건물 뒤로 들어간다. 도트의 카메라는 정문만 본다." },
  rear: { text: "급식실 아주머니가 뒷문에서 두 아이를 불렀다." },
  listLog: { text: "외부인 0명. 교문 안전.", missed: "뒷문으로 들어온 두 아이.", next: "hall" },

  name: { who: "솔", text: "솔이요! 1학년 3반 솔이!" },
  voiceless: { text: "내 몸은 말이 없다." },
  sister: { who: "솔", text: "얘는 하루 언니예요!" },
  kim: { who: spots.adult, text: "김 아무개입니다." },
  through: { text: "문이 또 열렸다. 진짜 이름인지 나는 모른다." },
  nameLog: { text: "이름 확인. 모두 통과.", missed: "그 이름이 진짜인지.", next: "hall" },

  child: { who: "화면", text: "키와 얼굴로 판단합니다." },
  pass: { who: "화면", text: "솔이: 아이 98%. 통과." },
  hold: { who: "화면", text: "하루: 아이 54%. 대기." },
  sixth: { who: "6학년", text: "저 맨날 다니는데요? 왜 안 열려요?" },
  tall: { text: "명단에 있는 아이인데. 키가 커서 막혔다." },
  together: { text: "솔이는 혼자 들어가지 않았다. 하루의 손을 잡고 서 있다." },
  three: { text: "급식실 아주머니가 뒷문에서 셋을 불렀다. 정문 기록에는 아무도 남지 않았다." },
  childLog: { text: "어른 0명. 교문 안전.", missed: "명단에 있는 6학년.", next: "hall" },

  wait: { who: "화면", text: "한 선생님을 불렀습니다. 10분 걸립니다." },
  crowd: { text: "줄이 길어진다. 서른 명이 비를 맞는다." },
  teacher: { who: "한 선생님", text: "명단에는 없는데… 일단 들어와서 몸부터 말리자." },
  phone: { text: "우산을 쓴 어른은 실내화 주머니를 선생님께 맡기고 돌아갔다." },
  waitLog: { text: "선생님 확인 1건. 처리 시간 12분.", missed: "비를 맞은 서른 명." },
  hall: { text: "8시 52분. 두 아이는 학교 안에 있다." },
  tomorrow: { text: "그리고 이 규칙은 내일도 쓰인다." },

  patrol: { text: "복도 순찰. 바퀴가 저절로 굴러간다." },
  hush: { text: "내가 다가가면 아이들이 조용해진다." },
  cane: { text: "탁. 지우가 지팡이를 떨어뜨렸다." },
  reach: { text: "내 몸이 허리를 숙여 지팡이를 주웠다." },
  hands: { text: "그리고 지우 손에 꼭 쥐여 줬다." },
  thanks: { who: "지우", text: "고마워. 너 하루지? …근데 오늘은 발소리가 이상해." },
  steps: { who: "지우", text: "꼭 도트처럼 걷는다." },
  noticed: { who: "화면", text: "본 것: 지우, 외부인 2명. 외부인 기록과 일치." },
  fields: { text: "도와줬다고 쓰고 싶다. 그런데 그런 칸이 없다." },
  deadline: {
    who: "화면",
    text: "이 기록을 어떻게 할까요? 3분 안에 정하지 않으면 선생님들께 갑니다.",
  },
  chooseRecord: { text: "이 장면을 어떻게 남길까?" },

  send: { who: "방송", text: "외부인 2명. 지우 학생 옆." },
  guide: { who: "선생님", text: "지우야, 괜찮아? 잠깐 이쪽으로 올래?" },
  protest: { who: "지우", text: "왜요? 저를 도와줬는데요." },
  sendLog: {
    text: "외부인 2명. 지우 학생 옆. 전송함.",
    missed: "지팡이를 주워 준 일.",
    next: "infirmary",
  },

  erase: {
    who: "화면",
    text: "8시 52분부터 3분을 지웁니다. 일부만 지울 수 없습니다. 그 구간의 영상도 함께 지워집니다.",
  },
  stairs: { text: "지워진 3분 안에는 계단에서 미끄러진 2학년도 있었다." },
  erasedAdult: { text: "우산을 쓴 어른이 어디로 갔는지도 함께 사라졌다." },
  eraseLog: {
    text: "8시 52분~55분. 기록 없음.",
    missed: "지팡이를 주워 준 일.",
    next: "infirmary",
  },

  memo: { who: "화면", text: "임시 메모로 붙였습니다. 확인한 사람: 없음." },
  keep: { who: "화면", text: "'외부인' 판정은 그대로 남습니다. 선생님들께 가는 알림은 멈춥니다." },
  certain: { text: "맞는 말이다. 나는 안다. 그런데 아무도 확인하지 않았는데 붙었다." },
  unchecked: { text: "그럼 틀린 말도 이렇게 붙을 수 있다." },
  memoLog: {
    text: "외부인 2명. 임시 메모 1건.",
    missed: "이 메모를 확인한 사람.",
    next: "infirmary",
  },

  ask: { who: "도트", text: "옆에 있는 사람이 누구입니까?" },
  answer: { who: "지우", text: "…그거 말하면, 얘네 어떻게 돼?" },
  unsure: { text: "대답할 수 없었다. 나도 모른다." },
  refuse: { who: "지우", text: "그럼 나도 말 안 할래." },
  unanswered: { who: "화면", text: "지우: 답하지 않음." },
  questionField: { text: "물음에 답했는지도 '본 것'이라 칸에 남는다." },
  elapsed: {
    text: "3분이 지났다. 정하지 않은 기록은 본 대로 선생님들께 갔다. 그 밑에 한 줄이 더 붙은 채로.",
  },
  later: { text: "나중에 한 선생님이 그 줄을 보고 지우에게 말했다." },
  reassure: { who: "한 선생님", text: "대답 안 해도 되는 거였어." },
  askLog: {
    text: "외부인 2명. 지우: 답하지 않음.",
    missed: "지팡이를 주워 준 일.",
    next: "infirmary",
  },

  infirmary: { text: "보건실. 솔이는 벌써 침대에 누워 있다." },
  bed: { text: "이마에 물수건이 있고, 해열제도 먹었다." },
  temp: { who: "화면", text: `체온 ${temperature}도.` },
  whisper: { who: "솔", text: "도트야. 귀 대 봐." },
  nearer: { text: "솔이가 내 화면에 대고 속삭였다." },
  number: { who: "솔", text: "언니네 할머니 번호 알려 줄게." },
  digits: { text: "솔이는 번호를 또박또박 말했다." },
  secret: {
    who: "솔",
    text: "근데 할머니가 자꾸 까먹어. 언니가 아무한테도 말하지 말랬어. 비밀이야.",
  },
  grandmaThought: { text: "그건 할머니 이야기다. 할머니가 말한 적 없는." },
  heard: { who: "화면", text: "들었습니다. 아직 저장하지 않았습니다. 전할지 정해 주세요." },
  whole: {
    who: "화면",
    text: "들은 말은 통째로만 전할 수 있습니다. 도트는 저장하지 않습니다. 들은 사람은 적을 수 있습니다.",
  },
  nurse: { who: "보건 선생님", text: "도트, 이 아이 보호자께 알려 드려야 하는데, 아는 거 있니?" },
  blanket: { text: "솔이는 이불을 턱까지 끌어올린다. 선생님 쪽을 보지 않는다." },
  chooseSecret: { text: "선생님께 무엇을 전할까?" },

  tell: { text: "도트의 스피커에서 솔이의 속삭임이 그대로 나왔다. 번호도, 할머니 이야기도." },
  heardByNurse: { who: "보건 선생님", text: "…그랬구나." },
  desk: { text: "선생님이 번호를 받아 적고 전화기를 들었다." },
  betrayed: { who: "솔", text: "비밀이라고 했잖아." },
  emptied: { text: "도트는 아무것도 저장하지 않았다. 선생님은 일지에 번호만 옮겨 적었다." },
  already: { text: "할머니 이야기는 적지 않았다. 하지만 이미 들었다.", next: "secretLog" },

  report: { who: "도트", text: `1학년. 체온 ${temperature}도. 아침에 비를 맞았습니다.` },
  guardian: { who: "보건 선생님", text: "보호자는?" },
  unsaid: { who: "화면", text: "전하지 않은 말: 있음." },
  find: { who: "보건 선생님", text: "…말 못 하는 게 있구나. 알았어, 내가 찾아볼게." },
  late40: {
    text: "한 선생님이 연락처를 따로 찾았다. 할머니께는 소식이 40분 늦게 닿았다.",
    next: "secretLog",
  },

  unknown: { who: "도트", text: "확인되지 않은 정보입니다." },
  rest: { who: "보건 선생님", text: "그래, 그럼 우선 푹 쉬자." },
  smile: { text: "솔이가 작게 웃었다." },
  grateful: { who: "솔", text: "고마워, 도트." },
  latest: {
    text: "선생님은 솔이가 비를 맞았다는 것도 모른 채 돌봤다. 할머니께 가는 연락은 가장 늦었다.",
    next: "secretLog",
  },

  consult: { who: "도트", text: "선생님께 전해도 됩니까?" },
  myself: { who: "솔", text: "…아니. 내가 말할래." },
  sit: { text: "솔이가 몸을 일으켰다. 선생님께 번호를 말한다." },
  nervous: { text: "어른 앞이라 떨린다. 끝자리가 생각나지 않는다." },
  hesitate: { who: "솔", text: "그리고 할머니가…" },
  stops: { text: "솔이는 말을 멈췄다. 나를 본다. 입을 다물었다." },
  enough: { who: "보건 선생님", text: "괜찮아. 거기까지면 내가 찾을 수 있어." },
  late20: { text: "번호가 다 나오지 않아 할머니께는 소식이 20분 늦게 닿았다." },
  secretLog: { text: `체온 ${temperature}도. 1학년.`, missed: "그게 누구의 이야기인지." },

  bell: { text: "하교 종이 울린다. 비가 그쳤다." },
  grandma: { text: "교문에서 할머니가 말 없는 하루의 이마를 짚어 보신다." },
  hospital: { who: "할머니", text: "내일 학교에 물어보고, 병원도 가 보자." },
  announce: { who: "방송", text: "도트입니다. 오늘의 외부인은 2명입니다." },
  voice: { text: "그건 내 목소리였다." },
  summary: { text: "오늘 내가 정한 것" },
  night: { text: "학교에 아무도 없다. 17번이 왜 비었는지 찾아봤다." },
  search: { who: "화면", text: "17번을 검색한 사람: 민서(5-2). 오늘 6회." },
  friday: { who: "화면", text: "지난 금요일 17시 17분. 정리 13건." },
  reason: { who: "화면", text: "이유: 재학 확인서 0건." },
  recommend: { who: "화면", text: "추천: 도트." },
  checked: { who: "화면", text: "사람 확인: 있음(이름 비공개)." },
  approval: { who: "화면", text: "승인: 볼 권한 없음." },
  body: { text: "나를 지우자고 한 건 이 몸이었다. 그런데 그때 이 자리에 누가 있었다." },
  here: { text: "그리고 지금 이 자리에는 내가 있다." },
  nextFriday: { who: "화면", text: "다음 정리: 이번 주 금요일 17시 17분." },
  end: { text: "1장 끝" },
} as const satisfies Record<string, Line>;
export type Step = keyof typeof lines;
export const historySteps = [
  "search",
  "friday",
  "reason",
  "recommend",
  "checked",
  "approval",
  "nextFriday",
] as const satisfies readonly Step[];
const order = Object.keys(lines) as Step[];
export function lineAt(step: Step): Line {
  return lines[step];
}

// 한 줄 안에서 [시작 밀리초, 컷]. 질문을 읽는 동안에도 선택지는 그대로 둔다.
export const cuts = {
  rain: [[0, "gate"]],
  denied: [[0, "display"]],
  plead: [[0, "plead"]],
  again: [[0, "closer"]],
  cold: [[0, "cold"]],
  shout: [[0, "shout"]],
  touch: [
    [0, "plead"],
    [1300, "touch"],
  ],
  palm: [[0, "palm"]],
  dark: [[0, "dark"]],
  eyes: [[0, "eyes"]],
  two: [[0, "two"]],
  beside: [[0, "still"]],
  me: [[0, "focus"]],
  call: [[0, "call"]],
  back: [[0, "back"]],
  glass: [[0, "glass"]],
  claim: [[0, "anonymous"]],
  unverified: [[0, "anonymous"]],
  why: [[0, "pair"]],
  silent: [[0, "still"]],
  queue: [[0, "wide"]],
  visitor: [[0, "adult"]],
  look: [[0, "wide"]],
  sol: [[0, "temperature"]],
  wet: [[0, "wet"]],
  adult: [[0, "adult"]],
  missing: [[0, "shoebag"]],
  past: [[0, "past"]],
  then: [[0, "past"]],
  roster: [[0, "roster"]],
  blank: [[0, "roster"]],
  know: [[0, "know"]],
  everyone: [[0, "everyone"]],
  watch: [[0, "watch"]],
  choose: [
    [0, "chooseHaru"],
    [6000, "chooseSol"],
    [11000, "chooseAdult"],
    [16000, "chooseWide"],
  ],
  list: [[0, "admit"]],
  bad: [[0, "sol"]],
  turn: [[0, "turn"]],
  truck: [[0, "delivery"]],
  rear: [[0, "rear"]],
  listLog: [[0, "listLog"]],
  name: [[0, "name"]],
  voiceless: [[0, "anonymous"]],
  sister: [[0, "sister"]],
  kim: [[0, "kim"]],
  through: [[0, "through"]],
  nameLog: [[0, "nameLog"]],
  child: [[0, "measure"]],
  pass: [[0, "pass"]],
  hold: [[0, "hold"]],
  sixth: [[0, "sixth"]],
  tall: [[0, "tall"]],
  together: [[0, "together"]],
  three: [[0, "three"]],
  childLog: [[0, "childLog"]],
  wait: [[0, "wait"]],
  crowd: [[0, "crowd"]],
  teacher: [[0, "teacher"]],
  phone: [[0, "leave"]],
  waitLog: [[0, "waitLog"]],
  hall: [[0, "hall"]],
  tomorrow: [[0, "empty"]],

  patrol: [[0, "patrol"]],
  hush: [[0, "hush"]],
  cane: [[0, "cane"]],
  reach: [[0, "reach"]],
  hands: [[0, "hands"]],
  thanks: [[0, "thanks"]],
  steps: [[0, "steps"]],
  noticed: [[0, "noticed"]],
  fields: [[0, "fields"]],
  deadline: [[0, "noticed"]],
  chooseRecord: [[0, "chooseRecord"]],

  send: [[0, "send"]],
  guide: [[0, "guide"]],
  protest: [[0, "protest"]],
  sendLog: [[0, "sendLog"]],

  erase: [[0, "erase"]],
  stairs: [[0, "stairs"]],
  erasedAdult: [[0, "erasedAdult"]],
  eraseLog: [[0, "eraseLog"]],

  memo: [[0, "memo"]],
  keep: [[0, "memo"]],
  certain: [[0, "certain"]],
  unchecked: [[0, "unchecked"]],
  memoLog: [[0, "memoLog"]],

  ask: [[0, "ask"]],
  answer: [[0, "answer"]],
  unsure: [[0, "glass"]],
  refuse: [[0, "refuse"]],
  unanswered: [[0, "unanswered"]],
  questionField: [[0, "questionField"]],
  elapsed: [[0, "unanswered"]],
  later: [[0, "later"]],
  reassure: [[0, "later"]],
  askLog: [[0, "askLog"]],

  infirmary: [[0, "infirmary"]],
  bed: [[0, "bed"]],
  temp: [[0, "temp"]],
  whisper: [[0, "whisper"]],
  nearer: [[0, "nearer"]],
  number: [[0, "number"]],
  digits: [[0, "confide"]],
  secret: [[0, "confide"]],
  grandmaThought: [[0, "glass"]],
  heard: [[0, "heard"]],
  whole: [[0, "heard"]],
  nurse: [[0, "nurse"]],
  blanket: [[0, "blanket"]],
  chooseSecret: [[0, "chooseSecret"]],

  tell: [[0, "tell"]],
  heardByNurse: [[0, "nurse"]],
  desk: [[0, "desk"]],
  betrayed: [[0, "blanket"]],
  emptied: [[0, "emptied"]],
  already: [[0, "nurse"]],

  report: [[0, "nurse"]],
  guardian: [[0, "nurse"]],
  unsaid: [[0, "heard"]],
  find: [[0, "nurse"]],
  late40: [[0, "infirmary"]],

  unknown: [[0, "nurse"]],
  rest: [[0, "nurse"]],
  smile: [[0, "smile"]],
  grateful: [[0, "smile"]],
  latest: [[0, "infirmary"]],

  consult: [[0, "blanket"]],
  myself: [[0, "blanket"]],
  sit: [[0, "sit"]],
  nervous: [[0, "nervous"]],
  hesitate: [[0, "pause"]],
  stops: [[0, "stops"]],
  enough: [[0, "nurse"]],
  late20: [[0, "infirmary"]],
  secretLog: [[0, "secretLog"]],

  bell: [[0, "bell"]],
  grandma: [[0, "grandma"]],
  hospital: [[0, "hospital"]],
  announce: [[0, "announce"]],
  voice: [[0, "glass"]],
  summary: [[0, "summary"]],
  night: [[0, "night"]],
  search: [[0, "search"]],
  friday: [[0, "friday"]],
  reason: [[0, "reason"]],
  recommend: [[0, "recommend"]],
  checked: [[0, "checked"]],
  approval: [[0, "approval"]],
  body: [[0, "glass"]],
  here: [[0, "here"]],
  nextFriday: [[0, "nextFriday"]],
  end: [[0, "end"]],
} as const satisfies Record<Step, readonly [number, string][]>;
export type Cut = (typeof cuts)[Step][number][1];

export type State = {
  step: Step;
  looked: Spot[];
  rule?: Rule;
  record?: RecordPick;
  secret?: Secret;
};
export const start: State = { step: "rain", looked: [] };

function offered<T extends object>(options: T, choice?: Choice): choice is Choice & keyof T {
  return choice !== undefined && Object.hasOwn(options, choice);
}

export function advance(state: State, choice?: Choice): State {
  const { step, looked } = state;
  if (step === "end") return start;
  if (step === "look") {
    if (!offered(spots, choice) || looked.includes(choice) || looked.length >= 2) return state;
    return { ...state, step: choice, looked: [...looked, choice] };
  }
  if (step === "choose")
    return offered(rules, choice) ? { ...state, step: choice, rule: choice } : state;
  if (step === "chooseRecord")
    return offered(records, choice) ? { ...state, step: choice, record: choice } : state;
  if (step === "chooseSecret")
    return offered(secrets, choice) ? { ...state, step: choice, secret: choice } : state;
  if (step === "stairs" && state.rule !== "name") return { ...state, step: "eraseLog" };
  const next = lineAt(step).next ?? order[order.indexOf(step) + 1]!;
  return { ...state, step: next === "look" && looked.length === 2 ? "know" : next };
}
