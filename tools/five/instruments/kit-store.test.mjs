import assert from "node:assert/strict";
import { test } from "node:test";
import { collectDroppedFiles } from "./drop.mjs";
import { preferences } from "./preferences.mjs";
import {
  editKit, loadCustomKits, storeLocalSample, loadLocalSample,
  saveCustomKit, removeCustomKit, tabOnly,
} from "./kit-store.mjs";

test("a WebKit file survives an unreadable entry and a mixed folder drop", async () => {
  const kick = new File([], "kick.wav"), hat = new File([], "hat.wav");
  const batches = [[{ isFile:true, file: resolve => resolve(hat) }], []];
  const folder = { isDirectory:true, name:"Pads", createReader:() => ({
    readEntries:resolve => queueMicrotask(() => resolve(batches.shift())),
  }) };
  let available = true;
  const pending = collectDroppedFiles({ items:[
    { kind:"file", webkitGetAsEntry:() => folder },
    { kind:"file", webkitGetAsEntry:() => ({isFile:true, file:(_, reject) => reject(Error())}),
      getAsFile:() => available ? kick : null },
  ] });
  available = false;
  assert.deepEqual(await pending, { files:[hat,kick], folder:"Pads" });
  const files = Array(401).fill(kick);
  assert.equal((await collectDroppedFiles({ files })).files.length, 400);
});

test("account settings exclude samples, names, draw IDs and invalid selections", () => {
  for (const [key, value] of [
    ["spin-deck-win", "user-1234"], ["spin-deck-volume", "110"],
    ["spin-deck-pad-map", "asdf"], ["composer-spin-owner:1", "id"],
    ["spin-skin", "__proto__"], ["question", "Private question"],
  ]) {
    preferences.setItem(key, value);
    assert.equal(preferences.getItem(key), null);
  }
  preferences.setItem("spin-deck-win", "arcade-1");
  assert.equal(preferences.getItem("spin-deck-win"), "arcade-1");
});

test("failed edits leave the old kit intact and discard uncommitted audio", async () => {
  assert.deepEqual(await loadCustomKits(), []);
  assert.equal(tabOnly, true);
  const kit = { id:"kit-test", name:"Practice", pads:[
    { id:"user-1111", local:true }, ...Array(15).fill({ id:"bap-snare" }),
  ] };
  const bytes = Uint8Array.of(1, 2, 3, 4);
  await editKit(async () => {
    await storeLocalSample("user-1111", bytes.subarray(1, 3));
    await saveCustomKit(kit);
  });
  await assert.rejects(editKit(async () => {
    await storeLocalSample("user-2222", bytes);
    await assert.rejects(editKit(() => {}), /Wait/);
    await saveCustomKit({...kit, pads:[]});
  }), /could not be saved/);
  assert.equal(await loadLocalSample("user-2222"), null);
  assert.deepEqual([...new Uint8Array(await loadLocalSample("user-1111"))], [2,3]);
  assert.equal((await loadCustomKits())[0].pads[0].id, "user-1111");
  await editKit(() => removeCustomKit(kit.id));
  assert.equal(await loadLocalSample("user-1111"), null);
});
