function drawLabFigure({packets,stride,streams,windows,ys}) {
  const L=LabPlot.name,g=new LabPlot(L("Convolution windows on the sequence of input packets","输入包边界与卷积窗口"),192);
  const values=packets.flat(),keep=streams.length===1, xp=i=>48+65*i;
  g.text(76,18,L("Packet 0","包 0"));g.text(244,18,L("Packet 1","包 1"));
  values.forEach((v,i)=>{g.rect(xp(i)-22,30,44,24,i<packets[0].length?"#d0e1f0":"#eedabe");g.text(xp(i),47,v);});
  const boundary=(xp(1)+xp(2))/2;g.line(boundary,23,boundary,171,keep?"#7a8191":"#a55b46",{"stroke-dasharray":"3 3"});
  let index=0,offset=0;
  for(const stream of streams){
    for(let i=0;i+1<stream.length;i+=stride){
      const x0=xp(offset+i),x1=xp(offset+i+1),y=70+index*23;
      g.path(`M${x0} ${y-6}V${y}H${x1}V${y-6}`,"#496e93",{"stroke-width":2.2});
      g.text((x0+x1)/2,y+15,"y"+index+"="+ys[index]);index++;
    }
    offset+=stream.length;
  }
  g.text(11,183,keep?L("Windows may cross the packet boundary.","窗口可跨越两个包。"):L("A new window starts within each packet.","每个包单独开始取窗。"),{"text-anchor":"start"});
}
