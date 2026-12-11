// Each motion ends where the corresponding value or request is consumed.
(() => {
  const fig = document.querySelector(".routes");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const actors = [
    [".push-six", [[0,22,65],[1,22,65],[1.7,72,65],[2.2,72,65],[3,122,65],[4.5,232,65],[5.4,322,65],[10,322,65]]],
    [".push-signal", [[5.6,232,72],[6,232,99],[6.9,318,99],[10,318,99]]],
    [".fetch-request", [[0,271,181],[1.2,271,181],[3.3,89,181],[3.8,89,181]]],
    [".fetch-six", [[4,89,188],[4.6,89,218],[6.8,271,218],[10,271,218]]]
  ].map(([selector, stops]) => [fig.querySelector(selector), stops]);
  let elapsed = 0, last, handle = 0, visible = false;
  function frame(now) {
    if (last !== undefined) elapsed += (now-last)/1000;
    last = now;
    const time = elapsed % 10;
    for (const [node, stops] of actors) {
      const i = stops.findIndex(([at]) => at > time);
      node.style.display = i <= 0 ? "none" : "inline";
      if (i <= 0) continue;
      const [start,x,y] = stops[i-1], [end,nx,ny] = stops[i];
      const f = (time-start)/(end-start);
      node.style.transform = `translate(${x+(nx-x)*f}px,${y+(ny-y)*f}px)`;
    }
    handle = requestAnimationFrame(frame);
  }
  function sync() {
    cancelAnimationFrame(handle);
    last = undefined;
    if (reduced.matches) {
      for (const [node] of actors) node.removeAttribute("style");
    } else if (visible && !document.hidden) handle = requestAnimationFrame(frame);
  }
  new IntersectionObserver(([entry]) => {visible=entry.isIntersecting; sync();}).observe(fig);
  document.addEventListener("visibilitychange",sync);
  reduced.addEventListener("change",sync);
})();
