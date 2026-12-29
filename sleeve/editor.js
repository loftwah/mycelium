import { save } from "./frame.js";
import { parse, encode } from "./src/backend/credit.mjs";
const $ = (id) => document.getElementById(id);
let list = $("list").value,
  rows = parse(list),
  pin = 1,
  prev;
const filter = $("filter"),
  status = $("status"),
  card = $("card"),
  ctx = card.getContext("2d");
const label = (r) => r.title + " · " + r.author + " " + r.tag;
function line(s, y, size, color = "#10121a") {
  ctx.fillStyle = color;
  ctx.font = "bold " + size + "px Helvetica, Arial, sans-serif";
  ctx.fillText(s, 64, y, 1072);
}
function draw() {
  const hits = rows.filter((r) => !filter.value || r.author === filter.value);
  $("links").replaceChildren();
  const active = hits.filter((r) => r.url);
  if (!active.some((r) => r.id === pin)) pin = active[0]?.id;
  for (const r of hits) {
    const a = document.createElement("article"),
      body = document.createElement("div");
    let title = document.createElement(r.url ? "a" : "strong");
    title.textContent = r.id + " / " + label(r) + (r.url ? "" : " · withdrawn");
    if (r.url) {
      title.href = r.url;
      title.target = "_blank";
      title.rel = "noreferrer noopener";
    }
    body.append(title);
    if (r.parent) {
      const parent = rows.find(item => item.id === r.parent),
        credit = document.createElement("small");
      credit.textContent =
        "Based on " + label(parent) + (parent.url ? "" : " · withdrawn");
      body.append(credit);
    }
    a.append(body);
    if (r.url) {
      const b = document.createElement("button");
      b.textContent = "Pin";
      b.ariaPressed = String(pin === r.id);
      b.ariaLabel = "Pin " + r.title;
      b.onclick = () => {
        pin = r.id;
        draw();
        $("links").querySelector("[aria-pressed=true]").focus();
      };
      a.append(b);
    }
    $("links").append(a);
  }
  card.hidden = !pin;
  card.style.display = pin ? "block" : "none";
  $("png").disabled = !pin || $("list").value !== list;
  if (!pin) return;
  const r = rows.find(item => item.id === pin),
    parent = rows.find(item => item.id === r.parent);
  ctx.fillStyle = "#edf1f7";
  ctx.fillRect(0, 0, 1200, 900);
  ctx.fillStyle = "#ff5a3c";
  ctx.fillRect(0, 0, 1200, 392);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, 1200, 392);
  ctx.clip();
  for (let i = 0; i < 36; i++) {
    ctx.beginPath();
    ctx.arc(825, 196, 51 + i * 11, 0, 7);
    ctx.strokeStyle = "#17171e";
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  ctx.restore();
  line(String(pin).padStart(2, "0"), 281, 248);
  line(r.title, 532, 110);
  line(r.author + "   /   " + r.tag, 621, 60);
  const credit = parent
    ? "From " + label(parent) + (parent.url ? "" : " (withdrawn)")
    : "Original release";
  line(credit, 708, 39);
  ctx.fillRect(64, 755, 1072, 5);
  line(r.url, 830, 38);
  card.ariaLabel = label(r) + ". " + credit + ". " + r.url;
}
function render() {
  filter.replaceChildren(
    new Option("All", ""),
    ...[...new Set(rows.map((r) => r.author))].map((n) => new Option(n, n)),
  );
  $("source").disabled = false;
  $("undo").disabled = !prev;
  draw();
  status.textContent =
    rows.length +
    " credits · " +
    rows.filter((r) => r.url).length +
    " links. Check the addresses before sharing.";
}
filter.onchange = draw;
$("list").oninput = () => {
  $("source").disabled = $("png").disabled = true;
  status.textContent = "Update links to preview these edits.";
};
$("apply").onclick = () => {
  try {
    let next = parse($("list").value);
    prev = { list, pin };
    list = $("list").value = encode(next);
    rows = next;
    render();
  } catch (e) {
    status.textContent = e.message;
  }
};
$("undo").onclick = () => {
  list = $("list").value = prev.list;
  pin = prev.pin;
  prev = null;
  rows = parse(list);
  render();
};
function send(data, name, mime) {
  if (parent !== window) return save(data, name, mime);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type: mime }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
$("source").onclick = () => send(encode(rows), "sleeve.txt", "text/plain");
$("png").onclick = () =>
  card.toBlob(async (blob) => {
    if (blob) send(await blob.arrayBuffer(), "sleeve.png", "image/png");
  });
render();

$("open").onchange = async event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  const before = $("list").value;
  try {
    if (file.size > 64000) throw Error("Open a Sleeve text file under 64 KB.");
    const imported = parse(await file.text());
    if (before !== list || $("list").value !== before) throw Error("Update your edits before opening another list.");
    $("list").value = encode(imported);
    $("apply").click();
  } catch (error) {
    status.textContent = error.message;
  }
};
