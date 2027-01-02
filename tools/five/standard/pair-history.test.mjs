import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { packagePair } from "./pair-history.mjs";

const ids = { Spin: "app_test_spin", Share: "app_test_share" };
const recovery = JSON.parse(
  readFileSync(new URL("./recovery.json", import.meta.url)),
);
const isolated = { Spin: recovery.Spin.appId, Share: recovery.Share.appId };
const names = ["Spin", "Share"];
const save = (file, data) => writeFileSync(file, JSON.stringify(data));
const read = (file) => JSON.parse(readFileSync(file));
const git = (cwd, ...args) =>
  execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    env: {
      PATH: process.env.PATH,
      GIT_CONFIG_NOSYSTEM: "1",
      GIT_CONFIG_GLOBAL: "/dev/null",
      GIT_AUTHOR_NAME: "Example",
      GIT_AUTHOR_EMAIL: "test@example.invalid",
      GIT_COMMITTER_NAME: "Example",
      GIT_COMMITTER_EMAIL: "test@example.invalid",
    },
  }).trim();
const tip = (root, name) => git(join(root, name), "rev-parse", "HEAD");
function pair(root, revision, identity = ids) {
  const pins = {};
  for (const name of names) {
    const dir = join(root, name);
    mkdirSync(join(dir, "bundle"), { recursive: true });
    const spin = name === "Spin";
    const v = spin ? revision : 1;
    const peer = spin ? identity.Share : identity.Spin;
    const app = spin
      ? {
          displayName: "Spin",
          calls: [{ appId: peer, methods: ["boardPreview"] }],
        }
      : { displayName: "Maestro Share" };
    save(join(dir, "package.json"), { fungi: { appId: identity[name], app } });
    save(join(dir, "bundle/bridge.js"), spin ? [peer, peer] : [peer]);
    writeFileSync(join(dir, ".gitignore"), "dist/\n");
    writeFileSync(
      join(dir, "bundle", v === 1 ? "old.png" : "new.png"),
      Buffer.from([0, 255, v]),
    );
    git(dir, "init", "-q", "-b", "main");
    git(dir, "add", ".");
    git(dir, "commit", "-qm", "Example " + v);
    mkdirSync(join(dir, "dist"));
    writeFileSync(join(dir, "dist/ignored"), "generated only");
    const projectCommit = tip(root, name);
    pins[name] = {
      appId: identity[name],
      projectCommit,
      capturedRevision: "git:" + projectCommit,
      digest: "sha256:" + String(v).repeat(64),
      artifacts: 2,
    };
  }
  save(join(root, "verified.json"), pins);
}
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "pair-history-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const [base, next, out, back, file] = [
    "base",
    "next",
    "out",
    "back",
    "ids.json",
  ].map((x) => join(root, x));
  save(file, ids);
  pair(base, 1);
  pair(next, 2);
  const pack = (
    mode = "advance",
    from = base,
    target = next,
    dest = out,
    spin = tip(from, "Spin"),
  ) => packagePair(mode, file, from, target, dest, spin, tip(from, "Share"));
  return { base, next, out, back, pack };
}

test("a restored bundle advances exactly one parent and rollback restores the earlier tree", (t) => {
  const { base, next, out, back, pack } = fixture(t);
  const result = pack();
  assert.deepEqual(result, read(join(out, "verified.json")));
  assert.equal(result.Share.projectCommit, tip(base, "Share"));
  assert.equal(git(join(out, "Spin"), "rev-parse", "HEAD^"), tip(base, "Spin"));
  assert.equal(
    git(join(out, "Spin"), "rev-parse", "HEAD^{tree}"),
    git(join(next, "Spin"), "rev-parse", "HEAD^{tree}"),
  );
  assert.equal(git(join(out, "Spin"), "rev-list", "--count", "HEAD"), "2");
  assert.equal(git(join(out, "Spin"), "remote"), "");
  assert.equal(existsSync(join(out, "Spin/dist")), false);
  assert.equal(existsSync(join(out, "Spin/bundle/old.png")), false);
  assert.throws(() => pack(), /fresh output/);
  const restored = pack("rollback", out, base, back);
  assert.equal(restored.Spin.base, result.Spin.projectCommit);
  assert.notEqual(restored.Spin.projectCommit, tip(base, "Spin"));
  assert.equal(
    git(join(back, "Spin"), "rev-parse", "HEAD^"),
    result.Spin.projectCommit,
  );
  assert.equal(
    git(join(back, "Spin"), "rev-parse", "HEAD^{tree}"),
    git(join(base, "Spin"), "rev-parse", "HEAD^{tree}"),
  );
  assert.equal(git(join(back, "Spin"), "rev-list", "--count", "HEAD"), "3");
  assert.equal(restored.Share.projectCommit, result.Share.projectCommit);
  assert.equal(
    restored.Spin.digest,
    read(join(base, "verified.json")).Spin.digest,
  );
});

test("refuse the wrong base, an unaudited head and a rollback outside the current history", (t) => {
  const { base, next, out, pack } = fixture(t);
  assert.throws(
    () => pack("advance", base, next, out, tip(next, "Spin")),
    /wrong base/,
  );
  assert.throws(() => pack("rollback"), /merge-base/);
  const receipt = join(next, "verified.json"),
    data = read(receipt);
  data.Spin.projectCommit = tip(base, "Spin");
  save(receipt, data);
  assert.throws(() => pack(), /audited commit/);
  assert(!existsSync(out));
});
test("reject dirty inputs and leave no partial output", (t) => {
  const { base, next, out, pack } = fixture(t);
  for (const path of [
    join(next, "Share/untracked"),
    join(base, "Spin/untracked"),
  ]) {
    writeFileSync(path, "private");
    assert.throws(() => pack(), /local changes/);
    rmSync(path);
  }
  writeFileSync(join(next, "Spin/bundle/bridge.js"), "edited");
  assert.throws(() => pack(), /local changes/);
  assert(!existsSync(out));
});
test("a mismatched receipt or package cannot change the selected identity", (t) => {
  const { next, out, pack } = fixture(t);
  const receipt = join(next, "verified.json"),
    data = read(receipt);
  data.Share.appId = ids.Spin;
  save(receipt, data);
  assert.throws(() => pack(), /receipt identity/);
  data.Share.appId = ids.Share;
  const dir = join(next, "Share"),
    path = join(dir, "package.json"),
    manifest = read(path);
  manifest.fungi.appId = ids.Spin;
  save(path, manifest);
  git(dir, "commit", "-qam", "Wrong identity");
  data.Share.projectCommit = tip(next, "Share");
  save(receipt, data);
  assert.throws(() => pack(), /package identity/);
  assert(!existsSync(out));
});
test("initial linking requires the isolated base and an explicit operation", (t) => {
  const { base, out, pack } = fixture(t);
  const initial = join(base, "../initial");
  pair(initial, 1, isolated);
  assert.throws(() => pack("advance", initial), /receipt identity/);
  const linked = pack("link", initial);
  for (const name of names) {
    assert.equal(linked[name].appId, ids[name]);
    assert.equal(
      git(join(out, name), "rev-parse", "HEAD^"),
      tip(initial, name),
    );
  }
});
test("refuse an unexpected file even if a new pin names the commit", (t) => {
  const { next, out, pack } = fixture(t);
  const dir = join(next, "Spin");
  writeFileSync(join(dir, "notes.txt"), "private");
  git(dir, "add", "notes.txt");
  git(dir, "commit", "-qm", "Unexpected file");
  const receipt = join(next, "verified.json"),
    data = read(receipt);
  data.Spin.projectCommit = tip(next, "Spin");
  save(receipt, data);
  assert.throws(() => pack(), /Unexpected project root entry/);
  assert(!existsSync(out));
});
