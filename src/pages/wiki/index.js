import {el, t, title, summary, typeName, isWiki, link, pageUrl, resources, resourceUrl, markdownUrl, issue} from "../../site.js";
import {articleSource,renderArticle} from "../../wiki-engine/index.js";
import {revealArticleFragment} from "../../wiki-engine/sections.js";
import {relations} from "../resources/index.js";
import {continueReading} from "../explore/index.js";
import {discussion} from "./comments.js";

export async function previewDocument(id) {
  const record = (await resources()).find(r => r.id === id);
  if (!record) return null;
  return {record,title:title(record),kind:isWiki(record) ? "markdown" : "text",source:isWiki(record) ? await articleSource(record) : null};
}
export async function preview(root, doc) {
  const body = el("article",null,"prose"); root.replaceChildren(body);
  if (doc.source) await renderArticle(body,doc.source,"preview-");
  else body.append(el("p",summary(doc.record)));
  root.append(link(t("打开完整页面","Open full page"),resourceUrl(doc.record)));
}
export async function detail(main, record, rows) {
  const wiki = isWiki(record), group = wiki ? "Wiki" : t("资源","Resources");
  main.className = "reader";
  main.append(link("← "+group,pageUrl(wiki ? "wiki" : "resources")), el("h1", title(record)));
  if (wiki) {
    const body = el("article",null,"prose");
    main.append(body);
    let revision = "";
    try {
      const source = await articleSource(record);
      revision = source.revision;
      await renderArticle(body,source);
    } catch (err) { body.append(issue(t("正文加载失败","Could not load article"),err),link(t("查看 Markdown","View Markdown"),markdownUrl(record.id))); }
    continueReading(main,record,rows);
    relations(main,record,rows);
    discussion(main,record,body,revision);
    if (location.hash) revealArticleFragment(body);
  } else {
    main.append(el("p",typeName(record.type)+" · "+record.id,"meta"),el("p",summary(record),"lead"));
    relations(main,record,rows);
  }
}
