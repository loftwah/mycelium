import { buildSync } from "../legacy/node_modules/esbuild/lib/main.js";
import { join } from "node:path";
export function campaigns() {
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
