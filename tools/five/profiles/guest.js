import css from "./guest.css";
const style = document.createElement("style");
style.textContent = css;
document.head.append(style);
export function guestbook(ui, handle, version) {
  const { root } = ui;
  root.className = "lk-guest";
  let review = false,
    before = 2147483647,
    busy = false;
  const el = (tag, text = "") => {
    const e = document.createElement(tag);
    e.textContent = text;
    return e;
  };
  const button = (text, fn) => {
    const b = el("button", text);
    b.type = "button";
    b.onclick = () => run(fn);
    return b;
  };
  const note = el("output");
  note.setAttribute("role", "status");
  async function run(fn) {
    if (busy) return;
    busy = true;
    note.textContent = "Working…";
    try {
      await fn();
    } catch (e) {
      note.textContent =
        e.friendly ||
        "Could not confirm the change. Refresh before trying again.";
    } finally {
      busy = false;
    }
  }
  async function call(method, input) {
    const r = await window.profileMethod(method, input);
    if (r.status !== 200) throw { friendly: r.error };
    return JSON.parse(r.data);
  }
  async function load(message = "") {
    root.replaceChildren(
      note,
      button("Refresh", () => load()),
    );
    const { mine, invite, item } = await call("guestPage", {
      handle,
      review,
      before,
    });
    const nav = el("nav");
    nav.append(button("Refresh", () => load()));
    if (mine) {
      nav.append(
        button(review ? "Featured" : "Review postcards", () => {
          review = !review;
          before = 2147483647;
          return load();
        }),
      );
      nav.append(
        button(invite ? "Pause submissions" : "Accept postcards", async () => {
          await call("inviteGuests", { handle, version, open: !invite });
          await load(
            invite
              ? "Submissions paused."
              : "Members can send postcards until you pause or show a new profile version.",
          );
        }),
      );
    }
    root.replaceChildren(
      el("h2", review ? "Review postcards" : "Here / there"),
      nav,
      note,
    );
    note.textContent = message;
    if (item) {
      const card = el("article");
      if (item.png) {
        const img = el("img");
        img.alt = item.caption;
        img.src = "data:image/png;base64," + item.png;
        card.append(img);
      }
      card.append(el("p", item.caption), el("strong", item.author || "Guest"));
      if (review) {
        card.append(
          el(
            "p",
            JSON.parse(item.history)
              .map(([s, t]) => s + " · " + new Date(t).toLocaleString())
              .join("\n"),
          ),
        );
        const options = {
          pending: ["Approve", "Reject"],
          approved: ["Feature", "Withdraw"],
          featured: ["Withdraw"],
        };
        for (const label of options[item.state] || [])
          card.append(
            button(label, async () => {
              await call("reviewPostcard", {
                id: item.id,
                revision: item.revision,
                action: label.toLowerCase(),
              });
              await load(
                label === "Approve"
                  ? "Approved. Choose Feature to show it to members."
                  : "Review saved.",
              );
            }),
          );
      }
      root.append(card);
      if (item.seq > 1)
        root.append(
          button("Older", () => {
            before = item.seq;
            return load();
          }),
        );
    } else
      root.append(
        el(
          "p",
          before !== 2147483647
            ? "No older postcards."
            : review
              ? "No postcards to review."
              : "No featured postcards yet.",
        ),
      );
    if (before !== 2147483647)
      root.append(
        button("Newest", () => {
          before = 2147483647;
          return load();
        }),
      );
    if (!invite || review) return;
    const form = el("form");
    const field = (text, type, max) => {
      const label = el("label", text),
        input = el("input");
      input.type = type;
      if (max) input.maxLength = max;
      label.append(input);
      form.append(label);
      return input;
    };
    form.append(el("h3", "Send a postcard to @" + handle));
    const author = field("Display name (optional)", "text", 60);
    const caption = field("Message or photo description", "text", 160);
    caption.required = true;
    const photo = field("Optional PNG · up to 9,000 bytes", "file");
    photo.accept = "image/png";
    const consent = field(
      "I have permission to share this with the profile owner and other members.",
      "checkbox",
    );
    consent.required = true;
    const send = el("button", "Send for review");
    form.append(
      el(
        "p",
        "The owner can feature this in Oyster. Rejecting or withdrawing removes the image. The owner retains the message and review history.",
      ),
      send,
    );
    form.onsubmit = (e) => {
      e.preventDefault();
      run(async () => {
        const file = photo.files[0];
        if (file && (!file.size || file.size > 9000))
          throw { friendly: "Choose a PNG up to 9,000 bytes." };
        const payload = {
          author: author.value.trim(),
          caption: caption.value.trim(),
          handle,
          invite,
          consent: consent.checked,
          png: "",
        };
        if (!payload.caption)
          throw { friendly: "Add a message or photo description." };
        if (file)
          payload.png = btoa(
            String.fromCharCode(...new Uint8Array(await file.arrayBuffer())),
          );
        await call("submitPostcard", payload);
        form.reset();
        note.textContent =
          "Sent for review. Only the owner can feature your postcard.";
        note.scrollIntoView({ block: "nearest" });
      });
    };
    root.append(form);
  }
  run(() => load());
}
