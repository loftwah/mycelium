import { postcards } from "./postcards.mjs";
import { testSDK } from "./large.mjs";
import { createRequire } from "node:module";
import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import path from "node:path";
import { blank } from "../backend/validate.mjs";
const require = createRequire(import.meta.url);
for (const dir of process.argv.slice(2)) {
  const n = path.resolve(dir, "node_modules");
  const es = require(path.join(n, "esbuild"));
  const out = es.buildSync({
    entryPoints: [path.join(import.meta.dirname, "../backend/methods.ts")],
    write: false,
    bundle: true,
    platform: "node",
    format: "cjs",
    nodePaths: [n],
  }).outputFiles[0].text;
  const target = {};
  Function("module", "exports", "require", out)(target, {}, require);
  const m = target.exports.appBackend.methods;
  assert.deepEqual(
    Object.keys(m).filter((key) => !m[key].policy.hidden),
    ["suggestCardOrder", "readProfile"],
  );
  assert.equal(m.readProfile.policy.effect, "read");
  assert.equal(m.suggestCardOrder.policy.effect, "read");
  const db = new DatabaseSync(":memory:");
  try {
    const sql = {
      exec(query, ...args) {
        const rows = db.prepare(query).all(...args);
        return { toArray: () => rows };
      },
    };
    const member = {
      computerId: "local",
      scope: { kind: "team", teamId: "local-team" },
      role: "member",
      actor: { kind: "member", memberId: "local-member" },
    };
    const agent = {
      computerId: "local",
      scope: { kind: "team", teamId: "local-team" },
      actor: { kind: "agent", agentId: "local-reader" },
    };
    const armed = {
      ...member,
      workflow: {
        workflowId: "flow",
        nodeId: "node",
        runId: "run",
        armedBy: member.actor,
      },
    };
    const call = (name, data, caller = member) =>
      m[name].call(data, { ctx: { storage: { sql } } }, caller);
    const profile = blank();
    profile.config.handle = "Fixture";
    profile.cards = ["published", "hidden", "draft", "published"].map(
      (status, index) => ({
        id: crypto.randomUUID(),
        title: "Item " + index,
        description: "",
        url: "https://example.org/" + index,
        status,
        icon: "link",
        group: "Writing",
        pinned: index === 0,
      }),
    );
    const data = { version: 0, document: JSON.stringify(profile) };
    assert.equal((await call("loadProfile", {})).document, null);
    assert.equal((await call("saveProfile", data, armed)).status, 403);
    assert.equal((await call("saveProfile", data, agent)).status, 403);
    await assert.rejects(call("saveProfile", { ...data, memberId: "other" }));
    assert.equal((await call("saveProfile", data)).version, 1);
    assert.equal((await call("showProfile", { version: 1 })).shownVersion, 2);
    assert.equal(
      (await call("readProfile", { handle: "fixture" }, agent)).version,
      2,
    );
    const order = [profile.cards[3].id, profile.cards[0].id];
    const input = { handle: "fixture", version: 2, order };
    const propose = (args, caller = agent) =>
      call("suggestCardOrder", args, caller);
    const before = await call("loadProfile", {});
    const suggestion = await propose(input);
    assert.equal(suggestion.status, 200);
    assert.deepEqual(suggestion.moves, [
      { from: 2, to: 1 },
      { from: 1, to: 2 },
    ]);
    assert.deepEqual(JSON.parse(suggestion.proposal), {
      format: "linkarooie.card-order/1",
      handle: "Fixture",
      version: 2,
      order,
    });
    assert.deepEqual(await call("loadProfile", {}), before);
    for (const ids of [
      [order[0], order[0]],
      [profile.cards[1].id, order[0]],
      [profile.cards[2].id, order[1]],
    ])
      assert.equal((await propose({ ...input, order: ids })).status, 400);
    assert.equal((await propose({ ...input, version: 1 })).status, 409);
    assert.equal((await propose(input, armed)).status, 403);
    await assert.rejects(propose({ ...input, extra: true }));
    await assert.rejects(propose({ ...input, order: [] }));
    assert.equal((await call("saveProfile", data, agent)).status, 403);
    assert.equal(
      (await call("showProfile", { version: 2 }, agent)).status,
      403,
    );
    const recycled = await postcards(call, member, agent, armed, data, db);
    assert.equal((await call("clearProfile", { version: 2 })).status, 409);
    assert.equal((await call("hideProfile", { version: 2 })).version, 3);
    assert.equal(
      (await call("readProfile", { handle: "fixture" }, agent)).status,
      404,
    );
    assert.equal((await propose(input)).status, 404);
    console.log(
      "PASS scoped order proposal, invalid IDs, stale revision, withdrawal and no writes",
    );
    assert.equal((await call("clearProfile", { version: 3 })).document, null);
    assert.equal((await call("loadProfile", {})).version, 4);
    await recycled();
    await testSDK(call);
    console.log(
      "PASS Agar",
      require(path.join(n, "@fungi.computer/agar/package.json")).version,
      "method metadata, strict schemas, workflow denial, member lifecycle and agent read/withdrawal, large transfer",
    );
  } finally {
    db.close();
  }
}
