function drawLabFigure({K,M,N,tiles}) {
  const L=LabPlot.name,g=new LabPlot(L("Occupied rows in 256-by-256 weight tiles and reuse across activation rows","256×256 权重块中占用的行和激活行复用"),234);
  const size=tiles===1?119:99;
  for(let i=0;i<tiles;i++) {
    const x=tiles===1?84:18+i*122,y=29,rows=Math.min(256,K-256*i);
    g.text(x+size/2,18,"W"+i+" · "+rows+"/256",{"font-weight":650});
    g.rect(x,y,size,size,"url(#hatch)");
    // Anchor a one-row tile at the upper edge even when it is narrower than a screen pixel.
    g.rect(x,y,size,Math.max(1,size*rows/256),"#b6d1ed","#698aa7");
    for(let j=1;j<4;j++)g.line(x+j*size/4,y,x+j*size/4,y+size,"#8296aa",{"stroke-width":.6});
    const joinY=158;
    g.path(`M${x+size/2} ${y+size}V${joinY}H271`,"#677c94");
  }
  g.arrow(269,158,288,158);
  g.chip(292,138,61,40,"Σ",tiles);
  g.rect(15,184,10,10,"#b6d1ed");g.text(31,193,L("occupied","已占用"),{"text-anchor":"start","font-size":12});
  g.rect(111,184,10,10,"url(#hatch)");g.text(128,193,L("unused","未占用"),{"text-anchor":"start","font-size":12});
  g.text(15,222,L("Useful MACs","有效乘加")+" = "+M+" × "+K+" × "+N+" = "+M*K*N,{"text-anchor":"start"});
  g.text(298,18,"M="+M,{"font-weight":650});
  for(let i=0;i<M;i++)g.rect(281,28+i*10,35,6,"#f1c993");
}
