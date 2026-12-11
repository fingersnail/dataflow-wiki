{
  const t = (zh, en) => document.documentElement.lang === "en" ? en : zh;
  processDiagram({
    title: t("同一份结果与反向许可", "One result and its return permission"),
    caption: t("R 把 2 回送给 P。C 取走另一份 2 后，确认还要沿下方的返回线路回到 P，输入 3 和 2 才能用于下一次加法。", "R returns 2 to P. After C takes the other 2, its acknowledgement must reach P before P can add 3 and 2."),
    duration: 12, still: 8.4,
    draw({wire, label, token, readout}) {
      wire("M35 82 H120");
      wire("M128 73 V39 H260");
      wire("M260 32 V16 H113 V72");
      wire("M143 82 H369");
      wire("M369 94 V136 H128 V95").setAttribute("stroke-dasharray","5 4");
      label(28, 64, "x");
      label(129, 85, "P");
      label(263, 44, "R");
      label(375, 87, "C");
      label(196, 34, "r");
      label(75, 24, "v");
      label(245, 74, "y");
      readout(265, 158, [[0, "ACK(y)"], [7.5, t("ACK(y) 在途", "ACK(y) in transit")], [9.5, "ACK(y)"]]);
      token("2", [[0, 35, 82], [1, 110, 82], [2, 110, 82]], "blue");
      token("0", [[0, 113, 40], [1, 113, 70], [2, 113, 70]], "amber");
      token("2", [[2, 128, 70], [2.4, 128, 39], [3, 247, 39], [4, 247, 39], [4.5, 260, 16], [5.2, 113, 16], [5.6, 113, 65], [10, 113, 65]], "amber");
      token("2", [[2, 145, 82], [3, 316, 82], [7, 316, 82], [7.5, 369, 82]], "amber");
      token("3", [[4, 35, 82], [5, 107, 82], [10, 107, 82]], "blue");
      token("✓", [[7.5, 369, 96], [8, 369, 136], [9, 128, 136], [9.5, 128, 95], [10, 128, 95]], "blue");
      token("5", [[10, 145, 82], [11, 316, 82], [12, 316, 82]], "amber");
      token("5", [[10, 128, 70], [10.4, 128, 39], [11, 247, 39], [12, 247, 39]], "amber");
      readout(119, 105, [[0, t("y 写许可 = 1", "y permit = 1")], [2, t("y 写许可 = 0", "y permit = 0")], [9.5, t("y 写许可 = 1", "y permit = 1")], [10, t("y 写许可 = 0", "y permit = 0")]], "end");
      readout(148, 116, [[0, "P: 2 + 0"], [2, "P: —"], [5.6, t("P: 3 + 2 · 等许可", "P: 3 + 2 · await ACK")], [9.5, t("P 可触发", "P can fire")], [10, "P: 3 + 2 = 5"]], "start");
      readout(323,65,[[0,"y = ∅"],[3,"y = 2"],[7.5,"y = ∅"],[11,"y = 5"]]);
    }
  });
}
