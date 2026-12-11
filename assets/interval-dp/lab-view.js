function drawLabFigure({w,ready,ab,bc,left,right,best}) {
  const L=LabPlot.name,g=new LabPlot(L("Matrix-chain parenthesizations and their multiplication costs","矩阵链的两种括号组合与乘法次数"),219);
  for(let j=0;j<2;j++) {
    const x=12+j*184, split=j===0?[0,1]:[1,2], mid=x+(j===0?40:105), root=x+74, usable=j===0||ready;
    const leaves=[x+13,x+73,x+134];
    leaves.forEach((px,i)=>g.text(px,30,"ABC"[i]));
    for(const i of split)g.line(leaves[i],36,mid,68,usable?"#5a789b":"#969da6");
    g.circle(mid,79,16,usable?"#dbe9f7":"url(#hatch)");
    g.text(mid,84,j===0?"AB":"BC");
    g.line(mid,95,root,122);g.line(leaves[j===0?2:0],36,root,122);
    g.text(root,145,usable?(j===0?left:right):"…",{"font-size":19,"font-weight":700});
    g.text(root,162,j===0?ab+" + 2×3×"+w:bc+" + 2×4×"+w);
    if(usable&&(j===0?left:right)===best)g.line(root-18,149,root+18,149,"#32699d",{"stroke-width":3});
  }
  g.text(185,195,(ready?L("Minimum","最小值"):L("Provisional minimum","暂定最小值"))+" = "+best);
}
