// 프로젝트에 Playwright가 없으면 npm install --no-save --package-lock=false playwright
// npx playwright install chromium 또는 CHROMIUM_PATH에 기존 Chromium 경로 지정
// npm run build && node --test tests/haru.browser.cjs
const { before, after, test } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

let browser, server, url;
before(async () => {
  const { preview } = await import("vite");
  const base = "/ai-ethics-quest-3d/";
  server = await preview({ base, preview: { host: "127.0.0.1", port: 0 } });
  url = `http://127.0.0.1:${server.httpServer.address().port}${base}#/`;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

async function open(t, width, height, route = "") {
  const touch = width <= 1024;
  const p = await browser.newPage({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: "reduce",
  });
  const errors = [];
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (msg) => {
    if (["error", "warning"].includes(msg.type())) errors.push(msg.text());
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  // 외부 글꼴에 연결하지 않아도 수업은 진행되어야 한다.
  await p.route("https://fonts.googleapis.com/**", (r) =>
    r.fulfill({ contentType: "text/css", body: "" }),
  );
  t.after(async () => {
    await p.close();
    assert.deepEqual(errors, []);
  });
  await p.goto(url + route);
  await p.locator("main").waitFor();
  assert.equal(p.url(), url + route);
  assert.match(await p.title(), /하루와 사라진 이름/);
  assert.equal(await p.locator("vite-error-overlay").count(), 0);
  return p;
}

const id = (p, name) => p.getByTestId(name);
const btn = (p, name) => p.getByRole("button", { name });
const save = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("haru-story-v1")));
async function resume(p, label) {
  await p.reload();
  await btn(p, `이어 하기 (${label})`).click();
}
async function lines(p, phase, touch = false) {
  const stage = id(p, "cine");
  await p.locator(`[data-phase="${phase}"]`).waitFor();
  const text = [];
  for (let n = 0; n < 12 && (await stage.getAttribute("data-phase")) === phase; n++) {
    const cap = id(p, "cap");
    text.push(await cap.innerText());
    if (touch) await cap.tap();
    else await cap.press("Enter");
  }
  assert.notEqual(await stage.getAttribute("data-phase"), phase);
  return text.join(" ");
}

async function firstWeek(p, touch) {
  const press = async (button) => (touch ? button.tap() : button.press("Enter"));
  await press(id(p, "ev-card"));
  await press(id(p, "talk"));
  const clues = p.locator("[data-clue]");
  const boxes = await clues.evaluateAll((nodes) =>
    nodes.map((n) => n.getBoundingClientRect().toJSON()),
  );
  assert.equal(boxes.length, 3);
  for (const [i, a] of boxes.entries())
    for (const b of boxes.slice(i + 1)) {
      assert.ok(a.bottom <= b.top || b.bottom <= a.top || a.right <= b.left || b.right <= a.left);
    }
  await press(p.locator("[data-clue=sketch]"));
  if (!touch) {
    await resume(p, "1주차");
    assert.ok(await p.locator("[data-clue=sketch]").isDisabled());
  }
  await press(p.locator("[data-clue=board]"));
  await press(id(p, "look-done"));
  for (const opt of ["stop", "truth", "a"]) {
    if (opt === "truth") {
      const locked = p.locator("[aria-disabled=true]").first();
      await locked.waitFor();
      await p.keyboard.press("3");
      assert.equal(await id(p, "duel-next").count(), 0);
    }
    await press(p.locator(`[data-opt="${opt}"]`));
    await press(id(p, "duel-next"));
    await press(id(p, "duel-next"));
  }
  await id(p, "next-week").waitFor();
}

test("PC · 처음부터 6주, 이어 하기, 결과 QR을 실제 판독기로 모으기", async (t) => {
  const p = await open(t, 1366, 768);
  await id(p, "start").press("Enter");
  assert.equal(
    await p.evaluate(() =>
      performance.getEntriesByType("resource").some((r) => r.name.includes("/assets/teacher-")),
    ),
    false,
  );
  const first = await id(p, "talk").innerText();
  await btn(p, "엔딩 갤러리").press("Enter");
  await p.getByRole("dialog").waitFor();
  await p.keyboard.press("Escape");
  await p.getByRole("dialog").waitFor({ state: "hidden" });
  assert.equal(await id(p, "talk").innerText(), first);
  for (let i = 0; i < 4; i++) await id(p, "talk").press("Enter");
  await firstWeek(p, false);
  await resume(p, "1주차");
  assert.match(await p.locator(".flow").getAttribute("aria-label"), /민서의 부탁/);
  await id(p, "next-week").click();
  await p.locator("[data-opt=practice]").click();
  for (let i = 0; i < 2; i++) await id(p, "duel-next").press("Space");

  for (let week = 2; week <= 6; week++) {
    assert.match(await id(p, "ev-card").innerText(), new RegExp(week + "주차"));
    await id(p, "ev-card").click();
    const intro = await lines(p, "intro");
    if (week === 2) {
      for (let i = 0; i < 2; i++) {
        const stamp = p.locator('[data-testid="hold-yes"]:enabled');
        await stamp.waitFor();
        await stamp.focus();
        await p.keyboard.down("Space");
        await stamp.waitFor({ state: "detached" });
        await p.keyboard.up("Space");
      }
    } else if (week === 3) {
      for (const mark of await p.locator("[data-mark]").all()) await mark.focus();
      assert.equal(await p.locator(".ps-mark.on").count(), 3);
    } else if (week === 4) await id(p, "voice").click();
    else if (week === 5) await id(p, "auto").click();
    else assert.match(intro, /내 표를 다시 읽어 줬지/);
    const plea = await lines(p, "plea");
    if (week === 2) {
      assert.match(plea, /58%/);
      await id(p, "mid").click();
      await lines(p, "mid");
    }
    const choice = "aaabcc"[week - 1];
    await p.locator(`[data-tap="${choice}"]`).click();
    const saved = await save(p);
    assert.equal(saved.choices.join(""), "aaabcc".slice(0, week));
    if (week === 2 || week === 6) {
      await resume(p, week + "주차");
      assert.deepEqual(await save(p), saved);
    }
    await lines(p, "after");
    if (week === 3) await resume(p, "3주차");
    await id(p, "next-week").waitFor();
    assert.equal(await p.locator(".st-card li.mine").count(), 1);
    await id(p, "next-week").click();
  }
  assert.match(await id(p, "ai-ending").innerText(), /모두의 사서/);
  assert.match(await id(p, "haru-ending").innerText(), /이름이 돌아왔다/);
  await resume(p, "결말");
  assert.equal(await id(p, "code").innerText(), "");
  await id(p, "team").selectOption("2");
  await id(p, "qr").waitFor();
  await p.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw new DOMException("denied", "NotAllowedError");
    };
  });
  await btn(p, "결과 코드 복사").click();
  await p.getByText(/직접 선택해서 복사/).waitFor();
  await id(p, "team").selectOption("4");
  await id(p, "qr").waitFor();
  assert.match(await id(p, "code").innerText(), /^HARU2\.4\.\d\.\d\.aaabcc\./);
  await p.evaluate(() => {
    navigator.clipboard.writeText = async (v) => {
      window.copied = v;
    };
  });
  await btn(p, "결과 코드 복사").click();
  assert.equal(await p.evaluate(() => window.copied), await id(p, "code").innerText());
  const qr = await id(p, "qr").getAttribute("src");
  await p.goto(url + "teacher");
  // 학생 화면에서 만든 QR을 실제 영상 트랙으로 보낸다. 카메라 하드웨어는 사용하지 않는다.
  await p.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 400;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, 400, 400);
    navigator.mediaDevices.getUserMedia = async () => {
      const stream = canvas.captureStream(5);
      setTimeout(() => ctx.drawImage(img, 50, 50), 100);
      window.track = stream.getVideoTracks()[0];
      return stream;
    };
  }, qr);
  await btn(p, "QR 찍기 시작").click();
  await p.getByText(/4번 짝 결과를 받았어요/).waitFor();
  await btn(p, "카메라 끄기").click();
  assert.equal(await p.evaluate(() => window.track.readyState), "ended");
  await p.reload();
  assert.match(await p.locator(".teams tbody").innerText(), /모두의 사서/);
  await p.goto(url);
  await resume(p, "결말");
  await btn(p, "다른 길로 다시 하기").click();
  assert.equal((await save(p)).week, 1);
});

test("작은 휴대폰 · 단서와 대면, 저장 손상, 교사 체험 분리, 길게 누르기 취소", async (t) => {
  const p = await open(t, 320, 568);
  await p.evaluate(() => {
    localStorage.setItem("haru-story-v1", '{"week":4}');
    localStorage.setItem("haru-gallery-v1", '{"ai":123,"haru":{}}');
  });
  await p.reload();
  await id(p, "start").waitFor();
  const start = await id(p, "start").boundingBox();
  assert.ok(start.y >= 0 && start.y + start.height <= 568);
  assert.equal(await btn(p, /이어 하기/).count(), 0);
  await id(p, "start").tap();
  for (let i = 0; i < 4; i++) await id(p, "talk").tap();
  await firstWeek(p, true);
  const snapshot = () => p.evaluate(() => ({ ...localStorage }));
  const original = await snapshot();
  await p.goto(url + "scenes");
  assert.equal(await p.locator("[data-week]").count(), 6);
  await p.locator("[data-week='1']").tap();
  await firstWeek(p, true);
  await id(p, "next-week").tap();
  await p.locator("[data-path='1']").tap();
  await p.locator("[data-week='6']").tap();
  assert.match(await lines(p, "intro", true), /문 앞에서 집으로 돌아갔어/);
  await lines(p, "plea", true);
  const hold = id(p, "hold-no");
  await hold.tap();
  await hold.focus();
  await p.keyboard.down("Space");
  await p.waitForFunction(
    () => Number(document.querySelector(".cine").style.getPropertyValue("--p")) > 0.1,
  );
  await p.evaluate(() => window.dispatchEvent(new Event("blur")));
  await p.keyboard.up("Space");
  assert.equal(await id(p, "cine").evaluate((el) => el.style.getPropertyValue("--p")), "0");
  assert.equal(await id(p, "cine").getAttribute("data-phase"), "choose");
  const options = await p
    .locator(".st-choice button")
    .evaluateAll((nodes) => nodes.map((n) => n.getBoundingClientRect().toJSON()));
  assert.equal(options.length, 3);
  assert.ok(options.every((b) => b.y >= 0 && b.bottom <= 568 && b.left >= 0 && b.right <= 320));
  await p.setViewportSize({ width: 568, height: 320 });
  const person = await p.locator(".st-person.awake").boundingBox();
  assert.ok(person.y >= 48);
  await p.locator("[data-tap=b]").tap();
  await lines(p, "after", true);
  await id(p, "next-week").tap();
  await p.locator("[data-week='2']").tap();
  await btn(p, "목록으로").tap();
  await p.locator("[data-week='4']").tap();
  await lines(p, "intro", true);
  const voice = await id(p, "voice").boundingBox();
  assert.ok(voice.y >= 48 && voice.y + voice.height <= 320);
  await id(p, "voice").tap();
  await btn(p, "목록으로").tap();
  assert.deepEqual(await snapshot(), original);
});

test("태블릿 · 카메라 권한 거부, 수동 입력, 교체, 수업 분리와 재접속", async (t) => {
  const p = await open(t, 768, 1024, "teacher");
  await p.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException("denied", "NotAllowedError");
    };
  });
  await btn(p, "QR 찍기 시작").tap();
  await p.getByText(/카메라 권한이 없어요/).waitFor();
  const submit = async (text) => {
    await id(p, "manual").fill(text);
    await btn(p, "결과 코드 받기").tap();
  };
  await submit("HARU2.0.0.0.aaaaaa.0101010101");
  assert.match(await id(p, "msg").innerText(), /아니에요/);
  assert.equal(await p.locator(".teams").count(), 0);
  await id(p, "demo").tap();
  await submit(" HARU2.3.0.0.aaabcc.1010101010 ");
  assert.equal(await id(p, "demo-banner").count(), 0);
  assert.equal(await p.locator(".teams tbody tr").count(), 1);
  await submit("HARU2.3.1.2.bbbcba.1010101010");
  assert.match(await id(p, "msg").innerText(), /바꿨어요/);
  assert.equal(await p.locator(".teams tbody tr").count(), 1);
  await id(p, "new-session").fill("연습 수업");
  await btn(p, "만들기").tap();
  assert.equal(await p.locator(".teams").count(), 0);
  await id(p, "manual").fill("HARU2.7.0.0.aaabcc.1010101010");
  await id(p, "manual").press("Enter");
  await p.getByText(/7번 짝 결과를 받았어요/).waitFor();
  await p.reload();
  assert.match(await p.locator(".teams tbody").innerText(), /모두의 사서/);
  await p.getByLabel("수업 고르기").selectOption("기본 수업");
  assert.match(await p.locator(".teams tbody").innerText(), /감시탑/);
  await p.evaluate(() => {
    navigator.mediaDevices.getUserMedia = () =>
      new Promise((resolve) => {
        window.giveCamera = () =>
          resolve({
            getTracks: () => [
              {
                stop() {
                  window.stopped = true;
                },
              },
            ],
          });
      });
  });
  await btn(p, "QR 찍기 시작").tap();
  await btn(p, "카메라 요청 취소").tap();
  await p.evaluate(() => window.giveCamera());
  await p.waitForFunction(() => window.stopped);
  await p.getByText("장면 골라 보기(수업 준비)").tap();
  await p.locator("[data-week='3']").tap();
  await lines(p, "intro", true);
  for (const name of ["wing", "memo", "sign"]) {
    const box = await p.locator(`[data-mark="${name}"]`).boundingBox();
    await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
  }
  await lines(p, "plea", true);
  await p.locator("[data-tap=a]").tap();
  await lines(p, "after", true);
  await id(p, "next-week").tap();
  await p.getByText("선생님 화면으로").tap();
  assert.match(await p.locator(".teams tbody").innerText(), /감시탑/);
});

test("손상된 수업은 덮어쓰지 않고 저장이 막힌 기기에서도 플레이 가능", async (t) => {
  const p = await open(t, 844, 390);
  await p.evaluate(() => localStorage.setItem("haru-teacher-raise-v2", "{"));
  await p.goto(url + "teacher");
  await p.getByRole("alert").waitFor();
  await id(p, "manual").fill("HARU2.3.1.2.bbbcba.1010101010");
  await id(p, "manual").press("Enter");
  await p.locator(".teams").waitFor();
  assert.equal(await p.evaluate(() => localStorage.getItem("haru-teacher-raise-v2")), "{");
  await p.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("full", "QuotaExceededError");
    };
  });
  await p.goto(url);
  await id(p, "start").tap();
  await p.getByRole("alert").waitFor();
  await id(p, "talk").tap();
  assert.match(await id(p, "talk").innerText(), /몇 주 앞/);
});

test("별도 경로 · 퍼즐과 도트 1장에 들어갔다 돌아와도 이어 하기 유지", async (t) => {
  const p = await open(t, 1024, 768);
  await id(p, "start").tap();
  const original = await save(p);
  await p.reload();
  await p.getByText("분실물 표 퍼즐 따로 하기").tap();
  await id(p, "haru").press("Enter");
  await id(p, "talk").waitFor();
  assert.match(await p.title(), /분실물 표 퍼즐/);
  await p.goto(url + "dot1");
  await id(p, "dot1").locator("canvas").waitFor();
  assert.match(await p.title(), /도트가 된 하루/);
  await id(p, "cap").tap();
  await p.waitForFunction(
    () => document.querySelector("[data-testid=dot1]").dataset.step !== "rain",
  );
  await p.goto(url);
  await btn(p, "이어 하기 (1주차)").waitFor();
  assert.deepEqual(await save(p), original);
});
