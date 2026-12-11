function drawLabFigure({input,queues,combine,totals}) {
  const L=LabPlot.name,g=new LabPlot(L("Input records converge by key into two partition queues","输入记录按键汇入两个分区队列"),200);
  const colors=["#c78782","#85aed6"];
  input.forEach((part,i)=>{
    const y=38+i*74;
    g.text(47,y-13,L("Partition ","输入分区 ")+i);
    part.forEach((k,j)=>g.circle(13+j*8,y,3.2,colors[k],colors[k]));
    const keys=[...new Set(part)];
    keys.forEach(k=>{
      const end=38+k*74,d=`M95 ${y} C130 ${y} 130 ${end} 166 ${end}`;
      g.transit(d,colors[k],i*.18);
    });
  });
  queues.forEach((q,k)=>{
    const y=38+74*k,w=Math.min(18,150/q.length);
    g.text(171,y-13,"K"+k+" · "+(k?L("blue","蓝色"):L("red","红色")),{"text-anchor":"start"});
    q.forEach((n,i)=>{const x=171+i*w;g.rect(x,y-6,w-1,20,colors[k]);g.text(x+(w-1)/2,y+8,n,{"font-size":11});});
    g.text(168,y+31,L("Messages ","消息 ")+q.length+"  ·  Σ="+totals[k],{"text-anchor":"start"});
  });
  g.text(10,177,combine?L("Each input combines its own equal keys.","各输入分区先在本地合并相同的键。"):L("Each input record occupies one queue position.","每条输入记录分别占用一个队列位置。"),{"text-anchor":"start"});
}
