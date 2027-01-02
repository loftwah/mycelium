// Use only on a disposable host with room for one fictional wheel.
import { chromium, webkit, installations, open } from "./trial-host.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const target = JSON.parse(
  readFileSync(new URL("./recovery.json", import.meta.url)),
).Spin;
const spin = (await installations()).find(
  (r) => r.installationId === "maestro-spin",
);
assert.equal(spin.appId, target.appId);
assert.equal(spin.release.artifact.artifactDigest, target.digest);

const browsers = [];
async function launch(engine) {
  const b = await engine.launch();
  browsers.push(b);
  const { page, f } = await open(
    b,
    spin.installationId,
    spin.release.releaseId,
    engine === webkit,
  );
  if (engine === webkit)
    await page.setViewportSize({ width: 390, height: 844 });
  await f.locator("[name=bestOf]").selectOption("3");
  await f.locator("[data-edit-choices]").click();
  const expand = async (selector) => {
    const node = f.locator(selector);
    if (!(await node.evaluate((x) => x.open)))
      await node.locator(":scope > summary").click();
  };
  await expand("details.saved-wheels");
  const wait = (hasText) =>
    f.locator("[data-wheel-account]").filter({ hasText }).waitFor();
  await wait(/Choose a copy|No copies/);
  const call = (method, input) =>
    f.evaluate(([m, args]) => window.callSpin(m, args), [method, input]);
  return { f, expand, wait, call, question: f.locator("[name=question]") };
}

let saved, call;
try {
  const x = await launch(chromium);
  call = x.call;
  const before = (await call("myWheels", {})).items;
  assert(before.length < 24);
  await x.expand("[data-area]");
  await x.f.locator("[name=suburb]").fill("Exampleville");
  await x.expand("details.oyster-wheels");
  await x.f.locator("[data-copy-area]").check();
  await x.f.locator("[data-copy-prefs]").check();
  const title = "Fictional picnic " + Math.floor(Math.random() * 1000000);
  await x.question.fill(title);
  await x.f.locator("[data-control=label]").first().fill("Moss");
  await x.f
    .getByRole("checkbox", { name: "Include Moss", exact: true })
    .uncheck();
  await x.f.locator("[data-wheel-private]").click();
  await x.wait("Copy saved");
  const id = await x.f.locator("[data-copy-id]").inputValue();
  assert(id && !before.some((row) => row.id === id));
  saved = await call("openWheel", { id });
  const data = JSON.parse(saved.record);
  assert.equal(data.area, null);
  assert.equal(data.preferences, null);
  assert.equal(data.wheel.bestOf, "3");
  assert.equal(data.wheel.choices[0].enabled, false);
  console.log("PASS account shortcut excludes checked preferences and area");

  const y = await launch(webkit);
  const select = y.f.locator("[data-saved-wheels]");
  await y.question.fill("Unsaved local changes");
  await select.selectOption("account:" + id);
  await y.f.locator("[data-draft-apply]").waitFor();
  assert.equal(await y.question.inputValue(), "Unsaved local changes");
  await y.f.locator("[data-draft-apply]").click();
  assert.equal(await y.question.inputValue(), title);
  await y.f.locator("[data-draft-back]").click();
  assert.equal(await y.question.inputValue(), "Unsaved local changes");
  console.log("PASS WebKit picker, preview, replace and undo");

  const removal = await call("removeWheel", { id, revision: saved.revision });
  assert.equal(removal.status, 200);
  saved = null;
  await select.selectOption("account:" + id);
  await y.wait("changed or was removed");
  assert.equal(await y.question.inputValue(), "Unsaved local changes");
  assert.deepEqual((await call("myWheels", {})).items, before);
  console.log("PASS stale selection refused and original list restored");
} finally {
  try {
    if (saved)
      await call("removeWheel", { id: saved.id, revision: saved.revision });
  } finally {
    for (const browser of browsers) await browser.close();
  }
}
