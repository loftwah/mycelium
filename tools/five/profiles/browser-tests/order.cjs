// Disposable empty Oyster account only. This creates and clears one fictional profile.
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { open } = require(process.env.LINKAROOIE_HOST);
const { chromium, webkit } = require("playwright");
const release = JSON.parse(readFileSync(process.argv[2])).releaseId;
async function run(engine) {
  const browser = await engine.launch(),
    touch = engine === webkit;
  try {
    const { page, f, call } = await open(browser, release, touch);
    assert.equal(new URL(page.url()).hostname, "127.0.0.1");
    await page.setViewportSize(
      touch ? { width: 390, height: 844 } : { width: 1280, height: 860 },
    );
    const initial = await call("loadProfile", {});
    assert.equal(initial.status, 200);
    assert(!initial.profile && !initial.shownHandle);
    const profile = await f.evaluate(() => window.linkarooie.blank());
    const handle = "studio-" + crypto.randomUUID().slice(0, 8);
    profile.config.handle = handle;
    profile.cards = ["published", "hidden", "draft", "published"].map(
      (status, i) => ({
        title: ["Garden", "Unlisted", "Sketch", "Concert"][i],
        id: crypto.randomUUID(),
        status,
        url: "https://example.org/" + i,
        description: "",
        group: "Projects",
        icon: "link",
        pinned: i === 0,
      }),
    );
    const saved = await call("saveProfile", {
      version: initial.version,
      profile,
    });
    assert.equal(saved.status, 200);
    let version = saved.version;
    try {
      const shown = await call("showProfile", { version });
      assert.equal(shown.status, 200);
      version = shown.version;
      const order = [profile.cards[3].id, profile.cards[0].id];
      const suggestion = await f.evaluate(
        (input) => window.profileMethod("suggestCardOrder", input),
        { handle, version, order },
      );
      assert.equal(suggestion.status, 200);
      assert.deepEqual(suggestion.moves, [
        { from: 2, to: 1 },
        { from: 1, to: 2 },
      ]);
      assert(!JSON.stringify(suggestion).includes(profile.cards[1].id));
      const visit = () => call("readProfile", { handle });
      const reader = await visit();
      const press = (selector) =>
        touch ? f.tap(selector) : f.press(selector, "Enter");
      const fill = (text) => f.fill("#lk-order-input", text);
      await press("#lk-studio");
      await press("#lk-tab-cards");
      const preview = async () => {
        await press("#lk-review-order");
        await fill(suggestion.proposal);
        await press("#lk-order-preview");
        await f.waitForSelector("#lk-order-apply:enabled");
      };
      await preview();
      const dialog = f.locator(".lk-editor dialog[open]");
      assert.match(await dialog.innerText(), /Concert · 4 → 1/);
      assert(!/Unlisted|Sketch/.test(await dialog.innerText()));
      assert(
        await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      );
      if (process.env.QA_EVIDENCE)
        await page.screenshot({
          path: process.env.QA_EVIDENCE + "-" + engine.name() + ".png",
        });
      await fill("{}");
      assert(await f.isDisabled("#lk-order-apply"));
      await press("#lk-order-preview");
      assert(await f.isDisabled("#lk-order-apply"));
      await press("#lk-order-cancel");
      const titles = () => f.locator("[data-item-id] h3").allTextContents();
      const original = profile.cards.map((c) => c.title);
      assert.deepEqual(await titles(), original);
      await preview();
      await press("#lk-order-apply");
      await dialog.waitFor({ state: "hidden" });
      assert.deepEqual(await titles(), [
        "Concert",
        "Unlisted",
        "Sketch",
        "Garden",
      ]);
      assert.deepEqual(await visit(), reader);
      assert.deepEqual((await call("loadProfile", {})).profile, shown.profile);
      await press("#lk-undo");
      assert.deepEqual(await titles(), original);
      await preview();
      const second = await open(browser, release, touch);
      const changed = structuredClone(profile);
      changed.config.title = "New title";
      const newer = await second.call("saveProfile", {
        version,
        profile: changed,
      });
      assert.equal(newer.status, 200);
      version = newer.version;
      await press("#lk-order-apply");
      await dialog.getByText(/draft changed/).waitFor();
      assert(await f.isDisabled("#lk-order-apply"));
      assert.deepEqual(await titles(), original);
      assert.deepEqual((await call("loadProfile", {})).profile, newer.profile);
      assert.deepEqual(await visit(), reader);
      console.log(
        "PASS",
        engine.name(),
        "proposal, malformed input, cancel, preview, draft only, undo, stale refusal",
      );
    } finally {
      const current = await call("loadProfile", {});
      assert.equal(current.profile?.config.handle, handle);
      assert.equal(current.version, version);
      if (current.shownHandle) {
        assert.equal(current.shownHandle, handle);
        const hidden = await call("hideProfile", { version });
        assert.equal(hidden.status, 200);
        version = hidden.version;
      }
      assert.equal((await call("clearProfile", { version })).status, 200);
    }
  } finally {
    await browser.close();
  }
}
run(chromium)
  .then(() => run(webkit))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
