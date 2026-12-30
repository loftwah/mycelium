import {
  artworkPostText,
  artworkPostBrief,
  artworkBlueskyDraft,
} from "../../share/src/lib/share-artwork-post.ts";
import objects from "./objects.json";

async function originalMatches(x, bytes) {
  return fileMatches(
    x.original.url,
    bytes,
    x.original.sha256,
    objects[x.assetId],
  );
}
async function fileMatches(url, bytes, expected, ref) {
  if (expected) return (await sha256Hex(bytes)) === expected;
  const suffix = new URL(url).pathname.match(/-([0-9a-f]{16})\.\w+$/);
  if (suffix) return (await sha256Hex(bytes)).startsWith(suffix[1]);

  if (!ref || ref[0] !== bytes.length) return false;
  return (await gitObject(bytes)) === ref[1];
}
async function gitObject(bytes) {
  const header = new TextEncoder().encode("blob " + bytes.length + "\0");
  const object = new Uint8Array(header.length + bytes.length);
  object.set(header);
  object.set(bytes, header.length);
  const digest = await crypto.subtle.digest("SHA-1", object);
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

function mountKit(piece, x, canonical, signal) {
  const download = (file) =>
    "https://composer.loftwah.com/api/share-artwork-download?" +
    new URLSearchParams({
      id: x.assetId,
      file: String(file),
      revision: x.revision,
    });
  const post = artworkPostText(x, canonical);
  const postTextFile = post + "\n\nImage alt text\n\n" + x.alt;
  const brief = artworkPostBrief(x, canonical, download(0), x.revision);
  const bluesky = artworkBlueskyDraft(x);
  const section = document.createElement("details");
  piece.querySelector("details").before(section);
  section.innerHTML = `
    <summary>Original files and post kit</summary>
    <div class="piece-actions" data-files></div>
    <p>Maestro checks the current revision when you download a file. The post kit uses this catalogue snapshot.</p>
    <div class="piece-actions" data-kit-actions>
      <button type="button" data-gallery-copy-post hidden>Copy full post brief</button>
    </div>
    <p role="status" data-gallery-post-status></p>
    <textarea data-gallery-post-field aria-label="Post text to copy manually" rows="6" readonly hidden></textarea>
    <p role="status" data-kit-status></p>`;
  section.querySelector("textarea").value = post;
  const files = section.querySelector("[data-files]");
  const actions = section.querySelector("[data-kit-actions]");
  const status = section.querySelector("[data-kit-status]");
  function link(label, href) {
    const a = node(files, "a", label);
    Object.assign(a, { href, target: "_blank", rel: "noopener noreferrer" });
  }
  const formats = [
    ...new Map([x.original, ...x.formats].map((f) => [f.url, f])).values(),
  ];
  formats.forEach((format, i) =>
    link(i ? "Download " + format.label : "Download original", download(i)),
  );
  link("Open artwork in Maestro", canonical);
  function action(label, key, make) {
    const b = node(actions, "button", label);
    b.type = "button";
    b.dataset[key] = "";
    b.onclick = async () => {
      b.disabled = true;
      status.textContent = "Preparing download…";
      try {
        const [name, blob] = await make();
        if (signal.aborted) return;
        await window.saveToHost(name, blob);
        status.textContent = "Download requested for " + name + ".";
      } catch (e) {
        if (!signal.aborted)
          status.textContent =
            e instanceof KitProblem
              ? e.message
              : "Could not prepare the download. Try again or open the artwork in Maestro.";
      } finally {
        b.disabled = false;
      }
    };
    return b;
  }
  class KitProblem extends Error {}
  const installed = x.full || x.archiveFile;
  let selected;
  const kit = action("Post kit (ZIP)", "kit", async () => {
    let blob = selected;
    if (!blob && x.full && !x.archiveFile) {
      const res = await fetch(x.full, {
        cache: "no-store",
        redirect: "error",
        signal,
      });
      if (!res.ok) throw Error();
      blob = await res.blob();
    }
    if (!blob && x.archiveFile)
      blob = await window.readInstalledArtwork(x, signal);
    if (!blob || !blob.size || blob.size > 7 * 1024 * 1024)
      throw new KitProblem("Choose an original file up to 7 MiB.");
    const bytes = new Uint8Array(await blob.arrayBuffer());
    if (!(await originalMatches(x, bytes)))
      throw new KitProblem(
        "This file does not match the original. Check the artwork and revision.",
      );
    const extension = new URL(x.original.url).pathname
      .split(".")
      .pop()
      .toLowerCase();
    const result = await buildArtworkPackage({
      assetId: x.assetId,
      revision: x.revision,
      title: x.title,
      credit: x.credit,
      sourceUrl: x.sourceUrl,
      canonical,
      extension,
      postTextFile,
      alt: x.alt,
      bytes,
    });
    return [
      result.name,
      new Blob([result.archive], { type: "application/zip" }),
    ];
  });
  kit.disabled = !installed;
  action("Save post text", "postText", () => [
    x.assetId + "-post-text.txt",
    new Blob([postTextFile], { type: "text/plain;charset=utf-8" }),
  ]);
  action("Save post brief", "postJson", () => [
    x.assetId + "-post-brief.json",
    new Blob([JSON.stringify(brief, null, 2)], { type: "application/json" }),
  ]);
  const input = node(
    node(
      section,
      "label",
      installed
        ? "Use another copy of this original"
        : "Download the original above, then choose it here to make the ZIP.",
    ),
    "input",
  );
  input.type = "file";
  input.accept = "image/png,image/jpeg,image/webp";
  input.onchange = () => {
    selected = input.files[0];
    kit.disabled = !installed && !selected;
    status.textContent = "";
  };
  if (bluesky) {
    const draft = node(section, "details");
    draft.innerHTML =
      '<summary>Bluesky draft</summary><textarea data-gallery-bluesky-field aria-label="Bluesky draft text" rows="5" readonly></textarea><button type="button" data-gallery-copy-bluesky hidden>Copy Bluesky draft</button><p role="status" data-gallery-bluesky-status></p>';
    draft.querySelector("textarea").value = bluesky.text;
    node(draft, "p", bluesky.count + " of " + bluesky.limit + " characters");
  }
}
