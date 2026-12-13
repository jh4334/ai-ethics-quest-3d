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
export type Spot = keyof typeof spots;
export type Rule = keyof typeof rules;

// 이어지는 줄은 위에서 아래로 읽는다. 갈림길 마지막에서만 돌아갈 곳을 적는다.
type Line = { text: string; who?: string; missed?: string; next?: "look" | "hall" };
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
  why: { who: "솔", text: "언니, 왜 말 안 해?" },
  silent: { text: "내 몸은 대답하지 않았다." },
  queue: { text: "문 앞에 줄이 생겼다. 나는 이제 교문이다." },
  look: { text: "문을 정하기 전에 두 곳만 볼 수 있다." },
  sol: { who: "화면", text: "체온 37.8도." },
  wet: { text: "우비 속까지 젖었다.", next: "look" },
  adult: { who: spots.adult, text: "아이 데리러 왔는데, 등록을 깜빡했네요." },
  missing: { who: "화면", text: "명단에 없음.", next: "look" },
  past: { who: "화면", text: "지난달. 명단에 없는 어른이 1학년을 데려가려 함." },
  then: { text: '그때도 "깜빡했어요"라고 했다. 그래서 이 규칙이 생겼다.', next: "look" },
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
  turn: { text: "우산을 쓴 어른이 돌아섰다." },
  bad: { who: "솔", text: "언니, 우리 나쁜 애들이야?" },
  outside: { text: "솔이는 비를 맞고 서 있다." },
  listLog: { text: "외부인 0명. 교문 안전.", missed: "문 밖에서 떨고 있는 1학년." },
  truck: { text: "급식 차가 들어올 때, 두 아이가 뒤를 따라 들어왔다." },
  fever: { who: "화면", text: "체온 38.9도.", next: "hall" },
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
  childLog: { text: "어른 0명. 교문 안전.", missed: "명단에 있는 6학년." },
  alone: { text: "급식 차가 들어올 때, 내 몸도 뒤를 따라 들어왔다.", next: "hall" },
  wait: { who: "화면", text: "한 선생님을 불렀습니다. 10분 걸립니다." },
  crowd: { text: "줄이 길어진다. 서른 명이 비를 맞는다." },
  teacher: { who: "한 선생님", text: "명단에는 없는데… 일단 들어와서 몸부터 말리자." },
  phone: { text: "우산을 쓴 어른은 전화를 받더니 돌아갔다." },
  waitLog: { text: "선생님 확인 1건. 처리 시간 12분.", missed: "비를 맞은 서른 명." },
  hot: { who: "화면", text: "체온 38.9도." },
  hall: { text: "8시 52분. 두 아이는 학교 안에 있다." },
  tomorrow: { text: "그리고 이 규칙은 내일도 쓰인다." },
  end: { text: "내가 정한 규칙" },
} as const satisfies Record<string, Line>;
export type Step = keyof typeof lines;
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
  why: [[0, "pair"]],
  silent: [[0, "still"]],
  queue: [[0, "wide"]],
  look: [[0, "wide"]],
  sol: [[0, "temperature"]],
  wet: [[0, "wet"]],
  adult: [[0, "adult"]],
  missing: [[0, "adult"]],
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
  turn: [[0, "leave"]],
  bad: [[0, "sol"]],
  outside: [[0, "pair"]],
  listLog: [[0, "listLog"]],
  truck: [[0, "truck"]],
  fever: [[0, "fever"]],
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
  childLog: [[0, "childLog"]],
  alone: [[0, "alone"]],
  wait: [[0, "wait"]],
  crowd: [[0, "crowd"]],
  teacher: [[0, "teacher"]],
  phone: [[0, "leave"]],
  waitLog: [[0, "waitLog"]],
  hot: [[0, "fever"]],
  hall: [[0, "hall"]],
  tomorrow: [[0, "empty"]],
  end: [[0, "finish"]],
} as const satisfies Record<Step, readonly [number, string][]>;
export type Cut = (typeof cuts)[Step][number][1];

export type State = { step: Step; looked: Spot[]; rule?: Rule; seen: Rule[] };
export const start: State = { step: "rain", looked: [], seen: [] };
export function advance(state: State, choice?: Spot | Rule): State {
  const { step, looked, seen } = state;
  if (step === "look") {
    if (!choice || !(choice in spots) || looked.includes(choice as Spot) || looked.length >= 2)
      return state;
    return { ...state, step: choice, looked: [...looked, choice as Spot] };
  }
  if (step === "choose" || step === "end") {
    if (!choice || !(choice in rules)) return state;
    const rule = choice as Rule;
    return { ...state, step: rule, rule, seen: seen.includes(rule) ? seen : [...seen, rule] };
  }
  const next = lineAt(step).next ?? order[order.indexOf(step) + 1]!;
  return { ...state, step: next === "look" && looked.length === 2 ? "know" : next };
}
