// Each scene is an SVG with named paths. Packets and node readings share its time scale.
(() => {
  const scenes = [...document.querySelectorAll(".scene")];
  const modes = [...document.querySelectorAll("nav a")];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  // Events authored at the same millisecond must coincide even after floating-point arithmetic.
  const seconds = value => Math.round(Number(value) * 1000) / 1000;
  const models = scenes.map(scene => {
    const packets = [...scene.querySelectorAll("[data-wire]")].map(mark => {
      const path = scene.querySelector("#" + mark.dataset.wire);
      return {mark, path, length: path.getTotalLength(), start: seconds(mark.dataset.start), end: seconds(mark.dataset.end)};
    });
    const readings = [...scene.querySelectorAll("[data-readings]")].map(text => ({
      text, timeline: JSON.parse(text.dataset.readings).map(([time, value]) => [seconds(time), value])
    }));
    return {scene, packets, readings, end: seconds(scene.dataset.duration)};
  });
  let active, clock = 0, last = null, fixed = false, frame = 0, visible = true;

  function draw(time) {
    for (const {mark, path, length, start, end} of active.packets) {
      const travelling = time >= start && time < end;
      mark.style.display = travelling ? "inline" : "none";
      if (travelling) {
        const pos = path.getPointAtLength(length * (time - start) / (end - start));
        mark.setAttribute("transform", `translate(${pos.x} ${pos.y})`);
      }
    }
    for (const {text, timeline} of active.readings) {
      const value = timeline.filter(([at]) => at <= time).at(-1)[1];
      if (text.textContent !== value) text.textContent = value;
    }
  }
  function tick(now) {
    if (last !== null) clock += Math.min(0.15, (now - last) / 1000);
    last = now;
    if (clock >= active.end + 1.3) clock = 0;
    draw(Math.min(active.end, clock));
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    last = null;
    if (!fixed && !motion.matches && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function select() {
    const target = document.getElementById(location.hash.slice(1));
    active = models.find(m => m.scene.id === target?.dataset.scene) || models[0];
    for (const {scene} of models) scene.hidden = scene !== active.scene;
    for (const link of modes) link.setAttribute("aria-current", String(document.getElementById(link.hash.slice(1))?.dataset.scene === active.scene.id));
    fixed = target?.dataset.time !== undefined;
    clock = fixed ? seconds(target.dataset.time) : motion.matches ? active.end : 0;
    draw(clock);
    schedule();
  }
  select();
  document.querySelector("details").open = false;
  addEventListener("hashchange", select);
  motion.addEventListener("change", select);
  document.addEventListener("visibilitychange", schedule);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(document.querySelector("main"));
})();
