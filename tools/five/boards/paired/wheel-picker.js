// The tab list stays independent. Account selections go through the same
// revision check, preview and undo as My Oyster wheels.
const picker = find("saved-wheels");
const savePrivate = document.createElement("button");
savePrivate.type = "button";
savePrivate.dataset.wheelPrivate = "";
savePrivate.textContent = "Save new copy to my account";
const hint = document.createElement("p");
hint.className = "note";
hint.textContent =
  "Account copies include the question, rounds and all choices, even disabled ones. Your area and preferences stay out. Manage copies in My Oyster wheels.";
const outcome = document.createElement("p");
outcome.className = "note";
outcome.dataset.wheelAccount = "";
outcome.setAttribute("role", "status");
fileArea.append(hint, savePrivate, outcome);
refreshAccountPicker = renderAccountOptions;

function renderAccountOptions() {
  picker.querySelector("optgroup")?.remove();
  if (items.length) {
    const group = document.createElement("optgroup");
    group.label = "Account copies · preview before opening";
    for (const x of items) group.append(new Option(x.title, "account:" + x.id));
    picker.append(group);
  }
  picker.disabled = !items.length && !prefs.wheels.length;
  picker.closest("label").hidden = picker.disabled;
}
container.addEventListener("toggle", () => {
  if (container.open && !busy && !copies.open) runCopy(reloadCopies);
});
picker.addEventListener("change", () => {
  if (!picker.value.startsWith("account:")) return;
  const id = picker.value.slice(8);
  picker.value = "";
  if (busy) return;
  dismiss();
  selectCopy.value = id;
  controls();
  // The form queues its draft invalidation on input. Some browsers fire
  // change in the same task. Finish that invalidation before taking the
  // preview fingerprint, then reject any subsequent user edits as usual.
  queueMicrotask(() => {
    if (!busy && selected()?.id === id) el("view").click();
  });
});
savePrivate.onclick = () => {
  if (busy) return;
  dismiss();
  clearFlags();
  writeCopy(null);
  outcome.textContent = info.textContent;
};
