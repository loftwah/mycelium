// Enter a public draft without navigating the sandbox or fetching a URL.
const invite = document.createElement("div");
invite.innerHTML = `<label>Spin invitation<input data-invite-url type="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Paste a Spin link" style="width:100%;min-height:44px;font-size:16px"></label>
<button type="button" data-invite-check>Review invitation</button>`;
note.before(invite);
const address = invite.querySelector("input");
box.addEventListener("toggle", () => {
  if (!box.open) address.value = "";
});
field("cancel").addEventListener(
  "click",
  () => {
    if (pending?.v.mode) address.value = "";
  },
  { capture: true },
);

function appearance(next) {
  const detail = { next };
  undo.dispatchEvent(new CustomEvent("invite-display", { detail }));
  return detail.current;
}
function parseInvitation(value) {
  const raw = value.trim();
  if (
    raw.length > 160000 ||
    !/^https:\/\/spin\.loftwah\.com\//.test(raw) ||
    /[\s\\]/.test(raw)
  )
    throw Error();
  const url = new URL(raw);
  if (
    url.pathname !== "/" ||
    url.origin !== "https://spin.loftwah.com" ||
    url.username ||
    url.password
  )
    throw Error();
  const opts = url.searchParams,
    hash = new URLSearchParams(url.hash.slice(1));
  const accept = (params, keys) => {
    for (const key of params.keys())
      if (!keys.includes(key) || params.getAll(key).length !== 1) throw Error();
  };
  accept(opts, ["preset", "rounds", "variant", "display", "theme", "play"]);
  accept(hash, ["wheel", "mix"]);
  const display = opts.get("display") ?? "wheel",
    play = opts.get("play") ?? "play",
    theme = opts.get("theme") ?? "arcade";
  if (
    !["wheel", "slots"].includes(display) ||
    !["play", "spark", "quick"].includes(play) ||
    (display === "wheel" && play !== "play")
  )
    throw Error();
  const template = hash.has("wheel");
  if (
    template &&
    (hash.has("mix") ||
      opts.has("preset") ||
      opts.has("rounds") ||
      opts.has("variant"))
  )
    throw Error();
  const preset = template ? "custom" : lookupPack(opts.get("preset"))?.id;
  const config = template
    ? validateSpinConfig(JSON.parse(hash.get("wheel")))
    : readPack(url);
  if (
    !preset ||
    !config ||
    ![...bestOf.options].some((o) => o.value === String(config.bestOf))
  )
    throw Error();
  const mode = { display, play, theme };
  if (!appearance({ check: mode })) throw Error();
  return {
    wheel: {
      preset,
      question: config.question,
      bestOf: String(config.bestOf),
      choices: config.entries.map((label) => ({ label, enabled: true })),
    },
    preferences: null,
    area: null,
    mode,
  };
}
function inspectInvite() {
  cancel();
  try {
    const v = parseInvitation(address.value);
    reviewCopy(v, fingerprint());
    review
      .querySelector("p")
      .append(
        " " +
          (v.mode.display === "wheel" ? "Wheel" : "Slots") +
          " · " +
          v.mode.play +
          " · " +
          v.mode.theme,
      );
  } catch {
    cancel();
    note.textContent =
      "Paste a wheel or slots invitation from spin.loftwah.com. Draws and artwork boards open separately. Your draft is unchanged.";
  }
}
invite.querySelector("button").onclick = inspectInvite;
address.oninput = () => {
  cancel();
  note.textContent = "";
};
address.onkeydown = (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    e.stopPropagation();
    inspectInvite();
  }
};
