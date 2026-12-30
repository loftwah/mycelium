// Keep the Maestro heading, filters and first row together. Oyster tools stay
// reachable both in normal tab order and directly from the heading.
grid.after(nav);
nav.id = "gallery-tools";
nav.setAttribute("aria-label", "Library and gallery tools");
const heading = document.querySelector(".gallery-heading");
const jump = node(heading, "button", "Tools");
jump.type = "button";
jump.className = "secondary gallery-tools-link";
jump.setAttribute("aria-controls", nav.id);
jump.setAttribute("aria-label", "Tools for the library, shortlist and boards");
const returnToArt = node(nav, "button", "Back to artwork");
returnToArt.type = "button";
returnToArt.id = "back-to-artwork";
const pager = node(nav, "div");
pager.className = "gallery-tool-row";
pager.append(returnToArt, find("back"), find("next"));
nav.prepend(pager);
function focusAtStart(el) {
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: "start", behavior: "instant" });
}
function showResults() {
  focusAtStart(grid.querySelector("[data-artwork-open]") || q);
}
returnToArt.onclick = showResults;
jump.onclick = () => focusAtStart(returnToArt);
const filterTitle = form.querySelector(".gallery-filter-menu summary");
function showFilterCount(filters) {
  const count = [
    filters.project,
    filters.category,
    filters.orientation !== "any",
    filters.tag,
  ].filter(Boolean).length;
  filterTitle.firstChild.nodeValue = count
    ? "Filters (" + count + ") "
    : "Filters ";
}
css.textContent += `
.gallery-artwork-first .gallery-heading:has(.gallery-tools-link) {
  display:flex;flex-wrap:wrap;align-items:center;gap:8px
}
.gallery-heading .gallery-tools-link {margin-inline-start:auto;min-height:44px}
.gallery-heading .gallery-shuffle {order:1}
.gallery-tool-row {display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:0 0 12px}
#gallery-tools #back-to-artwork {margin-inline-end:auto}
#back-to-artwork,.gallery-grid [data-artwork-open] {scroll-margin-top:6rem}
@media(max-width:420px){
 .gallery-heading .gallery-tools-link,.gallery-heading .gallery-shuffle {padding-inline:10px}
}`;
