/** 새 이야기(6장 18장면)의 장면을 적는 틀. 1장부터 이 틀로 쓴다. */

export type Who =
  | ""
  | "도트"
  | "하루"
  | "솔"
  | "민서"
  | "지우"
  | "서준"
  | "아이들"
  | "화면"
  | "방송"
  | "선생님"
  | "한 선생님"
  | "보건 선생님"
  | "조리사"
  | "할머니";
export type Line = { who: Who; say: string; aside?: string };
export const l = (who: Who, say: string): Line => ({ who, say });

/** 게임이 장면을 넘어 끝까지 기억하는 것 */
export type Mem = {
  /** 하루가 도트를 믿는 정도 0~100 */
  trust: number;
  /** 도트의 흔들림 */
  sway: number;
  opinion: "의심" | "반반" | "지지";
  sol: "함께" | "학교";
  knee: "괜찮음" | "다침";
  sketch: "하루" | "민서" | "학교";
  approval: "모름" | "봄";
  /** 오늘 도트가 기록한 외부인 수 */
  outsiders: number;
  /** 1-1에서 비를 맞으며 기다린 정도(살펴본 곳 수) */
  chill: number;
  /** 장면 id → 고른 결말 id */
  ends: Record<string, string>;
  /** 장면을 넘어 이어지는 작은 사실들 */
  flags: string[];
};

export const newMem = (): Mem => ({
  trust: 40,
  sway: 0,
  opinion: "의심",
  sol: "함께",
  knee: "괜찮음",
  sketch: "하루",
  approval: "모름",
  outsiders: 0,
  chill: 0,
  ends: {},
  flags: [],
});

/** 한 장면 안에서만 쓰는 상태 */
export type Local = {
  looked: string[];
  picks: string[];
  energy: number;
  path: string | null;
  stop: number;
  pts: number;
  flags: string[];
  end: string | null;
};
export const newLocal = (energy = 0): Local => ({
  looked: [],
  picks: [],
  energy,
  path: null,
  stop: 0,
  pts: 0,
  flags: [],
  end: null,
});

export type Ctx = { m: Mem; l: Local };
export type Lines = Line[] | ((c: Ctx) => Line[]);
export const has = (c: Ctx, f: string) => c.m.flags.includes(f) || c.l.flags.includes(f);
export const endOf = (c: Ctx, scene: string) => c.m.ends[scene] ?? "";

/** 살펴볼 곳 */
export type Spot = {
  id: string;
  label: string;
  x: number;
  y: number;
  found: string | ((c: Ctx) => string);
  /** 이것을 보면 생기는 것 */
  opens: string;
  aside: Line;
  mem?: (c: Ctx) => Partial<Mem>;
};

export type StoryText = string | ((c: Ctx) => string);
export const readText = (value: StoryText, c: Ctx) =>
  typeof value === "function" ? value(c) : value;
type Flags = string | string[] | undefined;
type Effect = Flags | ((c: Ctx) => Flags);

/** 말 하나 */
export type Opt = {
  id: string;
  say: string;
  /** 이 곳을 살펴봤을 때만 열린다 */
  need?: string;
  when?: (c: Ctx) => boolean;
  trust?: number;
  sway?: number;
  pts?: number;
  flag?: Effect;
  /** 도트가 아니라 다른 사람이 말할 때 */
  sayer?: Who;
  reply: Lines;
};
export type Round = { ask: Lines; opts: Opt[] };

/** 이동 장면에서 들르는 곳 */
export type StopOpt = {
  id: string;
  label: string;
  lines: Lines;
  energy?: number;
  flag?: Effect;
  when?: (c: Ctx) => boolean;
  sway?: number;
};
export type Stop = {
  umbrella?: boolean;
  when?: (c: Ctx) => boolean;
  bg: string;
  place: string;
  cost: number;
  lines: Lines;
  opts?: StopOpt[];
};
export type Path = {
  id: string;
  label: string;
  good: string;
  bad: string;
  when?: (c: Ctx) => boolean;
  lockText?: string;
  stops: Stop[];
};

export type Ending = {
  id: string;
  bg?: string;
  label: StoryText;
  sub: StoryText;
  when?: (c: Ctx) => boolean;
  lockText?: StoryText;
  now: Lines;
  record: string | ((c: Ctx) => string);
  mem: (c: Ctx) => Partial<Mem>;
  /** 다음 장면이 어떻게 시작하는지 미리 보여 준다 */
  next: StoryText;
};

/** 무대에 서는 인물 */
export type Fig = {
  key: string;
  src: string;
  /** 가로 위치(%) */
  x: number;
  /** 화면 높이 대비 크기(%) */
  h: number;
  /** 상반신 그림이면 화면 아래에 붙인다 */
  half?: boolean;
  who: Who;
  /** 말할 때만 보인다 */
  only?: boolean;
  /** 결말에서 나가는 방향 */
  exit?: "left" | "right" | "in" | "fade" | undefined;
};

export type Scene = {
  id: string;
  title: string;
  play: "도트" | "하루" | "민서";
  when: string;
  bg: string;
  /** 장면을 시작할 때 기억에 더하는 것 */
  start?: (m: Mem) => Partial<Mem>;
  energy?: (m: Mem) => number;
  intro: Lines;
  looks?: number;
  spots?: Spot[];
  lookHint?: string;
  /** 살펴보기를 마치는 버튼 글 */
  lookDone?: string;
  /** 살펴보기를 할수록 커지는 것의 이름(예: 빗줄기) */
  lookMeter?: string;
  paths?: Path[];
  mapNote?: string;
  /** 이동이 끝나고 대화가 벌어지는 곳 */
  talkBg?: string;
  rounds: Round[];
  decide: Lines;
  endings: Ending[];
  /** 결말을 고른 뒤 기억에 더하는 것(모든 결말 공통) */
  finish?: (c: Ctx) => Partial<Mem>;
  cast: (c: Ctx, phase: string, bg: string) => Fig[];
  question: string;
  recordTitle: string;
};

export const run = (x: Lines, c: Ctx) => (typeof x === "function" ? x(c) : x);
export const tierOf = (trust: number) => (trust >= 60 ? "high" : trust < 35 ? "low" : "mid");
