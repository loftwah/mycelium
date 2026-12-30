// Disposable loopback only. Both contexts share the test host's account.
// test-member.cjs independently exercises distinct identities.
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const { open } = require(process.env.SPIN_HOST);
const rid = JSON.parse(
  require("node:fs").readFileSync(process.argv[2]),
).releaseId;
const idle = (f) =>
  f.waitForFunction(() => !document.querySelector("#copy-id").disabled);
async function exercise(engine, second, slots) {
  const b = await engine.launch(),
    c = await second.launch();
  try {
    const [{ page, f }, { page: other, f: g }] = await Promise.all([
      open(b, rid),
      open(c, rid),
    ]);
    for (const p of [page, other])
      assert.equal(new URL(p.url()).hostname, "127.0.0.1");
    await other.setViewportSize({ width: 390, height: 870 });
    if (slots) {
      await f.click("[data-view=slots]");
      if (await f.isVisible("[data-game-skip]"))
        await f.click("[data-game-skip]");
    }
    await f.click("[data-quick-preset=game]");
    if (!(await f.isVisible("[name=bestOf]"))) await f.click("[data-wheel-options]");
    await f.selectOption("select[name=bestOf]", "3");
    await f.check("#save-member");
    await f.click("[data-share]");
    await f.click("[data-lock-wheel]");
    await f.waitForSelector("[data-draw]:visible:enabled");
    const commitment = await f.textContent("[data-commitment]");
    const issue = async () => {
      await f.click("#share-result");
      await f.click("#confirm-sharing");
      await f.waitForSelector("#share-ticket:visible");
      const code = await f.inputValue("#share-ticket");
      assert.equal(code.length, 64);
      await f.click("#close-sharing");
      return code;
    };
    const enter = async (code) => {
      await g.click("#watch-toggle");
      await g.fill("#watch-code", code);
      await g.click("#watch-open");
      await idle(g);
    };
    const read = await issue();
    await enter(read);
    assert.equal(await g.textContent("[data-commitment]"), commitment);
    assert.equal(
      await g.getAttribute("[data-view=slots]", "aria-pressed"),
      String(slots),
    );
    assert.equal(await g.inputValue("#watch-code"), "");
    for (const key of [
      "#share-result",
      "#copy-id",
      "#checkpoint",
      "[data-draw]",
      "[data-auto]",
      "[data-abandon]",
    ])
      assert(!(await g.isVisible(key)), key);
    await f.click("[data-draw]");
    await idle(f);
    await g.click("[data-refresh]");
    await idle(g);
    assert.equal(
      await g.innerText("[data-scores]"),
      await f.innerText("[data-scores]"),
    );
    await f.click("#revoke-result");
    await idle(f);
    await g.click("[data-refresh]");
    await idle(g);
    assert.match(await g.innerText("#member-status"), /revoked/);
    await g.click("#watch-leave");
    await g.waitForSelector("#watch-toggle:visible");
    await enter(await issue());
    await f.click("[data-auto]");
    await idle(f);
    await g.click("[data-refresh]");
    await idle(g);
    await g.waitForSelector("[data-stage-replay]:visible:enabled");
    assert.equal(
      await g.innerText("[data-result]"),
      await f.innerText("[data-result]"),
    );
    assert.equal(await g.textContent("[data-commitment]"), commitment);
    const requests = [];
    other.on("request", (r) => {
      if (r.url().includes("/methods/"))
        requests.push(r.url().split("/").pop());
    });
    await g.click("[data-stage-replay]");
    await idle(g);
    await g.click("[data-replay-series]");
    await idle(g);
    assert.deepEqual(requests, []);
    const [file] = await Promise.all([
      other.waitForEvent("download"),
      g.click("#local-save"),
    ]);
    const record = JSON.parse(
      require("node:fs").readFileSync(await file.path()),
    );
    assert.equal(record.commitment, commitment);
    assert.equal(record.status, "completed");
    assert(!JSON.stringify(record).includes(read));
    const finalCode = await issue();
    await g.click("#watch-leave");
    await enter(finalCode);
    assert.equal(await g.textContent("[data-commitment]"), commitment);
    assert(!(await g.isVisible("#share-result")));
    await f.click("#revoke-result");
    await idle(f);
    console.log(
      "PASS",
      engine.name(),
      second.name(),
      slots ? "slots" : "wheel",
      "locked choices, live score, revoke, rejoin, result replay and new result code",
    );
  } finally {
    await b.close();
    await c.close();
  }
}
(async () => {
  await exercise(chromium, webkit, false);
  await exercise(webkit, chromium, true);
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
