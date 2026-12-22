import { lineAt, lines, cuts, historySteps, type Step } from "./story";
import { cuts as cuts2, lineAt as lineAt2, type Step as Step2 } from "./story2";
import { lineAt as lineAt3, type Step as Step3 } from "./story3";
import { cuts as cuts4, lineAt as lineAt4, type Step as Step4 } from "./story4";
import type { Step as Step5 } from "./story5";
import type { State as State6 } from "./story6";
import { doors } from "./layout";

const order = Object.keys(lines) as Step[];

// 소리가 바뀌는 도중에 줄을 넘겨도 현재 음량에서 이어 간다.
function hold(param: AudioParam, now: number) {
  if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now);
  else {
    const value = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(value, now);
  }
}

// 이 장의 소리만 한 묶음으로 다룬다. 음소거와 진행 상태를 기기에 쓰지 않는다.
export function soundtrack() {
  const ac = new AudioContext();
  const master = ac.createGain();
  master.gain.value = 1.44;
  master.connect(ac.destination);
  const buffer = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++)
    data[i] =
      (Math.random() - 0.5) * (0.84 + 0.16 * Math.cos(((2 * Math.PI * i) / data.length) * 7));
  function noise(output: GainNode, hz: number) {
    const source = ac.createBufferSource(),
      filter = ac.createBiquadFilter();
    source.buffer = buffer;
    source.loop = true;
    filter.type = "lowpass";
    filter.frequency.value = hz;
    source.connect(filter).connect(output);
    return { source, filter };
  }
  const rain = ac.createGain();
  rain.gain.value = 0;
  rain.connect(master);
  const weather = noise(rain, 3800);
  weather.source.start();
  // 복도에 들어간 두 줄 사이에서 바퀴가 끊기지 않게 한다.
  const wheels = ac.createGain(),
    murmur = ac.createGain();
  for (const g of [wheels, murmur]) {
    g.gain.value = 0;
    g.connect(master);
  }
  const motor = ac.createOscillator(),
    hum = ac.createGain();
  motor.frequency.value = 107;
  hum.gain.value = 0.022;
  motor.connect(hum).connect(wheels);
  motor.start();
  // 말소리 없이 서로 다른 높이의 잡음을 겹쳐 먼 곳의 웅성임을 만든다.
  for (const hz of [154, 305, 470, 720]) {
    const wheel = hz === 154;
    const { source, filter } = noise(wheel ? wheels : murmur, hz);
    filter.type = "bandpass";
    filter.Q.value = wheel ? 1.6 : 7;
    source.playbackRate.value = wheel ? 0.73 : 0.66 + hz / 1000;
    source.start();
  }
  let bus = ac.createGain();
  const pending = new Set<AudioScheduledSourceNode>();
  // 다음 줄에 들어갈 때 앞줄의 예약을 거두고 모든 장에서 같은 안내음을 쓴다.
  function begin(chapter: 1 | 2 | 3 | 4 | 5 | 6) {
    const now = ac.currentTime;
    bus.gain.setTargetAtTime(0, now, 0.012);
    for (const source of pending) source.stop(now + 0.065);
    pending.clear();
    bus = ac.createGain();
    bus.connect(master);
    function envelope(
      source: AudioScheduledSourceNode,
      g: GainNode,
      start: number,
      duration: number,
      volume: number,
      rise: number,
    ) {
      const time = now + start;
      // 3장부터는 예약 시각이 한 샘플 어긋나도 첫 소리가 튀지 않도록 미리 0으로 둔다.
      if (chapter >= 3) g.gain.value = 0;
      g.gain.setValueAtTime(0, time);
      g.gain.linearRampToValueAtTime(volume, time + rise);
      g.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      g.connect(bus);
      pending.add(source);
      source.onended = () => pending.delete(source);
      source.start(time);
      source.stop(time + duration);
    }
    function note(hz: number, delay = 0, duration = 0.4, volume = 0.055, rise = 0.035, end = hz) {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.frequency.setValueAtTime(hz, now + delay);
      o.frequency.exponentialRampToValueAtTime(end, now + delay + duration);
      o.connect(g);
      envelope(o, g, delay, duration, volume, rise);
    }
    function signal(who: string | undefined) {
      if (who === "방송") {
        note(523, 0, 0.62, 0.034, 0.055);
        note(784, 0.24, 0.71, 0.03, 0.06);
      } else if (who === "화면") {
        note(728);
        note(934, 0.115, 0.28, 0.032);
      } else if (who === "도트") {
        note(440, 0, 0.55);
        note(659, 0.15, 0.58);
        note(880, 0.165, 0.41, 0.016);
      }
    }
    function slide(opening: boolean, delay: number) {
      const g = ac.createGain(),
        metal = noise(g, 500);
      metal.filter.type = "bandpass";
      metal.filter.frequency.linearRampToValueAtTime(opening ? 1130 : 245, now + delay + 1.06);
      envelope(metal.source, g, delay, 1.32, 0.23, 0.59);
      note(opening ? 202 : 148, delay + 1.06, 0.25, 0.069, 0.02, 73);
    }
    function rustle(hz: number, delay: number, duration: number, volume: number, rise: number) {
      const g = ac.createGain();
      const sound = noise(g, hz);
      sound.filter.type = "bandpass";
      envelope(sound.source, g, delay, duration, volume, rise);
    }
    function birds() {
      note(1790, 0.06, 0.26, 0.011, 0.052, 3220);
      note(2380, 0.26, 0.29, 0.009, 0.044, 1400);
      note(1510, 1.47, 0.34, 0.008, 0.064, 2980);
    }
    function closeDoor() {
      rustle(265, 0, 1.31, 0.077, 0.56);
      note(129, 1.1, 0.57, 0.051, 0.038, 88);
      rustle(490, 1.1, 0.37, 0.063, 0.021);
    }
    function write(line: number) {
      for (const [i, start] of [0, 0.12, 0.29, 0.38, 0.5].entries()) {
        rustle(i % 2 ? 2750 : 1900, line + start, 0.17, 0.031, 0.036);
      }
    }
    return { now, envelope, note, signal, slide, rustle, birds, closeDoor, write };
  }
  function play(step: Step) {
    const { now, envelope, note, signal, slide } = begin(1);
    const near = ["rain", "denied", "plead", "again", "cold", "shout", "touch"].includes(step);
    const index = order.indexOf(step);
    const indoors = index >= order.indexOf("hall");
    const dry = index >= order.indexOf("bell");
    const quiet =
      step === "steps" ||
      (index >= order.indexOf("nearer") && index <= order.indexOf("grandmaThought"));
    const volume = rain.gain,
      hz = weather.filter.frequency;
    for (const param of [volume, hz, wheels.gain, murmur.gain]) hold(param, now);
    const rolling = step === "patrol" || step === "hush";
    wheels.gain.linearRampToValueAtTime(rolling ? 0.2 : 0, now + (rolling ? 0.48 : 0.13));
    murmur.gain.linearRampToValueAtTime(
      step === "patrol" ? 0.185 : 0,
      now + (step === "hush" ? 2.25 : 0.32),
    );
    hz.setTargetAtTime(
      near ? 4100 : step === "palm" ? 375 : indoors ? 525 : 860,
      now,
      step === "palm" ? 0.8 : 0.17,
    );
    if (step === "palm") {
      volume.linearRampToValueAtTime(0.017, now + 2.48);
      volume.linearRampToValueAtTime(0, now + 2.5);
      note(225, 0, 0.245, 0.124, 0.02, 65);
      note(222, 0.08, 3.25, 0.063, 2.15, 330);
      note(330, 0.15, 3.2, 0.036, 2.1, 495);
    } else if (step === "dark") {
      volume.setValueAtTime(0, now);
      note(62, 0, 1.65, 0.072, 0.45);
      note(123, 0.61, 0.92, 0.08, 0.093, 155);
    } else if (dry) {
      volume.setValueAtTime(0, now);
    } else if (indoors) {
      volume.linearRampToValueAtTime(quiet ? 0.001 : 0.017, now + 0.53);
    } else {
      const target =
        step === "me"
          ? 0.004
          : step === "crowd"
            ? 0.146
            : step === "choose"
              ? 0.124
              : near
                ? 0.091
                : 0.068;
      volume.linearRampToValueAtTime(target, now + (step === "choose" ? 18 : 0.46));
    }
    const { who } = lineAt(step);
    if (step === "cane") {
      // 짧은 나무 울림과 접촉음을 한 번에 낸다.
      const hit = ac.createGain();
      envelope(noise(hit, 2950).source, hit, 0, 0.11, 0.165, 0.005);
      note(506, 0, 0.19, 0.033, 0.008, 410);
      note(1122, 0, 0.12, 0.019, 0.006);
    } else if (step === "tell") {
      note(392, 0, 0.6, 0.022, 0.08);
      note(587, 0.13, 0.65, 0.025, 0.07);
    } else if (step === "bell") {
      for (const [i, pitch] of [523, 659, 587, 392].entries()) {
        note(pitch, i * 0.49, 2.4, 0.031, 0.045);
        note(pitch * 2.01, i * 0.49, 1.32, 0.011, 0.031);
        note(pitch * 2.76, i * 0.49, 0.75, 0.006, 0.024);
      }
    } else if (historySteps.some((id) => id === step)) {
      note(758, 0, 0.22, 0.017, 0.027);
    } else signal(who);
    const mode = doors[cuts[step][0][1]];
    if (mode) slide(mode !== "close", step === "sister" ? 0.7 : 0);
    if (mode === "both") slide(false, 3.7);
  }
  function play2(step: Step2) {
    const { now, note, signal, slide, rustle, birds, closeDoor, write } = begin(2);
    const cut = cuts2[step][0][1];
    // 비와 바퀴는 켜지 않는다. 복도와 교실을 지나 창고에 들어가면 웅성임도 멎는다.
    const voices = cut === "hallCrowd" ? 0.135 : step === "reading" ? 0.086 : 0;
    hold(murmur.gain, now);
    murmur.gain.linearRampToValueAtTime(voices, now + (voices ? 0.58 : 0.32));
    signal(lineAt2(step).who);
    switch (cut) {
      case "morning":
        birds();
        break;
      case "intercom":
        rustle(1300, 0, 0.14, 0.035, 0.012);
        note(698, 0.08, 0.49, 0.029, 0.05);
        note(554, 0.33, 0.63, 0.023, 0.06);
        break;
      case "gateOpen":
      case "adults":
      case "solPass":
        slide(true, cut === "solPass" ? 0.42 : 0.1);
        break;
      case "gridAll":
      case "gridHall":
        // 칸 수와 상관없이 한 번만 짧게 켠다.
        note(510, 0.04, 0.4, 0.022, 0.065, 640);
        rustle(1120, 0, 0.5, 0.016, 0.085);
        break;
      case "hall3":
        for (const delay of [0, 1.65]) {
          rustle(690, delay, 0.55, 0.064, 0.085);
          note(235, delay, 0.2, 0.019, 0.018, 145);
          note(149, delay + 0.86, 0.37, 0.037, 0.027, 102);
          rustle(560, delay + 0.86, 0.31, 0.05, 0.025);
        }
        break;
      case "closing":
        closeDoor();
        break;
      case "lockDoor":
        if (step === "lockDoor") {
          note(1895, 0, 0.29, 0.012, 0.013);
          note(2480, 0.09, 0.26, 0.009, 0.014);
          rustle(1210, 0.32, 0.23, 0.073, 0.02);
          note(367, 0.34, 0.19, 0.027, 0.014, 252);
        }
        break;
      case "notebook":
        for (const line of [0.2, 1, 1.8]) write(line);
        break;
    }
  }
  function play3(step: Step3) {
    const { now, note, signal, rustle, birds, closeDoor, write } = begin(3);
    // 그림 속 아이들 소리는 날개를 볼 때 잦아들고, 저녁 교문에는 고요가 남는다.
    const voices = step === "forest" || step === "firefly" ? 0.074 : 0;
    hold(murmur.gain, now);
    murmur.gain.linearRampToValueAtTime(voices, now + (step === "wing" ? 1.2 : 0.65));
    signal(lineAt3(step).who);
    switch (step) {
      case "morning":
        birds();
        break;
      case "door":
        closeDoor();
        break;
      case "mix":
        for (const [i, hz] of [520, 740, 1050, 860, 630].entries())
          rustle(hz, 0.18 + i * 0.44, 1.5, 0.037, 0.55);
        break;
      case "mine":
        rustle(1800, 0, 0.46, 0.038, 0.16);
        rustle(620, 0.18, 0.33, 0.078, 0.023);
        note(160, 0.18, 0.22, 0.018, 0.024, 104);
        break;
      case "roll":
        for (const [i, hz] of [1100, 1550, 2010, 2230].entries())
          rustle(hz, i * 0.21, 0.61, 0.046, 0.17);
        break;
      case "choir":
      case "chairs":
      case "singing":
        // 조금씩 다른 음높이와 배음을 겹쳐 노랫말 없이 짧게 화음을 낸다.
        for (const [i, hz] of [196, 246.94, 293.66].entries()) {
          const delay = i * 0.043;
          note(hz, delay, 2.8, 0.012, 0.53);
          note(hz - 0.74, delay, 2.7, 0.008, 0.65, hz + 0.9);
          note(hz * 2, delay, 2.55, 0.004, 0.59);
        }
        break;
      case "dad":
        rustle(320, 0, 3.2, 0.018, 0.8);
        break;
      case "notebook":
        write(0.2);
        break;
    }
  }
  function play4(step: Step4) {
    const { now, note, signal, rustle, birds } = begin(4);
    const { who } = lineAt4(step);
    const cut = cuts4[step][0][1];
    // 같은 장소라면 어느 길에서나 같은 세기로 들린다. 잘못 나간 방송 뒤에는 금세 멎는다.
    const hall = [
      "speaker",
      "speakerLow",
      "speakerNear",
      "liveSpeaker",
      "oldSpeaker",
      "madeSpeaker",
      "hallPass",
      "hallOff",
      "running",
      "stopped",
      "lunchLine",
      "bags",
    ].includes(cut);
    hold(murmur.gain, now);
    murmur.gain.linearRampToValueAtTime(
      hall ? 0.049 : cut === "grandmaGlad" ? 0.022 : 0,
      now + (step === "silence" ? 0.08 : step === "notMine" ? 1.45 : 0.55),
    );
    if (who === "하루 목소리") {
      // 녹음과 이어 붙인 소리에 같은 세 음을 쓴다.
      for (const [i, hz] of [392, 494, 440].entries()) {
        note(hz, i * 0.17, 0.52, 0.032, 0.036);
        note(hz * 2, i * 0.17, 0.29, 0.007, 0.022);
      }
    } else if (step === "tomorrow") {
      note(758, 0, 0.22, 0.017, 0.027);
    } else signal(step === "lunch" ? "방송" : who);
    switch (step) {
      case "morning":
        birds();
        break;
      case "ring":
        for (const delay of [0.04, 0.94]) {
          note(440, delay, 0.8, 0.025, 0.07);
          note(554, delay, 0.75, 0.019, 0.08);
          note(1110, delay, 0.52, 0.006, 0.05);
        }
        break;
      case "splice":
        for (const delay of [0.65, 0.9, 1.15, 1.4]) note(730, delay, 0.13, 0.024, 0.009, 370);
        break;
      case "press":
        rustle(2150, 0, 0.07, 0.093, 0.004);
        note(460, 0, 0.1, 0.028, 0.005, 176);
        rustle(1270, 0.067, 0.1, 0.063, 0.005);
        break;
      case "evening":
        rustle(310, 0, 4.1, 0.015, 0.96);
        break;
      case "drawer":
        rustle(386, 0, 1.16, 0.12, 0.32);
        rustle(620, 0.21, 0.78, 0.068, 0.34);
        note(157, 0.71, 0.35, 0.035, 0.018, 102);
        rustle(940, 0.71, 0.22, 0.06, 0.015);
        break;
    }
  }
  function play5(step: Step5) {
    // 줄을 넘길 때 앞의 소리를 거둔다. 민서가 말하는 동안과 이름을 읽는 자리에는
    // 배경음을 두지 않고, 세 기준을 고른 뒤에는 같은 안내음만 들린다.
    const { note, signal, rustle, birds, write } = begin(5);
    switch (step) {
      case "morning":
        birds();
        break;
      case "schedule":
      case "store":
      case "five":
      case "failed":
      case "zero":
      case "reason":
      case "separate":
      case "question":
      case "gateCount":
      case "appCount":
      case "formCount":
      case "sent":
      case "confirmed":
        signal("화면");
        break;
      case "unverified":
        signal("도트");
        break;
      case "enter":
      case "office":
      case "hall":
      case "night":
        rustle(285, 0, 4.2, 0.014, 1.1);
        break;
      case "open":
        // 골판지 뚜껑 두 쪽이 비비며 접히고, 끝이 상자 옆면에 닿는다.
        rustle(465, 0, 0.95, 0.11, 0.22);
        rustle(1470, 0.12, 0.55, 0.042, 0.12);
        rustle(655, 0.41, 0.87, 0.085, 0.28);
        rustle(310, 0.81, 0.32, 0.092, 0.025);
        break;
      case "buried":
        // 먼 망치 소리 사이에 작은 전화벨이 묻힌다.
        for (const delay of [0.16, 1.04]) {
          note(440, delay, 0.86, 0.007, 0.09);
          note(554, delay, 0.73, 0.005, 0.08);
        }
        for (const delay of [0.09, 0.37, 1.15, 1.49]) {
          rustle(1220, delay, 0.33, 0.074, 0.014);
          note(275, delay, 0.28, 0.021, 0.012, 164);
          note(814, delay, 0.56, 0.009, 0.02);
        }
        break;
      case "footsteps":
        for (const [i, delay] of [0, 0.43, 0.96, 1.42, 1.97].entries()) {
          const distance = 0.62 ** i;
          rustle(660 - i * 66, delay, 0.5, 0.067 * distance, 0.065);
          note(i % 2 ? 139 : 152, delay + 0.045, 0.41, 0.028 * distance, 0.028, 89);
        }
        break;
      case "popup":
        note(659, 0, 0.51, 0.022, 0.04);
        note(494, 0.12, 0.6, 0.019, 0.054);
        break;
      case "click":
        rustle(2450, 0, 0.064, 0.07, 0.004);
        note(580, 0, 0.07, 0.018, 0.004, 245);
        rustle(1550, 0.057, 0.068, 0.045, 0.005);
        break;
      case "sign":
        write(0.07);
        write(0.94);
        break;
      case "palmHall":
        note(125, 0, 2.68, 0.036, 1.58, 169);
        note(250, 0, 2.65, 0.011, 1.58, 338);
        break;
      case "none":
        note(758, 0, 0.22, 0.017, 0.027);
        break;
    }
  }
  function play6({ step }: State6) {
    const { note, rustle, write } = begin(6);
    switch (step) {
      case "morning":
      case "yard": {
        // 낮게 울리는 화음에 나무 건반 소리를 겹친다. 운동장에서만 조금 가까워진다.
        const level = step === "yard" ? 1 : 0.65;
        for (const hz of [196, 246.94, 293.66]) note(hz, 0, 5.2, 0.007 * level, 0.55);
        for (const [i, hz] of [392, 494, 587, 494, 659, 587, 392].entries()) {
          const time = 0.19 + 0.43 * i;
          note(hz, time, 1.6, 0.014 * level, 0.054);
          note(hz * 2.01, time, 0.68, 0.004 * level, 0.032);
        }
        break;
      }
      case "cardWrite":
      case "roster":
        // 사인펜은 종이를 누르는 낮은 마찰음과 펜촉이 살짝 우는 소리를 함께 낸다.
        for (const [i, delay] of [0.08, 0.23, 0.41, 0.73, 0.88, 1.06].entries()) {
          rustle(i % 2 ? 1260 : 930, delay, 0.24, 0.053, 0.048);
          note(i % 2 ? 680 : 820, delay, 0.18, 0.005, 0.042, 580);
        }
        break;
      case "dotWrite":
      case "namesWrite":
      case "originalWrite":
      case "hang":
      case "drawFirefly":
        write(0.08);
        if (step === "dotWrite" || step === "originalWrite") write(0.86);
        break;
      case "dutyBlank":
        rustle(1150, 0, 0.56, 0.062, 0.18);
        rustle(2450, 0.16, 0.44, 0.037, 0.12);
        rustle(590, 0.41, 0.38, 0.07, 0.048);
        break;
      case "inbox":
      case "next":
      case "vice":
        // 알림함을 열 때만 작은 소리를 내고, 읽지 않은 줄은 소리 없이 보여 준다.
        rustle(1460, 0, 0.14, 0.034, 0.018);
        note(586, 0.04, 0.42, 0.016, 0.05, 698);
        break;
      case "ring":
        for (const delay of [0.04, 1.16]) {
          note(440, delay, 0.97, 0.018, 0.09);
          note(480, delay, 0.97, 0.013, 0.09);
        }
        break;
    }
  }
  return {
    play,
    play2,
    play3,
    play4,
    play5,
    play6,
    mute(quiet: boolean) {
      master.gain.setTargetAtTime(quiet ? 0 : 1.44, ac.currentTime, 0.022);
    },
    pause(hidden: boolean) {
      if (hidden) void ac.suspend();
      else void ac.resume();
    },
    dispose() {
      void ac.close();
    },
  };
}
