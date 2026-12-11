function drawLabFigure({K, M, N, tiles, completedTile}) {
  const L = LabPlot.name;
  const g = new LabPlot(L("Reduction tiles update one 32-bit output accumulator",
                          "归约块依次更新同一个 32 位输出累加位置"), 334);
  const firstSum = 2*3 + 4*5;
  const tailProduct = 1*2;
  const saved = completedTile === 0 ? firstSum : firstSum + tailProduct;
  const active = "#315d80", idle = "#adb5bc";
  const size = tiles === 1 ? 114 : 99;
  for (let tile = 0; tile < tiles; tile++) {
    const x = tiles === 1 ? 80 : 18 + tile * 122;
    const y = 29, rows = Math.min(256, K - tile * 256);
    const ink = tile === completedTile ? active : idle;
    g.text(x + size / 2, 18, "W" + tile + " · " + rows + L(rows === 1 ? " term" : " terms"," 项"), {"font-weight":650});
    g.rect(x, y, size, size, "url(#hatch)");
    g.rect(x, y, size, Math.max(1, size * rows / 256), "#b6d1ed", "#698aa7");
    for (let j = 1; j < 4; j++) g.line(x + j*size/4, y, x + j*size/4, y + size, "#8296aa", {"stroke-width":0.6});
    const joinY = 158 + tile * 13;
    g.path(`M${x + size/2} ${y + size}V${joinY}`, ink);
    g.arrow(x + size/2, joinY, 262, joinY, ink);
  }
  g.chip(264, 141, 93, 44, "C[0,0]", saved);
  g.text(300, 18, "M=" + M, {"font-weight":650});
  for (let i = 0; i < M; i++) g.rect(281, 28 + i*10, 35, 6, "#f1c993");

  g.rect(15, 191, 10, 10, "#b6d1ed");
  g.text(31, 201, L("occupied", "已占用"), {"text-anchor":"start","font-size":12});
  g.rect(127, 191, 10, 10, "url(#hatch)");
  g.text(143, 201, L("unused", "未占用"), {"text-anchor":"start","font-size":12});
  const left = {"text-anchor":"start"};
  g.text(15, 229, L("After W", "已完成 W") + completedTile, {...left, "font-weight":650});
  if (completedTile === 0) {
    g.text(15, 251, "C[0,0] = Σ₀ = 2×3 + 4×5 = 26", left);
    if (tiles > 1) g.text(15, 274, L("W1 pending · 1×2 at k=256", "W1 待累加 · k=256 的乘积为 1×2"), left);
  } else {
    const extra = K === 257 ? "" : " + 0";
    g.text(15, 251, "C[0,0] = Σ₀ + X[0,256] × W[256,0]" + extra, left);
    g.text(15, 274, "26 + 1×2 = 28", left);
  }
  g.text(15, 299, L("W0: only 2×3 and 4×5 are nonzero.",
                    "W0 中仅 2×3、4×5 两项非零。"), left);
  g.text(15, 323, L("Useful MACs", "有效乘加") + " = " + M + " × " + K + " × " + N + " = " + M*K*N, left);
}
