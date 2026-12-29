const { chromium, webkit } = require("playwright"),
  fs = require("node:fs"),
  assert = require("node:assert/strict"),
  crypto = require("node:crypto");
const [r, where, only] = process.argv.slice(2),
  files = require("./formats.json");
const rid = JSON.parse(fs.readFileSync(r + "/share/local.log")).active;
async function run(engine) {
  const b = await engine.launch();
  try {
    const { page, f } = await require(process.env.SHARE_HOST).open(b, rid);
    if (engine === webkit)
      await page.setViewportSize({ width: 390, height: 844 });
    const l = (s) => f.locator(s).first(),
      click = (s) => l(s).click();
    await click("#see-archive");
    await f.waitForFunction(() =>
      document.body.textContent.includes("113 alternate formats"),
    );
    await l("#scope").selectOption("files");
    const sample = [files[0], files[6], files.at(-1)];
    for (const x of sample) {
      await l("[name=art]").fill(x.id);
      await click("#artwork-" + x.id + " [data-artwork-open]");
      const picker = l("#artwork-format");
      await l("#download-image:enabled").waitFor();
      assert.equal(await picker.inputValue(), "0");
      if (where === "local" && x === sample[0]) {
        await f.evaluate(() => {
          const orig = window.callShare;
          window.callShare = async (m, i) =>
            m === "archivePart" ? { status: 200, bytes: "AAAA" } : orig(m, i);
          window.restoreMethod = () => (window.callShare = orig);
        });
        await picker.selectOption("1");
        await l("#review").filter({ hasText: "File check failed" }).waitFor();
        assert(await l("#download-image").isDisabled());
        await f.evaluate(() => window.restoreMethod());
        await picker.selectOption("0");
        await l("#download-image:enabled").waitFor();
        console.log("PASS failed format disabled", engine.name());
      }
      await picker.selectOption(String(x.slot === 1 ? 2 : 1));
      await picker.selectOption(String(x.slot));
      await l("#download-image:enabled").waitFor();
      assert((await l("#review").innerText()).includes(x.sha));
      assert(
        await l("#review img").evaluate(
          (i) => i.naturalWidth > 0 && i.naturalHeight > 0,
        ),
      );
      assert(
        await picker.evaluate(
          (i) => i.getBoundingClientRect().right <= innerWidth,
        ),
      );
      if (x === sample[0])
        await page.screenshot({
          path: r + "/" + where + "-" + engine.name() + ".jpg",
          quality: 90,
        });
      const [dl] = await Promise.all([
        page.waitForEvent("download"),
        click("#download-image"),
      ]);
      assert.equal(dl.suggestedFilename(), x.id + "-" + x.slot + "." + x.ext);
      assert.equal(
        crypto
          .createHash("sha256")
          .update(fs.readFileSync(await dl.path()))
          .digest("hex"),
        x.sha,
      );
      await picker.selectOption("0");
      await l("#download-image:enabled").waitFor();
      assert.match(
        await l("#review").innerText(),
        /Original · SHA-256 matches/,
      );
      await click(".proof header button");
      console.log("PASS selected format", engine.name(), x.id, x.slot, x.size);
    }
  } finally {
    await b.close();
  }
}
(async () => {
  for (const e of [chromium, webkit])
    if (!only || only === e.name()) await run(e);
})();
