// Keep both editors mounted. Their controls share IDs in the web edition.
import {mountProfile} from "./profile-client.js";
import markup from "../profile.html?raw";
import common from "../style.css?inline";
import cardStyle from "../profile.css?inline";

const pictures = Object.fromEntries(Object.entries(import.meta.glob("../examples/*.png",
    {eager: true, query: "?inline", import: "default"}))
    .map(([file, src]) => [file.split("/").pop(), src]));
const recipes = Object.fromEntries(Object.entries(import.meta.glob("../examples/*.json",
    {eager: true, import: "default"}))
    .map(([file, value]) => [file.split("/").pop().slice(0, -5), value]));
const byId = id => document.getElementById(id);
const panel = byId("card-panel");
const workspace = byId("workspace");
const help = byId("guide");
const controls = [...document.querySelectorAll("#task-bar button")];
const confirm = byId("replace-card");
let profile, active = controls.find(b => b.getAttribute("aria-pressed") === "true").dataset.mode;
let resume = active;

function mount(example) {
    const root = panel.attachShadow({mode: "open"});
    // Only the bundled first-party editor template can enter this shadow tree.
    const template = document.createElement("template");
    template.innerHTML = markup;
    const editor = template.content.querySelector("#editor");
    editor.querySelector(".task-nav").remove();
    for (const img of editor.querySelectorAll("img[src]"))
        img.src = pictures[img.getAttribute("src").split("/").pop()];
    const styles = document.createElement("style");
    styles.textContent = common + cardStyle;
    root.append(styles, editor);
    root.addEventListener("click", event => {
        const example = event.target.closest("[data-example]");
        if (example) return requestExample(example.dataset.example);
        const link = event.target.closest("a[href]");
        if (!link) return;
        const href = link.getAttribute("href");
        if (href === "./help.html") {
            event.preventDefault();
            select("help", true);
        } else if (href.startsWith("#")) {
            event.preventDefault();
            const dest = root.getElementById(href.slice(1));
            if (dest) focusSection(dest);
        }
    });
    return mountProfile(root, pictures, recipes, example);
}

function focusSection(node) {
    if (!node.matches("input,button,a,select,textarea")) node.tabIndex = -1;
    node.focus({preventScroll: true});
    node.scrollIntoView({block: "start"});
}
function select(task, jump = false, example) {
    if (task === "help" && active !== "help") resume = active;
    if (active === "profile" && task !== active) profile.clearProjectConsent();
    active = task;
    workspace.hidden = task === "profile" || task === "help";
    panel.hidden = task !== "profile";
    help.hidden = task !== "help";
    if (task === "profile") {
        if (!profile) profile = mount(example);
        else if (example) void profile.loadExample(example);
    }
    for (const b of controls)
        b.setAttribute("aria-pressed", String((b.dataset.mode || b.dataset.task) === task));
    if (jump) {
        const view = !panel.hidden ? panel.shadowRoot : !help.hidden ? help : workspace;
        focusSection(view.querySelector("h1"));
        window.scrollTo(0, 0);
    }
}

function requestExample(id) {
    if (!profile) return select("profile", true, id);
    confirm.returnValue = "keep";
    confirm.addEventListener("close", () => {
        if (confirm.returnValue === "replace") select("profile", true, id);
    }, {once: true});
    confirm.showModal();
}
for (const b of controls) b.addEventListener("click", () => select(b.dataset.mode || b.dataset.task));
for (const link of document.querySelectorAll("[data-card]")) link.onclick = event => {
    event.preventDefault();
    requestExample(link.dataset.card);
};
document.querySelector('a[href="#guide"]').onclick = event => {
    event.preventDefault();
    select("help", true);
};
byId("resume-task").onclick = () => select(resume, true);
document.querySelector(".skip").onclick = event => {
    event.preventDefault();
    select(active, true);
};
