// The soundboard is separate from the optional SP-16 account library.
// Never upload a dropped sample. Use the native store when the host permits it.
import * as device from "../spin/upstream/src/browser/spin-custom-store.mjs";
import { MAX_CUSTOM_KITS, MAX_KIT_BYTES, validateStoredKit } from "../spin/upstream/src/lib/spin-custom.mjs";

const kits = new Map();
let samples = new Map(), pending;
export let tabOnly = false;

export async function loadCustomKits() {
  if (!tabOnly) {
    try {
      if (typeof indexedDB !== "undefined") return await device.loadCustomKits();
    } catch (error) {
      if (!["SecurityError", "InvalidStateError", "NotAllowedError"].includes(error.name)) throw error;
    }
    tabOnly = true;
  }
  return structuredClone([...kits.values()]).sort((a, b) => b.updatedAt - a.updatedAt);
}

// Hold decoded input only for the duration of one edit. A bad final pad
// must leave the previously playable kit and its export intact.
export async function editKit(action) {
  if (pending) throw Error("Wait for this kit to finish loading.");
  pending = new Map();
  try {
    return await action();
  } finally {
    pending = undefined;
  }
}

export async function storeLocalSample(id, bytes) {
  if (!tabOnly) return device.storeLocalSample(id, bytes);
  pending.set(id, bytes instanceof ArrayBuffer ? bytes.slice(0) : new Uint8Array(bytes).buffer);
}

export async function loadLocalSample(id) {
  if (!tabOnly) return device.loadLocalSample(id);
  return samples.get(id)?.slice(0) ?? null;
}

function retainedSamples(records) {
  const retained = new Map();
  for (const kit of records) {
    let size = 0;
    for (const pad of kit.pads) {
      if (!pad.local) continue;
      const bytes = pending?.get(pad.id) ?? samples.get(pad.id);
      if (!bytes) throw Error("Sample missing. Add the file again.");
      size += bytes.byteLength;
      if (size > MAX_KIT_BYTES) throw Error("Choose fewer sounds so the kit fits in a 48 MB export.");
      retained.set(pad.id, bytes);
    }
  }
  return retained;
}

export async function saveCustomKit(kit, count = 0) {
  if (!tabOnly) return device.saveCustomKit(kit, count);
  const record = validateStoredKit(kit);
  if (!record) throw Error("That kit could not be saved.");
  if (!kits.has(record.id) && kits.size >= MAX_CUSTOM_KITS)
    throw Error("This tab holds 20 kits. Export one before deleting it.");
  const next = new Map(kits).set(record.id, record);
  samples = retainedSamples(next.values());
  kits.set(record.id, record);
  return structuredClone(record);
}

export async function removeCustomKit(id) {
  if (!tabOnly) return device.removeCustomKit(id);
  kits.delete(id);
  samples = retainedSamples(kits.values());
}
