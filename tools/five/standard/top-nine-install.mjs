// Synthetic #8 trials only. Never use an owner installation.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { installations, url, key } from "./trial-host.mjs";
import { installRelease } from "./node_modules/@fungi.computer/oyster/dist/pack.js";
import {
  parseRelease,
  verifyRelease,
} from "./node_modules/@fungi.computer/oyster/dist/host.js";
assert.match(url, /^http:\/\/127\.0\.0\.1:\d+$/);
const [directory] = process.argv.slice(2);
const release = parseRelease(
  JSON.parse(readFileSync(directory + "/release.json")),
);
const desktop = release.appId === "app_tourtois";
const installationId = desktop ? "tourtois" : "top-nine";
const identity = {
  tourtois: "app_tourtois",
  "top-nine": "app_u4weryvfuerjwxcvdbsxs",
};
assert.equal(release.appId, identity[installationId]);
if (desktop)
  assert(
    [
      "sha256:03f4afc106eb248350b3b73566e21e473198207527ab55bccc2ea0a4a4167733",
      "sha256:52297fc92425890ddce7ee98430cf74f50640f54992b8ed3396f49bc9cbfeb25",
    ].includes(release.artifact.artifactDigest),
  );
const get = (ref) => {
  assert.match(ref, /^artifact:[a-zA-Z0-9.-]+$/);
  return readFileSync(directory + "/artifacts/" + ref.slice(9));
};
await verifyRelease({ get }, release);
if (!desktop) {
  const decl = JSON.parse(get(release.artifact.artifactRef)).declaration;
  assert.deepEqual(decl.capabilities, []);
  assert.deepEqual(decl.calls ?? [], []);
}
const rows = await installations();
for (const r of rows) assert.equal(r.appId, identity[r.installationId]);
if (desktop) assert.equal(rows.length, 0);
else assert(rows.some((x) => x.installationId === "tourtois"));
const previous = rows.find((x) => x.installationId === installationId);
const response = await installRelease({
  url,
  key,
  directory,
  installationId,
  ...(desktop ? { defaultApp: true, firstRunUiCheck: true } : {}),
});
assert(response.ok, "Install failed " + response.status);
const active = (await installations()).find(
  (x) => x.installationId === installationId,
);
assert.equal(active.status, "enabled");
assert.deepEqual(active.release, release);
assert.deepEqual(
  active.authority.approvedGrants.map((x) => x.capability).sort(),
  desktop ? ["app.storage", "team.shell"] : [],
);
if (previous) assert.equal(previous.instanceId, active.instanceId);
console.log(
  installationId,
  previous?.release.releaseId ?? "new",
  release.releaseId,
  release.artifact.artifactDigest,
);
