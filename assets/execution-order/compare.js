import {el, t, button, translatedWidget} from "../../src/site.js";
const phases = [
  ["wait", "等待输入", "Waiting for input", "等待操作数", "Waiting for operands"],
  ["operand-a", "a 已到达，等待 b", "a arrived; waiting for b", "a 已载入，等待 b", "a loaded; waiting for b"],
  ["operands-ready", "b 到达，触发加法", "b arrives and enables addition", "操作数已齐，等待指令", "Operands ready; waiting for ADD"],
  ["instruction", "加法完成，结果可用", "Sum available", "ADD 指令到达，执行加法", "ADD arrives and starts addition"],
  ["result", "结果已送出", "Result delivered", "加法完成，结果可用", "Sum available"]
];
export function comparison(root, anchor = "compare") {
  const prefix = "#" + anchor + "--";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let clock, phase = 0;
  const panel = el("section", null, "comparison");
  panel.id = anchor;
  const diagrams = el("div", null, "pair");
  const captions = [t("数据流", "Dataflow"), t("控制流", "Control flow")];
  const sides = captions.map((name, i) => {
    const side = el("section", null, i ? "diagram control" : "diagram data");
    const heading = el("header");
    heading.append(el("h2", name), el("span", i ? "PC → ADD" : "a, b → Σ", "notation"));
    const schematic = el("div", null, "schematic");
    const drawing = el("div", null, "wiring");
    // The wires, operands, execution gate and output share one coordinate system.
    drawing.innerHTML = '<svg class="wires" viewBox="0 0 320 165" preserveAspectRatio="none" aria-hidden="true"><path d="M52 46 H91 Q98 46 98 53 V76 Q98 83 105 83 H158 M52 120 H91 Q98 120 98 113 V90 Q98 83 105 83 M175 83 H271"/><path class="pcwire" d="M160 28 V61"/></svg><span class="port a">a = 2</span><span class="port b">b = 3</span><span class="op">+</span><span class="output">·</span>';
    if (i) drawing.append(el("span", "ADD ↓", "opcode"));
    schematic.append(drawing);
    const caption = el("p", null, "phaseText");
    side.append(heading, schematic, caption);
    diagrams.append(side);
    return {side, caption};
  });
  const controls = el("div", null, "transport");
  const play = button("", () => clock ? stop() : start());
  const prev = button("←", () => select(phase - 1));
  const next = button("→", () => select(phase + 1));
  prev.setAttribute("aria-label", t("上一步", "Previous step"));
  next.setAttribute("aria-label", t("下一步", "Next step"));
  const position = el("a", null, "position");
  const tracks = el("div", null, "tracks");
  phases.forEach(([id], i) => {
    const b = button("", () => select(i));
    b.setAttribute("aria-label", t("步骤 ", "Step ") + (i + 1));
    tracks.append(b);
  });
  controls.append(play, prev, tracks, next, position);
  panel.append(diagrams, controls);
  root.append(panel);
  function paint() {
    const [id, leftZh, leftEn, rightZh, rightEn] = phases[phase];
    sides.forEach(({side, caption}, i) => {
      side.dataset.phase = phase;
      caption.textContent = i ? t(rightZh, rightEn) : t(leftZh, leftEn);
      side.querySelector(".output").textContent = phase >= (i ? 4 : 3) ? "5" : "·";
    });
    for (const [i, b] of [...tracks.children].entries()) b.classList.toggle("on", i <= phase);
    play.textContent = clock ? t("暂停", "Pause") : t("播放", "Play");
    position.textContent = String(phase + 1).padStart(2, "0") + " / 05";
    position.href = prefix + id;
  }
  function stop() { clearInterval(clock); clock = 0; paint(); }
  function select(index) {
    stop();
    phase = (index + phases.length) % phases.length;
    history.replaceState(null, "", prefix + phases[phase][0]);
    paint();
  }
  function start() {
    if (clock) return;
    clock = setInterval(() => {
      if (!panel.isConnected) return stop();
      phase = (phase + 1) % phases.length;
      paint();
    }, 1850);
    paint();
  }
  function restore() {
    if (!location.hash.startsWith(prefix)) return false;
    const index = phases.findIndex(([id]) => prefix + id === location.hash);
    stop(); phase = Math.max(0, index); paint();
    if (index < 0) position.textContent += t(" · 原步骤已移除", " · Step unavailable");
    panel.scrollIntoView({block:"nearest"});
    return true;
  }
  paint();
  const saved = translatedWidget(panel, anchor, url => {
    if (anchor === "compare" || url.hash.startsWith(prefix)) url.hash = prefix + phases[phase][0];
    return {phase, playing:Boolean(clock)};
  });
  if (saved) {
    phase = saved.phase;
    if (saved.playing && !reduced.matches) start();
    else paint();
  } else if (!restore() && !reduced.matches && anchor === "compare") start();
  const abort = new AbortController();
  addEventListener("hashchange", restore, {signal:abort.signal});
  addEventListener("pagehide", () => { stop(); abort.abort(); }, {once:true});
  reduced.addEventListener("change", () => { if (reduced.matches) stop(); }, {signal:abort.signal});
  return () => { stop(); abort.abort(); };
}
