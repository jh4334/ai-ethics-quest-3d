import type { Cut } from "./story";

// 높이 1000인 화면. 세로 화면에서는 줄을 뒤로 보내 두 자매와 어른 사이로 보이게 한다.
export function placement(width: number, choice = false) {
  const tall = width <= 1000;
  const room = choice && !tall ? width * 0.5 : width;
  if (tall) {
    const lift = choice ? 265 : 0;
    return {
      pair: { x: room * 0.25, foot: 811 - lift, h: Math.min(345, room * 0.74) },
      man: { x: room * 0.786, foot: 782 - lift, h: Math.min(379, room * 0.82) },
      kids: { x: room * 0.494, foot: 470 - lift * 0.82, h: Math.min(239, room * 0.497) },
    };
  }
  const unit = Math.min(1, room / 1050);
  return {
    pair: { x: room * 0.19, foot: 810, h: 635 * unit },
    man: { x: room * 0.83, foot: 765, h: 704 * unit },
    kids: { x: room * 0.516, foot: 704, h: Math.min(458, room * 0.273) },
  };
}

export function spotAreas(width: number) {
  const { pair, man } = placement(width);
  return {
    sol: {
      x: pair.x + 0.142 * pair.h,
      top: pair.foot - 0.77 * pair.h,
      w: pair.h * 0.31,
      h: 0.77 * pair.h,
    },
    adult: { x: man.x, top: man.foot - man.h * 0.88, w: man.h * 0.39, h: man.h * 0.88 },
  };
}

export const doors: Partial<Record<Cut, "open" | "close" | "both">> = {
  admit: "both",
  sister: "open",
  kim: "close",
  through: "open",
  pass: "open",
  hold: "close",
  teacher: "open",
  alone: "open",
  truck: "open",
  empty: "close",
};
