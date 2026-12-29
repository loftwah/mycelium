import { join } from "node:path";
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";
import assert from "node:assert/strict";
const root = import.meta.dirname;
const read = (p) => readFileSync(p, "utf8");
const manifest = JSON.parse(read(join(root, "manifest.json")));
function patch(src, match, replacement) {
  assert.equal(src.split(match).length, 2, match);
  return src.replace(match, () => replacement);
}
export function installArchive(path, data) {
  const allowed = [];
  for (const file of manifest) {
    const x = data.find((v) => v.assetId === file.id);
    assert(
      x &&
        x.thumb &&
        !x.full &&
        !x.hiddenFromGallery &&
        x.original.url === x.previewUrl,
    );
    assert.equal(x.original.sha256, file.sha);
    assert.equal(x.revision, file.revision);
    assert.match(file.ext, /^(jpg|png|webp)$/);
    assert.equal(file.hashes.length, Math.ceil(file.size / 45000));
    assert(file.hashes.every((h) => /^[a-f0-9]{64}$/.test(h)));
    allowed.push([
      file.sha,
      {
        length: file.hashes.length,
        last: file.size - (file.hashes.length - 1) * 45000,
        hashes: file.hashes,
      },
    ]);
  }
  assert.equal(allowed.length, 166);
  assert.equal(new Map(allowed).size, 166);
  writeFileSync(
    join(path, "allowed.mjs"),
    "export const sources=new Map(" + JSON.stringify(allowed) + ")",
  );
  copyFileSync(join(root, "archive.mjs"), join(path, "catalogue.mjs"));
  const file = join(path, "methods.ts");
  writeFileSync(
    file,
    patch(
      patch(
        read(file),
        "export const appBackend =",
        `
 import {archive} from './catalogue.mjs'
 const sourcePart={digest,index}
 const archiveBytes=z.string().min(4).max(60000)
 const archiveMethod=(name:string,description:string,effect:"read"|"write",input:z.ZodType,output:z.ZodType)=>defineAppMethod({
 description,effect,input,output,hidden:true,requires:[],
 handler:(data,context:any,caller)=>archive(context.ctx.storage.sql,caller,name,data)
 })
 export const appBackend =`,
      ),
      "    loadShelf: method(",
      `
    archiveImages:archiveMethod("archiveImages","List installed public archive image checksums.","read",empty,z.strictObject({...reply,ready:z.array(digest).max(166).optional()})),
    archivePart:archiveMethod("archivePart","Read a checked part of a complete public archive image.","read",z.strictObject(sourcePart),z.strictObject({...reply,bytes:archiveBytes.optional()})),
    installArchivePart:archiveMethod("installArchivePart","Restore an exact version of a published archive image as owner.","write",z.strictObject({...sourcePart,bytes:archiveBytes}),status),
    loadShelf: method(`,
    ),
  );
}
export function galleryFiles(source) {
  const files = manifest.map(({ id, sha, size, ext }) => [
    id,
    { sha, size, ext },
  ]);
  source = patch(
    source,
    "function show(parent,x,multiple=false){",
    read(join(root, "browser.js")).replace("/*files*/", () =>
      JSON.stringify(files),
    ) + "\n function show(parent,x,multiple=false){",
  );
  source = patch(
    source,
    "const response=await fetch(source,{cache:'no-store',redirect:'error'})",
    "if(x.archiveFile)return archiveBlob(x);const response=await fetch(source,{cache:'no-store',redirect:'error'})",
  );
  source = patch(source, "live.ready()", "live.ready();refreshArchive()");
  return source;
}
