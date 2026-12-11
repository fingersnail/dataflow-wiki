import {lang, t, typeName, typeNames, resources, matches, title, summary, resourceUrl} from "../../site.js";

const phrases = [
  ["Search Portal objects (Ctrl/⌘ K)", "全站搜索 (Ctrl/⌘ K)", "Search this site (Ctrl/⌘ K)"],
  ["Search Portal objects by ID or name", "按题名、别名或 ID 搜索", "Search by title, alias or ID"],
  ["Search unavailable. Please try again.", "搜索暂时不可用，请重试。", "Search unavailable. Please try again."],
  ["Portal search", "全站搜索", "Site search"], ["全部类型", "全部类型", "All types"],
  ["资源类别", "资源类别", "Resource type"], ["Search", "搜索", "Search"], ["Loading…", "加载中…", "Loading…"],
  ["No results.", "没有匹配结果。", "No results."], ["Close", "关闭", "Close"], [" Open", " 打开", " Open"],
  ["预览", "预览", "Preview"], ["关闭", "关闭", "Close"], ["加载中…", "加载中…", "Loading…"],
  ["预览失败：", "预览失败：", "Preview failed: "]
];
const translate = key => key in typeNames ? typeName(key) : phrases.find(p => p[0] === key)?.[lang === "zh" ? 1 : 2] || key;
const template = (parts, ...values) => String.raw({raw:parts}, ...values);
const reference = r => ({resource_id: r.id, resource_type: r.type, title: title(r), summary: summary(r), url: resourceUrl(r)});

export async function mountPortal(previewDocument, renderDocument) {
  window.PortalI18n = {t: translate, html: template, text: (parts, ...values) => template(parts.map(translate), ...values)};
  window.PortalInstructionClient = {async execute(name, args = {}) {
    const rows = await resources(name === "RefreshResourceIndex");
    switch (name) {
      case "RefreshResourceIndex": return {};
      case "GetResourceIndexStatus": return {resource_types: [...new Set(rows.map(r => r.type))]};
      case "SuggestCatalogResources":
        return {resources: rows.filter(r => (!args.resource_type || r.type === args.resource_type) && matches(r, args.q)).slice(0, args.limit).map(reference)};
      case "GetResourceReference": {
        const row = rows.find(r => r.id === args.address);
        if (row) return reference(row);
        throw Object.assign(new Error(t("未找到资源", "Resource unavailable")), {status: 404});
      }
      default: throw new Error("Unknown catalog operation");
    }
  }};
  window.PortalResourceChips = {loadPreview: previewDocument};

  // These Portal modules read their dependencies as soon as they execute.
  await Promise.all([import("./portal_ui_primitives.js"), import("./portal_preview_contract.js")]);
  await import("./portal_preview_runtime.js");
  window.PortalPreview.registerRenderer({id: "dataflow-resource", accepts: doc => !!doc.record,
    render(root, doc) { return {promise: renderDocument(root, doc)}; }
  });
  await import("./portal_command_palette.js");
}
