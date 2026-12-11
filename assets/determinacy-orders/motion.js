{
  const t = (zh, en) => document.documentElement.lang === "en" ? en : zh;
  processDiagram({
    title: t("同一接线，两种次序", "Two orders on the same wiring"),
    caption: t("先让 B 到，再换 A 先到。上图在固定左右口收齐后才相减；下图逐次转发，留下两种不同的输出顺序。", "Watch B arrive first, then A arrive first on the same wires. Subtraction waits for both ports. The merger forwards each arrival."),
    duration: 20, still: 3.0,
    draw({wire, label, token, readout}) {
      wire("M52 34 H216 L245 53 H320");
      wire("M52 76 H216 L245 59 H320");
      wire("M52 122 H222 L248 139 H407");
      wire("M52 156 H222 L248 139");
      label(28, 39, "A");
      label(28, 81, "B");
      label(28, 127, "A");
      label(28, 161, "B");
      label(178, 25, "L");
      label(177, 97, "R");
      label(285, 47, "L − R");
      label(285, 128, t("合并", "merge"));
      for (const [phase,order] of [[0,["B","A"]],[10,["A","B"]]]) {
        order.forEach((name,index)=>{
          const a=name==="A", n=a?"4":"6", color=a?"amber":"blue";
          const start=phase+index*3+.2, top=a?34:76, lower=a?122:156;
          token(n,[[start,55,top],[start+1.3,209,top],[phase+5.3,209,top],[phase+6,245,a?53:59]],color);
          token(n,[[start,55,lower],[start+1,215,lower],[start+1.4,248,139],[start+2,380,139]],color);
        });
        token("−2",[[phase+6,260,56],[phase+6.7,341,56],[phase+10,341,56]]);
      }
      readout(364,164,[[0,"[]"],[2.2,"[6]"],[5.2,"[6,4]"],[10,"[]"],[12.2,"[4]"],[15.2,"[4,6]"]]);
      readout(376,95,[[0,"S = —"],[6.7,"S = −2"],[10,"S = —"],[16.7,"S = −2"]]);
      readout(85,18,[[0,"B → A"],[10,"A → B"]]);
    }
  });
}
