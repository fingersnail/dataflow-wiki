function drawLabFigure({g:count,beta,panel,stores,oldC}) {
  const L=LabPlot.name,g=new LabPlot(L("Shared panel fan-out and comparative global reads","共享面板的扇出与全局读取量对比"),218);
  g.chip(12,18,59,38,"A","32 B","#dbe7f7");
  const cx=i=>104+i*(233/Math.max(1,count-1));
  for(let i=0;i<count;i++){
    const x=cx(i);
    g.path(`M43 57V71H${x}V88`,"#59779c");
    g.rect(x-19,90,38,24,"#dfebf8");g.text(x,107,"C"+i);
    g.text(x,24,"B"+i);g.arrow(x,31,x,85,"#ae7955");
    if(beta){g.text(x,145,"C"+i);g.arrow(x,133,x,117,"#9779ac");}
  }
  const shared=2*panel+oldC,separate=2*64*count+oldC,scale=193/separate;
  [shared,separate].forEach((n,i)=>{
    const y=163+i*25;
    g.text(8,y+11,i?L("Separate","分别读 A"):L("Shared A","共享 A"),{"text-anchor":"start","font-size":12});
    g.rect(82,y,n*scale,14,i?"#e4cfb0":"#c2d8eb");g.text(289,y+12,n+" B",{"text-anchor":"start"});
  });
}
