(() => {
  const limit = 20971520;
  let version = null,
    prior = false,
    exists = false,
    damaged = false;
  const read = (previous) => window.drawingMethod("openDrawing", { previous });
  async function decode(data, validate) {
    const stream = new Blob([
      Uint8Array.from(atob(data), (x) => x.charCodeAt(0)),
    ])
      .stream()
      .pipeThrough(new DecompressionStream("gzip"))
      .getReader();
    const pieces = [];
    let size = 0;
    for (;;) {
      const { done, value } = await stream.read();
      if (done) break;
      if ((size += value.length) > limit) {
        await stream.cancel();
        throw Error();
      }
      pieces.push(value);
    }
    return validate(await new Blob(pieces).text());
  }
  async function encode(raw) {
    const blob = new Blob([raw]);
    if (blob.size > limit)
      throw Error("Use Save editable for drawings over 20 MB.");
    const data = new Uint8Array(
      await new Response(
        blob.stream().pipeThrough(new CompressionStream("gzip")),
      ).arrayBuffer(),
    );
    if (data.length > 45000)
      throw Error(
        "This drawing exceeds the 45 KB compressed limit. Choose Save editable instead. Your saved copy has not changed.",
      );
    return btoa(String.fromCharCode(...data));
  }
  async function start(validate) {
    const state = await read(false);
    if (state?.status !== 200 || !Number.isSafeInteger(state.version))
      throw Error(
        "Could not open Oyster drafts. Save editable before leaving.",
      );
    version = state.version;
    prior = state.previous;
    exists = !!state.data;
    if (!exists)
      throw Error(
        "Save editable for a local file, or choose Draft for a private Oyster copy.",
      );
    try {
      return {
        scene: await decode(state.data, validate),
        revision: version,
        recovered: false,
      };
    } catch {
      damaged = true;
      if (prior) {
        const backup = await read(true);
        if (backup.status === 200 && backup.version === version && backup.data)
          return {
            scene: await decode(backup.data, validate),
            revision: version,
            recovered: true,
          };
      }
      throw Error(
        "The Oyster draft could not be opened. Keep an editable copy before clearing it.",
      );
    }
  }
  function open(get, validate) {
    if (document.getElementById("drawing-draft")) return;
    const d = document.createElement("dialog");
    d.id = "drawing-draft";
    d.setAttribute("aria-labelledby", "draft-title");
    d.style =
      "max-width:min(90vw,440px);box-sizing:border-box;border-radius:12px;background:#f7f8f8;color:#181a1c;border:1px solid #777;padding:20px;font:16px/1.45 system-ui";
    d.innerHTML =
      '<h2 id="draft-title" style="font-size:24px;margin:0">Private draft</h2><p>Save a copy to your Oyster account, including embedded images. It opens next time you open LDraw. Later edits stay here until you save again.</p><p>Oyster keeps the latest two saves. Each can hold 45 KB compressed. For a local file, use Save editable.</p><p role="status" aria-live="polite"></p><div style="display:flex;flex-wrap:wrap;gap:9px"></div>';
    const status = d.querySelector("[role=status]"),
      actions = d.querySelector("div");
    const tell = (text) => (status.textContent = text);
    const button = (title, fn) => {
      const b = document.createElement("button");
      b.textContent = title;
      b.style =
        "background:#222627;color:white;border:0;padding:12px;border-radius:6px;cursor:pointer;font:600 15px system-ui";
      b.onclick = async () => {
        for (const x of actions.children) x.disabled = true;
        try {
          await fn();
        } catch (err) {
          tell(
            err.safe ||
              "Could not confirm the result. Save editable before reloading to check your draft.",
          );
        } finally {
          for (const x of actions.children) x.disabled = false;
        }
      };
      actions.append(b);
    };
    function render(text) {
      actions.replaceChildren();
      tell(
        text ||
          (version === null
            ? "Draft unavailable. Save editable before leaving."
            : exists
              ? "Saved version " + version + "."
              : "No saved draft."),
      );
      if (version !== null && !damaged)
        button("Save to Oyster", async () => {
          let data;
          try {
            const raw = get();
            validate(raw);
            data = await encode(raw);
          } catch (err) {
            throw { safe: err.message || "Choose Save editable instead." };
          }
          const x = await window.drawingMethod("saveDrawing", {
            version,
            data,
          });
          if (x.status === 409) return conflict();
          if (x.status !== 200 || x.version !== version + 1) throw Error();
          version = x.version;
          prior = x.previous;
          exists = true;
          render("Saved version " + version + ". Save again after any edits.");
        });
      if (prior)
        button("Download previous", async () => {
          const x = await read(true);
          if (x.status !== 200 || x.version !== version) return conflict();
          const scene = await decode(x.data, validate);
          await window.saveToHost(
            "previous.excalidraw",
            new Blob([JSON.stringify(scene)], { type: "application/json" }),
          );
          tell("Open the downloaded file to recover the previous save.");
        });
      if (exists && version !== null)
        button("Remove draft", () => {
          actions.replaceChildren();
          tell(
            "Remove both saved versions from Oyster? The open canvas will stay here.",
          );
          button("Cancel", () => render());
          button("Remove both versions", async () => {
            const x = await window.drawingMethod("clearDrawing", { version });
            if (x.status === 409) return conflict();
            if (x.status !== 200 || x.version !== version + 1) throw Error();
            version = x.version;
            prior = exists = damaged = false;
            render("Saved versions removed. Your canvas is unchanged.");
          });
        });
      button("Close", () => d.close());
    }
    function conflict() {
      version = null;
      prior = false;
      render(
        "Another tab changed the draft. Save editable before reloading. Your canvas is unchanged.",
      );
    }
    render(
      damaged
        ? "Damaged draft. Save editable before removing the saved versions."
        : "",
    );
    document.body.append(d);
    d.onclose = () => d.remove();
    d.showModal();
  }
  window.drawingDraft = { start, open };
})();
