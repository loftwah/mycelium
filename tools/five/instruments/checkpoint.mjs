// Apply only to the paired build. Leave the pinned upstream studio intact.
function patch(source, needle, replacement) {
  if (source.split(needle).length !== 2)
    throw Error("Review SP-16 checkpoint hook " + needle);
  return source.replace(needle, () => replacement);
}

export function checkpointStudio(source) {
  source = patch(
    source,
    "  function persist() {",
    `  function persist() {
    root.dispatchEvent(new Event("project-edited"));`,
  );
  // Read the live project rather than waiting for a debounced write. As in
  // flush(), the agent's temporary winner override must not become a setting.
  const hide = '  window.addEventListener("pagehide", () => {';
  return patch(
    source,
    hide,
    `  root.currentProject = () => {
    const data = copy(p);
    if (agentWinner !== null) data.winner = agentWinner;
    return data;
  };
` + hide,
  );
}

export function checkpointSession(source) {
  source = patch(
    source,
    "const refresh = () => {",
    `let edit = 0;
  const status = document.createElement("span");
  status.setAttribute("role", "status");
  status.dataset.projectCheckpoint = "";
  root.addEventListener("project-edited", () => {
    edit++;
    status.textContent = "";
  });
  const refresh = () => {
    status.textContent = "";`,
  );
  source = patch(
    source,
    "const result = await account.copy([...temporary]);",
    `if (!root.currentProject) throw Error("Wait for the project to open.");
            sessionStore("current", root.currentProject());
            const result = await account.copy([...temporary]);`,
  );
  source = patch(
    source,
    '    button("Delete library",',
    `    if (remote) {
      button("Save current project now", async () => {
        if (!root.currentProject || !remote) return;
        const snapshot = root.currentProject();
        const version = edit;
        control.replaceChildren(notice);
        notice.textContent = "Saving current project…";
        // Serialize with automatic writes. Keep the other controls unavailable
        // until Oyster confirms this revision or reports a failure.
        try {
          await store("current", snapshot);
          refresh();
          if (remote) status.textContent = edit === version
            ? "Current project saved to your account."
            : "An earlier version was saved. Save again to include your latest edits.";
        } catch (error) {
          refresh();
          notice.textContent = error.message + " Export before closing. ";
        }
      });
      control.append(status);
    }
    button("Delete library",`,
  );
  return patch(
    source,
    "control?.childElementCount === 3",
    "control?.childElementCount === 5",
  );
}
