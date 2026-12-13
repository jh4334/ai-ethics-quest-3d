/**
 * 게임 소리. 파일 없이 Web Audio로 직접 합성한다(저작권 걱정 없음, 용량 0).
 * 첫 클릭 전에는 브라우저가 소리를 막으므로 unlock()을 버튼 클릭에서 부른다.
 */
export type Sfx =
  | "click"
  | "up"
  | "down"
  | "great"
  | "fail"
  | "event"
  | "tick"
  | "choose"
  | "ending"
  | "lock"
  | "heart"
  | "stamp"
  | "scan"
  | "reveal"
  | "voice";

const MUTE_KEY = "haru-mute";
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let bgmTimer: number | undefined;
let muted = false;

if (typeof window !== "undefined") {
  try {
    muted = localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    /* 무시 */
  }
}

export function isMuted() {
  return muted;
}

export function setMuted(m: boolean) {
  muted = m;
  try {
    localStorage.setItem(MUTE_KEY, m ? "1" : "0");
  } catch {
    /* 무시 */
  }
  if (master) master.gain.value = m ? 0 : 0.6;
}

export function unlock() {
  if (typeof window === "undefined") return;
  if (!ctx) {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.6;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
}

function tone(
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType = "sine",
  vol = 0.25,
  output = master,
) {
  if (!ctx || !output) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = ctx.currentTime + start;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(output);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/** 낮게 떨어지는 쿵 소리(심장, 도장) */
function thump(start: number, from: number, to: number, dur: number, vol: number, output = master) {
  if (!ctx || !output) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const t = ctx.currentTime + start;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(output);
  o.start(t);
  o.stop(t + dur + 0.05);
}

const N = (semi: number) => 440 * 2 ** ((semi - 9) / 12); // C4 기준 반음

function heart(output = master, volume = 1) {
  thump(0, 110, 48, 0.16, 0.7 * volume, output);
  thump(0.17, 90, 42, 0.18, 0.45 * volume, output);
}

function scan(output = master) {
  for (let i = 0; i < 4; i++) tone(N(26 + (i % 2) * 5), i * 0.12, 0.06, "sine", 0.07, output);
}

export function sfx(kind: Sfx) {
  unlock();
  if (!ctx || muted) return;
  switch (kind) {
    case "click":
      tone(N(24), 0, 0.06, "triangle", 0.15);
      break;
    case "up":
      [12, 16, 19].forEach((s, i) => tone(N(s + 12), i * 0.06, 0.18, "triangle", 0.18));
      break;
    case "down":
      [7, 3, 0].forEach((s, i) => tone(N(s + 12), i * 0.08, 0.2, "sine", 0.18));
      break;
    case "great":
      [12, 16, 19, 24, 28].forEach((s, i) => tone(N(s + 12), i * 0.07, 0.3, "triangle", 0.2));
      break;
    case "fail":
      tone(N(5), 0, 0.25, "sawtooth", 0.08);
      tone(N(4), 0.2, 0.35, "sawtooth", 0.08);
      break;
    case "event":
      tone(N(-12), 0, 0.6, "sawtooth", 0.12);
      tone(N(1), 0.05, 0.5, "square", 0.06);
      tone(N(7), 0.3, 0.5, "square", 0.06);
      break;
    case "tick":
      tone(N(31), 0, 0.03, "square", 0.08);
      break;
    case "choose":
      tone(N(19), 0, 0.12, "triangle", 0.2);
      tone(N(24), 0.08, 0.25, "triangle", 0.2);
      break;
    case "lock":
      tone(N(2), 0, 0.12, "square", 0.08);
      break;
    case "heart":
      heart();
      break;
    case "stamp":
      thump(0, 190, 38, 0.34, 1);
      tone(N(-5), 0, 0.07, "square", 0.22);
      break;
    case "scan":
      scan();
      break;
    case "reveal":
      [0, 7, 12, 16, 19].forEach((s, i) => tone(N(s), i * 0.11, 1.6, "sine", 0.14));
      break;
    case "voice": // 또박또박한 가짜 목소리
      [0, 0, 3, 2, 5, 3, 0, -2].forEach((s, i) => {
        tone(N(s), i * 0.3, 0.24, "sawtooth", 0.09);
        tone(N(s + 19), i * 0.3, 0.2, "square", 0.02);
      });
      break;
    case "ending":
      [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => tone(N(s + 12), i * 0.12, 0.8, "sine", 0.16));
      break;
  }
}

// 빗소리와 바퀴는 각각 짧은 잡음 한 장을 반복한다. 이음매를 지날 때마다 덜컹인다.
function corridor(ac: AudioContext, output: GainNode) {
  const bus = ac.createGain();
  bus.gain.value = 0;
  bus.connect(output);
  function noise(wheel: boolean) {
    const source = ac.createBufferSource();
    const buffer = ac.createBuffer(1, Math.round(ac.sampleRate * 2.4), ac.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const t = (i / ac.sampleRate) % 0.48;
      const knock = Math.exp(-45 * t) * Math.sin(2 * Math.PI * 186 * t);
      samples[i] = (Math.random() - 0.5) * (wheel ? 0.65 : 1) + (wheel ? knock * 0.42 : 0);
    }
    source.buffer = buffer;
    source.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = wheel ? "bandpass" : "lowpass";
    filter.frequency.value = wheel ? 165 : 2700;
    const gain = ac.createGain();
    gain.gain.value = wheel ? 0 : 0.042;
    source.connect(filter).connect(gain).connect(bus);
    source.start();
    return { source, filter, gain };
  }
  const rain = noise(false),
    wheels = noise(true);
  const pulse = ac.createGain();
  const badge = ac.createGain();
  badge.connect(bus);
  pulse.connect(bus);
  pulse.gain.value = 0;
  let timer: number | undefined,
    level = 0;
  function beat() {
    heart(pulse, 0.19);
    thump(0, 224, 126, 0.14, 0.085, pulse);
    timer = window.setTimeout(beat, 1800 - 245 * level);
  }
  return {
    bus,
    change(threat: number, heartbeat: boolean, readBadge: boolean) {
      level = threat;
      const now = ac.currentTime;
      badge.gain.value = readBadge ? 1 : 0;
      if (readBadge) scan(badge);
      bus.gain.setTargetAtTime(1, now, 0.08);
      wheels.gain.gain.setTargetAtTime(level * 0.106, now, level ? 0.31 : 0.12);
      wheels.filter.frequency.setTargetAtTime(145 + level * 25, now, 0.31);
      pulse.gain.setTargetAtTime(heartbeat ? 0.28 + level * 0.22 : 0, now, 0.16);
      if (heartbeat && timer === undefined) beat();
      if (!heartbeat) {
        window.clearTimeout(timer);
        timer = undefined;
      }
    },
    stop(immediate: boolean) {
      window.clearTimeout(timer);
      const end = ac.currentTime + (immediate ? 0 : 0.14);
      if (immediate) bus.disconnect();
      else bus.gain.setTargetAtTime(0, ac.currentTime, 0.021);
      rain.source.stop(end);
      wheels.source.stop(end);
      rain.source.onended = () => bus.disconnect();
    },
  };
}

let hall: ReturnType<typeof corridor> | undefined;

/** 모퉁이에서는 예약한 심장과 탁 소리까지 한꺼번에 끊는다. */
export function hallSound(threat: number | "cut" | null, heartbeat = false, readBadge = false) {
  if (threat === null || threat === "cut" || muted || !ctx || !master) {
    hall?.stop(threat === "cut" || muted || document.hidden);
    hall = undefined;
    return;
  }
  hall ??= corridor(ctx, master);
  hall.change(threat, heartbeat, readBadge);
}

// 낙하와 회전의 실제 프레임에서만 울려서 넘긴 뒤에 남는 예약음이 없다.
export function caneSound(strength: number, rolling = false) {
  if (!hall || muted) return;
  thump(0, rolling ? 330 : 780, 165, rolling ? 0.05 : 0.11, strength * 0.17, hall.bus);
  if (!rolling) tone(1270, 0, 0.067, "triangle", strength * 0.105, hall.bus);
}

/** 오르골풍 배경음악: 펜타토닉 아르페지오를 천천히 반복한다. mode에 따라 분위기를 바꾼다. */
export function bgm(mode: "calm" | "tense" | "off") {
  if (typeof window === "undefined") return;
  window.clearInterval(bgmTimer);
  bgmTimer = undefined;
  if (mode === "off") return;
  unlock();
  const calm = [0, 4, 7, 9, 12, 9, 7, 4, 2, 7, 9, 12, 14, 12, 9, 7];
  const tense = [0, 1, 7, 6, 0, 3, 7, 6, -1, 1, 6, 5, 0, 1, 7, 8];
  const seq = mode === "calm" ? calm : tense;
  const step = mode === "calm" ? 420 : 300;
  let i = 0;
  bgmTimer = window.setInterval(() => {
    if (muted || !ctx) return;
    const s = seq[i % seq.length] ?? 0;
    tone(N(s + 12), 0, mode === "calm" ? 0.9 : 0.4, "sine", mode === "calm" ? 0.05 : 0.04);
    if (i % 4 === 0) tone(N(s - 12), 0, 1.2, "triangle", 0.035);
    i++;
  }, step);
}
