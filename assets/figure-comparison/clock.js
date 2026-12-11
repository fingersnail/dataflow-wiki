// CSS timelines start paused at a useful still, including when scripting is unavailable.
// A cited event stays put. An unpinned reading plays only while the figure is visible.
(() => {
  const body = document.body;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let intersecting = true;
  let pinned = null;
  function sync() {
    const target = document.querySelector(".state:target");
    const showStill = Boolean(target) || reduced.matches;
    body.classList.toggle("playing", !showStill);
    const key = showStill ? target?.id || "reduced" : "auto";
    for (const animation of document.getAnimations()) {
      if (key !== pinned) animation.currentTime = 0;
      if (showStill || !intersecting || document.hidden) animation.pause();
      else animation.play();
    }
    pinned = key;
  }
  new IntersectionObserver(([entry]) => {
    intersecting = entry.isIntersecting;
    sync();
  }).observe(body);
  addEventListener("hashchange", sync);
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  sync();
})();
