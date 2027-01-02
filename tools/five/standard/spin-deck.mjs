// Only the local disposable trial. The test changes and clears its settings.
import { chromium, webkit, open, installations } from "./trial-host.mjs";
import { checkDeck, checkEarlyRounds } from "../instruments/deck-test.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const pin = JSON.parse(readFileSync(new URL("recovery.json", import.meta.url))).Spin;
const slug = "maestro-spin";
const row = (await installations()).find(app => app.installationId === slug);
assert.equal(row.appId, pin.appId);
assert.equal(row.release.artifact.artifactDigest, pin.digest);
for (const engine of [chromium, webkit]) {
  const touch = engine === webkit;
  const browser = await engine.launch();
  try {
    const { page, f } = await open(browser, slug, row.release.releaseId, touch);
    await page.setViewportSize(touch ? {width:390,height:844} : {width:1280,height:860});
    await checkDeck(page, f, touch);
    await checkEarlyRounds(page);
    console.log(engine.name(), row.release.releaseId, "settings, pad replacement and kit recovery passed");
  } finally {
    await browser.close();
  }
}
