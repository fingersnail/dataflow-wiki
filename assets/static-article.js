// Static articles always contain a readable diagram. Enhance it when scripting is available.
import "./figure-size.js";

const panels = new Map();
function resize(frame, height) {
  if (Number.isFinite(height) && height > 0) frame.style.height = Math.min(8192, Math.ceil(height)) + "px";
}
window.addEventListener("message", event => {
  const frame = panels.get(event.source);
  if (frame && event.data?.type === DataflowFigureSize.messageType) resize(frame, event.data.height);
});

for (const figure of document.querySelectorAll("figure.article-figure")) {
  const link = figure.querySelector("a[data-open-figure]");
  const isExperiment = figure.dataset.kind === "experiment";
  const frame = document.createElement("iframe");
  frame.title = figure.dataset.title;
  frame.setAttribute("sandbox", isExperiment ? "allow-scripts" : "allow-same-origin");
  frame.addEventListener("load", () => {
    if (!isExperiment && frame.contentDocument?.body) {
      DataflowFigureSize.observe(frame.contentDocument, height => resize(frame, height));
    }
  });
  // The unenhanced link opens at the state pictured in the article. The embedded
  // interactive figure retains the author's initial state and normal controls.
  const src = new URL(link.href);
  src.hash = "";
  frame.src = src.href;
  figure.querySelector(".snapshot").replaceWith(frame);
  if (isExperiment) panels.set(frame.contentWindow, frame);
  figure.querySelector(".snapshot-caption").hidden = true;
  const alternate = figure.querySelector(".static-trace-link");
  if (alternate) alternate.hidden = true;
}
