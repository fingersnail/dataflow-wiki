import {el, link, t} from "../site.js";

const headingSelector = "h2,h3,h4,h5,h6";

function currentFragment() {
  try { return decodeURIComponent(location.hash.slice(1)); }
  catch { return ""; }
}

export function revealArticleFragment(article) {
  const target = document.getElementById(currentFragment());
  if (target && article.contains(target)) target.scrollIntoView();
}

// Keep h2-1, h3-1, etc. usable in old links and in the other translation.
// Named sections also survive insertion of new, unrelated headings above them.
export function mountSections(article) {
  const headings = [...article.querySelectorAll(headingSelector)];
  if (!headings.length) return;
  const title = t("本页目录", "On this page");
  const details = el("details", null, "articleOutline");
  const summary = el("summary", title);
  const nav = el("nav");
  nav.setAttribute("aria-label", title);
  const topList = el("ol");
  nav.append(topList);
  const stack = [];
  const links = new Map();
  const taken = new Set([...document.querySelectorAll("[id]")].filter(node => !headings.includes(node)).map(node => node.id));
  // Reserve the original addresses before allocating any new ones.
  const existing = new Set(headings.flatMap(heading => [heading.id, heading.dataset.ordinalAnchor]));
  const translationAnchors = new Map();
  for (const heading of headings) {
    const text = heading.textContent.trim();
    const original = heading.id;
    const legacy = heading.dataset.ordinalAnchor;
    const authored = heading.hasAttribute("data-authored-anchor");
    const slug = text.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
    const base = authored ? original : "section-" + (slug || legacy);
    let id = base;
    let suffix = 2;
    while (taken.has(id) || (existing.has(id) && !(authored && id === original))) id = base + "-" + suffix++;
    heading.id = id;
    taken.add(id);
    if (!authored) translationAnchors.set(heading, legacy);
    heading.tabIndex = -1;

    const level = Number(heading.tagName.slice(1));
    while (stack.length && stack.at(-1).level >= level) stack.pop();
    const parent = stack.at(-1);
    let list = topList;
    if (parent) {
      if (!parent.list) { parent.list = el("ol"); parent.item.append(parent.list); }
      list = parent.list;
    }
    const item = el("li");
    const anchor = link(text || original, "#" + encodeURIComponent(heading.id));
    item.append(anchor);
    list.append(item);
    stack.push({level, item});
    links.set(heading, anchor);
  }

  for (const heading of headings) {
    const legacy = heading.dataset.ordinalAnchor;
    if (taken.has(legacy)) continue;
    const alias = el("span", null, "sectionAlias");
    alias.id = legacy;
    alias.setAttribute("aria-hidden", "true");
    heading.prepend(alias);
    taken.add(legacy);
  }

  details.append(summary, nav);
  const layout = el("div", null, "articleLayout");
  article.before(layout);
  layout.append(details, article);
  const desktop = matchMedia("(min-width: 1000px)");
  details.open = desktop.matches;
  desktop.addEventListener("change", () => { details.open = desktop.matches; });
  nav.addEventListener("click", event => {
    if (!desktop.matches && event.target.closest("a") && !event.ctrlKey && !event.metaKey && !event.shiftKey) details.open = false;
  });

  // Keep a section link meaningful when a reader switches languages. Explicit
  // bilingual IDs transfer as-is. Generated labels resolve via their old ordinal.
  article.dataset.translationKey = "section";
  article.addEventListener("dataflow:capture", event => {
    const target = document.getElementById(currentFragment());
    if (translationAnchors.has(target)) event.detail.url.hash = translationAnchors.get(target);
  });

  let active, frame = 0;
  function update() {
    frame = 0;
    const headerEdge = document.querySelector(".portalSiteHeader")?.getBoundingClientRect().bottom || 0;
    const edge = headerEdge + (desktop.matches ? 32 : details.offsetHeight + 18);
    let next = null;
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top > edge) break;
      next = links.get(heading);
    }
    if (next === active) return;
    active?.removeAttribute("aria-current");
    next?.setAttribute("aria-current", "location");
    active = next;
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(update); }
  addEventListener("scroll", schedule, {passive:true});
  addEventListener("resize", schedule);
  update();
}
