import { sounds } from "../spin/upstream/src/lib/spin-sounds.mjs";
import { skins } from "../spin/upstream/src/browser/spin-skins.mjs";

// Explicitly exclude wheel contents, filenames, custom samples and ownership
// tokens. Only preferences that match a built-in control can cross the bridge.
const fields = {
  "composer-spin-sound": v => v === "on" || v === "off",
  "spin-skin": v => Object.hasOwn(skins, v),
  "spin-deck-win": v => v === "" || sounds.some(pad => pad.id === v),
  "spin-deck-volume": v => /^(?:100|[1-9]?\d)$/.test(v),
  "spin-deck-mode": v => v === "cut" || v === "layer",
  "spin-deck-drum-mode": v => v === "cut" || v === "layer",
  "spin-deck-layout": v => v === "grid" || v === "home",
};
const valid = (key, value) =>
  Object.hasOwn(fields, key) && typeof value === "string" && fields[key](value);
const values = new Map();
let onChange;
export const preferences = {
  getItem(key) {
    return values.get(key) ?? null;
  },
  setItem(key, value) {
    if (valid(key, value) && values.get(key) !== value) {
      values.set(key, value);
      onChange?.();
    }
  },
};

export async function restorePreferences() {
  try {
    if (window.localStorage) {
      preferences.getItem = key => localStorage.getItem(key);
      preferences.setItem = (key, value) => localStorage.setItem(key, value);
      return;
    }
  } catch {}
  if (window.parent === window) return;

  const label = document.createElement("label");
  const checkbox = document.createElement("input");
  const message = document.createElement("span");
  checkbox.type = "checkbox";
  checkbox.autocomplete = "off";
  checkbox.id = "keep-player-settings";
  checkbox.style.cssText = "appearance:auto;accent-color:#a8f848;width:21px;height:21px;flex:none";
  label.style.cssText = "display:flex;align-items:center;gap:8px;min-height:44px;cursor:pointer";
  label.append(checkbox, "Keep sound, pad layout and theme in my account");
  message.setAttribute("role", "status");
  message.id = "player-settings-status";
  document.getElementById("local-hint").after(label, message);
  checkbox.disabled = true;
  let revision = null;
  let saving = false, dirty = false, stopped = false, timer;
  const fail = text => {
    stopped = true;
    checkbox.disabled = true;
    message.textContent = text;
  };
  try {
    // Never stall the wheel on an unavailable or slow host.
    const read = async () => {
      if (!window.playerSettings) await new Promise(resolve =>
        window.addEventListener("player-settings-ready", resolve, { once: true }));
      return window.playerSettings("read");
    };
    const result = await Promise.race([
      read(),
      new Promise((_, reject) => { timer = setTimeout(reject, 2000); }),
    ]);
    revision = result?.revision ?? null;
    if (result?.value) {
      if (result.value.version !== 1) throw Error();
      for (const [key, value] of Object.entries(result.value)) {
        if (key !== "version") {
          if (!valid(key, value)) throw Error();
          values.set(key, value);
        }
      }
      checkbox.checked = true;
    }
    checkbox.disabled = false;
  } catch {
    values.clear();
    fail("Sound and theme are for this tab only. Reopen Spin to check account settings.");
    return;
  } finally {
    clearTimeout(timer);
  }
  async function flush() {
    if (stopped) return;
    dirty = true;
    if (saving) return;
    saving = checkbox.disabled = true;
    message.textContent = "Saving…";
    try {
      while (dirty) {
        dirty = false;
        if (checkbox.checked) {
          const result = await window.playerSettings("write", revision, {
            version: 1, ...Object.fromEntries(values),
          });
          revision = result.revision;
        } else {
          await window.playerSettings("reset", revision);
          revision = null;
        }
      }
      message.textContent = checkbox.checked ? "Settings saved." : "Account settings cleared. This tab keeps your changes.";
      saving = checkbox.disabled = false;
    } catch (error) {
      fail(error?.code === "conflict"
        ? "Another window changed these settings. Reopen Spin to review them."
        : "Couldn’t confirm the change. Reopen Spin to check your settings.");
    }
  }
  checkbox.onchange = flush;
  onChange = () => { if (checkbox.checked) void flush(); };
}
