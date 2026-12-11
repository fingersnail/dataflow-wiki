function drawLabFigure({grid, beat, held, cut}) {
  const L = LabPlot.name;
  const rows = grid.length, cols = grid[0].length;
  const pitch = 310 / cols, cellWidth = Math.min(114, pitch - 16);
  const first = grid[0][0];
  const blue = "#31688a", warm = "#99571c", grey = "#b5bac2";
  const bottom = 24 + 96 * rows;
  const plot = new LabPlot(L("A moves right, B moves down; each sum stays in its cell",
                             "A 向右、B 向下，各格保存自己的部分和"), bottom + (held ? 55 : 12));
  plot.text(8, 16, L("Beat ", "第 ") + beat + L("", " 拍"), {"text-anchor":"start"});
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const cell = grid[i][j];
      const x = 49 + (j + 0.5) * pitch, y = 77 + 96 * i;
      const left = x - cellWidth / 2;
      const portY = y - 46;
      const waiting = held && cell.stalled;
      const usePort = waiting || cell.fromPort;
      // A B operand can pass down the column while its local copy waits for A.
      if (cell.arrivingB !== null) {
        plot.arrow(x, i === 0 ? portY - 15 : y - 96 + 21, x, usePort ? portY - 2 : y - 18, blue);
        plot.text(x + 5, portY - 9, "B " + cell.arrivingB, {"text-anchor":"start","font-size":11});
      }
      if (usePort) {
        const value = waiting ? cell.arrivingB : cell.b;
        const k = waiting ? cut : cell.k;
        plot.rect(left, portY, cellWidth, 18, "#e3f0f5", blue, {rx:3});
        plot.text(x, portY + 13, `B[${k},${j}]=${value}`, {"font-size":11});
        if (cell.fromPort) plot.arrow(x, portY + 18, x, y - 18, blue);
      }
      if (cell.active) {
        const start = j === 0 ? 9 : x - pitch + cellWidth / 2;
        plot.arrow(start, y, left - 1, y, warm);
        if (j === 0) plot.text(start, y - 5, "A " + cell.a, {"font-size":11,"text-anchor":"start"});
      }
      plot.rect(left, y - 17, cellWidth, 38, cell.active ? "#d6e6ef" : "white",
                cell.active ? blue : grey, {rx:3});
      const operation = cell.active ? cell.a + "×" + cell.b :
        waiting ? L("Wait A", "等 A") + `[${i},${cut}]` : L("No pair", "无配对");
      plot.text(x, y - 2, operation, {"font-size":11});
      plot.text(x, y + 15, "Σ " + cell.sum, {"font-size":12,"font-weight":650});
    }
  }
  if (held) {
    let caption = L("A runs one beat late from k=", "从以下归约项起，A 晚一拍：k=") + cut;
    let detail = L("Each B port retains its local operand until A arrives.", "各格在 B 端口保留本地操作数，等相配的 A 到达。");
    if (first.stalled) {
      caption = L("PE(0,0) received ", "左上格已收 ") + `B[${cut},0]=${first.arrivingB}`;
      detail = L("Waiting for ", "等待 ") + `A[0,${cut}] · Σ = ${first.sum}`;
    } else if (first.fromPort) {
      caption = L("PE(0,0) uses B from beat ", "左上格取用第 ") + (beat - 1) + L("", " 拍暂存的 B");
      detail = `${first.sum - first.a * first.b} + ${first.a} × ${first.b} = ${first.sum}`;
    }
    plot.text(8, bottom + 10, caption, {"text-anchor":"start"});
    plot.text(8, bottom + 30, detail, {"text-anchor":"start"});
  }
}
