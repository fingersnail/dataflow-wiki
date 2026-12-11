function drawLabFigure({grid,beat,gap,cut}) {
  const L=LabPlot.name,R=grid.length,S=grid[0].length,w=314/S,h=64;
  const g=new LabPlot(L("Processing-element mesh at the selected beat; A moves right and B moves down","选定节拍的计算单元阵列，A 向右，B 向下"),65+R*h);
  const x=j=>50+(j+.5)*w,y=i=>53+i*h, width=Math.min(117,w-16);
  for(let i=0;i<R;i++)for(let j=0;j<S;j++){
    const c=grid[i][j],cx=x(j),cy=y(i);
    g.arrow(j===0?23:x(j-1)+width/2,cy,cx-width/2-1,cy,c.active?"#a16a3c":"#b5bac2");
    g.arrow(cx,i===0?17:y(i-1)+20,cx,cy-20,c.active?"#4b769c":"#b5bac2");
    if(c.active){
      if(j===0)g.text(22,cy-5,c.a,{"font-size":11,"text-anchor":"start"});
      if(i===0)g.text(cx+3,14,c.b,{"font-size":11});
    }
    g.rect(cx-width/2,cy-18,width,36,c.active?"#c8dbed":"#fbfbfb",c.active?"#507699":"#abb3bf",{rx:3});
    g.text(cx,cy-3,c.active?c.a+"×"+c.b:"·",{"font-size":10});
    const count=String(c.sum).length;
    g.text(cx,cy+12,"Σ "+c.sum,{"font-size":count>7?10:13,"font-weight":650});
  }
  g.text(9,13,"B ↓",{"font-size":11,"text-anchor":"start"});g.text(4,28,"A →",{"font-size":11,"text-anchor":"start"});
  const text=L("Beat ","节拍 ")+beat+(gap?L("   ·   input gap before k=","   ·   k=")+cut+(document.documentElement.lang==="zh"?" 前插入空拍":""):"");
  g.text(12,52+R*h,text,{"text-anchor":"start"});
}
