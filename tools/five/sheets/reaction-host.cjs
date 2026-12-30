const { chromium, webkit } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const rid = JSON.parse(
  fs.readFileSync(process.argv[2] + "/share/local.log"),
).active;
const browsers = [];
async function open(engine, phone = false) {
  const b = await engine.launch();
  browsers.push(b);
  const { page, f, call } = await require(process.env.SHARE_HOST).open(
    {
      newPage: () =>
        b.newPage({
          viewport: phone
            ? { width: 390, height: 844 }
            : { width: 1300, height: 950 },
          hasTouch: phone,
          reducedMotion: "reduce",
        }),
    },
    rid,
  );
  assert.equal(new URL(page.url()).hostname, "127.0.0.1");
  await f.waitForSelector("#liked-artwork:enabled");
  await f.waitForSelector("#keep-view:enabled", { state: "attached" });
  const tap = async (sel) => f.locator(sel).first()[phone ? "tap" : "click"]();
  await tap("#see-archive");
  const row = "[data-artwork-grid] [data-artwork-id]";
  const ids = () =>
    f.locator(row).evaluateAll((els) => els.map((x) => x.dataset.artworkId));
  const read = () => call("readReactions", {});
  const like = row + " [data-share-quick-like]",
    less = row + " [data-share-less]";
  const wait = () =>
    f.waitForSelector("[data-reaction][aria-disabled=true]", {
      state: "detached",
    });
  return { read, f, ids, like, less, tap, wait };
}
(async () => {
  const a = await open(chromium);
  assert.deepEqual(
    (await a.read()).items,
    [],
    "Use an empty isolated test account",
  );
  const b = await open(webkit, true);
  const first = (await a.ids())[0];
  const size = await a.f.locator(a.like).first().boundingBox();
  console.log("button", size);
  assert(size.height >= 44);
  assert.equal(
    await a.f
      .locator(a.like + " svg")
      .first()
      .count(),
    1,
  );
  await a.tap(a.like);
  await a.wait();
  assert.equal((await a.read()).items[0].liked, true);
  await b.tap(b.less);
  await b.wait();
  assert.equal((await b.read()).items[0].less, false);
  await b.f.getByText(/Review the latest reactions/).waitFor();
  await b.tap(b.less);
  await b.wait();
  assert.equal((await b.read()).items[0].less, true);
  const c = await open(chromium);
  await c.tap("#liked-artwork");
  assert.deepEqual(await c.ids(), [first]);
  assert.equal(await c.f.locator("#archive-view").isVisible(), false);
  assert.equal(
    await c.f.locator(c.like).first().getAttribute("aria-pressed"),
    "true",
  );
  const reference = require("../legacy/node_modules/esbuild").buildSync({
    stdin: {
      contents:
        'export {galleryPage,artworkFilters,galleryHref} from "./share-gallery.ts"',
      resolveDir: process.env.APP_COMPOSER + "/src/lib",
    },
    bundle: true,
    platform: "node",
    format: "iife",
    globalName: "original",
    write: false,
  });
  const { galleryPage, artworkFilters, galleryHref } = Function(
    reference.outputFiles[0].text + ";return original",
  )();
  const data = JSON.parse(fs.readFileSync(process.env.CATALOGUE));
  const expected = galleryPage(
    data,
    [],
    artworkFilters(new URLSearchParams({ related: first })),
  ).items.map((x) => x.assetId);
  await c.tap("[data-artwork-grid] [data-like-similar]");
  assert.deepEqual(await c.ids(), expected);
  console.log("Matching original related results", first, expected.length);
  await c.tap("#liked-artwork");
  await c.tap(c.less);
  await c.wait();
  await c.tap(c.like);
  await c.wait();
  assert.deepEqual(await c.ids(), []);
  assert.deepEqual((await c.read()).items, []);
  await c.tap("#liked-artwork");
  const note = "Private test α · ".padEnd(1000, "z");
  const show = async (ctx) => {
    await ctx.tap("[data-artwork-grid] [data-artwork-feedback]");
    const editor = ctx.f.locator("dialog[open] [data-review-form]");
    await editor.locator("textarea:enabled").waitFor();
    return editor;
  };
  const editor = await show(c);
  await editor.locator("[value=up]").check();
  await editor.locator('[value="4"]').check();
  await editor.locator("textarea").fill(note);
  await editor.locator("[type=submit]").click();
  await editor.getByText("Private feedback saved.").waitFor();
  // Maestro preserves a deliberate quick unlike when a note changes.
  assert.deepEqual((await c.read()).items, []);
  await editor.locator("[data-review-remove]").click();
  await editor.getByText("Feedback removed.").waitFor();
  await editor.locator("[value=up]").check();
  await editor.locator('[value="4"]').check();
  await editor.locator("textarea").fill(note);
  await editor.locator("[type=submit]").click();
  await editor.getByText("Private feedback saved.").waitFor();
  assert.equal((await c.read()).items[0].liked, true);
  const d = await open(chromium);
  const other = await show(d);
  assert.equal(await other.locator("textarea").inputValue(), note);
  assert(await other.locator('[value="4"]').isChecked());
  await other.locator("[value=down]").check();
  await other.locator('[name=quality][value=""]').check();
  await other.locator("[type=submit]").click();
  await other.getByText("Private feedback saved.").waitFor();
  assert.deepEqual((await d.read()).items, []);
  await editor.locator("textarea").fill("stale draft");
  await editor.locator("[type=submit]").click();
  await editor.getByText(/Copy your note/).waitFor();
  assert.equal(await editor.locator("textarea").inputValue(), "stale draft");
  await other.locator("[data-review-remove]").click();
  await other.getByText("Feedback removed.").waitFor();
  assert.equal(await other.locator("textarea").inputValue(), "");
  console.log(
    "PASS full-length note, rating, reopen, vote change, stale draft and removal",
  );
  {
    const a = await open(chromium);
    const candidates = await a.ids();
    const related = (id, more = {}) =>
      galleryPage(
        data,
        [],
        artworkFilters(new URLSearchParams({ related: id, ...more })),
      );

    const similarIds = (p) => p.items.map((x) => x.assetId);
    for (const pred of [(n) => n > 24, (n) => n === 0]) {
      const index = candidates.findIndex((id) => pred(related(id).total));
      assert(index >= 0);
      const id = candidates[index];
      const expected = related(id);
      const row = a.f
        .locator("[data-artwork-grid] [data-artwork-id]")
        .nth(index);
      await row.locator("[data-share-quick-like]").click();
      await a.wait();
      await row.locator("[data-like-similar]").click();
      assert.deepEqual(await a.ids(), similarIds(expected));
      if (expected.nextAfter) {
        await a.tap("#next");
        assert.deepEqual(
          await a.ids(),
          similarIds(
            galleryPage(
              data,
              [],
              artworkFilters(
                new URL(
                  galleryHref(
                    artworkFilters(new URLSearchParams({ related: id })),
                    { after: expected.nextAfter },
                  ),
                  "https://reference.invalid",
                ).searchParams,
              ),
            ),
          ),
        );
        await a.tap("#back");
        assert.deepEqual(await a.ids(), similarIds(expected));
        const query = expected.items[0].title.split(" ")[0];
        await a.f.locator(".gallery-controls [name=art]").fill(query);
        await a.f.locator(".gallery-controls [name=art]").press("Enter");
        assert.deepEqual(
          await a.ids(),
          similarIds(related(id, { art: query })),
        );
      }
      console.log("PASS", id, expected.total);
      await a.tap("#liked-artwork");
      await a.tap(a.like);
      await a.wait();
      await a.tap("#see-archive");
    }
    assert.deepEqual((await a.read()).items, []);
  }
  console.log("PASS persisted, conflict, reload, liked artwork and undo");
})().finally(() => Promise.all(browsers.map((b) => b.close())));
