function drawLabFigure({b,c,partial,encoding,sent,reference,mapped}) {
  const L=LabPlot.name,g=new LabPlot(L("Inter-core encoding transfer function and its selected operating point","跨核编码的传输曲线与当前输入的工作点"),208);
  const xx=v=>23+(v+5)*20,yy=v=>145-(v+5)*13;
  g.arrow(xx(-5),yy(0),xx(3)+5,yy(0));g.arrow(xx(0),yy(-5),xx(0),yy(3)-5);
  g.text(28,17,L("Edge encoding","边上的编码"),{"text-anchor":"start"});
  g.text(172,yy(0)+15,"u");g.text(xx(0)-12,39,"e");
  const encode=v=>encoding==="relu"?Math.max(0,v):encoding==="sat"?Math.max(-2,Math.min(1,v)):v;
  const ticks=[-5,-2,0,1,3];
  g.path(ticks.map((u,i)=>(i?"L":"M")+xx(u)+" "+yy(encode(u))).join(""),"#5c7fa8",{"stroke-width":2.6});
  g.circle(xx(partial),yy(sent),5,"#eab571");g.text(92,153,"u="+partial+" → e="+sent);
  g.text(269,31,"Q · ReLU(e + c)");
  const scale=12;
  [reference,mapped].forEach((v,i)=>{
    const x=224+i*74,y=130-v*scale;
    g.rect(x,y,39,Math.max(1,v*scale),i?"#b8d1e9":"#e6d4b8");
    g.text(x+19,y-7,v);g.text(x+19,149,i?L("mapped","映射后"):L("reference","原图"),{"font-size":12});
  });
  g.line(210,131,353,131);g.text(185,185,"u = 2 − "+b+"     ·     ReLU("+sent+" + "+c+") = "+mapped);
}
