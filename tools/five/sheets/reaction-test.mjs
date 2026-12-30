import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import { resolve } from "node:path";
const { reactions } = await import(resolve(process.argv[2], "reactions.mjs"));
const { archiveRevisions: archive } = await import(
  resolve(process.argv[2], "archive-revisions.mjs")
);
const db = new DatabaseSync(":memory:");
const sql = {
  exec(q, ...args) {
    const rows = db.prepare(q).all(...args);
    return { toArray: () => rows };
  },
};
const a = { actor: { kind: "member", memberId: "one" }, role: "owner" };
const b = { actor: { kind: "member", memberId: "two" }, role: "member" };
const read = (who = a, input = {}) =>
  reactions(sql, who, archive, false, input);
const save = (input, who = a) => reactions(sql, who, archive, true, input);
const fixtures = [...archive]
  .slice(0, 130)
  .map(([id, revision], version) => ({
    id,
    revision,
    liked: true,
    less: version % 2 === 1,
    version,
  }));
assert.equal(fixtures.length, 130);
for (const who of [
  null,
  { ...a, role: "guest" },
  { ...a, workflow: {} },
  { ...a, actor: { ...a.actor, kind: "agent" } },
]) {
  assert.equal(read(who).status, 403);
  assert.equal(save(fixtures[0], who).status, 403);
}
assert.deepEqual(read().items, []);
assert.equal(save({ ...fixtures[0], id: "not-in-catalogue" }).status, 409);
assert.equal(save({ ...fixtures[0], revision: "0".repeat(64) }).status, 409);
for (const item of fixtures) assert.equal(save(item).version, item.version + 1);
assert.equal(save(fixtures[0]).status, 409);
assert.deepEqual(read(b).items, []);
assert.equal(save(fixtures[0], b).version, 1);
const first = read();
const next = ({ after, version }) => read(a, { after, version });
const second = next(first),
  third = next(second);
assert.equal(third.after, undefined);
assert.deepEqual(
  [...first.items, ...second.items, ...third.items],
  fixtures
    .map(({ version, ...rest }) => rest)
    .sort((x, y) => (x.id < y.id ? -1 : 1)),
);
assert.equal(save({ ...fixtures[0], liked: false, version: 130 }).version, 131);
assert.equal(next(first).status, 409);
assert.equal(read(b).items.length, 1);
archive.set(fixtures[0].id, "1".repeat(64));
assert.deepEqual(read(b).items, []);
archive.delete(fixtures[1].id);
assert.equal(save({ ...fixtures[1], version: 131 }).status, 409);
db.close();
console.log(
  "Reactions passed across three pages, conflicts, changed artwork, withdrawal and member isolation",
);
