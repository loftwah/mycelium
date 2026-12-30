import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { library, stride } from "./library-backend.mjs";
import { memberLibrary } from "./library-client.mjs";
const db = new DatabaseSync(":memory:");
const sql = {
  exec(q, ...args) {
    const rows = db.prepare(q).all(...args);
    return { toArray: () => rows };
  },
};
const owner = { actor: { kind: "member", memberId: "one" }, role: "owner" };
const other = { actor: { kind: "member", memberId: "two" }, role: "member" };
const client = (who = owner) =>
  memberLibrary((method, p) => library(sql, who, method === "writeBeats", p));
const a = client(),
  b = client(other),
  stale = client();
assert.equal((await a.state()).enabled, false);
await assert.rejects(a.store("current", {}), /off/);
await a.change("enable");
for (const caller of [
  null,
  { ...owner, workflow: {} },
  { ...owner, role: "guest" },
  { ...owner, actor: { kind: "agent", memberId: "one" } },
]) {
  for (const write of [true, false])
    assert.equal(
      library(sql, caller, write, {
        op: write ? "erase" : "state",
        revision: 1,
      }).status,
      403,
    );
}
const beat = JSON.parse(
  readFileSync(new URL("./Four-bars.json", import.meta.url)),
);
await Promise.all(
  ["current", "recovery", "kit/rain", "beat/雪"].map((k) => a.store(k, beat)),
);
await stale.state();
await a.store("fav", [1, 2]);
await assert.rejects(stale.store("current", {}), /changed/);
await assert.rejects(stale.change("erase"), /Reopen/);
await b.state();
await b.change("enable");
assert.deepEqual(await b.store(), []);
await b.store("current", { other: true });
for (let n = 0; n < 26; n++) await a.store("beat/" + n, { n });
assert.equal((await a.store()).length, 31);
await a.store("beat/0", null, true);
assert.equal(await a.store("beat/0"), undefined);
const revision = (await a.state()).revision;
const part = {
  op: "put",
  name: "current",
  transfer: crypto.randomUUID(),
  total: 2,
  index: 0,
  revision,
  chunk: "a".repeat(stride),
};
const send = (p, now = 0) =>
  library(sql, owner, true, { ...part, ...p }, now).status;
assert.equal(send({}), 200);
assert.equal(send({}), 200);
assert.equal(send({ chunk: "b".repeat(stride) }), 409);
assert.equal(send({ op: "commit" }), 409);
assert.equal(send({ index: 1, chunk: "cA==" }, 1800000), 409);
assert.deepEqual(await a.store("current"), beat);
await a.change("pause");
assert.equal(send({ revision: revision + 1 }), 403);
await a.change("enable");
const name = "user-" + crypto.randomUUID(),
  bytes = new Uint8Array(32 * 1024 * 1024);
for (let i = 0; i < bytes.length; i++) bytes[i] = i % 251;
await a.store(name, bytes.buffer);
const reopened = client();
await reopened.state();
assert.deepEqual(new Uint8Array(await reopened.store(name)), bytes);
assert.deepEqual(await reopened.store("beat/雪"), beat);
await assert.rejects(
  a.store(name, new ArrayBuffer(bytes.length + 1)),
  /32 MiB/,
);
await reopened.change("erase");
await assert.rejects(a.store("current", beat), /changed/);
for (const table of ["drum_records", "drum_parts", "drum_pending"])
  assert.equal(
    db.prepare("SELECT COUNT(*) n FROM " + table + " WHERE member=?").get("one")
      .n,
    0,
  );
assert.deepEqual(await b.store("current"), { other: true });
db.close();
console.log(
  "SP-16 library passed including 32 MiB recovery, conflicts and member isolation",
);
