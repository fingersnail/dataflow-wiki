function drawLabFigure({parents,target,needed,dev,edges,tensor,x}) {
  const L=LabPlot.name,g=new LabPlot(L("Device placement, pruned fetch dependencies and crossing tensors","设备放置、按取值目标裁剪的依赖与跨设备张量"),238);
  g.rect(8,26,352,89,"#f6f7f9","#a2a9b5",{rx:4});g.rect(8,127,352,54,"#eff3f8","#9dafc4",{rx:4});
  g.text(16,44,"CPU",{"text-anchor":"start"});g.text(16,146,"GPU",{"text-anchor":"start"});
  const pos={x:[57,76],u:[168,57],v:[168,dev("v")==="CPU"?92:150],z:[299,75]};
  const packets=[];
  const bytes=x.length*4;
  const bytesLabel=bytes+" B";
  for(const [n,ps] of Object.entries(parents)){
    for(const p of ps){
      const [a,b]=pos[p],[c,d]=pos[n],used=needed.has(n),cross=dev(n)!==dev(p),color=!used?"#b2b7bd":cross?"#9b6631":"#5579a1";
      g.arrow(a+17,b,c-17,d,color,{"stroke-dasharray":used?"none":"3 3"});
      if(used&&cross){
        const outbound=p==="x";
        const payload=outbound ? x : x.map(v=>v+1);
        const marker=g.circle(a+17,b,4.2,outbound?"#bc793c":"#735c9e",color,{visibility:"hidden","data-payload":payload.join(",")});
        packets.push({marker,from:[a+17,b],to:[c-17,d],start:outbound?0:1.8,end:outbound?1.2:3.0});
        g.text(outbound?77:284,124,"["+payload+"] · "+bytesLabel,{"font-size":12});
      }
    }
  }
  const node={};
  for(const [n,[a,b]] of Object.entries(pos)){
    node[n]=g.circle(a,b,14,n===target?"#f1d2a4":needed.has(n)?"#c7dced":"#fbfbfb");
    g.text(a,b+5,n);
  }
  const phase=g.text(11,200,"",{"text-anchor":"start","font-size":12});
  g.text(11,223,L("Fetch result ","取值结果 ")+target+"=["+tensor+"]  ·  "+edges+" × "+bytesLabel,{"text-anchor":"start"});
  if(!packets.length){
    phase.textContent=L("All required operations are local.","所需运算都在本设备执行。");
    return;
  }
  g.timeline(3.15,time=>{
    for(const {marker,from,to,start,end} of packets){
      const phaseTime=(time-start)/(end-start),travels=phaseTime>=0&&phaseTime<1;
      marker.setAttribute("visibility",travels?"visible":"hidden");
      if(travels){
        marker.setAttribute("cx",from[0]+(to[0]-from[0])*phaseTime);
        marker.setAttribute("cy",from[1]+(to[1]-from[1])*phaseTime);
      }
    }
    node.v.setAttribute("fill",time>=1.2&&time<1.8?"#f1d2a4":time>=1.8?"#c7dced":"white");
    node.z.setAttribute("fill",time>=3.0?"#f1d2a4":"white");
    phase.textContent=time<1.2?L("x travels to GPU","x 正在传往 GPU"):time<1.8?L("GPU computes v = x + 1","GPU 计算 v = x + 1"):time<3.0?L("v travels back to CPU","v 正在传回 CPU"):L("CPU can add u and v","CPU 已可计算 u + v");
  });
}
