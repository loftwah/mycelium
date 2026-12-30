const assert = require("node:assert/strict"),
  fs = require("node:fs");
const upstream = require("node:module").createRequire(
  process.env.APP_COMPOSER + "/package.json",
);
const { PNG } = upstream("pngjs"),
  jsQR = upstream("jsqr");
const [receipt, engine, prefix, operation] = process.argv.slice(2);
const rid = JSON.parse(fs.readFileSync(receipt)).releaseId;
async function run() {
  const browser = await require("playwright")[engine].launch();
  try {
    const { page, f } = await require(
      process.env.SPIN_HOST || "../../standard/result-host.cjs",
    ).open(browser, rid, engine === "webkit");
    assert.equal(new URL(page.url()).hostname, "127.0.0.1");
    const slots = engine === "webkit";
    await page.setViewportSize({ width: slots ? 390 : 1280, height: 870 });
    page.setDefaultTimeout(15000);
    const touch =
      slots &&
      (!process.env.SPIN_HOST ||
        (await page.evaluate(() => navigator.maxTouchPoints > 0)));
    const press = (selector) => (touch ? f.tap(selector) : f.click(selector));
    const click = (k) => press("[data-" + k + "]");
    const download = async (k, suffix, timeout = 18000) => {
      const pending = page.waitForEvent("download", { timeout });
      await click(k);
      const save = page.getByRole("button", { name: "Save", exact: true });
      if (
        await Promise.race([
          pending.then(() => false),
          save.waitFor({ timeout }).then(() => true),
        ])
      ) {
        if (touch) await save.tap();
        else await save.click();
      }
      const file = await pending;
      const name = file.suggestedFilename();
      assert(!name.includes(rid));
      const path = prefix + (suffix ?? "-" + name);
      await file.saveAs(path);
      return path;
    };
    await f.evaluate(() =>
      Object.defineProperty(navigator, "clipboard", {
        value: { writeText: async (t) => (window.copied = t) },
      }),
    );
    if (operation === "receive") {
      const original = JSON.parse(fs.readFileSync(prefix + "-record.json"));
      await f.setInputFiles("#local-open", prefix + "-record.json");
      await f.waitForFunction(
        (code) =>
          document.querySelector("[data-commitment]").textContent === code,
        original.commitment,
      );
      assert.equal(
        (await f.innerText("[data-result]")).trim(),
        original.config.entries[original.winner],
      );
      assert.equal(
        await f.textContent("[data-full-question]"),
        original.config.question,
      );
      await click("share");
      await press("#full-media");
      await press("[data-share-more] summary");
      const restored = JSON.parse(
        fs.readFileSync(await download("receipt", "-reopened.json")),
      );
      assert.deepEqual(restored, original);
      console.log(
        "PASS verified import, same result and exact record after re-export",
        engine,
      );
      return;
    }
    if (slots) {
      await click("view=slots");
      if (await f.isVisible("[data-game-skip]")) await click("game-skip");
    }
    await click("quick-preset=game");
    await click("share");
    await click("lock-wheel");
    await f.waitForSelector("[data-draw]:visible:enabled");
    const code = await f.textContent("[data-commitment]");
    assert.match(code, /^[a-f0-9]{64}$/);
    assert(!(await f.isVisible("[data-share-dialog]")));
    await click("draw");
    await f.waitForSelector("[data-spin-again]:visible:enabled", {
      timeout: 14000,
    });
    const winner = (await f.innerText("[data-result]")).trim();
    const question = await f.inputValue("[name=question]");
    assert.equal(await f.textContent("[data-commitment]"), code);
    console.log("PASS lock before draw");
    await click("share");
    assert.equal(
      await f.inputValue("#result-sheet textarea"),
      "Spin winner: " + winner,
    );
    await press("#full-media");
    await f.waitForSelector("[data-share-dialog][open]");
    for (const k of [
      "copy-link",
      "native-share",
      "x",
      "facebook",
      "discord",
      "pack-post",
      "share-url",
    ])
      assert(!(await f.isVisible("[data-" + k + "]")), k);
    assert.equal(await f.inputValue("[data-share-url]"), "");
    if (operation === "video") {
      if (!(await f.isVisible("[data-replay-video]")))
        throw Error("Video unsupported");
      await click("replay-video");
      await f.waitForFunction(
        () =>
          !document.querySelector("[data-save-replay]").hidden ||
          !document.querySelector("[data-replay-video]").disabled,
        null,
        { timeout: 20000 },
      );
      assert(
        await f.isVisible("[data-save-replay]"),
        await f.innerText("[data-share-feedback]"),
      );
      const path = await download("save-replay", null, 10000);
      assert(/spin-replay\.(mp4|webm)$/.test(path));
      fs.writeFileSync(prefix + "-video-code.txt", code);
      console.log("PASS replay download", engine);
      return;
    }
    await click("show-qr");
    const bytes = await f
      .locator("[data-room-code] canvas")
      .evaluate((c) => c.toDataURL().split(",")[1]);
    const qr = PNG.sync.read(Buffer.from(bytes, "base64"));
    const saved = PNG.sync.read(fs.readFileSync(await download("save-qr")));
    assert.deepEqual(saved.data, qr.data);
    assert.equal(
      jsQR(new Uint8ClampedArray(qr.data), qr.width, qr.height)?.data,
      code,
    );
    await click("show-qr");
    await press("[data-share-more] summary");
    await click("copy-caption");
    assert.equal(
      await f.evaluate(() => window.copied),
      question + "\n" + winner + " wins!",
    );
    await click("copy-alt");
    assert.equal(
      await f.evaluate(() => window.copied),
      "Spin " +
        (slots ? "slots" : "wheel") +
        " for “" +
        question +
        "”. " +
        winner +
        " wins! 1 spin.",
    );
    for (const [error, expected] of [
      ["Export declined", "Save cancelled"],
      ["Export refused", "Couldn’t confirm"],
    ]) {
      await f.evaluate((message) => {
        const original = window.saveToHost;
        window.saveToHost = async () => {
          window.saveToHost = original;
          throw Error(message);
        };
      }, error);
      await click("receipt");
      await f.waitForFunction(
        (prefix) =>
          document
            .querySelector("[data-share-feedback]")
            .textContent.startsWith(prefix),
        expected,
      );
    }
    const record = JSON.parse(
      fs.readFileSync(await download("receipt", "-record.json")),
    );
    assert.equal(record.commitment, code);
    assert.equal(record.config.entries[record.winner], winner);
    assert(!("owner" in record));
    assert(
      await (
        await import("../../spin/upstream/src/lib/spin-protocol.mjs")
      ).verifySpin(record),
    );
    console.log(
      "PASS private caption, alt text, exact QR, complete verified receipt",
    );
    for (const [id, w, h, x, y, size] of [
      ["portrait", 1080, 1350, 54, 1157, 148],
      ["square", 1080, 1080, 54, 904, 148],
      ["story", 1080, 1920, 64, 1468, 148],
      ["landscape", 1200, 630, 42, 475, 120],
    ]) {
      await press('[data-format="' + id + '"]');
      await f
        .waitForSelector("[data-save-image]:enabled")
        .catch(async (error) => {
          console.log(
            id,
            await f.innerText("[data-image-feedback]"),
            await f.locator("[data-format]:checked").getAttribute("value"),
          );
          throw error;
        });
      const file = await download("save-image");
      assert(file.endsWith("spin-" + id + ".png"));
      const png = PNG.sync.read(fs.readFileSync(file));
      assert.deepEqual([png.width, png.height], [w, h]);
      const crop = new PNG({ width: size, height: size });
      PNG.bitblt(png, crop, x, y, size, size, 0, 0);
      assert.equal(
        jsQR(new Uint8ClampedArray(crop.data), size, size)?.data,
        code,
        id,
      );
      console.log("PASS", id, w, h, "decoded commitment");
    }
    await f.evaluate(() => {
      const original = window.saveToHost;
      window.saveToHost = async (name, file) => {
        const first = file;
        window.saveToHost = async (next, retry) => {
          window.reusedStory = first === retry && name === next;
          window.saveToHost = original;
          return original(next, retry);
        };
        throw Error("Export refused");
      };
    });
    await click("story");
    await f.waitForFunction(() =>
      document
        .querySelector("[data-share-feedback]")
        .textContent.startsWith("Save unconfirmed"),
    );
    const story = PNG.sync.read(fs.readFileSync(await download("story")));
    assert.equal(await f.evaluate(() => window.reusedStory), true);
    console.log("PASS same Story file on retry");
    assert.deepEqual([story.width, story.height], [1080, 1920]);
    await f.evaluate(() => {
      const original = window.saveToHost;
      window.saveToHost = () =>
        new Promise((resolve) => {
          window.finishExport = () => {
            window.saveToHost = original;
            resolve();
          };
        });
    });
    await click("receipt");
    await f.waitForFunction(() => window.finishExport !== undefined);
    assert(await f.isDisabled("[data-receipt]"));
    assert(
      await f
        .locator("[data-share-dialog]")
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
    await page.keyboard.press("Escape");
    await f.waitForSelector("[data-share-dialog]", { state: "hidden" });
    await click("fresh-play");
    await click("share");
    assert(await f.isVisible("[data-copy-link]"));
    await f.evaluate(() => window.finishExport());
    assert.equal(await f.textContent("[data-share-feedback]"), "");
    assert.equal(await f.inputValue("[data-share-caption]"), "");
    assert.equal(
      new URL(await f.inputValue("[data-share-url]")).searchParams.get(
        "preset",
      ),
      "game",
    );
    // A slow canvas encode can outlive the host gesture. Never send an
    // earlier result to a new invitation, even when the filenames match.
    await f.evaluate(() => {
      const encode = HTMLCanvasElement.prototype.toBlob;
      HTMLCanvasElement.prototype.toBlob = function (callback, ...args) {
        return encode.call(
          this,
          (blob) => setTimeout(() => callback(blob), 3200),
          ...args,
        );
      };
    });
    await click("story");
    await f.waitForFunction(
      () =>
        document
          .querySelector("[data-share-feedback]")
          .textContent.startsWith("Story ready"),
      null,
      { timeout: 30000 },
    );
    const invite = PNG.sync.read(
      fs.readFileSync(await download("story", "-invite.png")),
    );
    const crop = new PNG({ width: 320, height: 320 });
    PNG.bitblt(invite, crop, 84, 1322, 320, 320, 0, 0);
    assert.equal(
      jsQR(new Uint8ClampedArray(crop.data), 320, 320)?.data,
      await f.inputValue("[data-share-url]"),
    );
    console.log("PASS delayed Story, fresh draft QR");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
