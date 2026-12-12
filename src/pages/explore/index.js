import {el, link, t, pageUrl, resourceUrl, isWiki, title} from "../../site.js";
import {foundations, routes, stops} from "./curriculum.js";

const label = () => t("探索地图", "Explore map");
const nodeId = id => "node-" + id;
const stopFor = id => Object.values(stops).find(s => s.core.includes(id) || s.cases.includes(id));

export function articleMapUrl(id) {
  return pageUrl("explore") + (stopFor(id) ? "#" + nodeId(id) : "");
}

export function explore(main, rows) {
  const catalog = new Map(rows.filter(isWiki).map(r => [r.id, r]));
  const nodes = new Map();
  const edges = [];
  const junctions = new Map();
  const nav = el("nav", null, "atlasIndex");
  nav.setAttribute("aria-label", label());
  const ns = "http://www.w3.org/2000/svg";
  const lines = document.createElementNS(ns, "svg");
  lines.setAttribute("aria-hidden", "true");
  lines.classList.add("atlasLines");
  nav.append(lines);
  main.className = "atlas";
  main.append(el("h1", label()), nav);

  function node(id, kind, parent) {
    const r = catalog.get(id);
    if (!r) return;
    const a = link("", resourceUrl(r));
    a.id = nodeId(id);
    a.dataset.article = id;
    a.className = "atlasNode " + kind;
    const pin = el("span", null, "atlasPin");
    pin.setAttribute("aria-hidden", "true");
    a.append(pin, el("span", title(r)));
    parent.append(a);
    nodes.set(id, a);
  }

  // The overview owns both rows. No individual model is a prerequisite for every path.
  const root = stops.start.core[0];
  node(root, "atlasOrigin", nav);
  const foundation = el("div", null, "atlasFoundation");
  nav.append(foundation);
  for (const key of foundations) {
    const group = el("div", null, "atlasGroup");
    foundation.append(group);
    const core = stops[key].core.filter(id => catalog.has(id));
    core.forEach((id, i) => {
      node(id, i ? "atlasSide" : "atlasMain", group);
      if (i) edges.push([core[i - 1], id, "trunk"]);
      else if (nodes.has(root)) edges.push([root, id, "branch"]);
    });
  }

  const network = el("div", null, "atlasRoutes");
  nav.append(network);
  routes.forEach((route, i) => {
    const lane = el("div", null, "atlasLane");
    lane.dataset.lane = i;
    // Subgrids cannot add implicit rows. Reserve one track per group in this route.
    lane.style.gridRow = `span ${route.length}`;
    network.append(lane);
    let tail = nodes.has(root) ? root : null;
    for (const key of route) {
      const stop = stops[key];
      const core = stop.core.filter(id => catalog.has(id));
      const cases = stop.cases.filter(id => catalog.has(id));
      const group = el("div", null, "atlasGroup");
      lane.append(group);
      const articles = [...core, ...cases];
      if (!articles.length) continue;
      const first = articles[0];
      junctions.set(key, {first, last:core.at(-1) || first});
      if (tail) edges.push([tail, first, tail === root ? "branch" : "trunk"]);
      for (const [j, id] of articles.entries()) {
        node(id, j === 0 ? "atlasHub" : core.includes(id) ? "atlasMain" : "atlasSide", group);
        if (j === 0) continue;
        edges.push([core.includes(id) ? core[j - 1] : core.at(-1) || first, id, "trunk"]);
      }
      tail = core.at(-1) || first;
    }
  });

  // A cross-route link meets the destination in the clear space above its group.
  const transfers = [];
  for (const route of routes) {
    for (const key of route) {
      const source = junctions.get(key);
      if (!source) continue;
      for (const to of stops[key].next) {
        if (route.includes(to) || !junctions.has(to)) continue;
        transfers.push([source.last, junctions.get(to).first, "transfer"]);
      }
    }
  }
  let active = null;
  function draw() {
    const rect = nav.getBoundingClientRect();
    const points = new Map();
    for (const [id, a] of nodes) {
      const r = a.firstElementChild.getBoundingClientRect();
      points.set(id, {x:r.left + r.width / 2 - rect.left, y:r.top + r.height / 2 - rect.top});
    }
    const paths = document.createDocumentFragment();
    const mobile = matchMedia("(max-width: 639px)").matches;
    for (const [source, target, kind] of [...edges, ...transfers]) {
      const from = points.get(source), to = points.get(target);
      if (kind === "transfer" && active !== source && active !== target) continue;
      let d = 'M '+from.x+' '+from.y;
      if (kind === "transfer") {
        const gutter = mobile ? 3 : from.x - 14;
        d += ' H '+gutter+' V '+(to.y - 23)+' H '+to.x+' V '+to.y;
      } else if (kind === "branch" && !mobile) {
        const bus = to.y - 21;
        d += ' V '+bus+' H '+to.x+' V '+to.y;
      } else {
        d += ' V '+to.y+' H '+to.x;
      }
      const path = document.createElementNS(ns,"path");
      path.setAttribute("d",d);
      path.dataset.source = source;
      path.dataset.target = target;
      if (kind === "transfer") path.classList.add("atlasTransfer");
      else if (active === source || active === target) path.classList.add("atlasAdjacent");
      paths.append(path);
    }
    lines.replaceChildren(paths);
  }
  function highlight(a) {
    const id = a?.closest(".atlasNode")?.dataset.article;
    if (id === active) return;
    active = id;
    draw();
  }
  nav.addEventListener("pointerover", e => highlight(e.target));
  nav.addEventListener("pointerleave", () => highlight(document.activeElement));
  nav.addEventListener("focusin", e => highlight(e.target));
  nav.addEventListener("focusout", e => highlight(e.relatedTarget));
  new ResizeObserver(draw).observe(nav);
  document.fonts.ready.then(draw);
  draw();

  // Old shared topic URLs now locate the first corresponding article in the index.
  const url = new URL(location.href);
  const key = url.searchParams.get("stop");
  const legacy = nodes.has(url.searchParams.get("from")) ? url.searchParams.get("from") :
    Object.hasOwn(stops, key) ? stops[key].core.find(id => nodes.has(id)) : null;
  const located = document.getElementById(url.hash.slice(1)) || nodes.get(legacy);
  if (located && nav.contains(located)) {
    if (legacy && !url.hash.startsWith("#node-")) history.replaceState(history.state, "", articleMapUrl(legacy));
    located.setAttribute("aria-current","location");
    requestAnimationFrame(() => located.scrollIntoView({block:"center"}));
  }
}

export function continueReading(main, record, rows) {
  const stop = stopFor(record.id);
  if (!stop) return;
  const nav = el("nav", null, "atlasContinue");
  nav.setAttribute("aria-label", label());
  nav.append(link(label(), articleMapUrl(record.id)));
  const i = stop.core.indexOf(record.id);
  const following = i >= 0 && stop.core[i + 1];
  const onward = following ? [following] : stop.next.map(key => stops[key].core[0]);
  for (const id of onward) {
    const r = rows.find(row => row.id === id && isWiki(row));
    if (r) nav.append(link(title(r), resourceUrl(r)));
  }
  main.append(nav);
}
