// Run only on a disposable installed Spin account with no prior player settings.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseKitFile } from "../spin/upstream/src/lib/spin-custom.mjs";

function clickSample(polarity) {
  const bytes = Buffer.alloc(44 + 3200);
  bytes.write("RIFF");
  bytes.writeUInt32LE(bytes.length - 8, 4);
  bytes.write("WAVEfmt ", 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(16000, 24);
  bytes.writeUInt32LE(32000, 28);
  bytes.writeUInt16LE(2, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write("data", 36);
  bytes.writeUInt32LE(3200, 40);
  bytes.writeInt16LE(polarity * 8192, 80);
  return bytes;
}

export async function checkDeck(page, frame, touch) {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const first = selector => frame.locator(selector).first();
  const click = selector => touch ? first(selector).tap() : first(selector).click();
  const saved = () => frame.waitForFunction(() =>
    document.querySelector("#player-settings-status").textContent === "Settings saved.");
  const checked = () => first("#keep-player-settings").isChecked();
  const reload = async () => {
    await page.reload({waitUntil:"domcontentloaded"});
    const node = await page.locator("iframe#oyster-app").elementHandle();
    frame = await node.contentFrame();
    await first("#keep-player-settings:enabled").waitFor({state:"attached"});
  };
  await first("#keep-player-settings:enabled").waitFor({state:"attached"});
  assert.equal(await checked(), false);
  await click("[data-sound]");
  await click("#keep-player-settings");
  await saved();
  await click("[data-console] [data-open-deck]");
  const win = "[data-deck] [data-win-choice]";
  await first(win).focus();
  await first(win).selectOption("arcade-1");
  await saved();
  await reload();
  assert.equal(await checked(), true);
  assert.equal(await first("[data-sound]").getAttribute("aria-pressed"), "false");
  await click("#keep-player-settings");
  await frame.waitForFunction(() =>
    document.querySelector("#player-settings-status").textContent.startsWith("Account settings cleared"));
  await click("[data-console] [data-open-deck]");
  assert.equal(await first(win).inputValue(), "arcade-1");
  assert.match(await first(".kit-note").innerText(), /stay in this tab/);
  const status = text => frame.waitForFunction(text =>
    document.querySelector("[data-deck-status]").textContent.includes(text), text);
  const original = clickSample(1);
  const replacement = clickSample(-1);
  const upload = (selector, name, buffer, mimeType) =>
    first(selector).setInputFiles({name, buffer, mimeType});
  await upload("[data-kit-files]", "kick.wav", original, "audio/wav");
  await status("Added 1 sound");
  async function exportKit(expected) {
    const pending = page.waitForEvent("download");
    await click("[data-kit-export]");
    const confirm = page.getByRole("button", {name:"Save",exact:true});
    if (await Promise.race([pending.then(() => false), confirm.waitFor().then(() => true)]))
      await confirm.click();
    const file = await pending;
    assert.match(file.suggestedFilename(), /\.spinkit\.json$/);
    const bytes = readFileSync(await file.path());
    const data = parseKitFile(bytes.toString());
    assert.equal(data.pads.length, 16);
    assert.equal(data.samples.size, 1);
    assert.deepEqual(Buffer.from(data.samples.get(data.pads[0].id)), expected);
    return bytes;
  }
  await exportKit(original);
  await first('[data-key="0"]').evaluate((el, bytes) => {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File([Uint8Array.from(bytes)], "replacement.wav", {type:"audio/wav"}));
    el.dispatchEvent(new DragEvent("drop", {dataTransfer, bubbles:true, cancelable:true}));
  }, [...replacement]);
  await status("Replaced");
  const copy = await exportKit(replacement);
  const broken = JSON.parse(copy.toString());
  broken.pads[15] = {type:"factory",id:"does-not-exist"};
  await upload("[data-kit-project]", "bad.spinkit.json", Buffer.from(JSON.stringify(broken)), "application/json");
  await status("not available here");
  await exportKit(replacement);
  await reload();
  assert.equal(await checked(), false);
  assert.equal(await first("[data-sound]").getAttribute("aria-pressed"), "true");
  await click("[data-console] [data-open-deck]");
  assert.equal(await first(win).inputValue(), "");
  assert.equal(await frame.locator("[data-custom-banks]").count(), 0);
  await upload("[data-kit-project]", "copy.spinkit.json", copy, "application/json");
  await status("Opened kit file");
  await exportKit(replacement);
  assert.deepEqual(errors, []);
}

// Hold the real host bridge for one paint. A round selection made during
// startup must wait for the editor instead of silently changing back to one.
export async function checkEarlyRounds(page) {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  let held = false;
  const delay = async route => {
    held = true;
    await gate;
    await route.fallback();
  };
  await page.route("**/bridge.js", delay);
  try {
    await page.reload({waitUntil:"domcontentloaded"});
    const frame = await (await page.locator("iframe#oyster-app").elementHandle()).contentFrame();
    await frame.locator("main[inert]").waitFor({state:"attached"});
    const rounds = frame.locator('[name="bestOf"]');
    assert.equal(await rounds.isDisabled(), true);
    const select = rounds.selectOption("3");
    await frame.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())));
    assert(held);
    release();
    await select;
    await frame.locator("[data-spin-now]:enabled").waitFor();
    assert.equal(await rounds.inputValue(), "3");
    assert.equal(await frame.locator("main").getAttribute("inert"), null);
  } finally {
    release();
    await page.unroute("**/bridge.js", delay);
  }
}
