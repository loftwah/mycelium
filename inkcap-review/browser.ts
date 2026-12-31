import { DatabaseSync } from "node:sqlite";
import { FileEdits } from "./store.js";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium, webkit } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_MODULE,
);
const origin = "http://127.0.0.1:19791";
async function trial(engine, width) {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE receipts(key TEXT, result TEXT)");
  const store = new FileEdits({
    sql: {
      exec(sql, ...args) {
        const values = db.prepare(sql).all(...args);
        return { toArray: () => values };
      },
    },
    transactionSync(run) {
      db.exec("BEGIN");
      try {
        const result = run();
        db.exec("COMMIT");
        return result;
      } catch (err) {
        db.exec("ROLLBACK");
        throw err;
      }
    },
  });
  const repo = "field-notes",
    branch = "main",
    commit = "a".repeat(40);
  const key = (path) => ({ repo, branch, path });
  const file = (i) => (i === 0 ? "src/garden.ts" : "slot-" + i + ".txt");
  function add(i, lane = "member-a", revision = null) {
    const result = store.save(
      lane,
      {
        ...key(file(i)),
        revision,
        text: "saved",
        baseCommit: commit,
        baseBlob: null,
      },
      () => {},
    );
    assert.equal(result.kind, "saved");
    store.settle(store.read(lane, key(file(i))), {
      kind: "synced",
      revision: result.revision,
      commit,
    });
    return result.revision;
  }
  for (let n = 0; n < 128; n++) add(n);
  const other = add(0, "member-b");
  const lane = "member-a",
    signal = new AbortController().signal;
  const path = file(0),
    k = key(path),
    rev = store.revision(lane, k);
  const git = new Map([[path, "saved"]]);
  let changes = 0,
    blocked = 0;
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({
      viewport: { width, height: 780 },
      hasTouch: true,
    });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on("pageerror", (err) => errors.push(err.message));
    await page.route("**/*", (r) =>
      new URL(r.request().url()).origin === origin ? r.continue() : r.abort(),
    );
    await page.exposeFunction("trialRequest", (method, input) => {
      const name = input.path;
      if (method === "files.read") {
        const text = git.get(name) ?? null;
        const pending = store.pending(lane, key(name));
        return {
          path: name,
          version: store.revision(lane, key(name)),
          commit,
          ref: branch,
          text,
          size: text?.length ?? 0,
          binary: false,
          blob: text === null ? null : commit,
          ...(pending ? { pending } : {}),
        };
      }
      if (method === "files.discard") {
        assert.deepEqual(input, { ...k, revision: rev });
        changes++;
        return store.discard(lane, input);
      }
      if (method === "files.save") {
        try {
          const result = store.save(lane, input, () => {});
          if (result.kind === "saved") {
            git.set(name, input.text);
            store.settle(store.read(lane, input), {
              kind: "synced",
              revision: result.revision,
              commit,
            });
          }
          return result;
        } catch (e) {
          if (String(e).includes("Discard a saved file")) blocked++;
          throw e;
        }
      }
      if (method === "files.sync")
        return { settled: store.settled(lane), more: false };
      throw Error(method);
    });
    const btn = (name) => page.getByRole("button", { name, exact: true });
    const release = btn("Free saved slot…"),
      confirm = btn("Free saved slot");
    await page.goto(origin + "/slot.html");
    const editor = page.getByRole("textbox", { name: path, exact: true });
    await editor.waitFor();
    const fits = async () =>
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    const save = async () => {
      await btn("More").tap();
      await page.getByText("Save As…", { exact: true }).tap();
      await page.getByRole("textbox", { name: "Path" }).fill(file(128));
      await btn("Save").tap();
    };
    await save();
    await btn("Cancel").waitFor();
    await page
      .getByText(/Your saved slots are full/)
      .first()
      .waitFor();
    assert.equal(blocked, 1);
    assert(!git.has(file(128)));
    await btn("Cancel").tap();
    await release.tap();
    await btn("Cancel").tap();
    assert.equal(changes, 0);
    await release.press("Enter");
    await confirm.waitFor();
    await page.keyboard.press("Escape");
    assert.equal(changes, 0);
    git.set(path, "a change from another host");
    await release.tap();
    await confirm.tap();
    await page.getByText(/Could not confirm a free slot/).waitFor();
    assert.equal(changes, 0);
    assert.equal(store.read(lane, k).revision, rev);
    git.set(path, "saved");
    await release.tap();
    await confirm.waitFor();
    await fits();
    await page.waitForTimeout(260);
    await page.screenshot({
      path: "../slot-" + engine.name() + width + ".png",
    });
    if (width === 1150) await confirm.press("Enter");
    else await confirm.tap();
    await page.getByText(/Freed one saved slot/).waitFor();
    assert.equal(changes, 1);
    assert.equal(store.read(lane, k), null);
    assert.equal(store.revision(lane, k), rev);
    assert.equal(store.read("member-b", k).revision, other);
    await save();
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    assert.equal(git.get(file(128)), "saved");
    assert.equal(git.get(path), "saved");
    assert.equal(store.settled(lane).length, 128);
    assert.equal(store.settled("member-b").length, 1);
    assert.equal(changes, 1);
    assert.deepEqual(errors, []);
    await fits();
    console.log(
      engine.name(),
      width,
      "129 explained, cancel, Escape, new Git text protected, one confirmed release, identical retry saved, other member unchanged",
    );
  } finally {
    await browser.close();
    db.close();
  }
}
for (const engine of [chromium, webkit])
  for (const width of [320, 390, 1150]) await trial(engine, width);
