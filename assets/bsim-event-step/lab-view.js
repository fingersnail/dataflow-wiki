function drawLabFigure({sources,step,history}) {
  const L=LabPlot.name,g=new LabPlot(L("Delayed synaptic arrivals, threshold and membrane reset","延迟突触事件、膜电位阈值与复位"),247);
  const x=t=>63+135*t,y=v=>146-v*6;
  for(let t=0;t<=2;t++){g.line(x(t),49,x(t),165,"#e1e4e8");g.text(x(t),182,"t="+t);}
  g.text(7,17,L("Source spikes","源脉冲"),{"text-anchor":"start"});
  const routes=[];
  for(const [source,due,level,color,weight] of [["s",1,29,"#426d94",0.5],["r",2,52,"#98644a",0.3]]){
    if(!sources.includes(source))continue;
    g.line(x(0),level,x(due),level,color,{"stroke-dasharray":"3 3"});
    g.circle(x(due),level,4.6,"white",color);
    const marker=g.circle(x(0),level,3.5,color,color,{"data-spike":source});
    g.text((x(0)+x(due))/2,level-6,source+" · +"+weight);
    routes.push({marker,due});
  }
  g.line(59,y(10),339,y(10),"#a37257",{"stroke-dasharray":"4 4"});g.text(35,y(10)+3,"1.0");
  g.text(37,y(6)+4,"0.6");
  const trace=g.path("","#426b96",{"stroke-width":2.4});
  const notes=history.map(h=>g.text(x(h.step)+3,y(h.integrated)-7,h.spike?h.integrated/10+" → 0":String(h.after/10),{"font-size":11,visibility:"hidden"}));
  const status=g.text(14,205,"",{"text-anchor":"start"});
  g.text(14,230,L("Due synapses","本步到期的突触")+" · t="+step,{"text-anchor":"start"});
  const circles=["q","u","v"].map((v,i)=>{
    const cx=212+i*44,c=g.circle(cx,225,11,"white");g.text(cx,229,v);return c;
  });
  const secondsPerStep=1.45;
  g.timeline(step*secondsPerStep,elapsed=>{
    const clock=Math.min(step,elapsed/secondsPerStep);
    for(const {marker,due} of routes)marker.setAttribute("cx",x(Math.min(clock,due)));
    let d=`M${x(0)} ${y(6)}`,potential=6,traceEnd=x(0);
    for(const [i,h] of history.entries()){
      const reached=clock>=h.step;
      notes[i].setAttribute("visibility",reached?"visible":"hidden");
      if(!reached) continue;
      const px=x(h.step);d+=`H${px}V${y(h.integrated)}`;
      traceEnd=h.spike?px+4:px;
      if(h.spike)d+=`L${traceEnd} ${y(h.after)}`;
      potential=h.after;
    }
    d+=`H${Math.max(x(clock),traceEnd)}`;
    trace.setAttribute("d",d);
    status.textContent=L("Membrane potential q = ","目标 q 的膜电位 = ")+potential/10;
    const end=clock>=step,latest=history.at(-1);
    const due=end && latest.s?["q","u","v"]:end && latest.r?["q"]:[];
    circles.forEach((c,i)=>c.setAttribute("fill",due.includes(["q","u","v"][i])?"#bdd6ec":"white"));
  });
}
