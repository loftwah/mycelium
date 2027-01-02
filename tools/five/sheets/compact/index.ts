import { DurableObject } from "cloudflare:workers";
import { workerMarker } from "./methods.ts";
import { inputSchemas } from "./input-schemas.mjs";
import { data, ensureData } from "./archive-data.mjs";
import { execute } from "./database.mjs";
import { archive } from "./catalogue.mjs";
import { detailPart } from "./detail-store.mjs";
import { reactions } from "./reactions.mjs";
import { curate } from "./curation.mjs";

if (workerMarker !== 1) throw new Error("Share backend marker mismatch");
const sqlOf = (self: any) => self.ctx.storage.sql;

function matches(value: unknown, schema: any): boolean {
  if (schema.anyOf) return schema.anyOf.some((option: any) => matches(value, option));
  if (schema.type === "null") return value === null;
  if (schema.type === "boolean") return typeof value === "boolean";
  if (schema.type === "string") {
    if (typeof value !== "string") return false;
    if (schema.minLength !== undefined && value.length < schema.minLength) return false;
    if (schema.maxLength !== undefined && value.length > schema.maxLength) return false;
    if (schema.pattern !== undefined && !new RegExp(schema.pattern).test(value)) return false;
    if (schema.enum !== undefined && !schema.enum.includes(value)) return false;
    if (schema.const !== undefined && value !== schema.const) return false;
    return true;
  }
  if (schema.type === "integer") {
    if (typeof value !== "number" || !Number.isSafeInteger(value)) return false;
    if (schema.minimum !== undefined && value < schema.minimum) return false;
    if (schema.maximum !== undefined && value > schema.maximum) return false;
    return true;
  }
  if (schema.type === "array") {
    if (!Array.isArray(value)) return false;
    if (schema.minItems !== undefined && value.length < schema.minItems) return false;
    if (schema.maxItems !== undefined && value.length > schema.maxItems) return false;
    if (schema.items !== undefined && !value.every((item) => matches(item, schema.items))) return false;
    return true;
  }
  if (schema.type === "object") {
    if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
    const object = value as Record<string, unknown>;
    const properties = schema.properties ?? {};
    if (schema.required !== undefined && !schema.required.every((key: string) => Object.prototype.hasOwnProperty.call(object, key))) return false;
    if (schema.additionalProperties === false) {
      if (Object.keys(object).some((key) => !Object.prototype.hasOwnProperty.call(properties, key))) return false;
    }
    return Object.entries(properties).every(([key, child]) => !Object.prototype.hasOwnProperty.call(object, key) || matches(object[key], child));
  }
  return true;
}

function prepare(method: string, input: unknown): unknown {
  if (
    method === "saveReaction" &&
    input !== null &&
    typeof input === "object" &&
    !Array.isArray(input) &&
    (input as any).action === "save" &&
    typeof (input as any).note === "string"
  ) {
    const note = (input as any).note.trim();
    return note === (input as any).note ? input : { ...(input as any), note };
  }
  return input;
}

async function guarded(method: string, input: unknown, run: (input: any) => Promise<any> | any) {
  const prepared = prepare(method, input);
  if (!matches(prepared, (inputSchemas as any)[method])) {
    return { kind: "refused", code: "invalid", message: "The input is wrong." };
  }
  await ensureData();
  return { kind: "ok", value: await run(prepared) };
}

export class MyApp extends DurableObject {
  async library(input: any, caller: any) {
    return guarded("library", input, (value) => execute(sqlOf(this), caller, "library", value));
  }
  async beginArtwork(input: any, caller: any) {
    return guarded("beginArtwork", input, (value) => execute(sqlOf(this), caller, "beginArtwork", value));
  }
  async putPart(input: any, caller: any) {
    return guarded("putPart", input, (value) => execute(sqlOf(this), caller, "putPart", value));
  }
  async approveArtwork(input: any, caller: any) {
    return guarded("approveArtwork", input, (value) => execute(sqlOf(this), caller, "approveArtwork", value));
  }
  async discardArtwork(input: any, caller: any) {
    return guarded("discardArtwork", input, (value) => execute(sqlOf(this), caller, "discardArtwork", value));
  }
  async withdrawArtwork(input: any, caller: any) {
    return guarded("withdrawArtwork", input, (value) => execute(sqlOf(this), caller, "withdrawArtwork", value));
  }
  async readPart(input: any, caller: any) {
    return guarded("readPart", input, (value) => execute(sqlOf(this), caller, "readPart", value));
  }
  async lookupArtwork(input: any, caller: any) {
    return guarded("lookupArtwork", input, (value) => execute(sqlOf(this), caller, "lookupArtwork", value));
  }
  async saveShelf(input: any, caller: any) {
    return guarded("saveShelf", input, (value) => execute(sqlOf(this), caller, "saveShelf", value));
  }
  async loadShelf(input: any, caller: any) {
    return guarded("loadShelf", input, (value) => execute(sqlOf(this), caller, "loadShelf", value));
  }
  async loadReviews(input: any, caller: any) {
    return guarded("loadReviews", input, (value) => execute(sqlOf(this), caller, "loadReviews", value));
  }
  async addReviews(input: any, caller: any) {
    return guarded("addReviews", input, (value) => execute(sqlOf(this), caller, "addReviews", value));
  }
  async removeReview(input: any, caller: any) {
    return guarded("removeReview", input, (value) => execute(sqlOf(this), caller, "removeReview", value));
  }
  async readDetailPart(input: any, caller: any) {
    return guarded("readDetailPart", input, (value) => detailPart(sqlOf(this), caller, false, value));
  }
  async installDetailPart(input: any, caller: any) {
    return guarded("installDetailPart", input, (value) => detailPart(sqlOf(this), caller, true, value));
  }
  async archiveImages(input: any, caller: any) {
    return guarded("archiveImages", input, (value) => archive(sqlOf(this), caller, "archiveImages", value));
  }
  async boardPreview(input: any, caller: any) {
    return guarded("boardPreview", input, (value) => archive(sqlOf(this), caller, "boardPreview", value));
  }
  async archivePart(input: any, caller: any) {
    return guarded("archivePart", input, (value) => archive(sqlOf(this), caller, "archivePart", value));
  }
  async installArchivePart(input: any, caller: any) {
    return guarded("installArchivePart", input, (value) => archive(sqlOf(this), caller, "installArchivePart", value));
  }
  async readCuration(input: any, caller: any) {
    return guarded("readCuration", input, (value) => curate(sqlOf(this), caller, data.archiveRevisions, false, value));
  }
  async saveCuration(input: any, caller: any) {
    return guarded("saveCuration", input, (value) => curate(sqlOf(this), caller, data.archiveRevisions, true, value));
  }
  async readReactions(input: any, caller: any) {
    return guarded("readReactions", input, (value) => reactions(sqlOf(this), caller, data.archiveRevisions, false, value));
  }
  async saveReaction(input: any, caller: any) {
    return guarded("saveReaction", input, (value) => reactions(sqlOf(this), caller, data.archiveRevisions, true, value));
  }
}
