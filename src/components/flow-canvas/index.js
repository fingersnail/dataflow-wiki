import {el, button, field, t, localized, translatedWidget} from "../../site.js";
import "../portal/vendor/d3/d3.min.js";

const {select, drag} = globalThis.d3;
let instance = 0;
export const emptyGraph = () => ({kind:"dataflow", nodes:[], edges:[]});
const labelOf = item => localized(item.label) || item.id;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export function validateGraph(graph) {
  if (!["dataflow", "controlflow"].includes(graph?.kind) || !Array.isArray(graph.nodes) || !Array.isArray(graph.edges))
    throw new Error(t("无法识别图定义", "Unknown graph format"));
  const nodes = new Set(graph.nodes.map(n => n.id));
  const all = [...graph.nodes, ...graph.edges];
  if (new Set(all.map(v => v.id)).size !== all.length || all.some(v => typeof v.id !== "string" || !v.id) ||
      graph.nodes.some(n => !Number.isFinite(n.x) || !Number.isFinite(n.y)) ||
      graph.edges.some(e => !nodes.has(e.source) || !nodes.has(e.target))) throw new Error(t("无效节点或端点", "Invalid node or endpoint"));
  return graph;
}
export function flowCanvas(root, original, editable = false, highlighted = []) {
  validateGraph(original);
  let graph = structuredClone(original), active = null, zoom = 1, serial = 0;
  const marker = "flow-arrow-" + (++instance);
  const shell = el("div", null, "flowCanvas");
  const svg = select(shell).append("svg").attr("viewBox", "0 0 600 300").attr("role", "group");
  svg.append("defs").append("marker").attr("id", marker).attr("viewBox","0 0 10 10").attr("refX",9)
    .attr("refY",5).attr("markerWidth",7).attr("markerHeight",7).attr("orient","auto")
    .append("path").attr("d","M0 0 L10 5 L0 10 Z").attr("fill","#4a6762");
  const scene = svg.append("g"), edgeLayer = scene.append("g"), nodeLayer = scene.append("g");
  const legend = el("p", null, "legend");
  const controls = el("div", null, "canvasTools");
  root.append(shell); shell.append(legend, controls);
  const viewKey = root.closest("figure")?.id || "standalone";
  const saved = translatedWidget(shell, "canvas-" + viewKey, () => ({graph, active, zoom, serial, editable}));
  if (saved) {
    ({graph, active, zoom, serial, editable} = saved);
    scene.attr("transform","translate(300 150) scale("+zoom+") translate(-300 -150)");
  }
  function selectItem(item) { active = item.id; draw(); editor(); }
  function draw() {
    legend.textContent = graph.kind === "controlflow" ? t("箭头表示控制转移，边标签说明分支条件。", "Arrows show control transfers. Edge labels identify branches.") :
      t("箭头把上游结果送到下游节点的输入端口。", "Arrows carry an upstream result to a downstream input port.");
    svg.attr("aria-label", legend.textContent);
    const nodeById = new Map(graph.nodes.map(n => [n.id, n]));
    const edges = edgeLayer.selectAll("g").data(graph.edges, d => d.id).join(enter => {
      const g = enter.append("g").attr("class","edge");
      g.append("path").attr("class","edgeHit");
      g.append("path").attr("class","wire").attr("marker-end","url(#" + marker + ")");
      g.append("text");
      return g;
    });
    function endpoints(edge) {
      const a = nodeById.get(edge.source), b = nodeById.get(edge.target);
      const forward = a.x <= b.x;
      const inputs = graph.edges.filter(e => e.target === b.id);
      const offset = (inputs.indexOf(edge) + 1) / (inputs.length + 1) * 40 - 20;
      return [a.x + (forward ? 42 : -42), a.y, b.x + (forward ? -44 : 44), b.y + offset];
    }
    edges.each(function(e) {
      const [x1,y1,x2,y2] = endpoints(e), mid = (x1+x2)/2;
      const g = select(this);
      g.selectAll("path").attr("d", "M"+x1+","+y1+" C"+mid+","+y1+" "+mid+","+y2+" "+x2+","+y2);
      g.select("text").attr("x",mid).attr("y",(y1+y2)/2-8).text([localized(e.label), localized(e.port)].filter(Boolean).join(" · "));
    });
    const nodes = nodeLayer.selectAll("g").data(graph.nodes, n => n.id).join(enter => {
      const g = enter.append("g").attr("class","node");
      g.append("rect").attr("x",-42).attr("y",-20).attr("width",84).attr("height",40).attr("rx",9);
      g.append("text").attr("dy","0.35em");
      g.append("title");
      return g;
    }).attr("transform", n => "translate("+n.x+","+n.y+")").classed("lit", n => highlighted.includes(n.id));
    nodes.select("text").text(labelOf);
    nodes.select("title").text(labelOf);
    if (!editable) return;
    for (const group of [edges,nodes]) {
      group.classed("selected", d => active === d.id).attr("tabindex",0).attr("role","button").attr("aria-label",labelOf)
        .on("click", (_event,d) => selectItem(d)).on("keydown", (event,d) => {
          if (["Enter"," "].includes(event.key)) { event.preventDefault(); selectItem(d); }
          if (event.key.startsWith("Arrow") && nodeById.has(d.id)) {
            event.preventDefault();
            d.x = clamp(d.x + ({ArrowLeft:-8,ArrowRight:8}[event.key] || 0),45,555);
            d.y = clamp(d.y + ({ArrowUp:-8,ArrowDown:8}[event.key] || 0),25,275);
            draw();
          }
        });
    }
    nodes.call(drag().container(scene.node()).on("drag", (event,n) => {
      n.x = clamp(event.x,45,555); n.y = clamp(event.y,25,275); draw();
    }));
  }
  function nextId(prefix) {
    let id;
    do { id = prefix + (++serial); } while ([...graph.nodes,...graph.edges].some(d => d.id === id));
    return id;
  }
  function editor() {
    controls.replaceChildren();
    if (!editable) {
      controls.append(button(t("编辑副本", "Edit a copy"), () => { editable = true; draw(); editor(); }));
      return;
    }
    const kind = el("select");
    kind.add(new Option(t("数据流图","Dataflow graph"),"dataflow"));
    kind.add(new Option(t("控制流图","Control-flow graph"),"controlflow"));
    kind.value = graph.kind; kind.onchange = () => { graph.kind = kind.value; draw(); };
    const bar = el("div",null,"toolLine");
    const add = button(t("添加节点","Add node"), () => {
      const count = graph.nodes.length;
      const node = {id:nextId("n"), label:{zh:"节点 " + (count+1), en:"Node " + (count+1)}, x:70+((count%4)*150), y:55+((Math.floor(count/4)%3)*90)};
      graph.nodes.push(node); selectItem(node);
    });
    const reset = button(t("恢复原例","Reset graph"), () => {
      graph = structuredClone(original); active = null; zoom = 1;
      scene.attr("transform",null); draw(); editor();
    });
    function scale(factor) {
      zoom = clamp(zoom*factor,0.5,2);
      scene.attr("transform","translate(300 150) scale("+zoom+") translate(-300 -150)");
    }
    const smaller = button("−",()=>scale(1/1.2)), larger = button("+",()=>scale(1.2));
    smaller.setAttribute("aria-label", t("缩小","Zoom out"));
    larger.setAttribute("aria-label", t("放大","Zoom in"));
    bar.append(field(t("图类型","Graph type"),kind), add, smaller, larger, reset);
    controls.append(bar);
    const chosen = [...graph.nodes,...graph.edges].find(v => v.id === active);
    if (chosen) {
      const edit = el("div",null,"toolLine"), name = el("input");
      name.value = localized(chosen.label) || "";
      const rename = () => {
        chosen.label = name.value;
        draw();
        for (const option of controls.querySelectorAll("form select option")) {
          if (option.value === chosen.id) option.textContent = labelOf(chosen);
        }
      };
      name.addEventListener("input",rename);
      edit.append(field(t("标签","Label"),name), button(t("删除选中项","Delete selected"), () => {
        graph.nodes = graph.nodes.filter(n => n.id !== active);
        graph.edges = graph.edges.filter(e => ![e.id,e.source,e.target].includes(active));
        active = null; draw(); editor();
      }));
      controls.append(edit);
    }
    if (graph.nodes.length < 2) return;
    const edge = graph.edges.find(e => e.id === active);
    const line = el("form", null, "toolLine");
    const from = el("select"), to = el("select"), port = el("input");
    for (const n of graph.nodes) { from.add(new Option(labelOf(n),n.id)); to.add(new Option(labelOf(n),n.id)); }
    from.value = edge?.source || (graph.nodes.some(n => n.id === active) ? active : graph.nodes[0].id);
    to.value = edge?.target || graph.nodes.find(n => n.id !== from.value).id;
    port.value = localized(edge?.port) || "";
    to.onchange = from.onchange = () => to.setCustomValidity("");
    const submit = el("button", edge ? t("改接边","Reconnect edge") : t("连接节点","Connect nodes"));
    line.append(field(t("起点","From"),from),field(t("终点","To"),to),field(t("端口","Port"),port),submit);
    line.onsubmit = event => {
      event.preventDefault();
      if (from.value === to.value) {
        to.setCustomValidity(t("请选择另一个节点","Choose another node")); to.reportValidity(); return;
      }
      const target = edge || {id:nextId("e"),label:""};
      Object.assign(target,{source:from.value,target:to.value,port:port.value});
      if (!edge) graph.edges.push(target);
      selectItem(target);
    };
    controls.append(line);
  }
  draw(); editor();
}
