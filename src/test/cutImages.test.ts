import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, it } from "vitest";

const folder = join("public", "haru", "cut");
const saved = JSON.parse(readFileSync(join("src", "test", "cutImages.json"), "utf8")) as Record<
  string,
  string
>;

// 같은 이름으로 새 그림을 덮어써 다른 장의 그림이 바뀌는 일을 막는다.
// 일부러 바꾸거나 더한 그림은 그 파일의 sha256 앞 16자리를 cutImages.json에 적는다.
it("장면 그림이 모르는 사이에 바뀌거나 사라지지 않았다", () => {
  const now = Object.fromEntries(
    readdirSync(folder)
      .sort()
      .map((name) => [
        name,
        createHash("sha256")
          .update(readFileSync(join(folder, name)))
          .digest("hex")
          .slice(0, 16),
      ]),
  );
  expect(now).toEqual(saved);
});
