// Run on the disposable paired host used by spin-directory.mjs.
// No member write. Account saving is turned off again before the first spin.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium, webkit, open, installations } from "./trial-host.mjs";

const slug = "maestro-spin";
const app = (await installations()).find((r) => r.installationId === slug);
const pin = JSON.parse(
  readFileSync(new URL("recovery.json", import.meta.url)),
).Spin;
assert.equal(app.appId, pin.appId);
assert.equal(app.release.artifact.artifactDigest, pin.digest);

for (const engine of [chromium, webkit]) {
  const touch = engine === webkit;
  const browser = await engine.launch();
  const sizes = touch
    ? [
        [320, 640],
        [390, 844],
        [430, 900],
      ]
    : [
        [768, 900],
        [1280, 860],
      ];
  try {
    for (const [width, height] of sizes) {
      const { page, f } = await open(
        browser,
        slug,
        app.release.releaseId,
        touch,
      );
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.setViewportSize({ width, height });
      const activate = (selector) =>
        touch ? f.tap(selector) : f.press(selector, "Enter");
      await f.waitForSelector("[data-spin-now]:enabled");
      await f.evaluate(() => document.fonts.ready);
      const layout = await f.evaluate(() => ({
        overflow: document.body.scrollWidth - innerWidth,
        bottom: document
          .querySelector("[data-spin-now]")
          .getBoundingClientRect().bottom,
        jump: document.querySelector("#draw-jump").getBoundingClientRect()
          .height,
      }));
      assert(layout.overflow <= 0);
      assert(layout.jump >= 44);
      if (height >= 844) assert(layout.bottom <= height);
      const address = f.url();
      const focused = () => f.evaluate(() => document.activeElement.id);
      const mode = () => f.textContent("#draw-mode");
      assert.equal(await mode(), "Local only");
      await activate("#draw-jump");
      assert.equal(await focused(), "station");
      if (!touch) {
        await page.keyboard.press("Tab");
        assert.equal(await focused(), "back-to-spin");
      }
      await activate("#lookup-member");
      assert.equal(await focused(), "member-id");
      await activate("#lookup-member");
      await f.check("#save-member");
      await activate("#back-to-spin");
      assert.equal(await focused(), "draw-jump");
      assert.match(await mode(), /Save next draw to account/);
      assert.equal(f.url(), address);
      await activate("#draw-jump");
      await f.uncheck("#save-member");
      assert.equal(await mode(), "Local only");
      await activate("#back-to-spin");
      await f.selectOption("[name=bestOf]", "3");
      await activate("[data-spin-now]");
      await f.waitForSelector("[data-draw]:enabled");
      assert.equal(await mode(), "Save series before leaving");
      await activate("#draw-jump");
      await activate("#checkpoint");
      await f.waitForSelector("#handoff[open]");
      await activate("#dismiss");
      assert.deepEqual(errors, []);
      console.log(engine.name(), width, height, layout);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
