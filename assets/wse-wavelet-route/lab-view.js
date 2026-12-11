function drawLabFigure({payloads,local,pending,global,budget}) {
  const L=LabPlot.name,g=new LabPlot(L("WSE router crossbar and local receive queue","WSE 路由器交叉开关和本地接收队列"),194);
  g.rect(94,35,110,76,"#f4f5f7","#687286",{rx:8});
  g.text(149,28,L("Router","路由器"));g.text(20,79,"W");g.text(341,61,"E");
  g.arrow(31,74,93,74);g.text(64,62,payloads.join(","));
  g.line(204,74,328,74,local?"#d1d5dc":"#3866a7");g.line(152,111,152,131,local?"#3866a7":"#d1d5dc");
  const route=local?"M97 74H151V130":"M97 74H328";
  g.transit(route);g.text(151,50,local?"W → RAMP":"W → E");
  g.text(295,95,local?"—":"42,17");
  g.rect(93,136,116,38,"white");g.text(151,150,"RAMP");
  g.text(151,167,"["+pending.join(",")+"]",{"font-weight":650});
  g.arrow(213,155,267,155);g.chip(272,135,79,40,"global",global);
  if(local && budget>0)g.transit("M214 154H266","#b16a38",.45);
}
