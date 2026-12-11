function drawLabFigure({old,completed,issued,remaining,budget}) {
  const L=LabPlot.name,g=new LabPlot(L("Callback and feedback obligations controlling eligibility at (0,1)","决定 (0,1) 能否交付的回调和反馈义务"),206);
  g.chip(15,43,94,46,"v · (0,0)",completed?L("returned","已返回"):L("running","执行中"),completed?"#eff2f4":"#f3dec0");
  const loop="M65 44V20H182V62H132";
  g.path(loop,"#547caa");g.text(134,16,"(0,1)");
  for(let i=0;i<issued;i++)g.circle(155+20*i,45,6,i<issued-remaining?"white":"#87aed4","#587c9e");
  g.text(182,86,(issued-remaining)+"/"+issued+" "+L("received","已接收"));
  g.chip(249,43,105,46,L("Notification","通知")+" (0,1)",completed&&!remaining?L("eligible","可交付"):L("waiting","等待"),completed&&!remaining?"#c9dfed":"#f1e8db");
  g.arrow(207,64,246,64);
  g.text(11,119,L("Delivery budget ","接收预算 ")+budget,{"text-anchor":"start"});
  for(let i=0;i<budget;i++)g.rect(130+i*23,107,18,15,i<issued-remaining?"#b6d0e8":"white");
  g.text(12,149,L("Callback may still send","回调仍可发送")+"  "+(completed?"✕":"✓"),{"text-anchor":"start"});
  g.text(12,170,L("Feedback outstanding","尚待处理的反馈")+"  "+remaining,{"text-anchor":"start"});
  if(old==="emit")g.text(12,192,L("One extra record was sent before return.","此回调在返回前增发了一条记录。"),{"text-anchor":"start"});
}
