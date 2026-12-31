import { finds, type Find, type State as SecondState } from "./story2";

export { finds, type Find };
export const spots = {
  drawings: "다른 그림들",
  teacher: "미술 선생님",
  choir: "합창 연습",
  print: "인쇄소 안내",
};
export const posters = {
  dot: '"그림: 도트"라고 적는다',
  names: "아이들 이름을 모두 적는다",
  original: "섞지 않고 반딧불 원본을 쓴다",
  words: "그림 없이 글자만 넣는다",
};
export type Spot = keyof typeof spots;
export type Poster = keyof typeof posters;
export type Choice = Find | Spot | Poster;

type Line = {
  text: string;
  hint?: string;
  who?: string;
  missed?: string;
  next?: "art" | "look" | "dad" | "minseo";
};

export const lines = {
  recall: { text: "어제 몸을 찾은 방법", hint: "2장에서 고른 것을 눌러 주세요." },
  morning: { text: "수요일 아침. 한 선생님이 문에 나와 계신다." },
  teacherFocus: { who: "한 선생님", text: "솔이 왔구나. 하루도." },
  outsiders: { text: "명단에는 없어도, 선생님이 들여보내 주신다." },

  all: { who: "화면", text: "저장된 영상 42개. 지울 날: 정해지지 않음." },
  wave: { text: "어제 손을 흔들던 아이가 지나간다. 오늘도 친구에게 손을 흔든다." },
  unaware: { text: "저 애는 아직 모른다.", next: "art" },

  hall: { who: "선생님", text: "어제 2교시에 복도에 있었네. 무슨 일 있었어?" },
  nosebleed: { who: "아이", text: "코피가 나서요." },
  hallFields: { text: "기록에는 '수업 중 복도'라고만 있다.", next: "art" },

  announce: { who: "친구", text: "어? 오늘은 그 후드티 안 입었네." },
  reply: { who: "다른 5학년", text: "응. 그냥." },
  yesterdayChild: { text: '어제 종일 "너야?" 소리를 들은 아이다.' },
  passing: { text: '내 몸이 지나간다. 누가 말한다. "어제 없어졌던 애다."', next: "art" },

  entrust: { text: "솔이가 내 몸을 5학년 교실 앞까지 데려다준다." },
  door: { text: "교실 문이 닫힐 때까지 그 앞에 서 있다." },
  held: { text: "솔이는 오늘 한 번도 손을 놓지 않았다." },

  art: { who: "미술 선생님", text: "도트, 축제 포스터 한 장 그려 줘." },
  folder: { who: "미술 선생님", text: "미술 폴더에 있는 그림 서른 장을 섞어서." },
  deadline: { who: "미술 선생님", text: "오늘 4시까지 인쇄소에 보내야 해." },
  mix: { who: "화면", text: "그림 30장을 섞는 중." },
  watching: { text: "그림은 내가 그리는 게 아니다. 도트가 그린다. 나는 보고만 있다." },
  forest: { text: "밤 숲에 등불이 켜진다. 아이들이 춤춘다. 멋지다." },
  firefly: { text: "한가운데에 반딧불이 있다." },
  wing: { text: "…날개 한쪽이 짧다." },
  mine: { text: "내가 그린 반딧불이다." },
  short: { text: "종이가 모자라서 한쪽 날개를 짧게 그렸다." },
  claim: { text: '"그거 내 그림이야!" 하고 말한다' },
  unverified: { who: "도트", text: "확인되지 않은 정보입니다." },
  back: { text: '종이 뒷면에 내 글씨가 있다. "5-2 17번 하루, 9월 3일."' },
  unread: { who: "화면", text: "손글씨: 읽지 못함. 그린 사람: 확인 안 됨." },

  look: { text: "두 곳만 볼 수 있다." },
  drawings: { text: "고래, 달리기, 할머니의 손, 비 오는 운동장." },
  search: { text: "포스터에서 찾아본다. 어디에 들어갔는지 모르겠다.", next: "look" },
  teacher: {
    who: "미술 선생님",
    text: "작년엔 딱 한 장만 썼거든. 올해는 다 넣어 주고 싶었어.",
    next: "look",
  },
  choir: { text: "한 달째 같은 노래를 연습한다." },
  chairs: { text: "작년에는 의자가 많이 비었다.", next: "look" },
  print: { who: "화면", text: "오늘 4시까지 보낸 포스터는 내일 아침에 나옵니다.", next: "look" },

  consent: { who: "화면", text: "동의서: 학교 행사 홍보에 써도 좋습니다. 30명 모두 동의." },
  agreed: { text: "나도 써도 좋다고 했다." },
  expected: { text: "내가 그린 종이가 그대로 걸릴 줄 알았다." },
  different: { text: "내 반딧불 뒤에는 저런 숲이 없었는데." },
  prompt: { who: "화면", text: "포스터를 어떻게 낼지 정해 주세요." },
  choose: { text: "이 포스터를 어떻게 낼까?" },

  dot: { who: "화면", text: "그림: 도트. 인쇄소로 보냄." },
  dotHall: { text: "복도 화면에 포스터가 뜬다. 아이들이 몰려든다." },
  dotNear: { who: "아이", text: "와, 이거 도트가 그렸대!" },
  friend: { who: "친구", text: "한가운데 반딧불이 있는데, 날개 한쪽이 짧아." },
  jiwoo: { who: "지우", text: "어? 하루가 그린 것도 그랬다던데." },
  credit: { text: "지우가 고개를 갸웃한다. 포스터에는 '도트'라고만 적혀 있다." },
  dotLog: {
    who: "기록",
    text: "포스터 완성. 그림: 도트.",
    missed: "그 반딧불을 먼저 그린 사람.",
    next: "dad",
  },

  names: { who: "화면", text: "이름 29명. 1명: 확인 안 됨. 인쇄소로 보냄." },
  namesHall: { text: "복도 화면에 이름이 줄지어 뜬다. 아이들이 자기 이름을 찾는다." },
  whale: { who: "아이", text: "나 여기 있다! 선생님, 그런데 제 고래는 어디 있어요?" },
  searching: { text: "미술 선생님이 한참 찾아보신다." },
  blue: { who: "미술 선생님", text: "음… 이 파란색이 네 고래에서 왔을까? 선생님도 모르겠다." },
  blank: { text: "스물아홉 이름 아래 한 줄이 비었다." },
  missing: { text: "출석부에 없던 내 이름. 여기도 없다." },
  namesLog: {
    who: "기록",
    text: "포스터 완성. 이름 29명.",
    missed: "이름이 빠진 한 사람.",
    next: "dad",
  },

  original: { who: "화면", text: "그린 사람: 확인 안 됨. 인쇄소로 보냄." },
  pencil: { text: "연필 자국까지 보인다. 사람이 그린 그림이다." },
  originalHall: { who: "아이", text: "반딧불이 진짜 날아가는 것 같아." },
  other: { who: "다른 아이", text: "내 고래는 안 됐네." },
  roll: { text: "그 아이가 고래 그림을 돌돌 만다." },
  chosen: { text: "고른 건 나다. 그린 것도 나다. 그걸 아무도 모른다." },
  originalLog: {
    who: "기록",
    text: "포스터 완성. 그린 사람: 확인 안 됨.",
    missed: "고른 사람이 그린 사람이라는 것.",
    next: "dad",
  },

  words: { who: "화면", text: "가을 축제. 토요일 10시. 인쇄소로 보냄." },
  noPicture: { text: "아까 본 밤 숲도, 내 반딧불도 포스터에는 없다." },
  wordsHall: { who: "아이", text: "토요일 열 시래! 같이 갈래?" },
  pass: { text: "뒤따라오던 두 아이는 그냥 지나간다." },
  singing: { text: "강당에서 합창 소리가 들린다." },
  wordsLog: {
    who: "기록",
    text: "포스터 완성. 그림 없음.",
    missed: "그림이 걸리기를 기다리던 아이들.",
  },

  dad: { text: "집에 갈 시간. 한 어른이 문 앞에 선다." },
  monday: { text: "월요일에 우산을 쓰고 왔던 사람이다." },
  guardian: {
    who: "2학년 아빠",
    text: "앱에 등록된 보호자가 없다고 나와서, 제가 깜빡한 줄 알았어요.",
  },
  copy: { who: "2학년 아빠", text: "그런데 집에 사본이 있더라고요. 분명히 냈어요." },
  writing: { text: "붓펜으로 반듯하게 쓴 글씨다. 나는 읽을 수 있다." },
  unreadCopy: { who: "화면", text: "손글씨: 읽지 못함." },
  fall: { who: "2학년 아빠", text: "월요일에 우리 애가 계단에서 넘어졌대요." },
  band: { who: "2학년 아빠", text: "밴드는 붙여 주셨는데, 연락은 못 받았어요." },
  app: { text: "그날도 앱에는 '등록된 보호자 없음'이 떴다." },
  erased: { text: "계단에서 넘어진 그때의 3분은 지워졌다.", next: "minseo" },
  kept: { text: "계단에서 넘어진 기록은 남아 있다." },
  minseo: { who: "민서", text: "선생님, 한 명이 아니에요." },
  teacherRead: { who: "한 선생님", text: "하루네랑 같네. 냈는데 명단에 없는 집이 또 있구나." },
  notebook: { text: "한 선생님이 수첩에 한 줄을 보탠다." },
  zero: { who: "민서", text: "저 지난주에 도트 화면에서 '0건'이라고 뜨는 걸 봤어요." },
  friday: {
    who: "한 선생님",
    text: "확인서가 0건이라는 거겠지. 금요일에 창고가 열리면 같이 보자.",
  },
  stop: { text: "민서가 뭔가 더 말하려다 만다." },
  thirteen: { text: "지난 금요일에 정리된 건 열세 건이다." },
  question: { text: "그 열세 명, 다 확인서를 냈던 걸까." },
  end: { text: "3장 끝" },
} as const satisfies Record<string, Line>;
export type Step = keyof typeof lines;
const order = Object.keys(lines) as Step[];
export function lineAt(step: Step): Line {
  return lines[step];
}

export const cuts = {
  recall: [[0, "recall"]],
  morning: [[0, "morning"]],
  teacherFocus: [[0, "teacherFocus"]],
  outsiders: [[0, "outsiders"]],
  all: [[0, "gridSaved"]],
  wave: [[0, "wave"]],
  unaware: [[0, "waveStill"]],
  hall: [[0, "hallChild"]],
  nosebleed: [[0, "hallNear"]],
  hallFields: [[0, "hallFields"]],
  announce: [[0, "classmate"]],
  reply: [[0, "classmate"]],
  yesterdayChild: [[0, "classmateNear"]],
  passing: [[0, "haruPass"]],
  entrust: [[0, "hands"]],
  door: [[0, "solDoor"]],
  held: [[0, "handsNear"]],
  art: [[0, "artFocus"]],
  folder: [[0, "artClear"]],
  deadline: [[0, "artClear"]],
  mix: [[0, "mix"]],
  watching: [[0, "glass"]],
  forest: [[0, "forest"]],
  firefly: [[0, "firefly"]],
  wing: [[0, "wing"]],
  mine: [[0, "paper"]],
  short: [[0, "paperWing"]],
  claim: [[0, "artBlur"]],
  unverified: [[0, "artBlur"]],
  back: [[0, "back"]],
  unread: [[0, "backBox"]],
  look: [[0, "look"]],
  drawings: [[0, "drawings"]],
  search: [[0, "poster"]],
  teacher: [[0, "artFocus"]],
  choir: [[0, "choir"]],
  chairs: [[0, "chairs"]],
  print: [[0, "print"]],
  consent: [[0, "consent"]],
  agreed: [[0, "consent"]],
  expected: [[0, "paper"]],
  different: [[0, "posterForest"]],
  prompt: [[0, "posterBlank"]],
  choose: [[0, "choose"]],
  dot: [[0, "posterDot"]],
  dotHall: [[0, "dotHall"]],
  dotNear: [[0, "dotNear"]],
  friend: [[0, "jiwoo"]],
  jiwoo: [[0, "jiwooFocus"]],
  credit: [[0, "dotCredit"]],
  dotLog: [[0, "dotLog"]],
  names: [[0, "posterNames"]],
  namesHall: [[0, "namesHall"]],
  whale: [[0, "whaleFocus"]],
  searching: [[0, "artBlur"]],
  blue: [[0, "blue"]],
  blank: [[0, "namesCredit"]],
  missing: [[0, "glass"]],
  namesLog: [[0, "namesLog"]],
  original: [[0, "posterOriginal"]],
  pencil: [[0, "pencil"]],
  originalHall: [[0, "originalHall"]],
  other: [[0, "whaleFocus"]],
  roll: [[0, "roll"]],
  chosen: [[0, "glass"]],
  originalLog: [[0, "originalLog"]],
  words: [[0, "posterWords"]],
  noPicture: [[0, "posterWords"]],
  wordsHall: [[0, "wordsHall"]],
  pass: [[0, "wordsPass"]],
  singing: [[0, "choir"]],
  wordsLog: [[0, "wordsLog"]],
  dad: [[0, "dadTag"]],
  monday: [[0, "dadTag"]],
  guardian: [[0, "dadFocus"]],
  copy: [[0, "dadClear"]],
  writing: [[0, "copyNear"]],
  unreadCopy: [[0, "copyBox"]],
  fall: [[0, "dadFocus"]],
  band: [[0, "dadClear"]],
  app: [[0, "glassDusk"]],
  erased: [[0, "glassDusk"]],
  kept: [[0, "glassDusk"]],
  minseo: [[0, "copyMinseo"]],
  teacherRead: [[0, "copyTeacher"]],
  notebook: [[0, "notebook"]],
  zero: [[0, "minseoNear"]],
  friday: [[0, "teacherNear"]],
  stop: [[0, "minseoFocus"]],
  thirteen: [[0, "glassDusk"]],
  question: [[0, "glassNear"]],
  end: [[0, "end"]],
} as const satisfies Record<Step, readonly [number, string][]>;
export type Cut = (typeof cuts)[Step][number][1];

type Yesterday = Pick<SecondState, "rule" | "record" | "secret" | "find">;
export type State = Yesterday & { step: Step; looked: Spot[]; poster?: Poster };

// 2장에서 본 곳은 떼고, 앞선 장에서 실제로 고른 항목만 다음 장에 전한다.
export let yesterday: { picks: Yesterday; quiet: boolean } | undefined;
export function remember({ step, looked, ...picks }: SecondState, quiet: boolean) {
  yesterday = picks.find ? { picks, quiet } : undefined;
}

export function clearYesterday() {
  yesterday = undefined;
}

export function start(picks: Yesterday = {}): State {
  return { ...picks, step: picks.find ? "morning" : "recall", looked: [] };
}

function offered<T extends object>(options: T, choice?: Choice): choice is Choice & keyof T {
  return choice !== undefined && Object.hasOwn(options, choice);
}

export function advance(state: State, choice?: Choice): State {
  const { step, looked, poster, ...picks } = state;
  // 2장을 거쳐 왔다면 문의 규칙이 있다. 3장을 바로 연 경우에만 찾기부터 다시 묻는다.
  if (step === "end") return start(picks.rule ? picks : undefined);
  if (step === "recall") return offered(finds, choice) ? start({ ...picks, find: choice }) : state;
  if (step === "outsiders") return { ...state, step: picks.find ?? "recall" };
  if (step === "look") {
    if (!offered(spots, choice) || looked.includes(choice) || looked.length >= 2) return state;
    return { ...state, step: choice, looked: [...looked, choice] };
  }
  if (step === "choose")
    return offered(posters, choice) ? { ...state, step: choice, poster: choice } : state;
  if (step === "app")
    return {
      ...state,
      step: picks.record === "erase" ? "erased" : picks.record ? "kept" : "minseo",
    };
  const next = lineAt(step).next ?? order[order.indexOf(step) + 1]!;
  return { ...state, step: next === "look" && looked.length === 2 ? "consent" : next };
}
