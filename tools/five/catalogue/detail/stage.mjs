import { readFileSync } from "node:fs";
import { buildSync } from "../../legacy/node_modules/esbuild/lib/main.js";
import assert from "node:assert/strict";
const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
export function detail(source) {
  const code = buildSync({
    stdin: {
      contents:
        read("share-focus.ts") +
        "\n" +
        read("share-gallery.ts") +
        "\n" +
        read("detail.js") +
        "\nObject.assign(window,{mountArtworkDetail,disposeArtworkDetail:()=>releaseDetail?.()})",
      loader: "ts",
    },
    write: false,
    bundle: true,
    format: "iife",
    minify: true,
    platform: "browser",
  }).outputFiles[0].text;
  const css = read("share-gallery.css") + "\n" + read("detail.css");
  for (const [key, value] of [
    [
      " function open(x,expandFeedback=false){",
      code +
        "\nnode(document.head,'style'," +
        JSON.stringify(css) +
        ");\n function open(x,expandFeedback=false){",
    ],
    [
      " function cleanup(){activeImageRead",
      " function cleanup(){window.disposeArtworkDetail?.();activeImageRead",
    ],
    [
      "  mountFeedback(review,x,expandFeedback);",
      "  window.mountArtworkDetail(x);mountFeedback(review,x,expandFeedback);",
    ],
  ]) {
    assert.equal(source.split(key).length, 2, key);
    source = source.replace(key, () => value);
  }
  return source;
}
