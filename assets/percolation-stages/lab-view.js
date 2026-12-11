function drawLabFigure({slots,rb,spans}) {
  const L=LabPlot.name,g=new LabPlot(L("Scheduled read, compute and write intervals with buffer slot reuse","读、计算、写时间区间及缓冲槽复用"),164+slots*26);
  const end=spans.map(triple=>triple.split(",").map(Number)), T=end.at(-1)[2],x=t=>62+291*t/T,colors=["#bbd7f2","#eacb9f","#cdbfe7"];
  for(let t=0;t<=T;t++){g.line(x(t),24,x(t),139,"#d8dce4",{"stroke-width":.7});g.text(x(t),154,t,{"font-size":11});}
  [L("Read","读入"),L("Compute","计算"),L("Write","写出")].forEach((label,j)=>g.text(3,44+j*37,label,{"text-anchor":"start","font-size":12}));
  end.forEach((es,i)=>{
    es.forEach((finish,j)=>{
      const start=finish-(j===0 && i===1?rb:1), y=28+j*37;
      g.rect(x(start)+1,y,x(finish)-x(start)-2,24,colors[i]);
      g.text((x(start)+x(finish))/2,y+17,"T"+i);
    });
  });
  for(let slot=0;slot<slots;slot++)g.text(3,178+slot*26,L("Slot ","槽 ")+slot,{"text-anchor":"start","font-size":12});
  end.forEach(([read,,release],i)=>{const start=read-(i===1?rb:1),y=161+i%slots*26;g.rect(x(start)+1,y,x(release)-x(start)-2,21,colors[i]);g.text((x(start)+x(release))/2,y+15,"T"+i);g.line(x(release),y-2,x(release),y+22,"#354960",{"stroke-width":2});});
}
