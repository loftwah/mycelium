import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
function checkOriginals() {
  const root = join(import.meta.dirname, "originals");
  const files = Object.values(
    JSON.parse(readFileSync(join(import.meta.dirname, "images.json"))),
  );
  assert.equal(files.length, 6);
  assert.deepEqual(readdirSync(root).sort(), files.map((f) => f.name).sort());
  for (const file of files) {
    const b = readFileSync(join(root, file.name));
    assert.equal(b.length, file.bytes);
    assert.equal(createHash("sha256").update(b).digest("hex"), file.sha256);
  }
}
import { buildSync } from "../legacy/node_modules/esbuild/lib/main.js";
import { join } from "node:path";
export function campaigns() {
  checkOriginals();
  return (
    buildSync({
      entryPoints: [join(import.meta.dirname, "panel.ts")],
      bundle: true,
      format: "iife",
      platform: "browser",
      globalName: "shareCampaignPanel",
      target: "es2022",
      write: false,
      minify: true,
      nodePaths: [join(import.meta.dirname, "../share/node_modules")],
    }).outputFiles[0].text + "\nshareCampaignPanel.install(nav,items,sha);\n"
  );
}
