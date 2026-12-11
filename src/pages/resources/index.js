import {searchField, topicKey, topicTitle} from "../../components/wiki-tree.js";
import {el, t, button, link, typeName, title, summary, resourceUrl, isWiki, lang, matches, publicURL, pageUrl, query} from "../../site.js";
export function resourceRow(r) {
  const row = el("div", null, "resourceRow");
  const text = el("div");
  text.append(link(title(r), resourceUrl(r)), el("p", summary(r)));
  row.append(text, button(t("预览", "Preview"), () => window.PortalPreview.request({resourceAddress:r.id, title:title(r)})));
  return row;
}
function card(record) {
  const article = el("article", null, "card");
  article.dataset.type = record.type;
  const head = el("div", null, "knowledgeCardHeading");
  const heading = el("h3", null, "cardTitle");
  heading.append(link(title(record), resourceUrl(record)));
  const label = t("预览", "Preview");
  const preview = button("", () => window.PortalPreview.request({resourceAddress:record.id, title:title(record)}));
  preview.className = "cardPreview";
  preview.title = label;
  preview.setAttribute("aria-label", label);
  preview.append(window.PortalUIPrimitives.createIcon("eye"));
  head.append(heading, preview);
  const meta = el("div", null, "cardMeta");
  const id = el("span", record.id.split("_").at(-1), "cardResourceId");
  id.title = record.id;
  meta.append(el("span", record.type, "cardType"), id);
  article.append(head, el("p", summary(record), "preview"), meta);
  return article;
}

export function directory(main, rows, wiki) {
  const catalog = rows.filter(r => wiki ? isWiki(r) : ["repo","dataset","experiment","paper","device","tool"].includes(r.type));
  main.classList.add("directory");
  const header = el("header", null, "resourceSectionPageHeader");
  const bar = el("div", null, "resourceSectionFrame");
  const toolbar = el("div", null, "portalBoardHeader siteBoardToolbar");
  const name = wiki ? "Wiki" : t("资源目录", "Resource catalog");
  toolbar.append(el("h1", name));
  const filter = el("select");
  filter.setAttribute("aria-label", wiki ? t("主题", "Topic") : t("类型", "Type"));
  const group = r => wiki ? topicKey(r) || "other" : r.type;
  const keyLabel = key => wiki ? topicTitle(catalog.find(r => group(r) === key)) : typeName(key);
  filter.add(new Option(wiki ? t("全部主题", "All topics") : t("全部类型", "All types"), ""));
  for (const key of new Set(catalog.map(group))) filter.add(new Option(keyLabel(key), key));
  const search = el("input"); search.type = "search";
  search.placeholder = t("题名、别名或 ID", "Title, alias or ID");
  filter.value = query.get("filter") || "";
  search.value = query.get("q") || "";
  toolbar.append(searchField(search, t("搜索", "Search")), filter);
  if (wiki) {
    const canvas = link(t("打开流图画板", "Open graph editor"), pageUrl("canvas"));
    canvas.className = "portalButton is-compact boardCanvas";
    canvas.prepend(window.PortalUIPrimitives.createIcon("graph"));
    toolbar.append(canvas);
  }
  bar.append(toolbar);
  header.append(bar);
  const result = el("div", null, "boardGroups");
  function render() {
    const visible = catalog.filter(r => (!filter.value || group(r) === filter.value) && matches(r, search.value));
    result.replaceChildren();
    for (const key of new Set(visible.map(group))) {
      const records = visible.filter(r => group(r) === key);
      const section = el("section", null, "project");
      const head = el("div", null, "projectHeader");
      const actions = el("div", null, "projectHeaderActions");
      actions.append(el("span", t(records.length + " 项", records.length + (records.length === 1 ? " item" : " items")), "count"));
      head.append(el("h2", keyLabel(key)), actions);
      const grid = el("div", null, "items");
      grid.append(...records.map(card));
      section.append(head, grid);
      result.append(section);
    }
    if (!visible.length) result.append(el("p", t("没有匹配的公开资源。", "No matching public resources.")));
  }
  function change() {
    const url = new URL(location.href);
    for (const [key, value] of [["q", search.value], ["filter", filter.value]]) {
      if (value) url.searchParams.set(key, value); else url.searchParams.delete(key);
    }
    history.replaceState(null, "", url); render();
  }
  search.oninput = change; filter.onchange = change;
  main.append(header, result); render();
}
export function relations(root, record, rows) {
  const sources = (record.links || []).filter(item => publicURL(item.url));
  if (sources.length) {
    const list = el("ul");
    for (const item of sources) {
      const target = publicURL(item.url);
      if (target.origin === location.origin && (target.searchParams.has("page") || target.pathname.startsWith("/r/"))) target.searchParams.set("lang",lang);
      const li = el("li"); li.append(link(item.label || item.url, target)); list.append(li);
    }
    root.append(el("h2", t("来源与入口", "Sources and links")), list);
  }
  const related = (record.related || []).map(id => rows.find(r => r.id === id)).filter(Boolean);
  if (related.length) root.append(el("h2", t("相关资源", "Related resources")), ...related.map(resourceRow));
}
