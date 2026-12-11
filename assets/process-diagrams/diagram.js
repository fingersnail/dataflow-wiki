// Each timeline follows one object on a fixed diagram. Times are in seconds.
function processDiagram({title, caption, duration, still, draw}) {
  const element = (name, attributes = {}, parent = svg) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    parent.append(node);
    return node;
  };
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 460 174");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", title);
  const surface = document.createElement("figure");
  surface.className = "process-scene";
  const heading = document.createElement("h2");
  heading.textContent = title;
  const description = document.createElement("figcaption");
  description.textContent = caption;
  surface.append(heading, svg, description);
  const ticks = [];
  const t = (zh, en) => document.documentElement.lang.startsWith("zh") ? zh : en;
  function label(x, y, text, anchor = "middle", cls = "") {
    const node = element("text", {x, y, "text-anchor":anchor, class:cls});
    node.textContent = text;
    return node;
  }
  const defs = element("defs");
  const arrow = element("marker", {id:"process-arrow", viewBox:"0 0 8 8", refX:7, refY:4,
    markerWidth:6, markerHeight:6, orient:"auto"}, defs);
  element("path", {d:"M1 1 L7 4 L1 7", fill:"none", stroke:"#66666c"}, arrow);
  function wire(d, directed = true) {
    const line = element("path", {d, class:"wire"});
    if (directed) line.setAttribute("marker-end", "url(#process-arrow)");
    return line;
  }
  function token(value, stops, color = "amber") {
    const group = element("g", {class:"token " + color});
    element("circle", {r: value.length > 2 ? 13 : 10}, group);
    const text = element("text", {y:4, "text-anchor":"middle"}, group);
    text.textContent = value;
    ticks.push(time => {
      const index = stops.findIndex(pt => pt[0] > time);
      if (index <= 0) { group.style.display = "none"; return; }
      group.style.display = "";
      const [start,x,y] = stops[index - 1], [end,nx,ny] = stops[index];
      const p = (time-start)/(end-start);
      group.setAttribute("transform", "translate(" + (x+p*(nx-x)) + " " + (y+p*(ny-y)) + ")");
    });
  }
  function readout(x,y,changes,anchor="middle") {
    const node = label(x,y,"",anchor,"reading");
    ticks.push(time => {
      let value = "";
      for (const [at,text] of changes) if (at <= time) value = text;
      if (node.textContent !== value) node.textContent = value;
    });
  }
  draw({t,wire,label,token,readout,element});
  document.body.prepend(surface);
  // A bookmarked state retains its original labelled explanation and links.
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let raf = 0, visible = true, elapsed = 0, previous;
  const paint = time => { for (const tick of ticks) tick(time); };
  function frame(now) {
    if (previous !== undefined) elapsed += (now-previous)/1000;
    previous = now;
    paint(elapsed % duration);
    raf = requestAnimationFrame(frame);
  }
  function display() {
    cancelAnimationFrame(raf);
    previous = undefined;
    const target = document.getElementById(decodeFragment());
    const pinned = !!target?.closest(".state");
    surface.hidden = pinned;
    document.body.classList.toggle("process-playing", !pinned);
    if (!pinned) {
      paint(reduced.matches ? still : elapsed % duration);
      if (!reduced.matches && visible && !document.hidden) raf = requestAnimationFrame(frame);
    }
  }
  function decodeFragment() {
    try { return decodeURIComponent(location.hash.slice(1)); } catch { return ""; }
  }
  new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; display(); }).observe(document.documentElement);
  reduced.addEventListener("change",display);
  document.addEventListener("visibilitychange",display);
  window.addEventListener("hashchange",display);
  display();
}
