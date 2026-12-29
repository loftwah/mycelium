import { execFileSync } from "node:child_process";
import { resolve, join } from "node:path";
import {
  mkdirSync,
  copyFileSync,
  cpSync,
  writeFileSync,
  readFileSync,
} from "node:fs";
import assert from "node:assert/strict";
const here = import.meta.dirname;
const [assets, root] = process.argv.slice(2).map((x) => resolve(x));
const source = join(assets, "projects/ldraw");
const run = (script, ...args) =>
  execFileSync(
    process.execPath,
    [join(here, "../authority", script), ...args],
    { stdio: "inherit" },
  );
mkdirSync(root);
for (const [mode, sdk] of [
  ["legacy", resolve(here, "../legacy")],
  ["modern", resolve(here, "../../../spin-draw")],
]) {
  const client = join(root, mode + "-client");
  mkdirSync(client);
  copyFileSync(join(source, "package.json"), join(client, "package.json"));
  const bundle = join(client, "bundle");
  cpSync(join(source, "bundle"), bundle, { recursive: true });
  function patch(path, from, to) {
    const file = join(bundle, path),
      s = readFileSync(file, "utf8");
    assert.equal(
      s.split(from).length,
      from.startsWith("Drawings stay in IndexedDB") ? 3 : 2,
      from,
    );
    writeFileSync(
      file,
      s.replaceAll(from, () => to),
    );
  }
  const main = "assets/index-B3cfwwum.js";
  patch(
    "index.html",
    '<script src="./bridge.js"></script>',
    '<script src="./bridge.js"></script><script src="./drafts.js"></script>',
  );
  patch(
    main,
    "let r=await YY();",
    "let r=await window.drawingDraft.start(UY);",
  );
  patch(
    main,
    "je.current=!0}catch(e){if(t)return;s(e instanceof Error?e.message:`Local draft",
    "je.current=!1}catch(e){if(t)return;s(e instanceof Error?e.message:`Local draft",
  );
  patch(
    main,
    "Recovered previous local save",
    "Recovered previous Oyster draft",
  );
  patch(
    main,
    "Restored from this browser",
    "Opened Oyster draft · save changes manually",
  );
  patch(
    main,
    "The latest local save was damaged. The previous save was recovered; download a copy.",
    "Latest draft damaged. Recovered the previous save. Download an editable copy.",
  );
  patch(
    main,
    "Local browser storage · keep an editable download",
    "In memory · Save editable or choose Draft",
  );
  const html = join(bundle, "index.html");
  const markup = readFileSync(html, "utf8")
    .replaceAll(
      "Your drawings stay in this browser — no account or uploads.",
      "Choose Draft to save a private copy in Oyster. Otherwise your drawing stays in the tab.",
    )
    .replace(
      "Drafts stay in this browser.",
      "Use Draft to keep an Oyster copy.",
    );
  assert(!markup.includes("stay in this browser"));
  writeFileSync(html, markup);
  patch(
    main,
    "Images are embedded locally. Nothing is uploaded or fetched from a remote service.",
    "Images stay in the drawing. Saving a draft to Oyster includes them.",
  );
  patch(
    main,
    "Drawings stay in IndexedDB; presentation and exports stay in the browser.",
    "Oyster drafts are optional. Presentation and exports run in the browser.",
  );
  const anchor = "children:y?`Save whole drawing`:`Save editable`})";
  patch(
    main,
    anchor,
    anchor +
      ",(0,M.jsx)(`button`,{id:`open-draft`,disabled:!n,onClick:()=>window.drawingDraft.open(()=>NS(e.getSceneElementsIncludingDeleted(),e.getAppState(),e.getFiles(),`local`),UY),children:`Draft`})",
  );
  copyFileSync(join(here, "drafts.js"), join(bundle, "drafts.js"));
  run("make-bridge.mjs", sdk, join(bundle, "bridge.js"), "ldraw");
  run("pack.mjs", client, join(here, "backend"), join(root, mode), sdk);
}
