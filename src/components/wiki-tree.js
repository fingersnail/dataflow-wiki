import {el, t, lang, pageUrl, link, title, resourceUrl, isWiki, matches, query} from "../site.js";

export function searchField(input, label) {
  const box = el("label", null, "portalSearchField");
  input.type = "search";
  input.setAttribute("aria-label", label);
  box.append(window.PortalUIPrimitives.createIcon("search", "portalSearchFieldIcon"), input);
  return box;
}

export const topicKey = record => record.section || "";
export const topicTitle = record => (lang === "en" ? record.section_en || record.section : record.section) || t("其他主题", "Other topics");

export async function mountWikiTree(rows) {
  if (document.querySelector("#wiki-tree")) return;
  const entries = rows.filter(isWiki);
  const name = t("Wiki 目录", "Wiki contents");
  const rail = el("aside", null, "portalActivityRail wikiRail");
  const trigger = link("", pageUrl("wiki"));
  trigger.className = "portalActivityRailView";
  if (query.get("page") === "wiki" && !query.has("id")) trigger.setAttribute("aria-current", "page");
  trigger.setAttribute("aria-keyshortcuts", "ArrowDown");
  trigger.title = name;
  trigger.setAttribute("aria-label", name);
  trigger.setAttribute("aria-controls", "wiki-tree");
  trigger.setAttribute("aria-expanded", "false");
  trigger.append(window.PortalUIPrimitives.createIcon("book"));
  const mapName = t("探索地图", "Explore map");
  const mapHref = query.has("id") ? (await import("../pages/explore/index.js")).articleMapUrl(query.get("id")) : pageUrl("explore");
  const map = link("", mapHref);
  map.className = "portalActivityRailView wikiMapLink";
  map.title = mapName;
  map.setAttribute("aria-label", mapName);
  if (query.get("page") === "explore") map.setAttribute("aria-current", "page");
  map.append(window.PortalUIPrimitives.createIcon("branch"));
  rail.append(trigger, map);

  const panel = el("nav", null, "wikiTree");
  panel.id = "wiki-tree";
  panel.hidden = true;
  panel.setAttribute("aria-label", name);
  const header = el("div", null, "treeHeading");
  const dismiss = el("button", null, "portalButton is-icon is-quiet");
  dismiss.setAttribute("aria-label", t("关闭目录", "Close contents"));
  dismiss.append(window.PortalUIPrimitives.createIcon("close"));
  header.append(el("h2", name), dismiss);
  const input = el("input");
  input.placeholder = t("搜索词条", "Find an article");
  const list = el("div", null, "treeScroll");
  const expanded = new Set(entries.filter(r => r.id === query.get("id")).map(topicKey));
  function render() {
    list.replaceChildren();
    const groups = new Map();
    for (const r of entries.filter(r => matches(r, input.value) || topicTitle(r).toLocaleLowerCase().includes(input.value.trim().toLocaleLowerCase()))) {
      const key = topicKey(r);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(r);
    }
    for (const [key, records] of groups) {
      const group = el("details");
      group.open = Boolean(input.value.trim()) || expanded.has(key);
      const label = el("summary", null, "portalNavRow is-group");
      label.append(window.PortalUIPrimitives.createIcon("chevron-down"), window.PortalUIPrimitives.createIcon("folder"), el("strong", topicTitle(records[0]), "portalNavRowLabel"), el("span", records.length, "portalNavRowCount"));
      group.append(label);
      group.addEventListener("toggle", () => {
        if (!input.value && group.isConnected) {
          if (group.open) expanded.add(key); else expanded.delete(key);
        }
      });
      const children = el("div", null, "portalNavTreeChildren");
      for (const record of records) {
        const a = link(title(record), resourceUrl(record));
        a.className = "portalNavRowMain";
        const row = el("div", null, "portalNavRow is-leaf");
        a.prepend(el("span", null, "portalNavRowStatus"));
        if (record.id === query.get("id")) {
          a.setAttribute("aria-current", "page");
          row.classList.add("is-active");
        }
        row.append(a);
        children.append(row);
      }
      group.append(children);
      list.append(group);
    }
    if (!groups.size) list.append(el("p", t("没有匹配的词条。", "No matching articles."), "muted"));
  }
  input.addEventListener("input", render);
  panel.append(header, searchField(input, input.placeholder), list);
  document.body.append(rail, panel);
  const nav = document.querySelector(".portalSiteHeader");
  const toolbar = document.querySelector(".resourceSectionPageHeader");
  const position = () => {
    const root = document.documentElement.style;
    root.setProperty("--site-nav-height", nav.offsetHeight + "px");
    root.setProperty("--wiki-tree-top", (nav.offsetHeight + (toolbar?.offsetHeight || 0) + 6) + "px");
  };
  position();
  const resize = new ResizeObserver(position);
  resize.observe(nav);
  if (toolbar) resize.observe(toolbar);
  function show({focus = true} = {}) {
    panel.hidden = false;
    trigger.classList.add("active");
    trigger.setAttribute("aria-expanded", "true");
    if (focus) input.focus();
  }
  function hide() {
    if (panel.contains(document.activeElement)) trigger.focus();
    panel.hidden = true;
    trigger.classList.remove("active");
    trigger.setAttribute("aria-expanded", "false");
  }
  const hover = window.PortalUIPrimitives.bindMenuPreview(trigger, panel, show, hide);
  trigger.addEventListener("keydown", event => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      hover.reset();
      show();
    }
  });
  dismiss.onclick = hide;
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !panel.hidden && !document.querySelector("dialog[open]")) { hide(); hover.reset(); }
  });
  document.addEventListener("pointerdown", event => {
    if (!panel.hidden && !panel.contains(event.target) && !rail.contains(event.target)) { hide(); hover.reset(); }
  });
  render();
}
