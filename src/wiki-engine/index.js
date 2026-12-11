import {Marked} from "../components/portal/vendor/marked/marked.esm.js";
import purify from "../components/portal/vendor/dompurify/purify.es.js";
import {mountSections, revealArticleFragment} from "./sections.js";
import {enhanceMedia} from "./media.js";
import {el, t, issue, read, markdownUrl, resources, resourceUrl, validId, publicURL} from "../site.js";

const parser = new Marked({gfm:true});
function mathExtension(name, level, delimiter, expression) {
  return {name,level,start:src => src.indexOf(delimiter),tokenizer(src) {
    const match = expression.exec(src);
    if (match) return {type:name,raw:match[0],tex:match[1]};
  },renderer(token) {
    return '<span class="tex '+level+'">'+window.PortalUIPrimitives.escapeHtml(token.tex)+'</span>';
  }};
}
parser.use({extensions:[
  mathExtension("displayMath","block","$$",/^\$\$\s*\n?([\s\S]+?)\n?\$\$(?:\n|$)/),
  mathExtension("inlineMath","inline","$",/^\$(?!\s|\$)((?:\\.|[^$\n])+?)\$(?!\d)/)
]});
export async function articleSource(record) {
  const response = await read(markdownUrl(record.id));
  const raw = (await response.text()).replace(/^\uFEFF/,"").replace(/\r\n/g,"\n");
  const header = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(raw);
  return {body:raw.slice(header?.[0].length || 0),
    revision:header?.[1].match(/^version:\s*\n\s+number:\s*["']?(\d+)/m)?.[1] || response.headers.get("Last-Modified") || "",
    path:response.url};
}
export async function renderArticle(root, source, prefix = "") {
  const fragment = purify.sanitize(parser.parse(source.body), {RETURN_DOM_FRAGMENT:true,
    ALLOWED_TAGS:["p","a","em","strong","del","h1","h2","h3","h4","h5","h6","ul","ol","li","pre","code","blockquote","table","thead","tbody","tr","td","th","span","br","hr","img","sup","sub","details","summary","kbd"],
    ALLOWED_ATTR:["href","src","alt","title","id","class","start","align"]});
  // Article title is supplied by the index and shared by Preview and the full page.
  if (fragment.firstElementChild?.tagName === "H1") fragment.firstElementChild.remove();
  for (const image of fragment.querySelectorAll("img[src]")) {
    image.dataset.source = image.getAttribute("src");
    image.removeAttribute("src");
  }
  root.replaceChildren(fragment);
  const rows = await resources();
  const counts = new Map();
  for (const node of root.querySelectorAll("p,h2,h3,h4,h5,h6,blockquote,li")) {
    const kind = node.tagName.toLowerCase();
    counts.set(kind, (counts.get(kind)||0)+1);
    const anchor = node.lastChild?.nodeType === Node.TEXT_NODE && /\s*\{#([a-z][a-z0-9_-]*)\}\s*$/i.exec(node.lastChild.data);
    if (anchor) node.lastChild.data = node.lastChild.data.slice(0,anchor.index);
    const ordinal = kind + "-" + counts.get(kind);
    if (!prefix && /^h[2-6]$/.test(kind)) {
      node.dataset.ordinalAnchor = ordinal;
      if (anchor || node.id) node.dataset.authoredAnchor = "";
    }
    node.id = prefix + (anchor?.[1] || node.id || ordinal);
  }
  for (const a of root.querySelectorAll("a")) {
    const raw = a.getAttribute("href") || "";
    if (raw.startsWith("@asset/") || raw.startsWith("#")) continue;
    const url = publicURL(raw, source.path);
    if (!url) { a.replaceWith(el("span",a.textContent)); continue; }
    const id = raw.match(/^(?:(?:\.\.?\/)*r\/|\/r\/|(?:\.\.\/)+)?([a-z][a-z0-9_]*_[0-9a-f]{12})(?:\/index(?:\.en)?\.md)?(?:#.*)?$/)?.[1];
    if (id && validId(id)) {
      const record = rows.find(r => r.id === id);
      if (record) a.href = resourceUrl(record) + url.hash;
      else a.replaceWith(issue(t("找不到引用","Unresolved reference")+" · "+id));
    } else a.href = url.href;
  }
  if (!prefix) mountSections(root);
  if (root.querySelector(".tex")) {
    const {default:katex} = await import("../components/portal/vendor/katex/katex.js");
    for (const node of root.querySelectorAll(".tex")) katex.render(node.textContent,node,{output:"mathml",displayMode:node.classList.contains("block"),throwOnError:false});
  }
  await enhanceMedia(root,source.path,prefix);
  if (!prefix && location.hash) revealArticleFragment(root);
}
