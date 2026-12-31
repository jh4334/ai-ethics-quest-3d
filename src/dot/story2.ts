import { rules, type Rule, type State as FirstState } from "./story";

export const spots = {
  cameras: "카메라 목록",
  storage: "저장 안내",
  template: "방송 안내문",
  sol: "솔이",
};
export const finds = {
  all: "모든 카메라를 연다",
  hall: "복도 카메라만 연다",
  announce: "방송으로 묻는다",
  entrust: "열지 않고 보건 선생님께 맡긴다",
};
export type Spot = keyof typeof spots;
export type Find = keyof typeof finds;
export type Choice = Rule | Spot | Find;

type Line = {
  text: string;
  hint?: string;
  who?: string;
  missed?: string;
  next?: "grandmaClear" | "look" | "store";
};

// 각 갈림길 끝에서만 합칠 줄을 지정하고, 나머지는 표 순서대로 읽는다.
export const lines = {
  recall: { text: "어제 정한 문의 규칙", hint: "1장에서 고른 것을 눌러 주세요." },
  morning: { text: "화요일 아침 8시 40분. 맑다." },
  grandmaFocus: { text: "할머니다." },
  callGrandma: { text: '"할머니!" 하고 부른다' },
  unverified: { who: "도트", text: "확인되지 않은 정보입니다." },
  collar: { text: "할머니가 내 몸의 옷깃을 여며 주신다. 내 몸은 가만히 서 있다." },
  applyRule: { who: "화면", text: "어제 정한 규칙을 적용합니다." },

  list: { who: "화면", text: "명단에 없음. 외부인 3명." },
  grandmaNear: { text: "셋 다 막혔다. 할머니도 외부인이다." },
  intercom: { who: "할머니", text: "5학년 2반 선생님 좀 불러 주세요." },
  scarf: { text: "8분. 할머니는 솔이 목도리를 다시 매 주신다.", next: "grandmaClear" },

  name: { text: "할머니가 세 사람의 이름을 또박또박 말씀하신다. 문이 열렸다." },
  adults: { text: "뒤에서 어른 둘이 이름을 말한다. 문이 또 열렸다." },
  stranger: { text: "누구인지 나는 모른다. 어제도 몰랐다.", next: "grandmaClear" },

  child: { who: "화면", text: "솔이: 아이 98%. 통과." },
  haruWait: { who: "화면", text: "하루: 아이 54%. 대기. 어른: 대기." },
  heldHands: { text: "솔이에게만 열렸다. 솔이는 들어가지 않는다. 할머니 손을 잡고 서 있다." },
  ring: { text: "할머니가 인터폰을 누르신다. 8분.", next: "grandmaClear" },

  wait: { who: "화면", text: "한 선생님을 불렀습니다. 10분 걸립니다." },
  queue: { text: "오늘도 줄이 선다. 어제 서 있던 아이들이 오늘도 서 있다." },
  teacherRun: { text: "한 선생님이 뛰어나온다." },

  grandmaClear: { who: "할머니", text: "선생님, 애가 어제부터 말을 안 해요." },
  teacherFocus: { who: "한 선생님", text: "…하루야?" },
  still: { text: "내 몸은 대답하지 않는다." },
  teacherPlain: {
    who: "한 선생님",
    text: "오늘 병원에 꼭 가 보세요. 학교에서는 보건 선생님이 계속 볼게요.",
  },
  tomorrow: { who: "한 선생님", text: "그리고 내일부터는 제가 아침에 문에 나와 있을게요." },
  extra: { text: "선생님의 아침 일이 하나 늘었다." },

  hallway: { text: "2교시가 막 시작됐다." },
  solFocus: { who: "솔", text: "도트야. 언니가 없어졌어." },
  emptySeat: { text: "5학년 2반. 17번 자리가 비어 있다." },
  gone: { text: "내 몸이 없다. 말도 못 하는 몸이." },
  nurseCross: { who: "보건 선생님", text: "하루야? 하루야!" },
  gridOff: { who: "화면", text: "찾기 기능을 쓸 수 있습니다." },
  look: { text: "두 곳만 볼 수 있다." },
  cameras: { who: "화면", text: "카메라 42대." },
  gridDoors: {
    text: "교실 앞 복도, 계단, 급식실. 보건실 문, 상담실 문, 화장실 앞까지 있다.",
    next: "look",
  },
  storage: { who: "화면", text: "평소: 한 시간 뒤 지워짐. 찾으려고 열면: 그 구간이 저장됨." },
  viewers: { who: "화면", text: "볼 수 있는 사람: 담당 선생님 3명.", next: "look" },
  template: { who: "화면", text: "○○을 입은 ○학년 학생을 본 사람은 보건실로 알려 주세요." },
  noName: { text: "이름은 넣을 수 없게 되어 있다.", next: "look" },
  sol: { text: "열은 내렸다." },
  solHands: { text: "내 화면 받침대를 두 손으로 꼭 잡고 있다.", next: "look" },

  canFind: { text: "나는 찾을 수 있다. 다 열면 금방이다." },
  solCamera: { text: "솔이 머리 위에 카메라가 있다. 한 시간 뒤면 저 모습은 지워진다." },
  solDot: { text: "내가 저 카메라를 열면, 남는다." },
  prompt: { who: "화면", text: "어떻게 찾을지 정해 주세요." },
  choose: { text: "내 몸을 어떻게 찾을까?" },

  all: { text: "칸 마흔두 개가 한꺼번에 켜진다. 칸마다 빨간 점이 들어온다." },
  gridFound: { who: "화면", text: "찾음. 1층 서류 창고 앞. 1분." },
  relief: { text: "보건 선생님이 바로 달려간다. 솔이가 숨을 내쉰다." },
  classroom: { text: "찾았다. 수업은 하나도 끊기지 않았다." },
  gridSaved: { who: "화면", text: "저장됨: 전교 1시간. 42대." },
  wave: { text: "한 칸이 눈에 들어온다. 한 아이가 친구에게 손을 흔들고 상담실에 들어간다." },
  rewind: { text: "선생님 세 분이 내 몸을 찾으려고 영상을 돌려 본다." },
  replay: { text: "그 아이가 또 손을 흔든다. 얼굴은 흐린데 이름표가 또렷하다." },
  knows: { text: "저 애는 우리가 이걸 본 걸 알까?" },
  allLog: { text: "찾음. 1분. 저장 42대.", missed: "찍힌 사람들이 이걸 아는지.", next: "store" },

  hall: { text: "복도 칸만 켜진다. 계단도, 보건실 문 앞도, 상담실 문 앞도 깜깜하다." },
  hallEnd: { who: "화면", text: "3층 복도 끝으로 감. 그 뒤: 보이지 않음." },
  hall3: { text: "보건 선생님이 3층 문을 하나씩 연다. 계단으로 내려간다. 10분." },
  gridPupils: { who: "화면", text: "저장됨: 복도 1시간. '수업 중 복도' 12명." },
  twoPupils: { text: "열두 명. 심부름 가는 걸까? 보건실에 가는 걸까?" },
  hallFields: { text: "남은 말은 '수업 중 복도'뿐이다." },
  hallLog: {
    text: "찾음. 10분. 수업 중 복도 12명.",
    missed: "열두 명이 왜 나와 있었는지.",
    next: "store",
  },

  announce: {
    who: "방송",
    text: "남색 후드티를 입은 5학년 학생을 본 사람은 보건실로 알려 주세요.",
  },
  noRecording: { text: "카메라는 하나도 열지 않았다. 이름도 말하지 않았다." },
  hallCrowd: { text: "전교의 수업이 멈춘다. 웅성거린다. 몇몇이 찾겠다고 복도로 나온다." },
  reports: { who: "화면", text: "봤다는 곳: 6군데." },
  groups: { text: "남색 후드티를 입은 5학년은 셋이다. 말이 엇갈린다." },
  otherChild: { who: "다른 5학년", text: "저 아닌데요. 저 계속 교실에 있었어요." },
  found: { text: "8분 만에 찾았다." },
  announceLog: {
    text: "찾음. 8분. 저장 없음.",
    missed: "'너야?' 소리를 들은 두 아이.",
    next: "store",
  },

  entrust: { who: "화면", text: "카메라: 닫힘. 방송: 안 함." },
  nurse: { who: "보건 선생님", text: "솔아, 내가 찾아올게." },
  solFar: { text: "보건 선생님이 솔이를 옆 반 선생님께 맡긴다." },
  waiting: { text: "나는 볼 수 있다. 그런데 보지 않고 기다린다." },
  solWait: { text: "보건실. 선생님 곁에 앉은 솔이가 문만 본다." },
  reading: { text: "교실에서는 책 읽는 소리가 이어진다. 20분." },
  entrustLog: { text: "찾음. 20분. 저장 없음.", missed: "문만 보던 20분." },

  store: { text: "1층 서류 창고. 화요일 2교시에는 문이 열려 있다." },
  count: { text: "내 몸이 상자를 세고 있다. 하나, 둘, 셋. 손가락으로 짚으며." },
  counted: { text: "아. 화요일 2교시마다 도트가 하던 일이다." },
  unread: { text: '구석에 상자가 하나 따로 있다. 겉에 "읽지 못함"이라고 적혀 있다.' },
  note: { text: "내 몸의 손가락이 상자에 붙은 쪽지를 따라 그린다. 손으로 쓴 글씨다." },
  trace: { text: "한 획, 또 한 획." },
  traced: { text: "읽으려는 걸까. 읽지 못하는 걸까." },
  request: { who: "화면", text: "지난 금요일 확인 요청: 응답 없음." },
  recipient: { text: "누구에게 보낸 요청이지?" },
  storeNurse: { who: "보건 선생님", text: "여기 있었구나. 가자, 하루야." },
  minseoHall: { text: "복도에 민서가 서 있다." },
  crack: { text: "내 몸이 나오자, 열린 문틈으로 '읽지 못함' 상자가 보인다. 민서가 그걸 본다." },
  closing: { text: "창고 문이 닫힌다." },

  minseoTag: { text: "점심시간. 복도가 비었다. 누가 내 화면 앞에 선다." },
  minseo: { who: "민서", text: "…하루야. 너 거기 있지?" },
  callMinseo: { text: '"민서야! 나야!" 하고 말한다' },
  unverifiedAgain: { who: "도트", text: "확인되지 않은 정보입니다." },
  minseoSmile: { who: "민서", text: "괜찮아. 나도 그 말밖에 못 했어." },
  minseoClear: {
    who: "민서",
    text: "따진 사람이 맡게 되나 봐. 나는 도서실 기록이 틀렸다고 했거든.",
  },
  friday: { who: "민서", text: "금요일 저녁이었어. 도서실 문 닫기 바로 전." },
  librarian: {
    who: "민서",
    text: "사서 선생님이 종이 카드랑 기록을 맞춰 보셨어. 고쳐 주시니까 돌아왔어.",
  },
  minseoNear: { who: "민서", text: "너도 종이가 있어야 해. 네가 낸 원본." },
  previous: { text: "지난주에 이 자리에 있던 건 민서였다." },
  then: { text: "그럼 지난 금요일, 그 화면 앞에 있던 것도." },
  clue: {
    who: "민서",
    text: "선생님, 창고에 '읽지 못함' 상자가 있어요. 하루 확인서가 거기 있을지도 몰라요.",
  },
  lockDoor: { text: "한 선생님이 열쇠를 들고 갔다. 문은 열리지 않는다." },
  lockScreen: { who: "화면", text: "다음 열림: 금요일 17시." },
  notebook: { text: "한 선생님이 수첩에 적는다." },
  deadline: { text: "금요일 5시. 정리는 5시 17분이다." },
  end: { text: "2장 끝" },
} as const satisfies Record<string, Line>;
export type Step = keyof typeof lines;
const order = Object.keys(lines) as Step[];
export function lineAt(step: Step): Line {
  return lines[step];
}

export const cuts = {
  recall: [[0, "recall"]],
  morning: [[0, "morning"]],
  grandmaFocus: [[0, "grandmaFocus"]],
  callGrandma: [[0, "outsiders"]],
  unverified: [[0, "outsiders"]],
  collar: [[0, "collar"]],
  applyRule: [[0, "applyRule"]],
  list: [[0, "outsiders"]],
  grandmaNear: [[0, "grandmaNear"]],
  intercom: [[0, "intercom"]],
  scarf: [[0, "scarf"]],
  name: [[0, "gateOpen"]],
  adults: [[0, "adults"]],
  stranger: [[0, "glass"]],
  child: [[0, "solPass"]],
  haruWait: [[0, "haruWait"]],
  heldHands: [[0, "heldHands"]],
  ring: [[0, "intercom"]],
  wait: [[0, "family"]],
  queue: [[0, "queue"]],
  teacherRun: [[0, "teacherRun"]],
  grandmaClear: [[0, "grandmaClear"]],
  teacherFocus: [[0, "teacherFocus"]],
  still: [[0, "still"]],
  teacherPlain: [[0, "teacherPlain"]],
  tomorrow: [[0, "teacherPlain"]],
  extra: [[0, "morning"]],
  hallway: [[0, "hallway"]],
  solFocus: [[0, "solFocus"]],
  emptySeat: [[0, "emptySeat"]],
  gone: [[0, "glass"]],
  nurseCross: [[0, "nurseCross"]],
  gridOff: [[0, "gridOff"]],
  look: [[0, "gridLook"]],
  cameras: [[0, "gridOff"]],
  gridDoors: [[0, "gridDoors"]],
  storage: [[0, "storage"]],
  viewers: [[0, "viewers"]],
  template: [[0, "template"]],
  noName: [[0, "template"]],
  sol: [[0, "solClear"]],
  solHands: [[0, "solHands"]],
  canFind: [[0, "gridOff"]],
  solCamera: [[0, "solCamera"]],
  solDot: [[0, "solDot"]],
  prompt: [[0, "solDot"]],
  choose: [[0, "chooseFind"]],
  all: [[0, "gridAll"]],
  gridFound: [[0, "gridFound"]],
  relief: [[0, "solClear"]],
  classroom: [[0, "classroom"]],
  gridSaved: [[0, "gridSaved"]],
  wave: [[0, "wave"]],
  rewind: [[0, "rewind"]],
  replay: [[0, "wave"]],
  knows: [[0, "glass"]],
  allLog: [[0, "allLog"]],
  hall: [[0, "gridHall"]],
  hallEnd: [[0, "hallEnd"]],
  hall3: [[0, "hall3"]],
  gridPupils: [[0, "gridPupils"]],
  twoPupils: [[0, "twoPupils"]],
  hallFields: [[0, "hallFields"]],
  hallLog: [[0, "hallLog"]],
  announce: [[0, "classroom"]],
  noRecording: [[0, "gridOff"]],
  hallCrowd: [[0, "hallCrowd"]],
  reports: [[0, "reports"]],
  groups: [[0, "groups"]],
  otherChild: [[0, "otherChild"]],
  found: [[0, "solClear"]],
  announceLog: [[0, "announceLog"]],
  entrust: [[0, "gridOff"]],
  nurse: [[0, "nurse"]],
  solFar: [[0, "solFar"]],
  waiting: [[0, "glass"]],
  solWait: [[0, "solWait"]],
  reading: [[0, "classroom"]],
  entrustLog: [[0, "entrustLog"]],
  store: [[0, "store"]],
  count: [[0, "count"]],
  counted: [[0, "counted"]],
  unread: [[0, "unread"]],
  note: [[0, "note"]],
  trace: [[0, "trace"]],
  traced: [[0, "traced"]],
  request: [[0, "request"]],
  recipient: [[0, "glass"]],
  storeNurse: [[0, "storeNurse"]],
  minseoHall: [[0, "minseoHall"]],
  crack: [[0, "crack"]],
  closing: [[0, "closing"]],
  minseoTag: [[0, "minseoTag"]],
  minseo: [[0, "minseo"]],
  callMinseo: [[0, "minseo"]],
  unverifiedAgain: [[0, "minseo"]],
  minseoSmile: [[0, "minseoSmile"]],
  minseoClear: [[0, "minseoClear"]],
  friday: [[0, "minseoClear"]],
  librarian: [[0, "minseoClear"]],
  minseoNear: [[0, "minseoNear"]],
  previous: [[0, "glass"]],
  then: [[0, "glass"]],
  clue: [[0, "lockDoor"]],
  lockDoor: [[0, "lockDoor"]],
  lockScreen: [[0, "lockScreen"]],
  notebook: [[0, "notebook"]],
  deadline: [[0, "glass"]],
  end: [[0, "end"]],
} as const satisfies Record<Step, readonly [number, string][]>;
export type Cut = (typeof cuts)[Step][number][1];

type Yesterday = Pick<FirstState, "rule" | "record" | "secret">;
export type State = Yesterday & { step: Step; looked: Spot[]; find?: Find };

// 두 장을 이어서 읽을 때만 쓴다. 새로고침하면 사라지고 2장에서 고른 규칙은 담지 않는다.
export let yesterday: { picks: Required<Yesterday>; quiet: boolean } | undefined;
export function remember({ rule, record, secret }: Yesterday, quiet: boolean) {
  yesterday = rule && record && secret ? { picks: { rule, record, secret }, quiet } : undefined;
}

export function clearYesterday() {
  yesterday = undefined;
}

export function start(picks: Yesterday = {}): State {
  return { ...picks, step: picks.rule ? "morning" : "recall", looked: [] };
}

function offered<T extends object>(options: T, choice?: Choice): choice is Choice & keyof T {
  return choice !== undefined && Object.hasOwn(options, choice);
}

export function advance(state: State, choice?: Choice): State {
  const { step, looked, rule, record, secret } = state;
  if (step === "end") return rule && record && secret ? start({ rule, record, secret }) : start();
  if (step === "recall") return offered(rules, choice) ? start({ rule: choice }) : state;
  if (step === "applyRule") return { ...state, step: rule ?? "recall" };
  if (step === "look") {
    if (!offered(spots, choice) || looked.includes(choice) || looked.length >= 2) return state;
    return { ...state, step: choice, looked: [...looked, choice] };
  }
  if (step === "choose")
    return offered(finds, choice) ? { ...state, step: choice, find: choice } : state;
  const next = lineAt(step).next ?? order[order.indexOf(step) + 1]!;
  return { ...state, step: next === "look" && looked.length === 2 ? "canFind" : next };
}
