// Run only against a disposable local Tourtois installation with synthetic boards.
import { url, key, installations } from "./trial-host.mjs";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const [releaseFile, mode = "fresh"] = process.argv.slice(2);
assert.match(url, /^http:\/\/127\.0\.0\.1:\d+$/);
const release = JSON.parse(readFileSync(releaseFile));
assert.equal(release.appId, "app_u4weryvfuerjwxcvdbsxs");
const installed = await installations();
assert.equal(installed.length, 2);
const target = installed.find((x) => x.installationId === "top-nine");
assert.deepEqual(target.release, release);
assert.deepEqual(target.authority.approvedGrants, []);
assert.equal(
  installed.find((x) => x.installationId === "tourtois").appId,
  "app_tourtois",
);
assert(["fresh", "upgrade", "rollback", "restore"].includes(mode));
const browser = await createRequire(import.meta.url)(
  "playwright",
).webkit.launch({ executablePath: process.env.TEST_WEBKIT_PATH });
try {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  await page.route("**/*", (r) =>
    new URL(r.request().url()).origin === url ||
    r.request().url().startsWith("blob:null/")
      ? r.continue()
      : r.abort(),
  );
  await page.goto(url + "/apps/tourtois/");
  assert.equal(new URL(page.url()).origin, url);
  try {
    await page.locator("input:visible").fill(key);
    await page.locator("input:visible").press("Enter");
  } catch {
    throw Error("Login failed");
  }
  await page
    .getByRole("button", { name: "Your Top Nine", exact: true })
    .first()
    .click();
  const path = "/ui/top-nine/" + release.releaseId + "/";
  const matches = (f) =>
    new URL(f.url()).pathname === path && new URL(f.url()).origin === url;
  const f =
    page.frames().find(matches) ||
    (await page.waitForEvent("framenavigated", matches));
  await f.waitForLoadState("load");
  await f.evaluate(() => document.fonts.ready.then(() => true));
  const field = (id) => f.locator("#" + id);
  const downloads = [];
  page.on("download", (d) => downloads.push(d));
  console.log(
    JSON.stringify({
      mode,
      browser: browser.version(),
      release: release.releaseId,
    }),
  );
  await f.getByText("Start from a template").click();
  await f.getByText("Live set", { exact: true }).click();
  await f.locator('[aria-label="Move 1 down"]').click();
  assert.equal(await field("p0").inputValue(), "Bass solo");
  const save = page.getByRole("button", { name: "Save", exact: true });
  const cancel = page.getByRole("button", { name: "Cancel", exact: true });
  const image = () => field("poster").evaluate((c) => c.toDataURL());
  let last = 0;
  async function request(id, gesture, scroll, choice = "save") {
    const button = field(id);
    if (scroll) {
      await f.evaluate(() => scrollTo(0, 0));
      assert(
        await button.evaluate(
          (b) => b.getBoundingClientRect().top >= innerHeight,
        ),
      );
    }
    await button.scrollIntoViewIfNeeded();
    if (!scroll) await page.waitForTimeout(400);
    assert(
      await button.evaluate(
        (b) =>
          b.getBoundingClientRect().top >= 0 &&
          b.getBoundingClientRect().bottom <= innerHeight,
      ),
    );
    await button.evaluate((b) => {
      delete window.activationTrace;
      b.addEventListener(
        "click",
        (event) => {
          window.activationTrace = {
            active: navigator.userActivation.isActive,
            focused: document.activeElement === b,
            trusted: event.isTrusted,
          };
        },
        { once: true },
      );
    });
    const nextDownload =
      choice === "save"
        ? page.waitForEvent("download").catch(() => null)
        : null;
    const start = Date.now();
    if (gesture === "enter") await button.press("Enter");
    else await button[gesture]();
    const trace = await f.evaluate(() => window.activationTrace);
    assert(trace.trusted && trace.active);
    if (gesture === "enter") assert(trace.focused);
    const report = { id, gesture, scroll, ...trace };
    const result = () => field("status").getAttribute("data-save-result");
    if (choice !== "suppressed") {
      // A recent gesture can satisfy Oyster directly, especially on a retry.
      const response =
        mode === "rollback"
          ? nextDownload
          : f.waitForSelector(
              "#status[data-save-result]:not([data-save-result=pending])",
            );
      await Promise.race([save.waitFor(), response]);
      report.prompt = await save.isVisible();
      if (report.prompt) {
        if (mode !== "rollback") {
          assert.equal(await result(), "pending");
          assert(
            (await field("status").textContent()).includes("top-nine." + id),
          );
        }
        report.promptMs = Date.now() - start;
        await (choice === "save" ? save : cancel).click();
        await save.waitFor({ state: "hidden" });
      } else assert.equal(choice, "save");
    }
    if (choice === "save") {
      assert(await nextDownload, "No download arrived");
      await field("status")
        .filter({ hasText: "Save request accepted." })
        .waitFor();
    } else {
      if (mode !== "rollback")
        await f.waitForSelector(
          "#status[data-save-result]:not([data-save-result=pending])",
        );
      await field("manual").waitFor();
      assert.equal(
        (await field("manual").getAttribute("src")) === (await image()),
        true,
      );
      assert.match(await field("status").textContent(), /picture below/i);
      if (mode !== "rollback")
        assert.match(await field("status").textContent(), /six seconds/);
    }
    report.elapsedMs = Date.now() - start;
    report.result = (await result()) || "legacy";
    console.log(JSON.stringify(report));
    if (mode !== "rollback")
      assert.equal(
        report.result,
        { save: "saved", cancel: "denied", suppressed: "no-user-gesture" }[
          choice
        ],
      );
    await page.waitForTimeout(350);
    if (choice !== "save") {
      assert.equal(downloads.length, last);
      return;
    }
    assert.equal(downloads.length, ++last);
    const file = downloads.at(-1);
    assert.equal(file.suggestedFilename(), "top-nine." + id);
    return readFileSync(await file.path());
  }
  for (const scroll of [false, true]) {
    for (const gesture of ["click", "tap", "enter"]) {
      const board = await field("board").inputValue();
      const alt = await field("alt").inputValue();
      assert.match(alt, /#1 Bass solo, #2 Opener/);
      const data = await request("json", gesture, scroll);
      assert.equal(data.toString() === board, true);
      await field("swap").click();
      assert.notEqual(await field("p0").inputValue(), "Bass solo");
      await field("load").setInputFiles({
        name: "top-nine.json",
        mimeType: "application/json",
        buffer: data,
      });
      await field("status").filter({ hasText: "Board opened." }).waitFor();
      assert.equal((await field("board").inputValue()) === board, true);
      assert.equal((await field("alt").inputValue()) === alt, true);
      assert.equal(
        (await field("poster").getAttribute("aria-label")) === alt,
        true,
      );
      const before = await image();
      await field("title").fill("Live set " + gesture + (scroll ? " B" : " A"));
      const edited = await image();
      assert(before !== edited);
      const png = await request("png", gesture, scroll);
      assert.equal(png.readUInt32BE(16), 1800);
      assert.equal(png.readUInt32BE(20), 2100);
      assert(png.equals(Buffer.from(edited.split(",")[1], "base64")));
    }
  }
  if (mode !== "rollback") {
    const board = await field("board").inputValue();
    await request("png", "click", false, "cancel");
    await request("png", "click", false, "suppressed");
    await page.waitForTimeout(6000);
    const png = await request("png", "click", false);
    assert(png.equals(Buffer.from((await image()).split(",")[1], "base64")));
    assert.equal((await field("board").inputValue()) === board, true);
    assert.equal(downloads.length, 13);
    console.log("Verified 13 downloads and manual fallback");
  } else {
    assert.equal(downloads.length, 12);
    console.log("Verified 12 downloads after rollback");
  }
} finally {
  await browser.close();
}
