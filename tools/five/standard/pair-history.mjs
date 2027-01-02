// Offline only. Read Git objects from clean, audited projects. Never stage files.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, resolve, sep } from "node:path";
import { identities } from "./team-pair.mjs";

const names = ["Spin", "Share"];
const recovery = JSON.parse(
  readFileSync(new URL("./recovery.json", import.meta.url)),
);
const isolated = { Spin: recovery.Spin.appId, Share: recovery.Share.appId };
const json = (path) => JSON.parse(readFileSync(path));
const commit = /^[a-f0-9]{40}$/;
const env = {
  PATH: process.env.PATH,
  GIT_ALLOW_PROTOCOL: "file",
  GIT_NO_REPLACE_OBJECTS: "1",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_TERMINAL_PROMPT: "0",
  GIT_OPTIONAL_LOCKS: "0",
};
function git(cwd, ...args) {
  return execFileSync("git", ["-c", "core.hooksPath=/dev/null", ...args], {
    cwd,
    env,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 8 * 1024 * 1024,
  }).trimEnd();
}

function inspect(root, name, ids, expected) {
  const pin = json(join(root, "verified.json"))[name];
  const cwd = realpathSync(join(root, name));
  assert.equal(cwd, join(root, name), "Unexpected project symlink");
  const run = (...args) => git(cwd, ...args);
  assert.equal(run("rev-parse", "--show-toplevel"), cwd);
  assert.equal(run("symbolic-ref", "HEAD"), "refs/heads/main");
  assert.equal(run("rev-parse", "--is-shallow-repository"), "false");
  const head = run("rev-parse", "HEAD");
  assert.match(head, commit);
  if (expected !== undefined)
    assert.equal(head, expected, name + " has the wrong base");
  assert.equal(
    head,
    pin.projectCommit,
    name + " differs from the audited commit",
  );
  assert.equal(
    run("status", "--porcelain", "--untracked-files=all"),
    "",
    name + " has local changes",
  );
  assert.equal(
    run("ls-files", "-ci", "--exclude-standard"),
    "",
    "Ignored files are tracked",
  );
  for (const entry of run("ls-tree", "--name-only", "HEAD").split("\n")) {
    assert(
      [
        ".gitignore",
        "bundle",
        "package.json",
        "pnpm-lock.yaml",
        "pnpm-workspace.yaml",
        "src",
      ].includes(entry),
      "Unexpected project root entry",
    );
  }
  const tree = run("rev-parse", "HEAD^{tree}");
  if (pin.tree !== undefined)
    assert.equal(tree, pin.tree, "Recorded tree mismatch");
  assert(pin.appId === ids[name], name + " receipt identity mismatch");
  assert.match(pin.digest, /^sha256:[a-f0-9]{64}$/);
  assert.match(pin.capturedRevision, /^git:[a-f0-9]{40}$/);
  assert(Number.isSafeInteger(pin.artifacts) && pin.artifacts > 0);
  const { fungi } = JSON.parse(run("show", "HEAD:package.json"));
  assert(fungi.appId === ids[name], name + " package identity mismatch");
  assert.equal(
    fungi.app.displayName,
    name === "Spin" ? "Spin" : "Maestro Share",
  );
  assert.deepEqual(
    fungi.app.calls,
    name === "Spin"
      ? [{ appId: ids.Share, methods: ["boardPreview"] }]
      : undefined,
  );
  const peer = ids[name === "Spin" ? "Share" : "Spin"];
  const bridge = run("show", "HEAD:bundle/bridge.js");
  assert.equal(
    bridge.split(JSON.stringify(peer)).length,
    name === "Spin" ? 3 : 2,
    name + " bridge identity mismatch",
  );
  return { cwd, head, tree, pin };
}

function build(work, out, mode, name, base, target) {
  const dir = join(work, name);
  mkdirSync(dir);
  const run = (...args) => git(dir, ...args);
  run("init", "-q", "-b", "main");
  // These paths are absolute local directories. Check the fetched tips again
  // in case another process advanced an input after inspection.
  for (const source of [base, target]) {
    run("fetch", "-q", "--no-tags", source.cwd, "refs/heads/main");
    assert.equal(run("rev-parse", "FETCH_HEAD"), source.head, "Input moved");
  }
  if (mode === "rollback")
    run("merge-base", "--is-ancestor", target.head, base.head);
  const { tree, pin } = target;
  if (pin.originalProject !== undefined)
    assert.match(pin.originalProject, commit);
  let head = base.head;
  if (tree !== base.tree) {
    head = run(
      "-c",
      "user.name=Private build",
      "-c",
      "user.email=build@example.invalid",
      "commit-tree",
      tree,
      "-p",
      base.head,
      "-m",
      mode + " " + name + " " + pin.digest,
    );
    assert.equal(run("show", "-s", "--format=%P", head), base.head);
  } else {
    assert.equal(
      pin.digest,
      base.pin.digest,
      "Different release for the same tree",
    );
  }
  run("update-ref", "refs/heads/main", head);
  const bundle = join(out, name + ".bundle");
  run("bundle", "create", bundle, "refs/heads/main");
  assert.equal(run("bundle", "list-heads", bundle), head + " refs/heads/main");
  // Restore without access to the temporary repository's objects. Only the
  // fast-forward history and audited files should reach the delivered copy.
  const restored = join(out, name);
  git(out, "clone", "-q", "-b", "main", bundle, name);
  const check = (...args) => git(restored, ...args);
  check("remote", "remove", "origin");
  check("fsck", "--full", "--strict");
  assert.equal(check("rev-parse", "HEAD"), head);
  assert.equal(check("rev-parse", "HEAD^{tree}"), tree);
  check("merge-base", "--is-ancestor", base.head, head);
  assert.equal(check("status", "--porcelain", "--ignored"), "");
  const data = readFileSync(bundle);
  // The builder's source revision and project commit have different owners.
  // Keep its audit fields separate from the new Git history and bundle hash.
  return {
    appId: pin.appId,
    capturedRevision: pin.capturedRevision,
    digest: pin.digest,
    artifacts: pin.artifacts,
    base: base.head,
    tree,
    originalProject: pin.originalProject ?? target.head,
    projectCommit: head,
    bytes: data.length,
    sha256: createHash("sha256").update(data).digest("hex"),
  };
}

export function packagePair(
  mode,
  idsFile,
  current,
  audited,
  destination,
  spin,
  share,
) {
  assert(
    ["link", "advance", "rollback"].includes(mode),
    "Choose link, advance or rollback",
  );
  const ids = identities(json(idsFile));
  const expected = { Spin: spin, Share: share };
  const from = realpathSync(current),
    to = realpathSync(audited);
  const parent = realpathSync(dirname(resolve(destination)));
  const output = join(parent, basename(resolve(destination)));
  assert(!existsSync(output), "Choose a fresh output directory");
  for (const root of [from, to])
    assert(!output.startsWith(root + sep), "Keep output outside inputs");
  const inputs = names.map((name) => {
    assert.match(expected[name], commit);
    const base = inspect(
      from,
      name,
      mode === "link" ? isolated : ids,
      expected[name],
    );
    const target = inspect(to, name, ids);
    return [name, base, target];
  });
  assert(
    inputs.some(([, a, b]) => a.tree !== b.tree),
    "No tree changes",
  );
  const work = mkdtempSync(join(parent, ".pair-"));
  try {
    const out = join(work, "result");
    mkdirSync(out, { mode: 0o700 });
    const result = {};
    for (const [name, base, target] of inputs)
      result[name] = build(work, out, mode, name, base, target);
    writeFileSync(
      join(out, "verified.json"),
      JSON.stringify(result, null, 2) + "\n",
      { mode: 0o600 },
    );
    assert(!existsSync(output), "Destination appeared during packaging");
    renameSync(out, output);
    return result;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  process.umask(0o077);
  assert.equal(
    process.argv.length,
    9,
    "MODE IDS CURRENT AUDITED OUTPUT SPIN_BASE SHARE_BASE",
  );
  const result = packagePair(...process.argv.slice(2));
  for (const [name, record] of Object.entries(result))
    console.log(name, record.base, record.projectCommit, record.tree);
}
