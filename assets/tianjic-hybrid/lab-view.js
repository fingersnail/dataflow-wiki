function drawLabFigure({x,event,wire,saved}) {
  const L=LabPlot.name,g=new LabPlot(L("Two successive soma inputs, state retention and the signal sent onward","连续两次输入、胞体状态和发往下游的信号"),189);
  const xpos=[136,269];
  g.text(10,30,L("Input","输入"),{"text-anchor":"start"});
  g.text(10,86,event?L("Potential","膜电位"):L("Readout","读出"),{"text-anchor":"start"});
  g.text(10,143,L("Output wire","输出边"),{"text-anchor":"start"});
  let prev=0;
  wire.forEach((out,i)=>{
    const px=xpos[i];
    g.text(px,28,"x="+x);g.arrow(px,36,px,55);
    if(event){
      const pre=prev+x;g.rect(px-36,63,72,30,"white");
      for(let k=0;k<pre;k++)g.rect(px-31+k*10,69,7,16,k>=3?"#e0a274":"#afc9e2");
      g.line(px-2,60,px-2,95,"#ab7251",{"stroke-dasharray":"3 2"});
      g.text(px,108,pre+" → "+saved[i]);prev=saved[i];
    }else{g.text(px,84,"Σ = "+x);}
    g.line(px-41,145,px+39,145,"#6b7280");
    if(event && out)g.path(`M${px-8} 145v-20h12v20`,"#936047",{"stroke-width":2.5});
    if(!event)g.path(`M${px-26} 145v-${8*x}h49v${8*x}`,"#527aa0");
    g.text(px,170,"t"+(i+1)+" · "+out);
  });
}
