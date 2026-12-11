import {el, t, button, field, link, typeName, title, summary, resourceUrl, isWiki, lang, matches, publicURL, pageUrl, query} from "../../site.js";
export function resourceRow(r) {
  const row = el("div", null, "resourceRow");
  const text = el("div");
  text.append(link(title(r), resourceUrl(r)), el("p", summary(r)));
  row.append(text, button(t("预览", "Preview"), () => window.PortalPreview.request({resourceAddress:r.id, title:title(r)})));
  return row;
}
export function directory(main, rows, wiki) {
  const catalog = rows.filter(r => wiki ? isWiki(r) : ["repo","dataset","experiment","paper","device","tool"].includes(r.type));
  const heading = el("div", null, "sectionHead");
  heading.append(el("h1", wiki ? "Wiki" : t("资源目录", "Resource catalog")));
  if (wiki) heading.append(link(t("打开流图画板", "Open graph editor"), pageUrl("canvas")));
  main.append(heading);
  const filter = el("select");
  const group = r => wiki ? r.section || t("其他主题", "Other topics") : r.type;
  const keyLabel = key => wiki ? (lang === "en" && catalog.find(r => group(r) === key)?.section_en || key) : typeName(key);
  filter.add(new Option(wiki ? t("全部主题", "All topics") : t("全部类型", "All types"), ""));
  for (const key of new Set(catalog.map(group))) filter.add(new Option(keyLabel(key), key));
  const search = el("input"); search.type = "search";
  search.placeholder = t("题名、别名或 ID", "Title, alias or ID");
  filter.value = query.get("filter") || "";
  search.value = query.get("q") || "";
  const bar = el("div", null, "toolbar");
  bar.append(field(t("搜索", "Search"), search), field(wiki ? t("主题", "Topic") : t("类型", "Type"), filter));
  const result = el("div");
  function render() {
    const visible = catalog.filter(r => (!filter.value || group(r) === filter.value) && matches(r, search.value));
    result.replaceChildren();
    for (const key of new Set(visible.map(group))) {
      const section = el("section", null, "category");
      section.append(el("h2", keyLabel(key)), ...visible.filter(r => group(r) === key).map(resourceRow));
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
  main.append(bar, result); render();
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
