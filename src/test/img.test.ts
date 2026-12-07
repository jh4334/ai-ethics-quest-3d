import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { BG, bodySrc, CG, ENDING_ART, MINSEO, PORTRAIT } from "@/haru/raise/assets";

const files = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((f) => /\.(ts|tsx|css)$/.test(f) && !f.startsWith("test"))
  .map((f) => ({ f, text: readFileSync(join("src", f), "utf8") }));

describe("그림 주소", () => {
  it("코드에는 하위 폴더에서 깨지는 /haru/ 주소를 직접 적지 않는다", () => {
    const bad = files.filter(({ f, text }) => !f.endsWith(".css") && /["'`(]\/haru\//.test(text));
    expect(bad.map(({ f }) => f)).toEqual([]);
  });

  it("쓰는 그림이 모두 public/haru 에 있다", () => {
    const used = [
      BG.title,
      BG.room,
      BG.ending,
      ...BG.week,
      ...CG,
      ...Object.values(PORTRAIT),
      ...Object.values(ENDING_ART),
      ...Object.values(MINSEO),
      bodySrc("happy"),
      bodySrc("worried"),
      // CSS의 "/haru/..."는 빌드할 때 Vite가 상대 주소로 바꾼다
      ...files.flatMap(({ text }) =>
        [...text.matchAll(/url\("(\/haru\/[^"]+)"\)/g)].map((m) => m[1]!),
      ),
    ];
    expect(used.length).toBeGreaterThan(30);
    expect(used.filter((src) => !existsSync(join("public", src)))).toEqual([]);
  });
});
