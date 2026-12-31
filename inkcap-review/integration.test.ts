import { DatabaseSync } from "node:sqlite";
import { expect, test } from "vitest";
import { bonsaiFileSource } from "./src/bonsai-file-source.js";
import { FileEdits } from "./store.js";

test("128 committed files, blocked save, explicit release and successful retry", async () => {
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
  const repo = "example",
    branch = "main",
    commit = "a".repeat(40);
  const key = (path) => ({ repo, branch, path });
  const file = (i) => "slot-" + i + ".txt";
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
    expect(result.kind).toBe("saved");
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
  const source = bonsaiFileSource({
    repository: repo,
    branch,
    onSaved() {},
    onSaveState() {},
    async request(method, input) {
      if (method === "files.read") {
        const k = key(input.path);
        const version = store.revision(lane, k);
        return {
          version,
          text: "saved",
          commit,
          blob: commit,
          ref: branch,
          path: k.path,
          size: 5,
          binary: false,
          pending: store.pending(lane, k),
        };
      }
      if (method === "files.discard") return store.discard(lane, input);
      throw Error(method);
    },
  });
  const path = file(0),
    k = key(path),
    rev = store.revision(lane, k);
  await source.read(path, signal);
  expect(() => add(128)).toThrow(/Discard a saved file/);
  expect(await source.releaseSlot(path, rev, signal, () => true)).toBe(
    "discarded",
  );
  expect(store.read(lane, k)).toBeNull();
  expect(store.revision(lane, k)).toBe(rev);
  expect(store.read("member-b", k).revision).toBe(other);
  expect(await source.releaseSlot(path, rev, signal, () => true)).toBe(
    "not_found",
  );
  add(128);
  expect(() => add(129)).toThrow(/Discard a saved file/);
  expect(store.settled(lane)).toHaveLength(128);
  expect(store.settled("member-b")).toHaveLength(1);
  console.log(
    "128 synced rows blocked 129. Released one copy and retried 129. Revision retained. 130 blocked. Other member unchanged.",
  );
  db.close();
});
