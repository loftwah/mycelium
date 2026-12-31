import { defineConfig, mergeConfig } from "vite";
import original from "./vite.config.mjs";
export default mergeConfig(
  original,
  defineConfig({
    build: { outDir: "slot-dist", rollupOptions: { input: "slot.html" } },
  }),
);
