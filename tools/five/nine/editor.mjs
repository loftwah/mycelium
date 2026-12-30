// The embedded frame is not a public recipient URL. Only adapt the four
// public link constructors. Keep actual browser origins for network checks.
import { buildSync } from "../legacy/node_modules/esbuild/lib/main.js";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import assert from "node:assert/strict";

const [root, out] = process.argv.slice(2).map((p) => resolve(p));
const path = join(root, "src/browser/share-experiences.ts");
const raw = readFileSync(path, "utf8");
const caption = "topNineCaption(snapshot, location.origin)";
const result = "new URL(location.pathname, location.origin)";
assert.equal(raw.split(caption).length, 4);
assert.equal(raw.split(result).length, 2);
const source = raw
  .replaceAll(
    caption,
    'topNineCaption(snapshot, "https://composer.loftwah.com")',
  )
  .replace(
    result,
    'game === "top-nine" ? new URL("https://composer.loftwah.com/top-nine") : ' +
      result,
  );
const entry = readFileSync(join(out, "entry.ts"), "utf8");
const importLine = 'import { mountShareExperience } from "' + path + '";';
assert(entry.includes(importLine));
const run = entry.replace(importLine, "");
buildSync({
  stdin: {
    contents: source + "\n" + run,
    sourcefile: path,
    resolveDir: dirname(path),
    loader: "ts",
  },
  bundle: true,
  minify: true,
  platform: "browser",
  format: "esm",
  outfile: join(out, "client/bundle/bridge.js"),
});
