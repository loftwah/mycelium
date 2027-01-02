// Lazily inflate the packed public archive metadata. The backend artifact keeps
// this table compact so hosted builds stay under their candidate size bound.
import { packed } from "./archive-data.packed.mjs";

const hexTable = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
function hex(bytes, start, length) {
  let out = "";
  for (let i = 0; i < length; i++) out += hexTable[bytes[start + i]];
  return out;
}

export const data = {
  ready: false,
  hashBytes: 16,
  previewCount: 0,
  sources: null,
  detailKeys: null,
  archiveRevisions: null,
  visible: null,
};

let pending;
async function inflate() {
  const binary = atob(packed);
  const input = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) input[i] = binary.charCodeAt(i);
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(input);
      controller.close();
    },
  }).pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function decode() {
  const bytes = await inflate();
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 0;
  const varint = () => {
    let value = 0, shift = 0;
    for (;;) {
      const byte = bytes[offset++];
      value += (byte & 127) * 2 ** shift;
      if (byte < 128) return value;
      shift += 7;
      if (shift > 49) throw new Error("Invalid packed archive data");
    }
  };
  const expect = (n) => {
    if (offset + n > bytes.byteLength) throw new Error("Truncated packed archive data");
  };
  const value = () => {
    expect(1);
    const length = bytes[offset++];
    if (length === 0) {
      expect(4 + 20);
      const size = view.getUint32(offset);
      offset += 4;
      const sha1 = hex(bytes, offset, 20);
      offset += 20;
      return [size, sha1];
    }
    expect(length);
    const text = hex(bytes, offset, length);
    offset += length;
    return text;
  };

  const hashBytes = varint();
  if (hashBytes !== 16) throw new Error("Unexpected packed hash width");
  const count = varint();
  const dictLength = varint();
  expect(dictLength);
  const dictionary = new TextDecoder().decode(bytes.subarray(offset, offset + dictLength));
  offset += dictLength;
  const ids = dictionary.split("\0");

  expect(count * 32);
  const archiveRevisions = new Map();
  for (let i = 0; i < count; i++) {
    archiveRevisions.set(ids[i], hex(bytes, offset, 32));
    offset += 32;
  }

  const flagLength = Math.ceil(count / 8);
  expect(flagLength);
  const flags = bytes.subarray(offset, offset + flagLength);
  offset += flagLength;
  const enabled = [];
  for (let i = 0; i < count; i++) if (flags[i >> 3] & (1 << (i & 7))) enabled.push(ids[i]);

  const detailKeys = new Map();
  for (const id of enabled) detailKeys.set(id, value());
  for (const id of enabled) detailKeys.set("original/" + id, value());

  const previewCount = varint();
  const sourceCount = varint();
  const sources = new Map();
  for (let i = 0; i < sourceCount; i++) {
    expect(32);
    const key = hex(bytes, offset, 32);
    offset += 32;
    expect(3 + 2);
    const length = bytes[offset++];
    const last = view.getUint16(offset);
    offset += 2;
    const slot = view.getUint16(offset);
    offset += 2;
    const hashes = [];
    if (length === 1) {
      hashes.push(key.slice(0, hashBytes * 2));
    } else {
      expect(length * hashBytes);
      for (let j = 0; j < length; j++) {
        hashes.push(hex(bytes, offset, hashBytes));
        offset += hashBytes;
      }
    }
    const source = { length, last, hashes };
    if (slot !== 65535) source.previewSlots = [slot];
    sources.set(key, source);
  }
  if (offset !== bytes.byteLength) throw new Error("Packed archive data length mismatch");

  data.hashBytes = hashBytes;
  data.previewCount = previewCount;
  data.sources = sources;
  data.detailKeys = detailKeys;
  data.archiveRevisions = archiveRevisions;
  data.visible = new Set(ids);
  data.ready = true;
  return data;
}

export function ensureData() {
  if (data.ready) return Promise.resolve(data);
  if (!pending) {
    pending = decode().catch((error) => {
      pending = undefined;
      throw error;
    });
  }
  return pending;
}
