// Costs flow down to m[0,2]. Its saved split points back to a child cell.
function drawLabFigure({w, ready, ab, bc, left, right, best}) {
  const L = LabPlot.name;
  const leftWins = !ready || left <= right;
  const split = leftWins ? 1 : 0;
  const order = leftWins ? "(AB)C" : "A(BC)";
  const status = ready ? L("Final", "最终") : L("Provisional", "暂取");
  const caption = status + " " + best + " · k=" + split + " · " + order;
  const g = new LabPlot(caption, 293, 380);
  const ink = "#344963", selected = "#135879", waiting = "#75512a";
  const pending = {"stroke-dasharray": "4 3"};
  const bold = {"font-weight": 700};

  function box(x, y, width, height, lines, stroke, fill) {
    g.rect(x, y, width, height, fill, stroke, {rx: 5});
    lines.forEach((line, i) => g.text(x + width / 2, y + 17 + i * 17, line, i === 0 ? bold : {}));
  }

  const leftX = 90, rightX = 290;
  box(25, 7, 130, 55, ["AB · m[0,1]", "2×4×3 = " + ab, L("ready", "已就绪")], ink, "white");
  box(225, 7, 130, 55, ["BC · m[1,2]", "4×3×" + w + " = " + bc,
    ready ? L("ready", "已就绪") : L("shape only · waiting", "由维度推算 · 待交付")],
    ready ? ink : waiting, ready ? "white" : "#fff6e8");
  g.arrow(leftX, 62, leftX, 105, ink);
  g.arrow(rightX, 62, rightX, 105, ready ? ink : waiting, ready ? {} : pending);
  g.text(143, 80, "C: 3×" + w);
  g.arrow(143, 83, 125, 105, ink);
  g.text(237, 80, "A: 2×4");
  g.arrow(237, 83, 255, 105, ink);

  box(22, 108, 136, 44, ["k=1 · [0,1] · [2,2]", ab + "+0+" + (2*3*w) + " = " + left], ink, "white");
  box(222, 108, 136, 44, ["k=0 · [0,0] · [1,2]", ready ? "0+" + bc + "+" + (2*4*w) + " = " + right :
    L("waiting for BC", "等待 BC")], ready ? ink : waiting, ready ? "white" : "#fff6e8");
  g.arrow(leftX, 152, 145, 192, ink);
  g.arrow(rightX, 152, 235, 192, ready ? ink : waiting, ready ? {} : pending);
  box(109, 195, 162, 62, ["m[0,2] · min", status + " " + best, "k=" + split + " · " + order],
    selected, "#eaf4f8");

  const edgeX = leftWins ? 8 : 372;
  const port = leftWins ? 109 : 271;
  const childPort = leftWins ? 25 : 355;
  g.path(`M${port} 241 H${edgeX} V32`, selected, {"stroke-width": 2.5, "stroke-dasharray":ready?"none":"4 3"});
  g.arrow(edgeX, 32, childPort, 32, selected, {"stroke-width": 2.5, "stroke-dasharray":ready?"none":"4 3"});
  g.text(190, 280, ready ? L("Trace the saved split", "回溯已定切分") : L("Trace the current candidate", "回溯当前候选"));
  return caption;
}
