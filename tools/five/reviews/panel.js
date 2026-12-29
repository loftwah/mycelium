import {
  appendReviews,
  readReview,
  parseShelf,
} from "../boards/upstream/shortlist-library.ts";
window.mountBoardReviews = ({ panel, check, change, inspect, ids }) => {
  const root = document.createElement("details");
  root.id = "shortlists";
  root.innerHTML = `<summary>Saved shortlists <span></span></summary>
 <section><p>Keep up to 24 boards in your Oyster account. Your pick and notes stay out of public links and Spin files.</p>
 <fieldset><legend>Current board</legend>
 <label>Name<input id="review-name" maxlength="60" autocomplete="off" placeholder="Friday posters"></label>
 <label>My pick<select id="review-choice"></select></label>
 <label class="wide">Notes<textarea id="review-note" maxlength="500" rows="3" placeholder="What should change before release?"></textarea></label>
 <div class="bd-keys wide"><button id="review-save">Save to Oyster</button><button id="review-one">Download this list</button></div>
 </fieldset>
 <div class="bd-keys"><button id="review-refresh">Refresh saved lists</button><button id="review-all">Download all</button><button id="review-read">Import lists</button><input id="review-file" type="file" accept=".json" aria-label="Import shortlist file" hidden></div>
 <div id="review-preview" hidden><p></p><ol></ol><div class="bd-keys"><button id="review-add">Add to Oyster</button><button id="review-cancel">Cancel import</button></div></div>
 <p id="review-status" role="status" aria-live="polite"></p><div id="review-items"></div></section>`;
  panel.querySelector("#board-list").before(root);
  const style = document.createElement("style");
  style.textContent = `
 #shortlists{margin:12px 0;background:#15181c;border-radius:9px;padding:12px}
 #shortlists summary{font:700 16px system-ui;cursor:pointer;color:#eeeff1}
 #shortlists summary span{float:right;color:#c5ff47;font:600 14px monospace}
 #shortlists section{display:block;margin:0;padding:0}
 #shortlists fieldset{display:grid;grid-template-columns:1fr 1fr;gap:10px;border:1px solid #59606a;min-width:0;padding:12px;margin:14px 0}
 #shortlists legend{font:650 14px system-ui;color:#dedfe6}
 #shortlists label{min-width:0;margin:0;font:600 14px system-ui}
 #shortlists .wide{grid-column:1/-1}
 #shortlists input,#shortlists textarea,#shortlists select{width:100%;min-width:0;background:#101316;color:white;border:1px solid #767e89;padding:9px;font:16px system-ui;border-radius:6px;margin-top:6px;resize:vertical}
 #shortlists button{font:650 14px system-ui;min-height:40px;white-space:normal}
 #shortlists #review-save,#shortlists #review-add{background:#ff9866}
 #shortlists #review-status{color:#d1ff75;font-weight:600}
 #shortlists #review-items>div,#review-preview{border-top:1px solid #505763;padding:12px 0 4px}
 #shortlists #review-items p,#review-preview li{white-space:pre-wrap;overflow-wrap:anywhere}
 #shortlists strong{font:700 17px system-ui}
 #shortlists [hidden]{display:none!important}
 @media(max-width:620px){#shortlists fieldset{grid-template-columns:100%;padding:9px}#shortlists button{min-height:44px}}
 `;
  document.head.append(style);
  const el = (k) => root.querySelector("#review-" + k),
    say = (t) => (el("status").textContent = t);
  let version = null,
    books = [],
    pending = [],
    busy = false,
    pick = "";
  const encode = (boards) => JSON.stringify({ version: 1, boards }, null, 2);
  const current = () =>
    readReview({
      name: el("name").value,
      note: el("note").value,
      ids: ids(),
      choice: el("choice").value,
    });
  function toggle() {
    for (const b of root.querySelectorAll("button")) b.disabled = busy;
    el("save").disabled = busy || version === null || !ids().length;
    el("one").disabled = busy || !ids().length;
    el("all").disabled = busy || !books.length;
    el("add").disabled = busy || version === null || !pending.length;
  }
  function update(pieces) {
    el("choice").replaceChildren(
      new Option("Undecided", ""),
      ...pieces.map((p, i) => new Option(i + 1 + ". " + p.title, p.id)),
    );
    if (pieces.some((p) => p.id === pick)) el("choice").value = pick;
    root.querySelector("fieldset").hidden = !pieces.length;
    toggle();
  }
  el("choice").onchange = () => {
    pick = el("choice").value;
  };
  const add = (parent, tag, text) => {
    const x = document.createElement(tag);
    x.textContent = text;
    parent.append(x);
    return x;
  };
  function render() {
    root.querySelector("summary span").textContent =
      version === null ? "—" : books.length + " / 24";
    const list = el("items");
    list.replaceChildren();
    for (const book of books) {
      const row = add(list, "div", "");
      add(row, "strong", book.name + " · " + book.ids.length);
      const selected = book.ids.indexOf(book.choice);
      const desc = selected < 0 ? "Undecided" : "My pick · #" + (selected + 1);
      add(row, "p", desc + (book.note ? "\n" + book.note : ""));
      const actions = add(row, "div", "");
      actions.className = "bd-keys";
      const open = add(actions, "button", "Open board");
      open.onclick = () => {
        if (
          !change(
            book.ids.slice(),
            "Saved order restored. Undo restores the previous order.",
          )
        )
          return;
        el("name").value = book.name;
        el("note").value = book.note;
        el("choice").value = pick = book.choice;
        say(
          "Opened " + book.name + ". Saving changes creates a separate list.",
        );
        el("name").focus();
      };
      if (selected >= 0) {
        const view = add(actions, "button", "View my pick");
        view.onclick = () => {
          try {
            check([book.choice]);
            inspect(book.choice);
          } catch {
            say(
              "This pick is unavailable in this archive. Your notes are still here.",
            );
          }
        };
      }
      const remove = add(actions, "button", "Remove"),
        confirm = add(actions, "button", "Confirm removal");
      confirm.hidden = true;
      remove.onclick = () => {
        confirm.hidden = !confirm.hidden;
        remove.textContent = confirm.hidden ? "Remove" : "Cancel";
      };
      confirm.onclick = () =>
        run(async () => {
          await request("removeReview", { version, board: book });
          say("List removed.");
          root.querySelector("summary").focus();
        });
    }
    toggle();
  }
  async function request(method, payload) {
    let result;
    try {
      result = await window.callShare(method, payload);
    } catch {
      version = null;
      render();
      throw Error(
        "Could not confirm the change. Refresh saved lists before retrying.",
      );
    }
    if (result?.status === 409) {
      version = null;
      render();
      throw Error(
        "Another window changed your lists. Refresh saved lists before retrying.",
      );
    }
    if (result?.status !== 200 || !Number.isSafeInteger(result.version))
      throw Error("Lists unavailable. Check the file and refresh saved lists.");
    books = parseShelf(encode(result.boards));
    version = result.version;
    render();
  }
  async function run(fn) {
    if (busy) return;
    busy = true;
    toggle();
    say("");
    try {
      await fn();
    } catch (e) {
      say(e.message || "Check the name, notes and file.");
    } finally {
      busy = false;
      toggle();
    }
  }
  const refresh = () => run(() => request("loadReviews", {}));
  async function save(extra) {
    const n = appendReviews(books, extra).length - books.length;
    if (!n) {
      say("Already saved here.");
      return;
    }
    await request("addReviews", { version, boards: extra });
    say(
      n === 1
        ? "Saved one shortlist in Oyster."
        : "Saved " + n + " shortlists in Oyster.",
    );
  }
  const download = async (boards) => {
    const blob = new Blob([encode(boards)], { type: "application/json" });
    await window.saveToHost("maestro-shortlists.json", blob);
    say(
      "Check Downloads. This file includes the selected artwork IDs, your picks and notes.",
    );
  };
  el("refresh").onclick = refresh;
  el("save").onclick = () => run(() => save([current()]));
  el("one").onclick = () => run(() => download([current()]));
  el("all").onclick = () => run(() => download(books));
  const reset = () => {
    pending = [];
    el("preview").hidden = true;
    el("preview").querySelector("ol").replaceChildren();
    toggle();
  };
  el("read").onclick = () => el("file").click();
  el("file").onchange = () =>
    run(async () => {
      const file = el("file").files[0];
      el("file").value = "";
      reset();
      if (!file) return;
      try {
        if (file.size > 256 * 1024) throw Error();
        const incoming = parseShelf(await file.text());
        if (!incoming.length) throw Error();
        for (const r of incoming) check(r.ids);
        const next = appendReviews(books, incoming);
        if (next.length === books.length) return say("Already saved here.");
        pending = next.slice(books.length);
        const preview = el("preview");
        preview.querySelector("p").textContent =
          "Check these lists before adding them to your private account.";
        for (const b of pending)
          add(
            preview.querySelector("ol"),
            "li",
            b.name +
              " · " +
              b.ids.length +
              " artworks · " +
              (b.choice
                ? "pick #" + (b.ids.indexOf(b.choice) + 1)
                : "undecided") +
              (b.note ? "\n" + b.note : ""),
          );
        preview.hidden = false;
        say(
          "Review " +
            pending.length +
            " new list" +
            (pending.length === 1 ? "" : "s") +
            ".",
        );
      } catch {
        reset();
        say(
          "Import stopped. Use a Maestro shortlist file up to 256 KB with available archive artwork and room for 24 lists. Existing lists are unchanged.",
        );
      }
    });
  el("cancel").onclick = () => {
    reset();
    say("Import cancelled.");
  };
  el("add").onclick = () =>
    run(async () => {
      await save(pending);
      reset();
    });
  panel.addEventListener("close", reset);
  return { refresh, update };
};
