import {el, link, t, pageUrl, resourceUrl, isWiki, title} from "../../site.js";
import {routes, stops} from "./curriculum.js";

const local = pair => t(...pair);
const routeFor = key => routes.find(route => route.stops.includes(key));
const readings = stop => [...stop.core, ...stop.cases];
export const stationFor = id => Object.keys(stops).find(key => readings(stops[key]).some(item => item.id === id));
export const mapUrl = (key = "start") => pageUrl("explore") + (key === "start" ? "" : "&stop=" + encodeURIComponent(key));
export function articleMapUrl(id) {
  const key = stationFor(id);
  return key ? mapUrl(key) + "&from=" + encodeURIComponent(id) : mapUrl();
}
const mapLabel = () => t("探索地图", "Explore map");
const mapLink = (label, key) => link(label, mapUrl(key) + "#reading-stop");
const icon = name => window.PortalUIPrimitives.createIcon(name);

function stationLink(key) {
  const a = mapLink("", key);
  a.dataset.stop = key;
  a.className = "atlasStation";
  const pin = el("span", null, "atlasPin");
  a.append(pin, el("span", local(stops[key].name), "atlasStationName"));
  return a;
}

function createDiagram() {
  const diagram = el("nav", null, "atlasDiagram");
  diagram.id = "route-map";
  diagram.tabIndex = -1;
  diagram.setAttribute("aria-label", t("选择阅读主题", "Choose a reading topic"));
  const origin = stationLink("start");
  origin.classList.add("atlasOrigin");
  const lanes = el("div", null, "atlasLanes");
  for (const route of routes) {
    const lane = el("section", null, "atlasLane");
    lane.dataset.route = route.id;
    const stations = el("div", null, "atlasStations");
    stations.append(...route.stops.map(stationLink));
    lane.append(el("h2", local(route.name)), stations);
    lanes.append(lane);
  }
  const ns = "http://www.w3.org/2000/svg";
  const tracks = document.createElementNS(ns, "svg");
  tracks.setAttribute("aria-hidden", "true");
  tracks.classList.add("atlasTracks");
  diagram.append(tracks, origin, lanes);
  function draw() {
    const rect = diagram.getBoundingClientRect();
    const point = node => {
      const r = node.querySelector(".atlasPin").getBoundingClientRect();
      return {x:r.left + r.width / 2 - rect.left, y:r.top + r.height / 2 - rect.top};
    };
    const start = point(origin);
    tracks.replaceChildren();
    const points = new Map();
    for (const lane of lanes.children) {
      const pins = [...lane.querySelectorAll(".atlasStation")].map(node => {
        const pin = point(node);
        points.set(node.dataset.stop, pin);
        return pin;
      });
      const first = pins[0], end = pins.at(-1);
      const trunk = matchMedia("(max-width: 700px)").matches ? start.x : start.x + (first.x - start.x) * 0.48;
      const path = document.createElementNS(ns, "path");
      path.dataset.route = lane.dataset.route;
      path.setAttribute("d", 'M '+start.x+' '+start.y+' C '+trunk+' '+start.y+' '+trunk+' '+first.y+' '+first.x+' '+first.y+' H '+end.x);
      tracks.append(path);
    }
    // Only draw transfers relevant to the current question. Keep the mobile labels clear.
    const key = diagram.dataset.selected;
    if (!points.has(key) || matchMedia("(max-width: 700px)").matches) return;
    const from = points.get(key);
    for (const edge of stops[key].next) {
      if (routeFor(edge.to) === routeFor(key)) continue;
      const to = points.get(edge.to);
      const via = (from.x === to.x) ? from.x - 23 : Math.max(from.x, to.x) - 29;
      const path = document.createElementNS(ns, "path");
      path.dataset.route = routeFor(edge.to).id;
      path.classList.add("atlasTransfer");
      path.setAttribute("d", 'M '+from.x+' '+from.y+' H '+via+' V '+to.y+' H '+to.x);
      tracks.append(path);
    }
  }
  const observer = new ResizeObserver(draw);
  observer.observe(diagram);
  observer.observe(lanes);
  document.fonts.ready.then(draw);
  return {diagram, draw};
}

function listReadings(items, byId, heading, ordered, from) {
  const group = el("section", null, "atlasReadings");
  group.append(el("h3", heading));
  const list = el(ordered ? "ol" : "ul");
  for (const item of items) {
    const record = byId.get(item.id);
    if (!record) continue;
    const li = el("li");
    li.append(link(title(record), resourceUrl(record)));
    if (record.id === from) li.append(el("span", t("刚才的词条", "Article you came from"), "atlasHere"));
    li.append(el("p", local(item.prompt)));
    list.append(li);
  }
  group.append(list);
  return group;
}

function showStop(detail, key, byId, from) {
  const stop = stops[key], route = routeFor(key);
  const previous = route && (route.stops[route.stops.indexOf(key) - 1] || "start");
  detail.dataset.route = route?.id || "start";
  const heading = el("div", null, "atlasStopHeader");
  const question = el("h2", local(stop.question));
  question.id = "atlas-question";
  heading.append(el("span", local(stop.name), "atlasCurrent"), question, el("p", local(stop.intro)));
  const study = el("div", null, "atlasStudy");
  const selection = el("div");
  selection.append(listReadings(stop.core, byId, t("建议阅读顺序", "Suggested reading order"), true, from));
  const cases = stop.cases.filter(item => byId.has(item.id));
  if (cases.length) {
    const more = el("details", null, "atlasCases");
    more.open = cases.some(item => item.id === from);
    more.append(el("summary", t("选读实例", "More to explore") + " (" + cases.length + ")"));
    more.append(listReadings(cases, byId, t("按兴趣选读", "Choose a case"), false, from));
    selection.append(more);
  }
  const choices = el("section", null, "atlasChoices");
  choices.append(el("h3", t("接下来想弄清什么？", "Where next?")));
  for (const edge of stop.next) {
    const nextRoute = routeFor(edge.to);
    const a = mapLink("", edge.to);
    a.dataset.stop = edge.to;
    a.dataset.route = nextRoute.id;
    a.className = "atlasTurn";
    const label = el("strong", local(stops[edge.to].name));
    if (route && nextRoute !== route) {
      label.prepend(el("small", t("跨路线", "Transfer"), "atlasTransferLabel"));
    }
    label.append(icon("arrow-right"));
    a.append(label, el("span", local(edge.reason)));
    choices.append(a);
  }
  if (previous) {
    const back = mapLink(t("先补一课 · ", "Background · ") + local(stops[previous].name), previous);
    back.dataset.stop = previous;
    choices.append(back);
  }
  study.append(selection, choices);
  const top = link(t("返回路线全图", "Back to route map"), "#route-map");
  top.className = "atlasBack";
  detail.replaceChildren(heading, study, top);
}

export function explore(main, rows) {
  const byId = new Map(rows.filter(isWiki).map(r => [r.id,r]));
  main.className = "atlas";
  const head = el("header", null, "atlasHeader");
  head.append(link(t("Wiki 目录", "Wiki directory"), pageUrl("wiki")), el("h1", mapLabel()));
  const lead = el("div", null, "atlasLead");
  lead.append(el("p", t("第一次来，可以先看一次加法怎样触发。已经熟悉基本模型，也可以直接选择图中的任一主题。","New here? Follow one addition from input to output. If you know the model, pick any topic on the map.")));
  const first = byId.get(stops.start.core[0].id);
  if (first) {
    const begin = link(t("从《", "Start with ") + title(first) + t("》开始", ""), resourceUrl(first));
    begin.className = "atlasBegin";
    begin.append(icon("arrow-right"));
    lead.append(begin);
  }
  head.append(lead);
  const {diagram, draw} = createDiagram();
  const legend = el("p", t("虚线连接可转读的主题。", "Dashed lines connect topics across routes."), "atlasKey");
  const detail = el("section", null, "atlasDetail");
  detail.id = "reading-stop";
  detail.tabIndex = -1;
  detail.setAttribute("aria-labelledby", "atlas-question");
  const guide = link("", "#reading-stop");
  const keyBar = el("div", null, "atlasKeyBar");
  keyBar.append(legend, guide);
  main.append(head, diagram, keyBar, detail);

  function select() {
    const params = new URL(location.href).searchParams;
    const param = params.get("stop");
    const key = Object.hasOwn(stops, param) ? param : "start";
    for (const a of diagram.querySelectorAll("a[data-stop]")) {
      if (key === a.dataset.stop) a.setAttribute("aria-current","location");
      else a.removeAttribute("aria-current");
    }
    diagram.dataset.selected = key;
    legend.hidden = key === "start" || !stops[key].next.some(edge => routeFor(edge.to) !== routeFor(key));
    guide.textContent = t("阅读顺序 · ", "Reading order · ") + local(stops[key].name) + " ↓";
    draw();
    showStop(detail, key, byId, params.get("from"));
  }
  main.addEventListener("click", event => {
    const a = event.target.closest("a[data-stop]");
    if (!a || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const stayOnMap = diagram.contains(a) && matchMedia("(min-width: 701px)").matches;
    const destination = new URL(a.href);
    if (stayOnMap) destination.hash = "";
    if (destination.href !== location.href) history.pushState(null, "", destination);
    select();
    if (!stayOnMap) {
      detail.focus({preventScroll:true});
      detail.scrollIntoView({block:"start"});
    }
  });
  window.addEventListener("popstate", select);
  select();
  if (location.hash === "#reading-stop") requestAnimationFrame(() => detail.scrollIntoView());
}

// The same curriculum also gives direct arrivals an onward path at the end of the article.
export function continueReading(main, record, rows) {
  const key = stationFor(record.id);
  if (!key) return;
  const stop = stops[key];
  const nav = el("nav", null, "atlasContinue");
  nav.setAttribute("aria-label", mapLabel());
  const back = link(mapLabel() + " · " + local(stop.name), articleMapUrl(record.id) + "#reading-stop");
  back.prepend(icon("branch"));
  nav.append(back);
  const index = stop.core.findIndex(item => item.id === record.id);
  const following = index >= 0 && stop.core[index+1];
  const next = following && rows.find(r => r.id === following.id && isWiki(r));
  if (next) nav.append(link(t("接着读 · ", "Read next · ") + title(next), resourceUrl(next)));
  else for (const edge of stop.next) nav.append(mapLink(local(edge.reason), edge.to));
  main.append(nav);
}
