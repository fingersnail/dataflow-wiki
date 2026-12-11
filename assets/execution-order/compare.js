import {el, t} from "../../src/site.js";

const drawing = new URL("./addition.svg", import.meta.url);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
// The query also gives the static drawing its own image-cache entry.
const source = () => drawing.href + (reducedMotion.matches ? "?motion=still#still" : "");
reducedMotion.addEventListener("change", () => {
  document.querySelectorAll(".executionComparison img").forEach(img => { img.src = source(); });
});

// Both circuits share one SVG clock, including when embedded in a Wiki article.
export function comparison(root, anchor = "compare") {
  const figure = el("figure", null, "executionComparison");
  figure.id = anchor;
  const names = el("figcaption");
  names.append(el("span", t("数据流架构", "Dataflow")), el("span", t("控制流架构", "Control flow")));

  const diagram = el("img");
  diagram.src = source();
  diagram.width = 456;
  diagram.height = 145;
  diagram.alt = t(
    "左边，2 先到，3 到达后加法器才算出 5。右边，只有 ADD 指令沿箭头移动。指令抵达时，固定的算式 2 + 3 在原位显示结果 5。",
    "On the left, 2 waits for 3. When 3 arrives, the adder produces 5. On the right, only the ADD instruction moves. When it reaches the execution unit, the result 5 appears beside 2 + 3."
  );
  const snapshot = el("div", null, "executionSnapshot");
  snapshot.append(el("span", t("2 和 3 都已到达，得到 5。", "Both inputs have arrived, producing 5.")),
    el("span", t("2 + 3 等待 ADD 指令到达。", "The execution unit is waiting for ADD.")));
  figure.append(names, diagram, snapshot);
  root.append(figure);
  // Old links to a playback step still take the reader to the comparison.
  if (location.hash.startsWith("#" + anchor + "--")) figure.scrollIntoView({block:"nearest"});
}
