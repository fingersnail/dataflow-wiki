function drawLabFigure({slots,queue,published,writer}) {
  const L=LabPlot.name, g=new LabPlot(L("CB16 physical slots and writer ownership","CB16 物理槽及写入核占用情况"),162);
  g.text(12,16,L("Packer","打包器"),{"text-anchor":"start"});
  for(let tile=1;tile<=3;tile++) {
    const x=18+(tile-1)*35;
    g.rect(x,29,31,25,tile<=published?"#e3eaf5":"url(#hatch)");
    g.text(x+15,46,"T"+tile);
  }
  g.arrow(126,42,170,42);g.text(171,19,"CB16",{"text-anchor":"start"});
  for(let i=0;i<slots;i++) {
    const x=178+i*56, tile=queue.find(t=>(t-1)%slots===i);
    g.rect(x,27,53,34,tile?"#d7e6f8":"white");
    g.text(x+26,50,tile?"T"+tile:"—");g.text(x+26,77,"["+i+"]");
  }
  const head=(queue[0]-1)%slots, hx=204+head*56;
  g.line(hx,81,hx,109,"#536e96");g.arrow(hx,109,146,109);
  g.chip(15,91,123,39,L("Writer","写入核"),writer==="flight"?L("write pending","写入中"):writer==="pop"?L("T1 released","T1 已释放"):L("paused","暂停"));
  if(writer==="flight")g.transit(`M${hx} 82 V108 H148`);
  g.text(14,149,L("Front tile","队首")+" T"+queue[0]+"   ·   "+L("waiting to pack","待打包")+" "+(3-published),{"text-anchor":"start"});
}
