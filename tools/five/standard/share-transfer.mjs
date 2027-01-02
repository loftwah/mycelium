// Only for the disposable loopback host. Upload a generated chart, suppress
// real receipts, verify the saved bytes and withdraw the fixture.
import { chromium, webkit, open, installations } from "./trial-host.mjs";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const pin = JSON.parse(readFileSync(new URL("recovery.json", import.meta.url))).Share;
const slug = "maestro-share";
const row = (await installations()).find(app => app.installationId === slug);
assert.equal(row.appId, pin.appId);
assert.equal(row.release.artifact.artifactDigest, pin.digest);

async function exercise(browser, touch) {
  const fresh = async () => {
    const trial = await open(browser, slug, row.release.releaseId, touch);
    await trial.page.setViewportSize(touch ? {width:390,height:844} : {width:1280,height:860});
    await trial.f.waitForFunction(() => !!window.shareArchiveReady);
    await trial.f.evaluate(() => window.shareArchiveReady);
    return trial;
  };
  const {page, f} = await fresh();
  const label = "Recovery " + crypto.randomUUID().slice(0,8);
  const click = selector => touch ? f.tap(selector) : f.press(selector,"Enter");
  const chart = Buffer.from(await f.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 480;
    const ctx = canvas.getContext("2d");
    const image = ctx.createImageData(480,480);
    for (let i=0; i<480*480; i++) {
      image.data.set([i%251, (i*i)%253, (i*13)%247, 255], i*4);
    }
    ctx.putImageData(image,0,0);
    return canvas.toDataURL().split(",")[1];
  }), "base64");
  await f.evaluate(() => {
    const call = window.callShare;
    window.events = [];
    window.callShare = async (name, input) => {
      window.events.push(name);
      if (window.fail === name) {
        window.fail = null;
        throw Error("Simulated connection loss");
      }
      if (window.deny === name) return {status:403};
      const result = await call(name,input);
      if (window.lose === name) {
        window.lose = null;
        if (name === "approveArtwork") window.fail = "library";
        throw Error("Simulated lost receipt");
      }
      return result;
    };
  });
  async function prepare() {
    await click("#add-artwork");
    await f.locator("#image-file").setInputFiles({name:"chart.png",mimeType:"image/png",buffer:chart});
    for (const [key, value] of Object.entries({
      title:label,credit:"Fixture Studio",rights:"Disposable trial only",alt:"Colour chart",
    })) await f.fill("#image-"+key,value);
    await click("#review-upload");
    await f.check("#confirm-rights");
  }
  await prepare();
  await f.evaluate(() => { window.lose = "approveArtwork"; });
  await click("#confirm-upload");
  await f.waitForFunction(() => !document.querySelector("#review-upload-pane").inert);
  const listed = () => f.evaluate(async label => {
    const library = await window.callShare("library",{});
    return library.items.filter(x => x.title === label);
  }, label);
  const initial = await listed();
  assert.equal(initial.length, 1);
  const [item] = initial;
  assert(item.parts > 1);
  assert.equal(item.credit,"Fixture Studio");
  assert.equal(item.rights,"Disposable trial only");
  assert.equal(item.alt,"Colour chart");
  assert.match(item.revision,/^[a-f0-9]{64}$/);
  await f.locator("#check-upload").waitFor();
  assert(await f.locator("#add-artwork").isHidden());
  await click("#check-upload");
  const card = target => target.locator("[data-artwork-open]").filter({hasText:label});
  await card(f).waitFor();
  assert.equal((await listed()).length, 1);
  const calls = await f.evaluate(() => window.events);
  for (const name of ["beginArtwork","approveArtwork"])
    assert.equal(calls.filter(x => x === name).length,1);
  assert(!calls.includes("discardArtwork"));
  assert.equal(calls.filter(x => x === "putPart").length, item.parts);
  const reader = await fresh();
  await reader.f.press("#see-library","Enter");
  await card(reader.f).press("Enter");
  await reader.f.locator("#download-image:enabled").waitFor();
  await card(f).press("Enter");
  await f.locator("#download-image:enabled").waitFor();
  const download = page.waitForEvent("download");
  await click("#download-image");
  const button = page.getByRole("button",{name:"Save",exact:true});
  if (await Promise.race([download.then(() => false), button.waitFor().then(() => true)])) await button.click();
  assert.deepEqual(readFileSync(await (await download).path()),chart);
  await click("#show-withdraw");
  await f.evaluate(() => { window.lose = "withdrawArtwork"; });
  await click("#confirm-withdraw");
  await card(f).waitFor({state:"detached"});
  assert.equal((await listed()).length,0);
  const tombstone = await f.evaluate(async id => (await window.callShare("library",{})).withdrawn.includes(id), item.id);
  assert(tombstone);
  let downloads = 0;
  reader.page.on("download", () => downloads++);
  await reader.f.press("#download-image","Enter");
  await reader.f.getByText("Unable to verify artwork",{exact:true}).waitFor();
  assert.equal(await reader.f.locator("#review img[src]").count(),0);
  assert(await reader.f.isDisabled("#download-image"));
  assert.equal(downloads,0);
  // Lose the request before approval and the response after cancellation.
  // A second check must neither publish the staged bytes nor block forever.
  await prepare();
  await f.evaluate(() => {
    window.fail = "approveArtwork";
    window.lose = "discardArtwork";
  });
  await click("#confirm-upload");
  await f.locator("#library-status").filter({hasText:"Choose Check upload"}).waitFor();
  await click("#check-upload");
  await f.locator("#library-status").filter({hasText:"no longer pending or live"}).waitFor();
  assert.equal((await listed()).length, 0);
  assert(await f.locator("#add-artwork").isVisible());
  // A denied write must not leave a working approval control.
  await prepare();
  await f.evaluate(() => { window.deny = "beginArtwork"; });
  await click("#confirm-upload");
  await f.locator("#submission-status").filter({hasText:"permission"}).waitFor();
  assert(await f.isDisabled("#confirm-rights"));
  assert(await f.isDisabled("#confirm-upload"));
  await click("#cancel-upload");
  assert(await f.locator("#add-artwork").isHidden());
  await f.evaluate(() => { window.deny = "library"; });
  await click("#refresh-library");
  await f.locator("#library-status").filter({hasText:"permission"}).waitFor();
  assert(await f.locator("#add-artwork").isHidden());
  console.log(browser.browserType().name(), row.release.releaseId, chart.length, item.parts, "verified bytes, lost replies, withdrawal and denied refresh");
}

for (const engine of [chromium,webkit]) {
  const browser = await engine.launch();
  try { await exercise(browser, engine === webkit); }
  finally { await browser.close(); }
}
