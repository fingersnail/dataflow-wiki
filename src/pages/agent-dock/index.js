import {el, t} from "../../site.js";
export function dock(root) {
  root.append(el("h1", t("Agent 停泊处", "Agent dock")), el("p", t("这里为后续的 Agent 接入预留。", "This space is reserved for future agent connections.")));
}
// A host can claim this event with preventDefault() and open its Chat Workspace.
export function explain(detail) {
  return !window.dispatchEvent(new CustomEvent("dataflow:explain", {detail, cancelable: true}));
}
