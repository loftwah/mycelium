const votes = new Map();
css.textContent +=
  ".proof .gallery-feedback textarea{width:100%;max-width:100%;font:inherit;padding:10px}.proof .gallery-feedback label{display:inline-flex;min-height:44px;align-items:center;gap:6px;margin-right:12px}.proof .gallery-feedback fieldset{min-width:0;margin:10px 0;border:1px solid #73757b;padding:10px}.proof .gallery-feedback input{appearance:auto;width:18px;height:18px}";
css.textContent +=
  ".share-quick-reaction [hidden]{display:none!important} .share-quick-reaction [aria-disabled=true]{opacity:.65}";
let voteVersion = null,
  voteBusy = false;
const likedOption = new Option("Liked artwork", "liked");
scope.add(likedOption);
let relatedId = "";
const relatedOption = new Option("Find similar", "related");
relatedOption.disabled = true;
scope.add(relatedOption);
const similarSort = new Option("Most similar", "similar");
form.elements.sort.add(similarSort);
function setRelated(params) {
  const related = scope.value === "related" && !shelf;
  if (related) {
    params.set("related", relatedId);
    // FormData omits a disabled option on the first render. An empty sort
    // alongside the cursor would select Maestro's legacy ID ordering.
    if (form.elements.sort.value === "similar") params.set("sort", "similar");
  } else if (form.elements.sort.value === "similar") {
    form.elements.sort.value = "newest";
    params.set("sort", "newest");
  }
  similarSort.disabled = !related;
  similarSort.hidden = !related;
}
const likedButton = node(
  nav.querySelector(".station"),
  "button",
  "Liked artwork",
);
likedButton.id = "liked-artwork";
likedButton.type = "button";
const voteStatus = node(nav, "output");
voteStatus.setAttribute("role", "status");
const galleryTitle = document.getElementById("artwork-heading");
const titleNodes = galleryTitle ? [...galleryTitle.childNodes] : [];
const reactionIcons = [
  ...example.querySelectorAll(".share-quick-reaction svg"),
];
function voteControls() {
  const active = scope.value === "liked" && !shelf;
  likedButton.setAttribute("aria-pressed", String(active));
  likedOption.disabled = likedButton.disabled = voteVersion === null;
  if (galleryTitle) {
    if (active) galleryTitle.textContent = "Liked artwork";
    else if (scope.value === "related" && !shelf)
      galleryTitle.textContent = "Similar to " + items.get(relatedId).title;
    else galleryTitle.replaceChildren(...titleNodes);
  }
  for (const b of grid.querySelectorAll("[data-reaction]"))
    b.setAttribute("aria-disabled", String(voteBusy || voteVersion === null));
}
likedButton.onclick = () => {
  const active = scope.value === "liked" && !shelf;
  form.reset();
  q.value = "";
  shelf = false;
  scope.value = active ? "thumb" : "liked";
  if (!active) form.elements.sort.value = "newest";
  reset();
};
async function loadVotes() {
  voteBusy = true;
  voteControls();
  const fresh = new Map();
  try {
    let input = {},
      v;
    do {
      const result = await window.callShare("readReactions", input);
      if (
        result.status !== 200 ||
        !Array.isArray(result.items) ||
        !Number.isSafeInteger(result.version) ||
        (v !== undefined && v !== result.version)
      )
        throw Error();
      v = result.version;
      for (const item of result.items) {
        if (
          items.get(item.id)?.revision !== item.revision ||
          fresh.has(item.id)
        )
          throw Error();
        fresh.set(item.id, item);
      }
      if (!result.after) break;
      if (result.after <= (input.after || "")) throw Error();
      input = { after: result.after, version: v };
    } while (true);
    votes.clear();
    for (const [id, item] of fresh) votes.set(id, item);
    voteVersion = v;
  } catch {
    voteVersion = null;
    voteStatus.textContent =
      "Could not load your private reactions. Reopen Share to try again.";
  } finally {
    voteBusy = false;
    voteControls();
    if (scope.value === "liked" && !shelf) reset();
    else
      for (const b of grid.querySelectorAll("[data-reaction]"))
        paintReaction(b);
  }
}
function paintReaction(b) {
  const active = !!votes.get(b.dataset.asset)?.[b.dataset.reaction];
  b.setAttribute("aria-pressed", String(active));
  if (b.dataset.reaction === "liked") {
    b.querySelector("span").textContent = active ? "Liked" : "Like";
    b.parentElement.querySelector("[data-like-similar]").hidden = !active;
  }
}
async function changeVote(button, x, key) {
  if (voteBusy || voteVersion === null) return;
  const id = x.assetId;
  const old = votes.get(id);
  const next = {
    id,
    revision: x.revision,
    liked: !!old?.liked,
    less: !!old?.less,
  };
  next[key] = !next[key];
  voteBusy = true;
  voteControls();
  voteStatus.textContent = "Saving…";
  try {
    const result = await window.callShare("saveReaction", {
      ...next,
      version: voteVersion,
    });
    if (result.status !== 200 || result.version !== voteVersion + 1)
      throw Error();
    voteVersion = result.version;
    if (next.liked || next.less) votes.set(id, next);
    else votes.delete(id);
    voteStatus.textContent =
      key === "liked"
        ? next.liked
          ? "Saved to Liked artwork."
          : "Removed from Liked artwork."
        : next.less
          ? "Saved your preference."
          : "Preference removed.";
    if (scope.value === "liked" && !shelf && !next.liked) {
      reset();
      likedButton.focus();
    } else
      for (const b of grid.querySelectorAll("[data-reaction]"))
        paintReaction(b);
  } catch {
    await loadVotes();
    if (voteVersion !== null)
      voteStatus.textContent =
        "Review the latest reactions. Your change could not be confirmed.";
  } finally {
    voteBusy = false;
    voteControls();
  }
}
function reactionRow(tile, x) {
  if (x.live || x.hiddenFromGallery || x.assetId.startsWith("live-")) return;
  const group = node(tile, "div");
  group.className = "share-quick-reaction";
  const similar = node(group, "button", "Find similar");
  similar.type = "button";
  similar.dataset.likeSimilar = "";
  similar.setAttribute("aria-label", "Find artwork similar to " + x.title);
  similar.onclick = () => {
    relatedId = x.assetId;
    relatedOption.disabled = false;
    relatedOption.textContent = "Similar to " + x.title;
    form.reset();
    q.value = "";
    shelf = false;
    scope.value = "related";
    form.elements.sort.value = "similar";
    reset();
    scope.focus();
  };
  const feedback = node(group, "button", "Feedback");
  feedback.type = "button";
  feedback.dataset.artworkFeedback = "";
  feedback.setAttribute("aria-label", "Give feedback on " + x.title);
  feedback.onclick = () => open(x, true);
  for (const [i, key] of ["liked", "less"].entries()) {
    const button = node(group, "button");
    button.type = "button";
    button.dataset.reaction = key;
    button.dataset.asset = x.assetId;
    button.setAttribute(i ? "data-share-less" : "data-share-quick-like", "");
    button.setAttribute(
      "aria-label",
      (i ? "Show less work like " : "Like ") + x.title,
    );
    if (reactionIcons[i]) button.append(reactionIcons[i].cloneNode(true));
    node(button, "span", i ? "Not for me" : "Like");
    group.insertBefore(button, similar);
    button.onclick = () => changeVote(button, x, key);
    paintReaction(button);
  }
}
