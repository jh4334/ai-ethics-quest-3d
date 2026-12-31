import { posters, type Poster, type State as ThirdState } from "./story3";

export const spots = {
  fragments: "조각 서랍",
  seojun: "서준",
  speaker: "복도 스피커",
  recording: "지난주 녹음",
};
export const labels = {
  made: '이어 붙인 소리에만 "만든 소리"라고 붙인다',
  all: "모든 소리에 어디서 온 소리인지 붙인다",
  once: "아침 첫 방송에서 한 번만 알린다",
};
export const calls = {
  splice: "목소리 조각을 이어 붙인다",
  old: "지난주 방송 녹음을 그대로 튼다",
  fact: "도트의 목소리로 사실만 말한다",
  teacher: "한 선생님께 전화를 넘긴다",
};
export type Spot = keyof typeof spots;
export type Label = keyof typeof labels;
export type Call = keyof typeof calls;
export type Choice = Poster | Spot | Label | Call;
type Yesterday = Pick<ThirdState, "rule" | "record" | "secret" | "find" | "poster">;
export type State = Yesterday & { step: Step; looked: Spot[]; label?: Label; call?: Call };
type Line = {
  text: string;
  hint?: string;
  who?: string;
  missed?: string;
  next?: Step | ((state: State) => Step);
};

// 포스터, 표시, 전화에 따라 달라지는 길에서만 다음 줄을 지정한다.
export const lines = {
  recall: { text: "어제 포스터를 낸 방법", hint: "3장에서 고른 것을 눌러 주세요." },
  morning: {
    text: "목요일 아침. 인쇄된 포스터가 복도에 붙었다.",
    next: ({ poster }) => poster ?? "recall",
  },
  dot: { text: "한 아이가 포스터를 보고 그림을 그린다." },
  drawing: { who: "아이", text: "도트 그림 따라 그리는 거야." },
  wing: { text: "그 아이의 반딧불도 날개 한쪽이 짧다.", next: "studio" },
  names: { who: "아이", text: "엄마한테 보여 줄 거야. 여기 내 이름!" },
  blank: { text: "스물아홉 이름 아래, 빈 줄이 그대로 있다." },
  question: { text: "누가 그 옆에 연필로 물음표를 그려 놓았다.", next: "studio" },
  original: { who: "아이", text: "그린 사람, 확인 안 됨… 누가 그렸지?" },
  noAnswer: { text: "아무도 대답하지 못한다." },
  whale: { text: "고래를 그린 아이가 그 앞을 빨리 지나간다.", next: "studio" },
  words: { text: "글자 옆에 누가 연필로 음표를 그려 넣었다." },
  choir: { who: "합창부 아이", text: "여기서 노래도 한단 말이야." },
  passing: { text: "지나가던 아이가 걸음을 멈추고 본다." },

  studio: { text: "방송실. 나는 여기서 아침마다 방송을 했다." },
  greeting: { who: "하루 목소리", text: "안녕하세요. 하루입니다." },
  jiwoo: { who: "지우", text: "하루? 하루 왔어?" },
  joined: { who: "서준", text: "아니, 내가 조각으로 붙여 본 거야. 진짜 같지?" },
  fooled: { who: "지우", text: "…진짜인 줄 알았어." },
  pieces: { who: "화면", text: "하루 목소리 조각 214개. 이어 붙일 수 있습니다." },
  cutUp: { text: "내가 방송에서 했던 말이 짧게짧게 잘려 있다." },
  myVoice: { text: "내 목소리다. 이걸로 말할 수 있을까?" },
  tryVoice: { text: '"저 여기 있어요" 하고 붙여 본다' },
  missing: { who: "화면", text: "'여기 있어요' 조각: 없음." },
  unheard: { text: "방송에서 한 적 없는 말은 여기에 없다." },

  look: { text: "두 곳만 볼 수 있다." },
  fragments: { who: "화면", text: "안녕하세요 41개. 괜찮아요 2개. 웃음 3개." },
  laugh: { text: "내가 웃은 것까지 있다.", next: "look" },
  seojun: { who: "서준", text: "하루가 안 와도 이걸로 방송할 수 있어!" },
  strange: { text: "나를 도와주려는 말이다. 그런데 이상하다.", next: "look" },
  speaker: { who: "화면", text: "하루 평균 안내 34번." },
  chatter: { text: "아이들은 떠들면서 그 밑을 지나간다.", next: "look" },
  recording: { who: "하루 목소리", text: "오늘 급식은 카레입니다." },
  bibimbap: { text: "진짜 내가 한 말이다. 오늘은 비빔밥이다.", next: "look" },

  listeners: { who: "지우", text: "듣는 사람은 모르잖아. 뭐라고 알려 줘야 하지 않아?" },
  labelPrompt: {
    who: "화면",
    text: "오늘 도트의 모든 소리에 적용합니다. 무엇을 붙일지 정해 주세요.",
  },
  chooseLabel: { text: "도트의 소리에 무엇을 붙일까?" },
  made: { who: "방송", text: "아침 안내입니다. 오늘도 맑습니다." },
  nothing: { text: "아무것도 붙지 않았다. 이어 붙인 소리가 아니니까.", next: "ring" },
  all: { who: "방송", text: "지금 안내. 오늘도 맑습니다." },
  newLabel: { who: "아이", text: "지금 안내? 새로 생겼네.", next: "ring" },
  once: { who: "방송", text: "오늘 도트의 소리에는 만든 소리와 옛 녹음이 섞여 있습니다." },
  listening: { text: "아이들이 걸음을 멈추고 듣는다." },
  late: { text: "방송이 끝난 뒤 한 아이가 뛰어 들어온다." },

  ring: { text: "전화가 온다. 도트가 받는다." },
  hello: { who: "할머니", text: "여보세요. 5학년 하루 할머니예요." },
  grandma: { text: "할머니다." },
  atSchool: { who: "할머니", text: "하루가 학교에서는 말을 좀 하나요?" },
  fourDays: { who: "할머니", text: "집에서는 목소리를 못 들은 지 나흘째예요." },
  hospital: { who: "할머니", text: "오늘 병원 가기 전에, 한 번만 들을 수 있을까요?" },
  tryCall: {
    text: '"할머니, 나 여기 있어!" 하고 말한다',
    next: ({ label }) => (label === "all" ? "unverifiedNotice" : "unverified"),
  },
  unverifiedNotice: {
    who: "도트",
    text: "지금 안내. 확인되지 않은 정보입니다.",
    next: "callPrompt",
  },
  unverified: { who: "도트", text: "확인되지 않은 정보입니다." },
  callPrompt: { who: "화면", text: "들려줄 소리를 정해 주세요." },
  chooseCall: { text: "할머니께 무엇을 들려 드릴까?" },

  splice: {
    text: "네 조각을 고른다. 도트가 숨소리까지 매끄럽게 잇는다.",
    next: ({ label }) => (label === "once" ? "spliceVoice" : "spliceNotice"),
  },
  spliceNotice: { who: "도트", text: "만든 소리입니다." },
  spliceVoice: {
    who: "하루 목소리",
    text: "안녕하세요. 하루입니다. 괜찮아요. 좋은 하루 보내세요.",
    next: ({ label }) => (label === "once" ? "glad" : "puzzle"),
  },
  puzzle: { who: "할머니", text: "…만든 소리라고요? 그래도 우리 하루 목소리네." },
  linger: { text: "할머니는 전화를 얼른 끊지 않으신다.", next: "spliceLog" },
  glad: { who: "할머니", text: "아이고, 하루야! 학교에서는 말을 하는구나." },
  notMine: { text: "내 목소리다. 그런데 나는 그렇게 말한 적이 없다." },
  spliceLog: {
    who: "기록",
    text: "전화 응답. 이어 붙인 소리 1번.",
    missed: "그 말을 들은 할머니의 저녁.",
    next: "lunch",
  },

  oldNotice: { who: "도트", text: "녹음, 11월 3일." },
  old: {
    who: "하루 목소리",
    text: "하루입니다. 오늘 급식은 카레입니다. 좋은 하루 보내세요.",
    next: ({ label }) => (label === "all" ? "howToday" : "lastWeek"),
  },
  howToday: { who: "할머니", text: "지난주 거구나. 그럼 오늘은 어땠어요?", next: "notToday" },
  lastWeek: { who: "할머니", text: "하루네! …그런데 카레는 지난주에 먹었다던데." },
  today: { who: "할머니", text: "이게 오늘 한 말이에요?" },
  notToday: { text: "진짜 내가 한 말이다. 오늘 한 말은 아니다." },
  oldLog: {
    who: "기록",
    text: "전화 응답. 지난 녹음 1번.",
    missed: "할머니가 궁금하던 오늘.",
    next: "lunch",
  },

  factNotice: {
    who: "도트",
    text: "지금 안내. 하루 학생은 학교에 있습니다. 체온 정상.",
    next: "temperature",
  },
  fact: { who: "도트", text: "하루 학생은 학교에 있습니다. 체온 정상." },
  temperature: { who: "할머니", text: "열은 없군요. 다행이다." },
  someone: { who: "할머니", text: "그런데 오늘 하루를 본 분 좀 바꿔 줘요." },
  true: { text: "틀린 말은 하나도 없었다. 할머니는 사람의 말이 듣고 싶으시다." },
  factLog: {
    who: "기록",
    text: "전화 응답. 사실 안내.",
    missed: "할머니가 정말 묻고 싶던 것.",
    next: "lunch",
  },

  teacher: { who: "화면", text: "수업 중. 40분 뒤 연결합니다." },
  waiting: { text: "할머니가 전화기 앞에 반듯이 앉아 계신다." },
  sunlight: { who: "한 선생님", text: "아직 말은 안 해요. 오늘은 창가에서 한참 햇볕을 쬐었어요." },
  thankYou: { who: "할머니", text: "그랬군요. 봐 주셔서 고마워요." },
  noVoice: { text: "할머니는 내 목소리를 듣지 못하셨다." },
  teacherLog: { who: "기록", text: "전화 연결. 기다린 시간 40분.", missed: "전화기 앞의 40분." },

  lunch: {
    text: "점심. 방송부가 지난 방송을 하나 튼다. 점심마다 하는 일이다.",
    next: ({ label }) => (label === "all" ? "lunchNotice" : "curry"),
  },
  curry: {
    who: "하루 목소리",
    text: "오늘 급식은 카레입니다.",
    next: ({ label }) => (label === "once" ? "oldNews" : "cheer"),
  },
  cheer: { who: "아이", text: "앗싸, 카레다!" },
  line: { text: "급식실 앞에서 줄이 엉킨다. 오늘은 비빔밥이다." },
  unlabeled: { text: "진짜 녹음이라서 아무것도 붙지 않았다.", next: "afternoon" },
  lunchNotice: { who: "도트", text: "녹음, 11월 3일." },
  curryDated: { who: "하루 목소리", text: "오늘 급식은 카레입니다." },
  lastWeekLunch: { who: "아이", text: "지난주 거네." },
  water: { who: "방송", text: "지금 안내. 물을 잠가 주세요." },
  again: { who: "아이", text: "또 나온다." },
  count: { text: "오늘 스물아홉 번째다.", next: "afternoon" },
  oldNews: { who: "아이", text: "이거 옛날 녹음 아냐? 아침에 그랬잖아." },
  missed: { who: "늦게 온 아이", text: "아침에 뭐라고 했는데? 나 못 들었어." },
  stairs: { who: "방송", text: "계단에 물이 있습니다." },
  stop: { text: "군말이 없다. 뛰던 아이가 딱 멈춘다." },

  afternoon: { who: "서준", text: "내일 아침에 틀 연습 안내부터 만들어야지." },
  noMorning: { who: "화면", text: "'아침' 조각: 없음." },
  preview: { who: "서준", text: "'아침'이 없네. 내일 틀 거니까 '오늘'로 한번 들어 보자." },
  buttons: { text: "단추가 나란히 있다. '들어 보기', '내보내기'." },
  press: {
    text: "손가락이 옆 단추를 눌렀다.",
    next: ({ label }) => (label === "once" ? "rehearsal" : "madeNotice"),
  },
  madeNotice: { who: "도트", text: "만든 소리입니다." },
  rehearsal: { who: "하루 목소리", text: "하루입니다. 오늘 축제 연습은 없습니다." },
  silence: { text: "온 학교에 내 목소리가 나간다." },
  never: {
    text: "나는 그런 말을 한 적이 없다.",
    next: (state) => (state.call === "splice" ? "iDid" : bags(state)),
  },
  iDid: { text: "아침에는 내가 그렇게 했다.", next: bags },
  madeBags: { who: "아이", text: "만든 소리래. 진짜 없는 거 맞아?" },
  ask: { text: "몇 명이 가방을 메다 말고 선생님께 물으러 간다.", next: "gate" },
  allBags: { who: "아이", text: "연습 없대! 집에 가자!" },
  ignored: { text: "앞에 붙은 말은 아무도 듣지 않았다. 종일 듣던 말이다.", next: "gate" },
  onceBags: { who: "아이", text: "이것도 만든 거 아냐?" },
  familiar: { who: "다른 아이", text: "몰라. 하루 목소리 맞잖아." },

  gate: {
    text: "세 반이 교문을 나선다.",
    next: ({ label }) => (label === "made" ? "five" : label === "all" ? "fifteen" : "twenty"),
  },
  five: { text: "5분 뒤.", next: "schedule" },
  fifteen: { text: "15분 뒤.", next: "schedule" },
  twenty: { text: "20분 뒤." },
  schedule: { who: "지우", text: "이상해. 일정표에는 오늘 세 시랬어." },
  search: { who: "지우", text: "오늘 녹음한 방송도 찾아보자." },
  none: { who: "서준", text: "하루가 오늘 녹음한 건 없어." },
  sorry: { who: "서준", text: "…제가 잘못 눌렀어요. 들어 보기인 줄 알았어요." },
  thanks: { who: "한 선생님", text: "말해 줘서 고마워. 같이 바로잡자." },
  correction: { who: "방송", text: "오늘 세 시 연습은 그대로 합니다." },
  clip: { text: '누가 찍은 영상이 단체방에서 돈다. "오늘 축제 연습은 없습니다"부터 시작한다.' },
  auditorium: {
    who: "아이",
    text: "그런데 왜 다들 강당에 있어?",
    next: ({ label }) => (label === "made" ? "madeLog" : label === "all" ? "allLog" : "onceLog"),
  },
  madeLog: {
    who: "기록",
    text: "잘못 나간 방송 1번. 바로잡음.",
    missed: "표시 없이 나간 지난주 카레.",
    next: "evening",
  },
  allLog: {
    who: "기록",
    text: "잘못 나간 방송 1번. 바로잡음.",
    missed: "표시를 흘려들은 귀.",
    next: "evening",
  },
  onceLog: {
    who: "기록",
    text: "잘못 나간 방송 1번. 바로잡음.",
    missed: "아침 방송을 못 들은 사람.",
  },

  evening: { text: "여기서부터는 내가 보지 못한 저녁이다." },
  home: { text: "병원에서는 오늘도 몸에 이상이 없다고 했다.", next: conversation },
  heard: { who: "할머니", text: "만든 소리라도, 네 목소리 들으니 좋더라.", next: "still" },
  thought: { who: "할머니", text: "아침에는 네가 괜찮다고 한 줄 알았는데…" },
  sol: { who: "솔", text: "할머니, 오늘 학교에서 만든 목소리가 나왔대." },
  also: { who: "할머니", text: "…그럼 아침에 그것도?", next: "still" },
  taste: { who: "할머니", text: "지난주 카레는 맛있었니?", next: "still" },
  when: { who: "할머니", text: "아까 그 카레 얘기, 지난주 얘기였니?", next: "still" },
  meal: { who: "할머니", text: "열은 없다더라. 밥은 먹었고?", next: "still" },
  window: { who: "할머니", text: "오늘 창가에 앉아 있었다며. 햇볕이 좋았겠구나." },
  still: { text: "내 몸은 대답하지 않는다." },
  drawer: { text: "할머니가 서랍을 여신다. 봉투가 하나 있다." },
  envelope: { text: '봉투 겉에 할머니 글씨. "하루 학교, 중요. 11월 4일 냄."' },
  extra: { who: "할머니", text: "잊을까 봐 한 장 더 써 뒀지." },
  found: { who: "솔", text: "할머니, 이거 선생님이 찾는 거야?" },
  night: { text: "불 꺼진 학교 복도. 도트의 화면만 켜져 있다." },
  tomorrow: { who: "화면", text: "다음 정리: 내일 17시 17분." },
  end: { text: "4장 끝" },
} as const satisfies Record<Step, Line>;

export const cuts = {
  recall: [[0, "recall"]],
  morning: [[0, "morning"]],
  dot: [[0, "kidDraw"]],
  drawing: [[0, "drawing"]],
  wing: [[0, "wing"]],
  names: [[0, "morning"]],
  blank: [[0, "namesBlank"]],
  question: [[0, "namesQuestion"]],
  original: [[0, "morning"]],
  noAnswer: [[0, "morning"]],
  whale: [[0, "whalePass"]],
  words: [[0, "wordsNote"]],
  choir: [[0, "wordsNote"]],
  passing: [[0, "posterChild"]],
  studio: [[0, "studio"]],
  greeting: [[0, "chair"]],
  jiwoo: [[0, "jiwooTurn"]],
  joined: [[0, "seojun"]],
  fooled: [[0, "studioJiwoo"]],
  pieces: [[0, "pieces"]],
  cutUp: [[0, "piecesNear"]],
  myVoice: [[0, "glass"]],
  tryVoice: [[0, "pieces"]],
  missing: [[0, "piecesBack"]],
  unheard: [[0, "glass"]],
  look: [[0, "look"]],
  fragments: [[0, "pieces"]],
  laugh: [[0, "pieces"]],
  seojun: [[0, "seojun"]],
  strange: [[0, "glass"]],
  speaker: [[0, "speaker"]],
  chatter: [[0, "speakerLow"]],
  recording: [[0, "wave"]],
  bibimbap: [[0, "wave"]],
  listeners: [[0, "studioJiwooFocus"]],
  labelPrompt: [[0, "blankLabel"]],
  chooseLabel: [[0, "chooseLabel"]],
  made: [[0, "speaker"]],
  nothing: [[0, "speaker"]],
  all: [[0, "liveSpeaker"]],
  newLabel: [[0, "hallPass"]],
  once: [[0, "speaker"]],
  listening: [[0, "hallOff"]],
  late: [[0, "running"]],
  ring: [[0, "phoneRing"]],
  hello: [[0, "phoneTalk"]],
  grandma: [[0, "glass"]],
  atSchool: [[0, "grandmaPhone"]],
  fourDays: [[0, "grandmaPhone"]],
  hospital: [[0, "grandmaNear"]],
  tryCall: [[0, "glass"]],
  unverifiedNotice: [[0, "livePhone"]],
  unverified: [[0, "phone"]],
  callPrompt: [[0, "phone"]],
  chooseCall: [[0, "chooseCall"]],
  splice: [[0, "splice"]],
  spliceNotice: [[0, "madeWave"]],
  spliceVoice: [[0, "wave"]],
  puzzle: [[0, "grandmaPuzzle"]],
  linger: [[0, "grandmaPuzzle"]],
  glad: [[0, "grandmaGlad"]],
  notMine: [[0, "glass"]],
  spliceLog: [[0, "spliceLog"]],
  oldNotice: [[0, "oldWave"]],
  old: [[0, "wave"]],
  howToday: [[0, "grandmaPhone"]],
  lastWeek: [[0, "grandmaGlad"]],
  today: [[0, "grandmaPuzzle"]],
  notToday: [[0, "glass"]],
  oldLog: [[0, "oldLog"]],
  factNotice: [[0, "livePhone"]],
  fact: [[0, "phone"]],
  temperature: [[0, "grandmaPhone"]],
  someone: [[0, "grandmaPhone"]],
  true: [[0, "glass"]],
  factLog: [[0, "factLog"]],
  teacher: [[0, "phone"]],
  waiting: [[0, "grandmaWait"]],
  sunlight: [[0, "teacherPhone"]],
  thankYou: [[0, "grandmaPhone"]],
  noVoice: [[0, "glass"]],
  teacherLog: [[0, "teacherLog"]],
  lunch: [[0, "speaker"]],
  curry: [[0, "speakerNear"]],
  cheer: [[0, "lunchLine"]],
  line: [[0, "lunchLine"]],
  unlabeled: [[0, "glass"]],
  lunchNotice: [[0, "oldSpeaker"]],
  curryDated: [[0, "speaker"]],
  lastWeekLunch: [[0, "hallPass"]],
  water: [[0, "liveSpeaker"]],
  again: [[0, "hallPass"]],
  count: [[0, "speakerLow"]],
  oldNews: [[0, "hallPass"]],
  missed: [[0, "hallPass"]],
  stairs: [[0, "speaker"]],
  stop: [[0, "stopped"]],
  afternoon: [[0, "seojun"]],
  noMorning: [[0, "pieces"]],
  preview: [[0, "studioSeojun"]],
  buttons: [[0, "buttons"]],
  press: [[0, "press"]],
  madeNotice: [[0, "madeSpeaker"]],
  rehearsal: [[0, "speakerNear"]],
  silence: [[0, "hall"]],
  never: [[0, "glassNear"]],
  iDid: [[0, "glassStill"]],
  madeBags: [[0, "bags"]],
  ask: [[0, "bags"]],
  allBags: [[0, "bags"]],
  ignored: [[0, "speaker"]],
  onceBags: [[0, "bags"]],
  familiar: [[0, "bags"]],
  gate: [[0, "gate"]],
  five: [[0, "hall"]],
  fifteen: [[0, "hall"]],
  twenty: [[0, "hall"]],
  schedule: [[0, "jiwooThink"]],
  search: [[0, "jiwooThinkClear"]],
  none: [[0, "seojunWorry"]],
  sorry: [[0, "sorry"]],
  thanks: [[0, "thanks"]],
  correction: [[0, "speaker"]],
  clip: [[0, "clip"]],
  auditorium: [[0, "clip"]],
  madeLog: [[0, "broadcastLog"]],
  allLog: [[0, "broadcastLog"]],
  onceLog: [[0, "broadcastLog"]],
  evening: [[0, "eveningFade"]],
  home: [[0, "evening"]],
  heard: [[0, "family"]],
  thought: [[0, "grandma"]],
  sol: [[0, "sol"]],
  also: [[0, "grandma"]],
  taste: [[0, "family"]],
  when: [[0, "family"]],
  meal: [[0, "family"]],
  window: [[0, "family"]],
  still: [[0, "haru"]],
  drawer: [[0, "drawer"]],
  envelope: [[0, "envelope"]],
  extra: [[0, "envelope"]],
  found: [[0, "sol"]],
  night: [[0, "hallNight"]],
  tomorrow: [[0, "tomorrow"]],
  end: [[0, "end"]],
} as const satisfies Record<string, readonly [number, string][]>;
export type Step = keyof typeof cuts;
export type Cut = (typeof cuts)[Step][number][1];
const order = Object.keys(lines) as Step[];
export function lineAt(step: Step): Line {
  return lines[step];
}

function bags({ label }: State): Step {
  return label === "made" ? "madeBags" : label === "all" ? "allBags" : "onceBags";
}

function conversation({ label, call }: State): Step {
  if (call === "splice") return label === "once" ? "thought" : "heard";
  if (call === "old") return label === "all" ? "taste" : "when";
  return call === "fact" ? "meal" : "window";
}

// 3장에서 직접 넘어올 때만 포스터와 앞서 고른 항목을 담는다.
export let yesterday: { picks: Yesterday; quiet: boolean } | undefined;
export function remember({ step, looked, ...picks }: ThirdState, quiet: boolean) {
  yesterday = picks.poster ? { picks, quiet } : undefined;
}

export function clearYesterday() {
  yesterday = undefined;
}

export function start(picks: Yesterday = {}): State {
  return { ...picks, step: picks.poster ? "morning" : "recall", looked: [] };
}

function offered<T extends object>(options: T, choice?: Choice): choice is Choice & keyof T {
  return choice !== undefined && Object.hasOwn(options, choice);
}

export function advance(state: State, choice?: Choice): State {
  const { step, looked, label, call, ...picks } = state;
  if (step === "end") return start(picks.find ? picks : undefined);
  if (step === "recall")
    return offered(posters, choice) ? start({ ...picks, poster: choice }) : state;
  if (step === "look") {
    if (!offered(spots, choice) || looked.includes(choice) || looked.length >= 2) return state;
    return { ...state, step: choice, looked: [...looked, choice] };
  }
  if (step === "chooseLabel")
    return offered(labels, choice) ? { ...state, step: choice, label: choice } : state;
  if (step === "chooseCall") {
    if (!offered(calls, choice)) return state;
    const notice = label === "all" && (choice === "old" || choice === "fact");
    const first = notice ? (choice === "old" ? "oldNotice" : "factNotice") : choice;
    return { ...state, step: first, call: choice };
  }
  const jump = lineAt(step).next;
  const next = typeof jump === "function" ? jump(state) : (jump ?? order[order.indexOf(step) + 1]!);
  return { ...state, step: next === "look" && looked.length === 2 ? "listeners" : next };
}
