import type { State as FourthState } from "./story4";

export const spots = {
  store: "서류 창고 문",
  gym: "강당",
  minseo: "민서",
};
export const bases = {
  gate: "이번 주에 학교 문을 지난 기록",
  app: "이번 달에 보호자가 학교 앱을 연 기록",
  form: "도트가 읽은 재학 확인서",
};
export type Spot = keyof typeof spots;
export type Basis = keyof typeof bases;
export type Choice = Spot | Basis;
type Yesterday = Omit<FourthState, "step" | "looked">;
export type State = Yesterday & { step: Step; looked: Spot[]; basis?: Basis };

export const students = [
  { grade: 3, name: "도윤" },
  { grade: 3, name: "서아" },
  { grade: 4, name: "준우" },
  { grade: 4, name: "하린" },
  { grade: 4, name: "시우" },
  { grade: 6, name: "지호" },
  { grade: 6, name: "채원" },
  { grade: 6, name: "유준" },
  { grade: 6, name: "서윤" },
] as const;

// 이름표와 교무실에 올라가는 건수가 같은 명단을 따른다.
export function remaining(basis: Basis) {
  if (basis === "form") return students;
  const names = basis === "gate" ? ["도윤", "하린", "서윤"] : ["서아", "준우", "채원", "유준"];
  return students.filter(({ name }) => names.includes(name));
}

type Line = {
  text: string;
  who?: string;
  missed?: string;
  next?: "five" | "sent";
};

const logs = {
  gate: { text: "문 기록 6명.", missed: "문을 지나지 못한 까닭." },
  app: { text: "앱 기록 5명.", missed: "앱을 열지 않은 까닭." },
  form: { text: "읽은 확인서 0건.", missed: "상자 속 일곱 장." },
};
const replies = {
  gate: "네? 둘 다 독감으로 일주일을 쉬었다고요?",
  app: "아, 세 집 다 가정통신문을 종이로 받으시는군요.",
  form: "일곱은 다니고 있고, 둘은 지난달에 전학 갔군요.",
};

export const lines = {
  morning: { text: "금요일 아침. 할머니가 봉투를 들고 오셨다." },
  escort: { text: "한 선생님이 현관 옆 자리로 모신다." },
  forget: { who: "할머니", text: "제가 요즘 자꾸 잊어요." },
  extra: { who: "할머니", text: "그래서 이렇게 한 장씩 더 써 둬요." },
  date: { text: "선생님이 사본의 날짜를 읽는다. 11월 4일." },
  onTime: { who: "한 선생님", text: "잊으신 게 아니네요. 제때 내셨어요." },
  missed: { who: "한 선생님", text: "못 읽은 건 저희 쪽이에요." },
  stroke: { text: "할머니가 봉투를 한 번 쓸어 보신다." },
  copy: { who: "한 선생님", text: "다만 사본만으로는 명단을 고칠 수 없어요." },
  original: { who: "한 선생님", text: "5시에 창고가 열리면 원본부터 찾을게요." },
  notebook: { text: "수첩 사이에 솔이의 돌봄교실 신청서가 보인다." },
  stamp: { text: "도장이 찍힌 날은 화요일이다." },
  nurse: { text: "보건 선생님이 복도에서 할머니께 따로 말씀드린다." },
  heard: { who: "보건 선생님", text: "월요일에 솔이한테서 조금 들었어요." },
  kept: { who: "보건 선생님", text: "어디에도 적지 않았고, 누구에게도 옮기지 않았습니다." },
  schedule: { who: "화면", text: "오늘 17시 17분. 정리 추천." },
  here: { text: "오늘은 내가 그 자리에 있다." },

  look: { text: "한 곳만 볼 수 있다." },
  store: { who: "화면", text: "다음 열림: 오늘 17시. 다시 읽기 14분." },
  locked: { text: "선생님 열쇠로도 열리지 않는다.", next: "five" },
  gym: { who: "한 선생님", text: "이것만 달고 갈게요!" },
  festival: { text: "무대 조명을 단다. 내일이 축제다.", next: "five" },
  minseo: { text: "민서가 종일 복도 화면 앞을 지나간다." },
  slow: { text: "지나갈 때마다 걸음이 느려진다." },

  five: { who: "화면", text: "17:00. 서류 창고 열림. 다시 읽기 시작." },
  enter: { text: "내 몸이 창고로 걸어 들어간다. 금요일마다 도트가 하던 일이다." },
  late: { who: "박 주무관님", text: "한 선생님은 강당 조명이 떨어져서 조금 늦으신대." },
  take: { who: "박 주무관님", text: "끝나면 상자는 내가 받아 둘게." },
  watching: { text: "민서는 문만 본다." },

  failed: { who: "화면", text: "17:14. 다시 읽기: 실패." },
  open: { text: "상자가 나온다. 주무관님이 뚜껑을 연다." },
  halves: { text: "칸이 둘이다. 지난주 열세 장, 이번 주 일곱 장." },
  writing: { text: "붓펜으로 반듯하게 쓴 것도, 또박또박 눌러 쓴 것도 있다." },
  top: { who: "박 주무관님", text: "맨 위가 하루. 그 밑은… 솔이네." },
  mine: { text: "내 확인서다. 할머니 글씨다." },
  solToo: { text: "솔이도 여기 있었다." },
  glow: { text: "바로 옆에서 화면이 켜진다." },
  zero: { who: "화면", text: "확인서 0건. 학생 9명. 17시 17분에 정리 추천을 보냅니다." },
  paper: { text: "종이는 여기 있는데." },
  big: { text: "큰 단추가 하나 있다. [0건 모두 추천]." },
  borrow: { text: "민서가 주무관님 전화기를 빌린다." },
  buried: { text: "강당에서는 전화 소리가 묻힌다." },
  away: { who: "박 주무관님", text: "상자 들고 교무실에 먼저 가 있을게." },
  footsteps: { text: "발소리가 멀어진다. 민서가 화면 가까이 온다." },

  confess: { who: "민서", text: "…이거야. 지난주에 이거, 내가 눌렀어." },
  transferGuess: { who: "민서", text: "0건이라길래 전학 간 애들인 줄 알았어." },
  empty: { who: "민서", text: "월요일에 출석부를 봤는데, 십칠 번이 비었잖아." },
  guilt: { who: "민서", text: "그때부터 자꾸 생각났어. 내가 널 지운 것 같아서." },
  small: { text: "화면 오른쪽 위에 작은 글씨가 있다. '펼쳐 보기'." },
  lightUp: { text: "'펼쳐 보기'를 밝힌다" },
  unseen: { who: "민서", text: "…저게 있었어? 나는 못 봤어." },
  expand: { text: "펼친다. 맨 아래 작은 글씨." },
  automatic: { who: "화면", text: "3분 동안 아무것도 누르지 않아도 모두 추천됩니다." },
  anyway: { who: "민서", text: "…안 눌렀어도 올라갔겠네." },
  sleeveHand: { text: "민서는 아직도 소매 끝을 꼭 쥐고 있다." },
  comfort: { text: '"네 잘못만은 아니야" 하고 말한다' },
  unverified: { who: "도트", text: "확인되지 않은 정보입니다." },

  nine: { text: "아홉 개의 이름과 흐린 얼굴." },
  names: { text: '선생님께 "명단에서 지워도 될까요?" 하고 올라갈 이름들이다.' },
  reason: { who: "화면", text: "이유: 확인서 0건. 9명 모두." },
  two: { text: "둘은 정말 전학을 갔대." },
  who: { text: "그런데 누구지?" },
  familiar: { text: "아는 이름이 넷이다. 하나는 아침마다 교문에서 보던 6학년이다." },
  pull: { text: "그 이름을 끌어내 본다" },
  back: { text: "손을 놓자 제자리로 돌아간다." },
  separate: { who: "화면", text: "한 사람만 따로 고를 수 없습니다." },
  stop: { text: "멈추는 단추를 찾는다. 없다." },
  me: { text: "나를 지운 것도 이런 기준 하나였다." },
  question: {
    who: "화면",
    text: "무엇이 있으면 우리 학교에 다니는 학생으로 볼까요? 기록이 있는 학생은 추천하지 않습니다.",
  },
  chooseBasis: { text: "무엇을 보고 '우리 학교에 다닌다'고 할까?" },

  gate: { text: "이번 주에 학교에 왔잖아. 그건 도트가 봤어." },
  gateCount: { who: "화면", text: "문 기록 있음 6명. 정리 추천 3명." },
  gateDrop: { text: "여섯 이름이 화면에서 내려간다." },
  gateLeft: { text: "남은 세 이름 옆은 월요일부터 금요일까지 빈칸뿐이다.", next: "sent" },
  app: { text: "학교에 못 와도 집에서 앱은 열 수 있잖아." },
  appCount: { who: "화면", text: "앱 기록 있음 5명. 정리 추천 4명." },
  appDrop: { text: "다섯 이름이 화면에서 내려간다." },
  appLeft: { text: "남은 네 이름 옆에는 앱을 연 날짜가 없다.", next: "sent" },
  form: { text: "내가 먼저 빼 버리면, 선생님은 그 이름을 못 보잖아." },
  formCount: { who: "화면", text: "읽은 확인서 0건. 정리 추천 9명." },
  formStay: { text: "아홉 이름이 그대로 있다." },
  formButton: { text: "민서가 지난주에 누른 것도 이 단추다." },

  sent: { who: "화면", text: "17:17. 추천을 담당 선생님께 보냈습니다." },
  seven: { text: "상자에는 일곱 장이나 있는데." },
  stillZero: { text: "화면에는 아직도 0건이다." },
  basisLog: (basis) => ({ who: "기록", ...logs[basis] }),

  office: { text: "여기서부터는 내가 보지 못한 교무실이다." },
  grab: { text: "한 선생님이 강당에서 뛰어 들어온다. 수첩과 할머니의 봉투를 집는다." },
  popup: { text: "그때 화면에 창이 뜬다." },
  transfer: (basis) => ({ who: "화면", text: `전출 처리 ${remaining(basis).length}건 [승인]` }),
  friday: { text: "금요일마다 뜨는 창이다." },
  memory: {
    who: "작년 담당 선생님",
    text: "금요일에 뜨는 건 전학 간 애들 정리예요. 그냥 누르시면 돼요.",
  },
  click: { text: "봉투를 든 채 누른다." },
  run: { text: "그리고 문으로 뛴다. 하루의 서류를 찾으러." },

  door: { text: "문 앞에서 민서와 주무관님을 마주친다. 주무관님이 상자를 내려놓는다." },
  please: { who: "민서", text: "선생님, 이름을 봐 주세요." },
  returnDesk: { text: "선생님이 자기 자리로 돌아간다. 이번에는 작은 글씨를 눌러 본다." },
  revealed: { text: "이름이 나온다." },
  lastLog: { who: "화면", text: "지난 금요일. 정리 13건. 승인: 한 ○○. 화면을 본 시간 2초." },
  siblings: { text: "열세 이름 가운데 하루와 솔이 있다." },
  todayLog: (basis) => ({
    who: "화면",
    text: `오늘. 정리 ${remaining(basis).length}건. 승인: 한 ○○. 화면을 본 시간 2초.`,
  }),
  seconds: { text: "두 줄의 같은 자리에 같은 숫자가 찍혀 있다." },
  finding: { who: "한 선생님", text: "…하루 서류를 찾으러 가는 길이었는데." },
  pressed: { who: "한 선생님", text: "그게 내가 누른 거였구나." },

  cancel: { text: "선생님이 지난주 승인을 취소한다. 빈칸에 이름들이 돌아온다." },
  unchecked: { who: "화면", text: "17번 하루 · 확인 안 됨" },
  unofficial: { text: "이름은 돌아왔다. 아직 정식은 아니다." },
  phone: { text: "오늘 것은 담임 선생님들께 전화로 묻는다." },
  reply: (basis) => ({ who: "한 선생님", text: replies[basis] }),
  undo: { text: "학교에 다니는 아이들의 승인을 취소한다." },
  remains: { text: "그런데 조금 전 집으로 보낸 말은 그대로 남아 있다." },
  notification: { who: "화면", text: "등록된 보호자 없음 · 보냄" },
  promise: { who: "한 선생님", text: "알림 받으신 집에는 오늘 저녁에 제가 전화드릴게요." },

  visit: { text: "할머니와 솔이가 교무실에 들어오신다." },
  papers: { text: "선생님이 상자 맨 위의 원본을 꺼낸다. 할머니의 사본을 옆에 놓는다." },
  same: { text: "같은 글씨, 같은 날짜다." },
  complete: { who: "한 선생님", text: "빠진 데도 없어요. 다 맞게 쓰셨어요." },
  point: { text: "선생님이 손끝으로 이름을 짚는다." },
  readName: { who: "한 선생님", text: "오 학년, 이 반, 십칠 번… 하루." },
  sign: { text: "명단에 손으로 적는다. 옆에 자기 이름을 쓴다." },
  signed: { text: '명단의 글씨. "확인한 사람: 한 ○○."' },
  hall: { text: "복도. 도트의 화면." },
  confirmed: { who: "화면", text: "17번. 확인되었습니다." },
  palmHall: { text: "내 몸이 손바닥을 화면에 댄다. 푸른빛." },
  sleeve: { text: "손이 있다. 솔이가 내 소매를 잡고 있다." },
  callSol: { who: "하루", text: "…솔아." },
  sister: { who: "솔", text: "언니다." },
  grandma: { who: "할머니", text: "아이고, 이제 말을 하네." },
  far: { text: "민서가 조금 떨어져 서 있다." },
  unsure: { text: "나는 민서를 본다. 아직 무슨 말을 할지 모르겠다." },
  solForm: { text: "솔이의 확인서도 그 자리에서 읽는다." },
  eighteen: { text: "상자에는 아직 열여덟 장이 남았다." },
  tomorrow: { who: "한 선생님", text: "내일 아침 일찍 나올게. 한 집씩 전화드리고, 한 장씩 읽자." },
  night: { text: "불 꺼진 복도. 도트의 화면만 켜져 있다." },
  none: { who: "화면", text: "사람 확인: 없음." },
  end: { text: "5장 끝" },
} as const satisfies Record<string, Line | ((basis: Basis) => Line)>;
export type Step = keyof typeof lines;
const order = Object.keys(lines) as Step[];
export function lineAt(step: Step, basis: Basis = "gate"): Line {
  const line = lines[step];
  return typeof line === "function" ? line(basis) : line;
}

export const cuts = {
  morning: [[0, "counsel"]],
  escort: [[0, "counsel"]],
  forget: [[0, "grandmaFocus"]],
  extra: [[0, "envelope"]],
  date: [[0, "copyDate"]],
  onTime: [[0, "teacherFocus"]],
  missed: [[0, "teacherClear"]],
  stroke: [[0, "grandmaHand"]],
  copy: [[0, "teacherSide"]],
  original: [[0, "teacherSide"]],
  notebook: [[0, "notebook"]],
  stamp: [[0, "stamp"]],
  nurse: [[0, "privateTalk"]],
  heard: [[0, "privateTalk"]],
  kept: [[0, "privateTalk"]],
  schedule: [[0, "schedule"]],
  here: [[0, "glass"]],

  look: [[0, "look"]],
  store: [[0, "lockPanel"]],
  locked: [[0, "lockDoor"]],
  gym: [[0, "gym"]],
  festival: [[0, "gymWide"]],
  minseo: [[0, "minseo"]],
  slow: [[0, "minseoNear"]],

  five: [[0, "five"]],
  enter: [[0, "storeEnter"]],
  late: [[0, "officerFocus"]],
  take: [[0, "officerClear"]],
  watching: [[0, "storeMinseo"]],
  failed: [[0, "failed"]],
  open: [[0, "boxOpen"]],
  halves: [[0, "boxLabels"]],
  writing: [[0, "boxNear"]],
  top: [[0, "boxTop"]],
  mine: [[0, "boxTopNear"]],
  solToo: [[0, "glassEvening"]],
  glow: [[0, "panelGlow"]],
  zero: [[0, "recommend"]],
  paper: [[0, "boxOpen"]],
  big: [[0, "recommendNear"]],
  borrow: [[0, "borrow"]],
  buried: [[0, "gymEvening"]],
  away: [[0, "officerAway"]],
  footsteps: [[0, "minseoBack"]],

  confess: [[0, "minseoFocus"]],
  transferGuess: [[0, "minseoClear"]],
  empty: [[0, "minseoClear"]],
  guilt: [[0, "minseoCloser"]],
  small: [[0, "recommend"]],
  lightUp: [[0, "recommend"]],
  unseen: [
    [0, "brighten"],
    [1100, "minseoClear"],
  ],
  expand: [[0, "namesBottom"]],
  automatic: [[0, "namesBottom"]],
  anyway: [[0, "minseoClear"]],
  // 민서의 말이 끝나면 고요한 얼굴에 한 박자 머물렀다가 손으로 옮긴다.
  sleeveHand: [
    [0, "minseoClear"],
    [1000, "sleeveHand"],
  ],
  comfort: [[0, "glassEvening"]],
  unverified: [[0, "recommend"]],

  nine: [[0, "names"]],
  names: [[0, "names"]],
  reason: [[0, "names"]],
  two: [[0, "scanNames"]],
  who: [[0, "names"]],
  familiar: [[0, "jiho"]],
  pull: [[0, "jiho"]],
  back: [[0, "pullBack"]],
  separate: [[0, "jiho"]],
  stop: [[0, "scanEdges"]],
  me: [[0, "glassEvening"]],
  question: [[0, "names"]],
  chooseBasis: [[0, "chooseBasis"]],
  gate: [[0, "glassEvening"]],
  gateCount: [[0, "names"]],
  gateDrop: [[0, "dropNames"]],
  gateLeft: [[0, "keptNames"]],
  app: [[0, "glassEvening"]],
  appCount: [[0, "names"]],
  appDrop: [[0, "dropNames"]],
  appLeft: [[0, "keptNames"]],
  form: [[0, "glassEvening"]],
  formCount: [[0, "names"]],
  formStay: [[0, "dropNames"]],
  formButton: [[0, "recommendNear"]],
  sent: [[0, "sent"]],
  seven: [[0, "boxRight"]],
  stillZero: [[0, "recommend"]],
  basisLog: [[0, "basisLog"]],

  office: [[0, "officeFade"]],
  grab: [[0, "officeGrab"]],
  popup: [[0, "officeMonitor"]],
  transfer: [[0, "transfer"]],
  friday: [[0, "officeGrab"]],
  memory: [[0, "memory"]],
  click: [[0, "officeClick"]],
  run: [[0, "officeEnvelope"]],
  door: [[0, "officeDoor"]],
  please: [[0, "doorMinseo"]],
  returnDesk: [[0, "transferBright"]],
  revealed: [[0, "teacherScreen"]],
  lastLog: [[0, "lastLog"]],
  siblings: [[0, "lastNames"]],
  todayLog: [[0, "todayLog"]],
  seconds: [[0, "seconds"]],
  finding: [[0, "teacherScreen"]],
  pressed: [[0, "teacherNear"]],
  cancel: [[0, "restore"]],
  unchecked: [[0, "restored"]],
  unofficial: [[0, "restored"]],
  phone: [[0, "teacherPhone"]],
  reply: [[0, "teacherPhone"]],
  undo: [[0, "approvals"]],
  remains: [[0, "approvals"]],
  notification: [[0, "notification"]],
  promise: [[0, "teacherPhone"]],

  visit: [[0, "twoPapersWide"]],
  papers: [[0, "twoPapers"]],
  same: [[0, "papersNear"]],
  complete: [[0, "papersNear"]],
  point: [[0, "fingertip"]],
  readName: [[0, "fingertip"]],
  sign: [[0, "roster"]],
  signed: [[0, "signed"]],
  hall: [[0, "hallEvening"]],
  confirmed: [[0, "confirmed"]],
  palmHall: [[0, "palmHall"]],
  sleeve: [[0, "sleeve"]],
  callSol: [[0, "sol"]],
  sister: [[0, "returned"]],
  grandma: [[0, "grandma"]],
  far: [[0, "minseoFar"]],
  unsure: [[0, "minseoFarNear"]],
  solForm: [[0, "solForm"]],
  eighteen: [[0, "boxOutside"]],
  tomorrow: [[0, "doorTeacher"]],
  night: [[0, "hallNight"]],
  none: [[0, "none"]],
  end: [[0, "end"]],
} as const satisfies Record<Step, readonly [number, string][]>;
export type Cut = (typeof cuts)[Step][number][1];

// 4장에서 이어 온 선택과 음소거만 남긴다. 바로 열면 물어볼 항목이 없다.
export let yesterday: { picks: Yesterday; quiet: boolean } | undefined;
export function remember({ step, looked, ...picks }: FourthState, quiet: boolean) {
  yesterday = picks.call ? { picks, quiet } : undefined;
}

// 같은 탭에서 나중에 주소로 다시 들어온 경우에는 앞 장의 선택을 꺼내지 않는다.
export function clearYesterday() {
  yesterday = undefined;
}

export function start(picks: Yesterday = {}): State {
  return { ...picks, step: "morning", looked: [] };
}

function offered<T extends object>(options: T, choice?: Choice): choice is Choice & keyof T {
  return choice !== undefined && Object.hasOwn(options, choice);
}

export function advance(state: State, choice?: Choice): State {
  const { step, looked, basis, ...picks } = state;
  if (step === "end") return start(picks);
  if (step === "stamp" && picks.secret !== "tell") return { ...state, step: "schedule" };
  if (step === "look") {
    if (!offered(spots, choice) || looked.length) return state;
    return { ...state, step: choice, looked: [choice] };
  }
  if (step === "chooseBasis")
    return offered(bases, choice) ? { ...state, step: choice, basis: choice } : state;
  const next = lineAt(step, basis).next ?? order[order.indexOf(step) + 1]!;
  return { ...state, step: next };
}
