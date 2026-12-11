import {attachNavGlassDroplet} from "./components/portal/nav-glass.js";
import {mountWikiTree} from "./components/wiki-tree.js";
import {query, t, read, link, el, pageUrl, switchLanguage, resources, title, issue, button} from "./site.js";
import {mountPortal} from "./components/portal/bridge.js";
const wikiPage = () => import("./pages/wiki/index.js");
import {directory} from "./pages/resources/index.js";
import {home} from "./pages/home/index.js";
import {dock} from "./pages/agent-dock/index.js";

const main = document.getElementById("main");
const page = query.get("page") || "home";
const name = {explore:t("探索地图","Explore map"),wiki:"Wiki",resources:t("资源","Resources"),"agent-dock":t("Agent 停泊处","Agent dock"),canvas:t("流图画板","Graph editor")};
document.documentElement.lang = t("zh-CN","en");
const media = matchMedia("(max-width: 680px)");
function viewport() { document.documentElement.dataset.portalViewport = media.matches ? "mobile" : "desktop"; }
media.addEventListener("change",viewport); viewport();
document.querySelector(".portalBrand").href = pageUrl("home");
document.querySelector("nav").setAttribute("aria-label",t("主要栏目","Main navigation"));
for (const a of document.querySelectorAll(".portalModuleLink")) {
  const dest = new URL(a.href).searchParams.get("page");
  a.href = pageUrl(dest); a.firstElementChild.textContent = name[dest];
  if (page === dest || ["canvas","explore"].includes(page) && dest === "wiki") { a.classList.add("active"); a.setAttribute("aria-current","page"); }
}
const language = document.getElementById("language");
language.hidden = false; language.textContent = t("EN","中文"); language.lang = t("en","zh");
language.setAttribute("aria-label",t("Switch to English","切换到中文"));
language.onclick = switchLanguage;
const brand = t("数据流小站","Dataflow Wiki");
document.querySelector(".brandName").textContent = brand;
attachNavGlassDroplet(document.querySelector(".portalSiteHeader"), matchMedia("(prefers-reduced-motion: reduce)"), new AbortController().signal);
main.dataset.page = page;
function setTitle(label) { document.title = label ? label+" · "+brand : brand; }
setTitle(name[page]);

const portalReady = mountPortal(async (...args) => (await wikiPage()).previewDocument(...args),
  async (...args) => (await wikiPage()).preview(...args));

async function render() {
  main.replaceChildren();
  if (page === "home") return home(main);
  if (page === "agent-dock") return dock(main);
  await portalReady;
  if (page === "canvas") {
    const {flowCanvas,emptyGraph} = await import("./components/flow-canvas/index.js");
    const example = query.get("example") === "arithmetic";
    main.append(el("h1",name.canvas), link(example ? t("空白画板","Blank graph") : t("打开 (a+b)×c 示例","Open (a+b)×c example"),
      pageUrl("canvas") + (example ? "" : "&example=arithmetic")));
    const graph = example ? await (await read("./assets/arithmetic-flow/graph.json")).json() : emptyGraph();
    flowCanvas(main,graph,true); return;
  }
  if (!["resources","wiki","explore"].includes(page)) { main.append(issue(t("未找到页面","Page not found"))); return; }
  const loading = el("p",t("加载中…","Loading…")); main.append(loading);
  try {
    const rows = await resources(); loading.remove();
    if (page === "explore") {
      const {explore} = await import("./pages/explore/index.js");
      explore(main, rows);
    } else if (query.has("id")) {
      const record = rows.find(r => r.id === query.get("id"));
      if (!record) { main.append(issue(t("找不到这个公开资源。","Public resource not found."))); return; }
      setTitle(title(record)); await (await wikiPage()).detail(main,record,rows);
    } else directory(main,rows,page === "wiki");
    if (page === "wiki" || page === "explore") await mountWikiTree(rows);
  } catch (err) {
    loading.remove(); main.append(issue(t("页面加载失败","Could not load page"),err),button(t("重试","Retry"),render));
  }
}
await Promise.all([render(), portalReady]);
