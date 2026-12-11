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
    "左边，2 先到，3 到达后加法器才算出 5。右边，2 和 3 就绪后，加法器等待 ADD 指令到达才算出 5。",
    "On the left, 2 waits for 3. When 3 arrives, the adder produces 5. On the right, both values wait until an ADD instruction reaches the adder, then 5 leaves."
  );
  const snapshot = el("div", null, "executionSnapshot");
  snapshot.append(el("span", t("2 和 3 都已到达，得到 5。", "Both inputs have arrived, producing 5.")),
    el("span", t("2 和 3 已就绪，等待 ADD。", "Both inputs are ready and waiting for ADD.")));
  figure.append(names, diagram, snapshot);
  root.append(figure);
  // Old links to a playback step still take the reader to the comparison.
  if (location.hash.startsWith("#" + anchor + "--")) figure.scrollIntoView({block:"nearest"});
}
