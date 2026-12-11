import {el, field, t, lang, button, issue, link, read} from "../../site.js";
import {explain} from "../agent-dock/index.js";

export function discussion(main, record, article, revision) {
  const section = el("section",null,"discussion");
  section.id = "discussion";
  const list = el("div"), form = el("form"), nickname = el("input"), body = el("textarea");
  nickname.name = "nickname"; nickname.maxLength = 60;
  body.name = "body"; body.required = true; body.maxLength = 2000; body.rows = 4;
  const submit = el("button",t("提交评论","Post comment")); submit.type = "submit";
  const status = el("p"); status.setAttribute("role","status");
  const quoteBox = el("div");
  let quote = null;
  const setQuote = next => {
    quote = next; quoteBox.replaceChildren();
    if (quote) quoteBox.append(el("blockquote",quote.quote), button(t("移除引文","Remove quote"),()=>setQuote(null)));
  };
  form.append(quoteBox, field(t("昵称（可选）","Nickname (optional)"),nickname), field(t("评论","Comment"),body), submit, status);
  section.append(el("h2", t("讨论","Discussion")), list, form); main.append(section);
  async function refresh() {
    try {
      const payload = await (await read("./api/comments?"+new URLSearchParams({resource_id:record.id}))).json();
      list.replaceChildren();
      for (const item of payload.comments) {
        const row = el("article",null,"comment"), meta = el("header");
        const time = el("time", new Date(item.created_at).toLocaleString(lang)); time.dateTime = item.created_at;
        meta.append(el("strong",item.nickname || t("访客","Guest")), time); row.append(meta);
        if (item.quote) {
          const citation = el("blockquote",item.quote);
          const url = new URL(location.href);
          if (["zh","en"].includes(item.language)) url.searchParams.set("lang",item.language);
          url.hash = item.anchor || "";
          citation.append(link([item.language,item.revision].filter(Boolean).join(" · ") || t("引文","Quote"),url));
          row.append(citation);
        }
        row.append(el("p",item.body)); list.append(row);
      }
      if (!payload.comments.length) list.append(el("p",t("暂无公开评论。","No public comments yet."),"muted"));
    } catch (err) {
      list.replaceChildren(issue(t("评论加载失败","Could not load comments"),err), button(t("重试","Retry"),refresh));
    }
  }
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled || !body.value.trim()) return;
    submit.disabled = true; body.readOnly = nickname.readOnly = true;
    status.textContent = t("提交中…","Submitting…");
    try {
      const response = await fetch("./api/comments",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({resource_id:record.id,nickname:nickname.value.trim(),body:body.value.trim(),...quote})});
      if (response.status === 429) throw new Error(t("提交频繁或留言重复，请稍后再试。","Too many or duplicate comments. Try again later."));
      if (!response.ok) throw new Error("HTTP "+response.status);
      const result = await response.json();
      if (!["pending","published"].includes(result.status)) throw new Error(t("未知提交状态","Unknown submission status"));
      form.reset(); setQuote(null);
      status.textContent = result.status === "pending" ? t("评论已提交，等待审核。","Comment submitted for moderation.") : t("评论已发表。","Comment published.");
      if (result.status === "published") await refresh();
    } catch (err) { status.textContent = t("提交失败。","Could not submit. ") + err.message; }
    finally { submit.disabled = false; body.readOnly = nickname.readOnly = false; }
  };
  refresh();

  const toolbar = el("div",null,"selectionTools");
  toolbar.hidden = true;
  let selected;
  const feedback = el("span"); feedback.setAttribute("role","status");
  toolbar.append(button(t("引用到评论","Quote in comment"),() => {
    if (!selected) return;
    setQuote(selected); body.focus();
  }), button(t("请 AI 解释","Ask AI"),() => {
    if (!selected) return;
    if (!explain({resource_id:record.id,...selected})) feedback.textContent = t("AI 对话接口尚待接入。","AI chat is awaiting connection.");
  }),feedback);
  document.body.append(toolbar);
  toolbar.addEventListener("pointerdown",e => e.preventDefault());
  document.addEventListener("selectionchange",() => {
    const selection = getSelection();
    if (!selection?.rangeCount || selection.isCollapsed || !article.contains(selection.anchorNode) || !article.contains(selection.focusNode)) {
      if (!toolbar.contains(document.activeElement)) toolbar.hidden = true;
      return;
    }
    const quote = selection.toString().trim();
    if (!quote) { toolbar.hidden = true; return; }
    const start = selection.getRangeAt(0).startContainer;
    const node = start.nodeType === 1 ? start : start.parentElement;
    selected = {quote:quote.slice(0,1000),language:lang,revision,anchor:node.closest("[id]")?.id || ""};
    toolbar.hidden = false; feedback.textContent = "";
  });
}
