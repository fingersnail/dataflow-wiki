function drawLabFigure({K,M,N,tiles}) {
  const L=LabPlot.name,g=new LabPlot(L("Occupied rows in 256-by-256 weight tiles and reuse across activation rows","256×256 权重块中占用的行和激活行复用"),212);
  const size=78;
  for(let i=0;i<tiles;i++) {
    const x=20+i*124,y=32,rows=Math.min(256,K-256*i);
    g.text(x+size/2,18,"W"+i+" · "+rows+" / 256");
    g.rect(x,y,size,size,"url(#hatch)");
    g.rect(x,y,size,Math.max(.5,size*rows/256),"#b9d1ec","#6786a7");
    for(let j=1;j<4;j++){g.line(x+j*size/4,y,x+j*size/4,y+size,"#8196ac",{"stroke-width":.5});}
    g.text(x+size/2,128,L("256 columns","256 列"));
    g.line(x+size/2,133,x+size/2,145);g.arrow(x+size/2,145,294,145);
  }
  g.chip(296,125,59,40,"Σ",tiles);
  g.text(12,180,L("Input rows","激活行")+" M="+M,{"text-anchor":"start"});
  for(let i=0;i<M;i++)g.rect(99+i*21,169,16,11,"#f1c993");
  g.text(12,204,L("Useful MACs","有效乘加")+" = "+M+" × "+K+" × "+N+" = "+M*K*N,{"text-anchor":"start"});
}
