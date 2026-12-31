import type { Rule as Door } from "./story";
import { posters, type Poster } from "./story3";
import { bases, type Basis, type State as FifthState } from "./story5";

// 5장의 문 기준 세 명 중 두 명은 독감, 앱 기준 네 명 중 세 명은 종이 안내를 받는 집이다.
// 전학 간 두 아이는 각 명단에서 한 줄씩 택한다. 첫 줄은 0이다.
export const transferredRows = [3, 6] as const;

const questions = {
  dot: "짧은 날개 옆에",
  names: "빈 줄에",
  original: "'확인 안 됨' 옆에",
  words: "내 그림을",
};
export const signs = {
  dot: { write: "내 그림에서 왔다고 적는다", leave: "오늘은 적지 않는다" },
  names: { write: "내 이름을 적는다", leave: "오늘은 적지 않는다" },
  original: { write: "내가 그리고 골랐다고 적는다", leave: "오늘은 적지 않는다" },
  words: { write: "이름을 적어서 건다", leave: "오늘은 걸지 않는다" },
};
export const rules = {
  off: "전학 간 아이는 선생님이 직접 찾아서 뺀다",
  open: "이름을 모두 봐야 승인할 수 있다",
  ask: "지우기 전에 아이와 보호자에게 먼저 묻는다",
};
export const people = {
  homeroom: "담임 한 선생님",
  office: "행정실 박 주무관님",
  vice: "교감 선생님",
};
export const backups = {
  next: "옆 반 담임 선생님",
  later: "다음 등교일로 미룬다",
  vice: "교감 선생님",
};
export const fixes = {
  rule: "정리 방법을 바꾼다",
  who: "맡은 분을 바꾼다",
  backup: "안 계실 때를 바꾼다",
  keep: "이대로 둔다",
};

export type Sign = keyof (typeof signs)[Poster];
export type Rule = keyof typeof rules;
export type Who = keyof typeof people;
export type Backup = keyof typeof backups;
export type Fix = keyof typeof fixes;
export type Choice = Basis | Poster | Sign | Rule | Who | Backup | Fix;
// 1장에서 고른 문의 규칙과 6장에서 고른 정리 방법은 서로 다른 칸에 남긴다.
type Yesterday = Omit<FifthState, "step" | "looked" | "rule"> & { door?: Door };
export type State = Yesterday & {
  step: Step;
  sign?: Sign;
  rule?: Rule;
  who?: Who;
  backup?: Backup;
  fix?: Fix;
};

export const lines = {
  recallBasis: { text: "어제 고른 기준", hint: "5장에서 고른 것을 눌러 주세요." },
  recallPoster: { text: "수요일에 포스터를 낸 방법", hint: "3장에서 고른 것을 눌러 주세요." },
  morning: { text: "토요일 아침. 나는 줄에 선다." },
  festivalCard: { who: "한 선생님", text: "오늘은 누구나 같은 카드야. 이름은 네가 써 줘." },
  cardWrite: { text: "내 손으로 쓴다. 하루." },
  solCard: { who: "솔", text: "언니, 나도 썼어!" },
  dadKid: { text: "월요일의 그 아저씨가 아이 손을 잡고 교무실에서 나온다." },
  kid: { who: "아이", text: "아빠, 나 이제 있어?" },
  dad: {
    who: "아저씨",
    text: "응. 선생님이 읽어 주셨어.",
    next: ({ basis }: State) => basis ?? "recallBasis",
  },

  gate: { text: "마스크를 쓴 어머니 한 분이 아침 일찍 오셨다." },
  maskMom: { who: "어머니", text: "독감으로 일주일을 쉬었어요. 그럼 여기엔 뭐라고 나와요?" },
  gateRecord: { who: "화면", text: "이번 주 문 기록: 없음." },
  maskTeacher: {
    who: "한 선생님",
    text: "여기엔 문을 지난 날만 나와요. 아픈 건 안 나와요. 죄송합니다.",
  },
  gatePhoto: { text: "같은 아침, 전학 간 집으로 축제 안내와 반 단체 사진이 간다." },
  gateReply: { who: "답장", text: "저희 애는 짐 가지러 한 번 들른 건데요.", next: "poster" },
  app: { text: "이름이 빠졌던 세 집은 어젯밤 알림을 보지 못했다." },
  teacherPhone: { text: "어젯밤에 통화하지 못한 집에 선생님이 아침부터 다시 전화를 건다." },
  father: { who: "아버지 목소리", text: "그런 일이 있었어요?" },
  fatherNear: { who: "아버지 목소리", text: "전화 안 주셨으면 저희는 계속 몰랐겠네요." },
  appPhoto: { text: "같은 아침, 전학 간 집으로 축제 안내와 반 단체 사진이 간다." },
  appReply: { who: "답장", text: "전학 가고도 앱을 한 번 열어 봤을 뿐인데요.", next: "poster" },
  form: { text: "우리 학교에 다니는 일곱 집 가운데 네 집이 어젯밤 알림을 봤다." },
  formPhone: { text: "선생님은 밤늦게까지 전화를 돌렸다." },
  parentAsk: { text: "아침에 한 어머니가 물으신다." },
  mother: { who: "어머니", text: "누가 정한 거예요?" },
  parentTeacher: { who: "한 선생님", text: "제가 눌렀습니다. 이름을 보지 않고요." },
  nine: { text: "전학 간 두 아이의 이름도 이번에는 목록에 있었다." },

  poster: { text: "복도에 포스터가 붙어 있다. 수요일에 내가 고른 것이다." },
  think: {
    text: "그때는 내 이름을 쓸 수 없었다.",
    next: ({ poster }: State) => poster ?? "recallPoster",
  },
  dot: { text: "반딧불의 날개 한쪽이 짧다. 내가 그린 그대로다.", next: "chooseSign" },
  names: {
    text: "스물아홉 이름 아래 빈 줄. 누가 연필로 물음표를 그려 놓았다.",
    next: "chooseSign",
  },
  original: { text: "'확인 안 됨'이라고 적혀 있다.", next: "chooseSign" },
  words: { text: "글자만 있는 포스터다." },
  artReturn: { who: "미술 선생님", text: "이거, 네 이름이랑 같이 걸어도 될까?" },
  chooseSign: (poster: Poster) => ({ text: questions[poster] }),
  dotWrite: { text: '연필로 작게 적는다. "이 짧은 날개는 하루 그림에서 왔어요."' },
  whaleChild: { text: "고래를 그린 아이가 옆에 와서 묻는다." },
  childAsk: { who: "아이", text: "나도 적어도 돼?", next: "decided" },
  dotLeave: { text: "적지 않는다. 그래도 나는 안다." },
  drawFirefly: { text: "내 카드 뒷면에 반딧불을 하나 그린다.", next: "decided" },
  namesWrite: { text: '빈 줄에 적는다. "하루." 서른 번째다.' },
  questionMark: { text: "물음표는 지우지 않고 둔다.", next: "decided" },
  namesLeave: { text: "적지 않는다. 물음표가 그대로 있다.", next: "drawFirefly" },
  originalWrite: { text: '그 옆에 적는다. "그린 사람: 하루. 고른 사람도 하루."', next: "decided" },
  originalLeave: { text: "적지 않는다." },
  pretty: { who: "아이", text: "확인 안 됨이래. 그래도 예쁘다.", next: "decided" },
  hang: { text: "귀퉁이에 이름을 적는다. 선생님이 포스터 옆에 붙여 주신다.", next: "artTeacher" },
  putAway: { text: "그림을 가방에 넣는다." },
  artTeacher: { who: "미술 선생님", text: "그래. 네 그림이니까." },
  decided: { text: "오늘은 쓸 수도, 안 쓸 수도 있다. 내가 정했다." },

  read18: { text: "교무실. 어제 남은 열여덟 장을 선생님이 한 장씩 읽는다." },
  roster: { text: "이름을 읽고, 명단에 손으로 적고, 옆에 자기 이름을 쓴다." },
  boxBottom: { text: "상자가 비었다. 바닥에 다른 묶음이 있다." },
  traced: { text: "읽지 못한 글씨를 한 획씩 따라 그린 종이다." },
  tracedNear: { text: "맨 위 두 장은 사람 손으로 그렸다. 어제 것은 내 손, 지난주 것은 민서의 손." },
  bundle: { text: "그 아래는 3월부터, 모두 인쇄된 것이다." },
  corner: { who: "종이 귀퉁이", text: "금요일 17:14 / 다시 읽지 못함 / 확인 요청 보냄" },
  inbox: { text: "한 선생님이 교직원 알림함을 처음으로 연다." },
  unread: { who: "화면", text: "읽지 않은 알림 31건." },
  scroll: {
    who: "화면",
    text: "3월. 급식 신청서. … 11월 6일. 재학 확인서. 11월 13일. 재학 확인서.",
  },
  officer: { who: "박 주무관님", text: "급식 신청서는 담임 선생님들이 종이로 챙기셨어요." },
  teacher: { who: "한 선생님", text: "이름이 지워진 건… 지난주부터네요." },
  inboxWide: { who: "한 선생님", text: "그럼 이 알림함은 누가 열어 보는 거였죠?" },
  dutyBlank: { text: "주무관님이 업무표를 넘긴다. '알림함을 맡은 사람'. 빈칸이다." },
  tracedAgain: { text: "화요일에 쪽지를 따라 그리던 손가락이 이거였다." },
  minseo: { who: "민서", text: "이거… 내가 그린 거네." },
  pair: { who: "하루", text: "나도 그렸더라." },
  pairWide: { text: "우리는 나란히 서서 그 종이를 본다." },

  calendar: { text: "그런데 다음 금요일도 온다." },
  classScreen: { text: "여기서부터는 함께 정한다." },
  chooseRule: { text: "금요일 17시 17분의 정리를 어떻게 할까?" },
  off: { text: "기계가 틀려서 지워지는 아이는 없다." },
  chair: { text: "아무도 챙기지 않으면 떠난 아이의 이름이 남는다.", next: afterRule },
  open: { text: "숫자만 보고 누를 수 없다." },
  closedBox: { text: "이름을 봐도 종이를 읽은 것은 아니다.", next: afterRule },
  ask: { text: "지워지기 전에 그 집이 먼저 안다." },
  notRead: { text: "답이 없는 집은 어떻게 할까.", next: afterRule },
  oneMail: { text: "어느 것을 골라도 도트의 물음은 남는다." },
  dutyWall: { text: "교무실 벽에 종이 한 장을 붙인다." },
  duty: { who: "당번표", text: "금요일 알림함을 맡은 분 ______. 그분이 안 계시면 ______." },
  dutyLock: {
    text: "한 가지는 미리 정해 둔다. 알림함을 열어 보기 전에는 승인 단추가 열리지 않는다.",
  },
  chooseWho: { text: "금요일 알림함을 맡은 분" },
  chooseBackup: { text: "그분이 안 계시면" },

  friday: { text: "정한 대로 어느 금요일을 돌려 본다." },
  three: { text: "화면에는 세 명. 모두 확인서 0건." },
  twoPapers: { text: "상자에는 손글씨 두 장. 한 명은 정말 전학을 갔다." },
  absent: { text: "그런데 오늘, 알림함을 맡은 분이 아프시다." },
  alert: { who: "화면", text: "17:14. 읽지 못한 서류가 있습니다. 확인해 주세요.", next: opening },
  next: {
    text: "5시 40분. 옆 반 선생님이 상담을 잠깐 멈추고 알림함을 연다. 복도에 기다리는 가족이 있다.",
    next: result,
  },
  vice: { text: "6시. 회의가 끝났다. 교감 선생님이 자리에 앉아 알림함을 연다.", next: result },
  same: { text: "당번표 두 칸에 같은 이름이 적혀 있다. 오늘은 두 칸이 다 비었다.", next: result },
  later: {
    text: "오늘은 아무도 열지 않는다. 월요일 아침, 맡은 분이 자기 자리에서 연다.",
    next: result,
  },
  offRead: { text: "연 사람이 손글씨 두 장을 읽는다." },
  offLeft: { text: "세 이름이 그대로 있다. 떠난 아이의 이름도 있다.", next: "review" },
  offClosed: { text: "두 장은 상자에 그대로 있다." },
  offStill: { text: "세 이름이 그대로 있다. 아무도 지워지지 않았다.", next: "review" },
  openRead: { text: "승인 단추가 열린다. 승인하는 선생님이 세 이름을 하나씩 펼친다." },
  openBox: { text: "마지막 이름까지 봤다. 책상 옆 상자는 아직 닫혀 있다.", next: "review" },
  openLocked: { text: "승인 단추가 잠겨 있다. 아무도 지워지지 않았다." },
  blankList: { text: "내일 행사 명단은 아직 뽑히지 않았다.", next: "review" },
  replies: {
    text: '세 집에 묻는다. "다녀요." "지난달에 전학 갔어요." 한 집은 읽지 않았다.',
    next: (state: State) => (opensToday(state) ? "ring" : "noCall"),
  },
  ring: { text: "연 사람이 그 집에 전화를 건다. 신호만 간다.", next: "still" },
  noCall: { text: "그 집에 다시 물을 사람이 오늘은 없다." },
  still: { text: "답이 없는 집은 아직 모른다. 그래서 그 아이의 이름은 그대로 있다." },
  review: {
    text: "지금까지 누가 무엇을 봤지? 아직 못 본 건 뭐지?",
    next: ({ fix }: State) => (fix ? "last" : "chooseFix"),
  },
  chooseFix: { text: "한 곳만 바꿔 볼 수 있다" },

  last: { text: "마지막으로 한 줄을 쓴다." },
  write: { text: "도트가 모를 때는" },
  yard: { text: "운동장에서 누가 내 이름을 부른다." },
  jiwoo: { who: "지우", text: "하루야!" },
  run: { who: "하루", text: "응!" },
  wide: { text: "규칙은 내일도 쓰인다. 그래서 오늘 읽어 본다." },
  end: { text: "끝" },
} as const;

export type Step = keyof typeof lines;
type Line = { text: string; who?: string; hint?: string; next?: Step | ((state: State) => Step) };
export function lineAt(step: Step, poster: Poster = "dot"): Line {
  const line = lines[step];
  return typeof line === "function" ? line(poster) : line;
}

// 6장은 줄마다 같은 이름의 컷 하나로 시작한다. 줄 안의 움직임은 그 컷에서 그린다.
const order = Object.keys(lines) as Step[];
export type Cut = Step;
export const cuts = Object.fromEntries(order.map((step) => [step, [[0, step]]] as const)) as Record<
  Step,
  readonly [readonly [0, Cut]]
>;

function afterRule({ fix }: State): Step {
  return fix === "rule" ? "friday" : "oneMail";
}

function opening({ who, backup }: State): Step {
  if (backup === "vice" && who === "vice") return "same";
  return backup ?? "chooseBackup";
}

// 금요일 안에 알림함이 열렸는지 이야기와 돌려 보기 그림에서 같은 기준으로 본다.
export function opensToday(state: State) {
  const step = opening(state);
  return step === "next" || step === "vice";
}

function result(state: State): Step {
  const open = opensToday(state);
  if (state.rule === "off") return open ? "offRead" : "offClosed";
  if (state.rule === "open") return open ? "openRead" : "openLocked";
  return "replies";
}

export let yesterday: { picks: Yesterday; quiet: boolean } | undefined;
export function remember({ step, looked, rule, ...picks }: FifthState, quiet: boolean) {
  yesterday = { picks: rule ? { ...picks, door: rule } : picks, quiet };
}

export function clearYesterday() {
  yesterday = undefined;
}

export function start(picks: Yesterday = {}): State {
  return {
    ...picks,
    step: !picks.basis ? "recallBasis" : !picks.poster ? "recallPoster" : "morning",
  };
}

export function optionsAt({ step, poster = "dot" }: State) {
  switch (step) {
    case "recallBasis":
      return bases;
    case "recallPoster":
      return posters;
    case "chooseSign":
      return signs[poster];
    case "chooseRule":
      return rules;
    case "chooseWho":
      return people;
    case "chooseBackup":
      return backups;
    case "chooseFix":
      return fixes;
    default:
      return null;
  }
}

const signature = {
  dot: { write: "dotWrite", leave: "dotLeave" },
  names: { write: "namesWrite", leave: "namesLeave" },
  original: { write: "originalWrite", leave: "originalLeave" },
  words: { write: "hang", leave: "putAway" },
} satisfies Record<Poster, Record<Sign, Step>>;
const revisit = {
  rule: "chooseRule",
  who: "chooseWho",
  backup: "chooseBackup",
  keep: "last",
} satisfies Record<Fix, Step>;

function offered<T extends object>(options: T, choice?: Choice): choice is Choice & keyof T {
  return choice !== undefined && Object.hasOwn(options, choice);
}

export function advance(state: State, choice?: Choice): State {
  const { step, poster = "dot" } = state;
  switch (step) {
    case "recallBasis":
      return offered(bases, choice) ? start({ ...state, basis: choice }) : state;
    case "recallPoster":
      return offered(posters, choice) ? start({ ...state, poster: choice }) : state;
    case "chooseSign":
      return offered(signs[poster], choice)
        ? { ...state, sign: choice, step: signature[poster][choice] }
        : state;
    case "chooseRule":
      return offered(rules, choice) ? { ...state, rule: choice, step: choice } : state;
    case "chooseWho":
      return offered(people, choice)
        ? { ...state, who: choice, step: state.fix === "who" ? "friday" : "chooseBackup" }
        : state;
    case "chooseBackup":
      return offered(backups, choice) ? { ...state, backup: choice, step: "friday" } : state;
    case "chooseFix":
      return offered(fixes, choice) ? { ...state, fix: choice, step: revisit[choice] } : state;
    case "end":
      return start();
  }
  const jump = lineAt(step, poster).next;
  const next = typeof jump === "function" ? jump(state) : (jump ?? order[order.indexOf(step) + 1]!);
  return { ...state, step: next };
}
