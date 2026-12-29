import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { execute } from "./backend/database.mjs";
const db = new DatabaseSync(":memory:");
const sql = {
  exec(query, ...args) {
    const rows = db.prepare(query).all(...args);
    return { toArray: () => rows };
  },
};
const user = (id) => ({
  actor: { kind: "member", memberId: id },
  role: "member",
});
const owner = { ...user("host"), role: "owner" };
const a = user("a"),
  b = user("b");
const read = (u, previous = false) =>
  execute(sql, u, "openDrawing", { previous });
const save = (u, version, data) =>
  execute(sql, u, "saveDrawing", { version, data });
const clear = (u, version) => execute(sql, u, "clearDrawing", { version });
for (const caller of [
  null,
  { ...a, role: "guest" },
  { ...a, workflow: "x" },
  { ...owner, actor: { kind: "agent", memberId: "a" } },
  user(""),
]) {
  for (const result of [
    read(caller),
    save(caller, 0, "QUJD"),
    clear(caller, 0),
  ])
    assert.equal(result.status, 403);
}
assert.equal(read(a).version, 0);
assert.equal(save(a, 0, "QUJD").status, 200);
for (const other of [owner, b]) assert.equal(read(other).data, null);
assert.equal(save(b, 0, "REVG").status, 200);
assert.equal(save(a, 0, "R0hJ").status, 409);
assert.equal(clear(a, 0).status, 409);
assert.equal(save(a, 1, "x".repeat(60004)).status, 400);
assert.equal(save(a, 1, "<i/>").status, 400);
assert.equal(read(a).data, "QUJD");
assert.equal(save(a, 1, "R0hJ").version, 2);
assert.equal(read(a, true).data, "QUJD");
assert.equal(read(a).data, "R0hJ");
assert.equal(clear(a, 2).version, 3);
assert.equal(read(a).data, null);
assert.equal(read(a, true).data, null);
assert.equal(save(a, 0, "QUJD").status, 409);
assert.equal(read(b).data, "REVG");
console.log(
  "PASS member isolation, agent and workflow denial, stale write, removal, history and limits",
);
