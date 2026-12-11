function drawLabFigure({x,done,p,q,when}) {
  const L=LabPlot.name,g=new LabPlot(L("Synapse partition activity over compute windows and count at the receiver","不同计算窗口内的突触分区及接收计数"),249);
  const serial=when!=="parallel",cols=serial?2:1, left=94,width=252/cols;
  for(let i=0;i<cols;i++){g.text(left+(i+.5)*width,19,L("Window ","窗口 ")+(i+1));g.line(left+i*width,24,left+i*width,117,"#b6bdc7");}
  g.text(10,58,"P = 4",{"text-anchor":"start"});g.text(10,96,"Q = "+x+"×3",{"text-anchor":"start"});
  const train=(start,y,n,color,enabled)=>{
    g.line(start+4,y,start+width-4,y,"#9ca5b1");
    for(let k=0;k<n;k++){const px=start+9+(width-20)*(k+.5)/Math.max(1,n);g.path(`M${px-2} ${y}v-13h4v13`,color,{"stroke-width":enabled?2:1,"stroke-dasharray":enabled?"none":"2 2"});}
  };
  train(left,55,p,"#4478a8",true);
  if(done)train(left+(serial?width:0),94,q,"#935f85",true);
  else {g.rect(left+width+3,75,width-7,22,"url(#hatch)");g.text(left+width*1.5,90,L("pending","尚待执行"));}
  const totalLabel = done ? "R = "+p+" + "+q+" = "+(p+q) : L("Subtotal = ", "暂存小计 = ")+p;
  g.text(13,147,totalLabel,{"text-anchor":"start","font-size":18,"font-weight":680});
  g.text(356,148,L("Complete = ","完成位 = ")+Number(done),{"text-anchor":"end"});
  if(serial){
    g.chip(9,193,115,41,L("SMB · saved count","SMB · 暂存计数"),"P = "+p);
    g.chip(235,193,125,41,"R",done?p+" + "+q+" = "+(p+q):L("await window 2","等第 2 窗"));
    if(done){
      g.arrow(126,215,232,215);
      g.text(179,205,L("regenerate 4","重发 4 枚"));
    }
  }
  const state = done ? L("Q finished","Q 已执行")+" · "+L("delivered ","交付 ")+q :
    L("Q has not run · its window is still ahead","Q 尚未执行，等下一窗口");
  g.text(13,173,state,{"text-anchor":"start"});
}
