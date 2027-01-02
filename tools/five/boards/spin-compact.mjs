// Keep the Spin boot manifest under Hub's lease limit without dropping art.
// Small board thumbnails and choice icons become data URLs in one script; the
// remaining artwork stays as files. The heavy modules load after first paint.
import {readdirSync, readFileSync, statSync, unlinkSync, writeFileSync} from "node:fs";
import {join} from "node:path";
import assert from "node:assert/strict";

const PACKED_THUMBS = 126;

function replaceOnce(source, from, to) {
  assert.equal(source.split(from).length, 2, "Spin integration point changed: " + from);
  return source.replace(from, () => to);
}

function patchChoices(source, label) {
  const pattern = /([A-Za-z_$][\w$]*)=e=>`\.\/spin-brand\/choices\/\$\{e\}\.\$\{([A-Za-z_$][\w$]*)\.has\(e\)\?(?:`?png`?|"png"):(?:`?svg`?|"svg")\}`;/g;
  const matches = [...source.matchAll(pattern)];
  assert.equal(matches.length, 1, "Spin choice artwork integration changed in " + label);
  return source.replace(
    pattern,
    (_, fn, has) =>
      fn +
      '=e=>{let x=e+"."+(' +
      has +
      '.has(e)?"png":"svg");return window.__spinPackedAssets?.choices?.[x]||`./spin-brand/choices/${x}`};',
  );
}

export function compactSpinUi(ui) {
  const thumbsDir = join(ui, "board-thumbs");
  const choicesDir = join(ui, "spin-brand/choices");
  const thumbFiles = readdirSync(thumbsDir)
    .filter((name) => name.endsWith(".webp"))
    .map((name) => ({name, size: statSync(join(thumbsDir, name)).size}))
    .sort((a, b) => a.size - b.size || a.name.localeCompare(b.name));
  assert(thumbFiles.length > PACKED_THUMBS, "Spin board thumbnails missing");
  const chosenThumbs = thumbFiles.slice(0, PACKED_THUMBS);

  const choiceFiles = readdirSync(choicesDir)
    .filter((name) => !["SOURCES.txt", "LUCIDE-LICENSE.txt"].includes(name))
    .sort();
  const mime = {".svg": "image/svg+xml", ".png": "image/png"};
  const choices = {};
  for (const name of choiceFiles) {
    const ext = name.slice(name.lastIndexOf("."));
    assert(mime[ext], "Unexpected choice artwork type: " + name);
    choices[name] = "data:" + mime[ext] + ";base64," + readFileSync(join(choicesDir, name)).toString("base64");
  }

  const boardThumbs = {};
  for (const {name} of chosenThumbs) {
    boardThumbs[name.slice(0, -".webp".length)] =
      "data:image/webp;base64," +
      readFileSync(join(thumbsDir, name)).toString("base64");
  }

  writeFileSync(
    join(ui, "spin-packed-assets.js"),
    "window.__spinPackedAssets=Object.freeze({boardThumbs:" +
      JSON.stringify(boardThumbs) +
      ",choices:" +
      JSON.stringify(choices) +
      "});",
  );
  for (const {name} of chosenThumbs) unlinkSync(join(thumbsDir, name));
  for (const name of choiceFiles) unlinkSync(join(choicesDir, name));

  const wheelPath = join(ui, "wheel.js");
  let wheel = readFileSync(wheelPath, "utf8");
  wheel = patchChoices(wheel, "wheel.js");
  const thumbPattern = /\|\|"\.\/board-thumbs\/"\+([A-Za-z_$][\w$]*)\.id\+"\.webp"/g;
  const thumbMatches = [...wheel.matchAll(thumbPattern)];
  assert(thumbMatches.length > 0, "Spin board thumbnail integration changed");
  wheel = wheel.replace(
    thumbPattern,
    (_, id) =>
      '||window.__spinPackedAssets?.boardThumbs?.[' +
      id +
      '.id]||"./board-thumbs/"+' +
      id +
      '.id+".webp"',
  );
  writeFileSync(wheelPath, wheel);

  const astroDir = join(ui, "_astro");
  const appFile = readdirSync(astroDir).find((name) =>
    /^App\.astro_astro_type_script_index_0_lang\..*\.js$/.test(name),
  );
  assert(appFile, "Spin app module missing");
  const baseFile = readdirSync(astroDir).find((name) =>
    /^Base\.astro_astro_type_script_index_0_lang\..*\.js$/.test(name),
  );
  assert(baseFile, "Spin base module missing");
  const appPath = join(astroDir, appFile);
  writeFileSync(appPath, patchChoices(readFileSync(appPath, "utf8"), appFile));

  const htmlPath = join(ui, "index.html");
  let html = readFileSync(htmlPath, "utf8");
  const remove = (tag) => {
    if (html.includes(tag)) html = replaceOnce(html, tag, "");
  };
  const scripts = ["./boards.js"];
  remove('<script src="./boards.js"></script>');
  if (html.includes('<script src="./covers.js"></script>')) {
    scripts.push("./covers.js");
    remove('<script src="./covers.js"></script>');
  }
  scripts.push("./local.js");
  remove('<script src="./local.js"></script>');
  scripts.push("./spin-packed-assets.js");
  scripts.push("./inline.js");
  remove('<script type="module" src="./inline.js"></script>');
  scripts.push("./_astro/" + baseFile);
  remove('<script type="module" src="./_astro/' + baseFile + '"></script>');
  scripts.push("./brand/page-share.mjs");
  remove('<script type="module" src="./brand/page-share.mjs"></script>');
  scripts.push("./wheel.js");
  remove('<script type="module" src="./wheel.js"></script>');
  html = replaceOnce(
    html,
    '<script src="./connect.js"></script>',
    '<script src="./connect.js"></script><script src="./start.js"></script>',
  );
  html = replaceOnce(
    html,
    '<script src="./brand/theme-bootstrap.js?v=2"></script>',
    '<script src="./brand/theme-bootstrap.js"></script>',
  );
  writeFileSync(htmlPath, html);
  writeFileSync(
    join(ui, "start.js"),
    "(function(){\n  var base=(document.currentScript&&document.currentScript.src)||location.href;\n  window.addEventListener(\"load\",function(){setTimeout(async function(){\n    var scripts=" +
      JSON.stringify(scripts) +
      ";\n    for (var i=0;i<scripts.length;i++){try{await import(new URL(scripts[i],base).href)}catch(e){console.error(e)}}\n  },900)});\n})();\n",
  );
  return {packedThumbs: PACKED_THUMBS, packedChoices: choiceFiles.length};
}
