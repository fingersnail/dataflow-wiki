export const query = new URLSearchParams(location.search);
function preference() {
  try { return localStorage.getItem("dataflow.lang"); } catch { return null; }
}
export const lang = (query.get("lang") || preference()) === "en" ? "en" : "zh";
export const t = (zh, en) => lang === "en" ? en : zh;
export const localized = (value) => typeof value === "object" && value ? value[lang] : value;
export const title = r => r["title_" + lang] || r.id;
export const summary = r => r["summary_" + lang] || "";
export const pageUrl = (page, id) => {
  const parts = new URLSearchParams({lang});
  if (page !== "home") parts.set("page", page);
  if (id) parts.set("id", id);
  return "?" + parts;
};
export function switchLanguage() {
  const next = t("en", "zh");
  try { localStorage.setItem("dataflow.lang", next); } catch {}
  const url = new URL(location.href);
  url.searchParams.set("lang", next);
  location.assign(url);
}
export const typeNames = {
  information: ["Wiki", "Wiki"], repo: ["仓库", "Repository"], dataset: ["数据集", "Dataset"],
  experiment: ["实验", "Experiment"], paper: ["论文", "Paper"], device: ["设备", "Device"], tool: ["工具", "Tool"]
};
export const typeName = key => typeNames[key] ? t(...typeNames[key]) : key;
export const isWiki = r => r.is_wiki ?? (r.type === "information");
export const resourceUrl = r => pageUrl(isWiki(r) ? "wiki" : "resources", r.id);
export function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}
export function link(label, href) {
  const a = el("a", label);
  a.href = href;
  return a;
}
export function button(label, action) {
  const b = el("button", label);
  b.type = "button";
  b.addEventListener("click", action);
  return b;
}
export function field(labelText, control) {
  const label = el("label", labelText);
  control.setAttribute("aria-label", labelText);
  label.append(control);
  return label;
}
export function publicURL(raw, base = location.href) {
  if (!raw) return null;
  try {
    const url = new URL(raw, base);
    return ["http:", "https:"].includes(url.protocol) ? url : null;
  } catch { return null; }
}
export const validId = id => /^[a-z][a-z0-9_]*_[a-f0-9]{12}$/.test(id);
export async function read(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response;
}
let index;
export async function resources(refresh = false) {
  if (!index || refresh) {
    index = read("./api/resources").then(r => r.json()).then(({resources}) => {
      if (!Array.isArray(resources)) throw new Error(t("资源索引格式无效", "Invalid resource index"));
      return resources.filter(r => validId(r.id));
    }).catch(err => { index = null; throw err; });
  }
  return index;
}
export function matches(r, term) {
  return [r.id, r.title_zh, r.title_en, r.summary_zh, r.summary_en, ...(r.aliases || [])]
    .some(v => v?.toLowerCase().includes(term.trim().toLowerCase()));
}
export function markdownUrl(id) {
  if (!validId(id)) throw new Error(t("无效资源 ID", "Invalid resource ID"));
  return "./wiki/" + id + "/" + t("index.md", "index.en.md");
}
export function issue(msg, error) {
  return el("p", msg + (error ? " · " + error.message : ""), "issue");
}
