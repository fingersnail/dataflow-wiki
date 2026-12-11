// Classic scripts also run inside the reader's isolated figure frames.
(() => {
  const messageType = "dataflow-wiki:figure-height";
  function observe(doc, report) {
    const view = doc.defaultView;
    const body = doc.body;
    if (!body || !view) return;
    let lastHeight;
    function measure() {
      const css = view.getComputedStyle(body);
      const bounds = body.getBoundingClientRect();
      const height = Math.ceil(Math.max(bounds.height, body.scrollHeight) +
        (parseFloat(css.marginTop) || 0) + (parseFloat(css.marginBottom) || 0));
      if (height > 0 && lastHeight !== height) {
        lastHeight = height;
        report(height);
      }
    }
    const observer = new view.ResizeObserver(measure);
    observer.observe(body);
    view.addEventListener("pagehide", () => observer.disconnect(), {once: true});
    measure();
  }
  if (document.currentScript) {
    if (window !== parent) observe(document, height => parent.postMessage({type: messageType, height}, "*"));
  } else {
    // The reader imports this file as a module and observes script-free frames directly.
    globalThis.DataflowFigureSize = {observe, messageType};
  }
})();
